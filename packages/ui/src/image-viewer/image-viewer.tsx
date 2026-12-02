"use client";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { motionEaseCss, prefersReducedMotion } from "../motion";
import { isCoarsePointer, REDUCED_FADE_DURATION } from "../motion/pill-flip";

// 全屏图片查看器 / Lightbox。实现要点：
// 1. 受控 index —— 外部传 index + onIndexChange，组件不自管当前页，翻页/点缩略图都回调出去。
// 2. 缩放/平移状态(scale/offset)是「视图态」而非「数据态」，切图(index 变)与开关(open 变)时必须重置，
//    否则上一张放大的残留会带到下一张。用 useEffect 监听 index/open 归零。
// 3. portal + 锁滚复用 dialog 模式：portal 到 document.body，open 时把 body.overflow 设 hidden 并在
//    卸载/关闭时还原(记录原值)。SSR 安全：mounted 标志确保只在浏览器侧 createPortal。
// 4. 缩放锚点已做指针锚定 —— 滚轮以光标处为不动点缩放(围绕指针调整 offset)，体验接近原生看图。
// 5. 性能：images 可能很多，只渲染当前 index 的大图(缩略图条用小尺寸 src 即原图，浏览器自行缓存)。
// 6. 无障碍：role=dialog + aria-modal，open 时把焦点移入面板，关闭后归还触发元素；Esc 关闭、← → 翻页、
//    +/- 缩放、双击 1x/2x 切换。

export interface ImageViewerImage {
  src: string;
  alt?: string;
  caption?: string;
}

export interface ImageViewerLensConfig {
  /** 放大镜倍率。@default 2 */
  zoom?: number;
  /** 圆形镜片直径（px）。@default 180 */
  size?: number;
  /** 打开查看器时是否默认开启放大镜。@default true */
  defaultEnabled?: boolean;
}

export interface ImageViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: ImageViewerImage[];
  index: number;
  onIndexChange: (index: number) => void;
  /** 开启预览大图内的悬停放大镜（1x 视图下生效，支持顶部按钮或按 L 键切换）。 */
  lens?: boolean | ImageViewerLensConfig;
  /** 源缩略图 ref（如 Image 传入）：打开时从缩略图矩形平滑展开至居中大图，关闭或下拉时原路缩回。 */
  sourceRef?: RefObject<HTMLElement | null>;
  className?: string;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const SCALE_STEP = 0.4;
const DOUBLE_TAP_SCALE = 2;
const DISMISS_DRAG_MIN_SCALE = 0.82;
const DISMISS_DISTANCE_PX = 110;
const DISMISS_VELOCITY_PX_MS = 0.55;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export function ImageViewer({
  open,
  onOpenChange,
  images,
  index,
  onIndexChange,
  lens = false,
  sourceRef,
  className,
}: ImageViewerProps) {
  const [mounted, setMounted] = useState(false);
  const lensConfig =
    lens === true ? {} : lens && typeof lens === "object" ? lens : null;
  const lensAvailable = Boolean(lensConfig);
  const lensZoom = lensConfig?.zoom ?? 2;
  const lensSize = lensConfig?.size ?? 180;
  const lensDefaultEnabled = lensConfig?.defaultEnabled ?? true;
  // 缩放与平移是**同一件事的两半**（缩放要围绕锚点同时改 offset），所以合成一个 state（#223）。
  // 拆成两个 state 时唯一的写法是「在 setScale 的 updater 里派发 setOffset」——而 React 要求
  // updater 是纯函数，StrictMode 的 dev 检查正是靠**调用两次 updater** 来发现非纯性。
  // 那个嵌套的 setOffset 依赖前值，于是第二遍在第一遍的结果上再乘一次 ratio：位移不是翻倍，
  // 是复利，滚三四格图就飞出视口。生产构建不双调用，所以线上看不见——那是运气不是正确性。
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const { scale } = view;
  // 大图加载态：切图时先置 false → 显示 spinner + 占位，onLoad 后淡入，消除「空白后突现」。
  const [loaded, setLoaded] = useState(false);
  const [lensEnabled, setLensEnabled] = useState(lensDefaultEnabled);
  const [lensPos, setLensPos] = useState<{
    relX: number;
    relY: number;
    imgW: number;
    imgH: number;
    stageX: number;
    stageY: number;
  } | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // 缩略图条自己要横向滚，wheel 不能被整层的 preventDefault 吃掉（见下方 onWheel）
  const stripRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef(false);
  const openAnimsRef = useRef<Animation[]>([]);
  // 拖拽平移（>1x）：记录起点指针与起点 offset，pointermove 时算增量
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; ox: number; oy: number } | null>(
    null,
  );
  // 下拉关闭（1x）：1:1 跟随 + 同步缩小至 0.82 + 松手继承释放速度
  const dismissDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastY: number;
    lastTime: number;
    vy: number;
    engaged: boolean;
  } | null>(null);

  const titleId = useId();
  const total = images.length;
  const current = images[index];

  // SSR 安全：仅浏览器侧 portal
  useEffect(() => setMounted(true), []);

  // 切图 / 开关 → 重置缩放与平移（视图态归零）+ 重置加载态 + 复位放大镜坐标
  useLayoutEffect(() => {
    setView({ scale: 1, x: 0, y: 0 });
    setLensPos(null);
    // 缓存命中时 onLoad 可能早于挂载，这里同步用 img.complete 兜底，避免 spinner 卡住。
    const el = imgRef.current;
    setLoaded(!!el && el.complete && el.naturalWidth > 0);
  }, [index, open]);

  // 每次打开按配置复位放大镜开关态
  useEffect(() => {
    if (open) setLensEnabled(lensDefaultEnabled);
  }, [open, lensDefaultEnabled]);

  // 滚轮放大超过 1x 或关闭放大镜时清空镜片坐标，让位给拖拽平移
  useEffect(() => {
    if (scale > MIN_SCALE || !lensEnabled) setLensPos(null);
  }, [scale, lensEnabled]);

  // 计算从当前大图到源缩略图的 FLIP transform（供打开展开与关闭缩回共用）
  const computeSourceTransform = useCallback((): {
    transform: string;
    radius: string;
  } | null => {
    const srcEl = sourceRef?.current;
    const dstEl = imgRef.current ?? stageRef.current;
    if (!srcEl || !dstEl) return null;
    const src = srcEl.getBoundingClientRect();
    const dst = dstEl.getBoundingClientRect();
    if (src.width <= 0 || src.height <= 0 || dst.width <= 0 || dst.height <= 0) return null;
    const tx = Math.round((src.left + src.width / 2 - (dst.left + dst.width / 2)) * 100) / 100;
    const ty = Math.round((src.top + src.height / 2 - (dst.top + dst.height / 2)) * 100) / 100;
    const s = clamp(Math.min(src.width / dst.width, src.height / dst.height), 0.1, 1);
    const radius =
      typeof window.getComputedStyle === "function"
        ? window.getComputedStyle(srcEl).borderRadius || "0px"
        : "0px";
    return {
      transform: `translate3d(${tx}px, ${ty}px, 0) scale(${Math.round(s * 1000) / 1000})`,
      radius,
    };
  }, [sourceRef]);

  // 打开入场过渡：有源缩略图时做共享元素 FLIP 展开，顶栏与缩略图条在位移过半后淡入；reduced-motion 仅 150ms 淡入。
  useLayoutEffect(() => {
    if (!open || !mounted) return;
    closingRef.current = false;
    const panel = panelRef.current;
    const img = imgRef.current;
    if (!panel || typeof panel.animate !== "function") return;

    const anims: Animation[] = [];
    if (prefersReducedMotion()) {
      anims.push(
        panel.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: REDUCED_FADE_DURATION,
          easing: "ease-out",
        }),
      );
      openAnimsRef.current = anims;
      return () => anims.forEach((a) => a.cancel());
    }

    const duration = isCoarsePointer() ? 460 : 320;
    anims.push(
      panel.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: Math.round(duration * 0.75),
        easing: motionEaseCss.drawer,
      }),
    );

    const srcMeta = computeSourceTransform();
    if (img && typeof img.animate === "function") {
      if (srcMeta) {
        anims.push(
          img.animate(
            [
              { transform: srcMeta.transform, borderRadius: srcMeta.radius },
              { transform: "translate3d(0, 0, 0) scale(1)", borderRadius: "0px" },
            ],
            { duration, easing: motionEaseCss.drawer },
          ),
        );
      } else {
        anims.push(
          img.animate(
            [
              { transform: "scale(0.94)", opacity: 0 },
              { transform: "scale(1)", opacity: 1 },
            ],
            { duration, easing: motionEaseCss.drawer },
          ),
        );
      }
    }

    for (const chrome of [headerRef.current, stripRef.current]) {
      if (chrome && typeof chrome.animate === "function") {
        anims.push(
          chrome.animate(
            [
              { opacity: 0, offset: 0 },
              { opacity: 0, offset: 0.48 },
              { opacity: 1, offset: 1 },
            ],
            { duration, easing: motionEaseCss.drawer },
          ),
        );
      }
    }

    openAnimsRef.current = anims;
    return () => {
      anims.forEach((a) => a.cancel());
      openAnimsRef.current = [];
    };
  }, [open, mounted, computeSourceTransform]);

  const close = useCallback(() => {
    if (closingRef.current) return;
    const panel = panelRef.current;
    const img = imgRef.current;
    const srcMeta = computeSourceTransform();

    if (
      !panel ||
      typeof panel.animate !== "function" ||
      prefersReducedMotion() ||
      (!srcMeta && !dismissDragRef.current?.engaged)
    ) {
      onOpenChange(false);
      return;
    }

    closingRef.current = true;
    openAnimsRef.current.forEach((a) => a.cancel());
    const duration = isCoarsePointer() ? 360 : 260;

    if (headerRef.current && typeof headerRef.current.animate === "function") {
      headerRef.current.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: Math.round(duration * 0.35),
        fill: "forwards",
      });
    }
    if (stripRef.current && typeof stripRef.current.animate === "function") {
      stripRef.current.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: Math.round(duration * 0.35),
        fill: "forwards",
      });
    }

    const panelAnim = panel.animate(
      [{ backgroundColor: panel.style.backgroundColor || "rgba(0, 0, 0, 0.9)" }, { backgroundColor: "rgba(0, 0, 0, 0)" }],
      { duration, easing: motionEaseCss.drawer, fill: "forwards" },
    );

    if (img && typeof img.animate === "function") {
      const currentTransform = img.style.transform || "translate3d(0, 0, 0) scale(1)";
      const targetTransform = srcMeta
        ? srcMeta.transform
        : "translate3d(0, 120px, 0) scale(0.82)";
      img.animate(
        [
          { transform: currentTransform, borderRadius: "0px", opacity: 1 },
          {
            transform: targetTransform,
            borderRadius: srcMeta?.radius ?? "8px",
            opacity: srcMeta ? 1 : 0,
          },
        ],
        { duration, easing: motionEaseCss.drawer, fill: "forwards" },
      );
    }

    const done = () => {
      closingRef.current = false;
      onOpenChange(false);
    };
    if (panelAnim.finished && typeof panelAnim.finished.then === "function") {
      panelAnim.finished.then(done, done);
    } else {
      done();
    }
  }, [onOpenChange, computeSourceTransform]);

  const goPrev = useCallback(() => {
    if (index > 0) onIndexChange(index - 1);
  }, [index, onIndexChange]);

  const goNext = useCallback(() => {
    if (index < total - 1) onIndexChange(index + 1);
  }, [index, total, onIndexChange]);

  // 以舞台中心为锚点的步进缩放（键盘 +/-）
  const zoomBy = useCallback((delta: number) => {
    setView((v) => {
      const next = clamp(v.scale + delta, MIN_SCALE, MAX_SCALE);
      // 回到 1x 就把平移一并归零（否则图会停在偏移位上，缩到最小却不居中）
      return next === MIN_SCALE ? { scale: MIN_SCALE, x: 0, y: 0 } : { ...v, scale: next };
    });
  }, []);

  // 锁滚 + 焦点管理（复用 dialog 思路）
  //
  // 依赖里必须带 mounted（#223 修滚轮时连带发现）：首帧 mounted=false 时组件 return null，
  // panelRef / stageRef 都还是 null，只依赖 [open] 的话「挂载时就是 open」这条路上
  // （`{show && <ImageViewer open … />}` 是常见写法）effect 只会在 ref 为空时跑一次，
  // 之后 mounted 翻真触发的重渲染不会让它重跑 —— 焦点移入与滚轮缩放都静默失效。
  // 只有先挂载再把 open 从 false 翻成 true 时才碰巧正常，所以一直没被发现。
  useEffect(() => {
    if (!open || !mounted) return;
    restoreFocusRef.current = (document.activeElement as HTMLElement) ?? null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // 焦点移入面板
    const id = requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      document.body.style.overflow = prevOverflow;
      cancelAnimationFrame(id);
      restoreFocusRef.current?.focus?.();
    };
  }, [open, mounted]);

  // 键盘：Esc 关闭 / ← → 翻页 / +/- 缩放
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          e.preventDefault();
          close();
          break;
        case "ArrowLeft":
          e.preventDefault();
          goPrev();
          break;
        case "ArrowRight":
          e.preventDefault();
          goNext();
          break;
        case "+":
        case "=":
          e.preventDefault();
          zoomBy(SCALE_STEP);
          break;
        case "-":
        case "_":
          e.preventDefault();
          zoomBy(-SCALE_STEP);
          break;
        case "l":
        case "L":
          if (lensAvailable) {
            e.preventDefault();
            setLensEnabled((v) => !v);
          }
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, goPrev, goNext, zoomBy, lensAvailable]);

  // 滚轮缩放 —— 以光标处为锚点（指针锚定）。非被动监听以便 preventDefault 阻止页面滚动。
  //
  // 监听挂在**整个浮层**上而不是舞台上（#223）：浮层是 flex-col，顶部条（约 60px）与多图时的
  // 缩略图条都在舞台之外，只挂舞台等于把这两条漏给浏览器原生行为——触控板捏合（ctrlKey+wheel）
  // 会缩放**整个宿主页面**，侧栏表格顶栏一起变大位移，看上去像是组件把 transform 加错了元素。
  // 浮层是 fixed inset-0 + aria-modal，背后页面本来已被 body.overflow=hidden 锁住，
  // 把整层的 wheel 吃掉是合理的，只有捏合这条路此前漏了出去。
  useEffect(() => {
    if (!open || !mounted) return;
    const panel = panelRef.current;
    if (!panel) return;
    const onWheel = (e: WheelEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      // 缩略图条自己要横向滚：普通滚轮交还给它，只吃掉捏合（那条会缩放宿主页面）。
      if (stripRef.current?.contains(e.target as Node)) {
        if (e.ctrlKey) e.preventDefault();
        return;
      }
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      // 指针相对舞台中心的位移。指针落在舞台外（顶部条 / 缩略图条两侧）时锚点退回舞台中心 ——
      // 拿一个舞台外的点当不动点会把图直接甩出可视区。
      const inStage =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      const px = inStage ? e.clientX - (rect.left + rect.width / 2) : 0;
      const py = inStage ? e.clientY - (rect.top + rect.height / 2) : 0;
      const factor = e.deltaY < 0 ? 1 + SCALE_STEP : 1 / (1 + SCALE_STEP);
      // 一个纯 updater 同时算出 scale 与 offset：StrictMode 双调用等幂（#223）。
      setView((v) => {
        const next = clamp(v.scale * factor, MIN_SCALE, MAX_SCALE);
        if (next === MIN_SCALE) return { scale: MIN_SCALE, x: 0, y: 0 };
        // 让光标下的图像点缩放前后落在同一屏幕位置：
        // screen = center + offset + point*scale ⇒ 保持 screen 不变求新 offset
        const ratio = next / v.scale;
        return { scale: next, x: px - (px - v.x) * ratio, y: py - (py - v.y) * ratio };
      });
    };
    panel.addEventListener("wheel", onWheel, { passive: false });
    return () => panel.removeEventListener("wheel", onWheel);
  }, [open, mounted]);

  // 双击：1x / 2x 切换
  const onDoubleClick = useCallback(() => {
    setView((v) =>
      v.scale > MIN_SCALE
        ? { scale: MIN_SCALE, x: 0, y: 0 }
        : { scale: DOUBLE_TAP_SCALE, x: v.x, y: v.y },
    );
  }, []);

  // 拖拽平移（>1x）或 1:1 下拉缩小关闭（1x）
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (closingRef.current) return;
    if (scale > MIN_SCALE) {
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        ox: view.x,
        oy: view.y,
      };
      return;
    }
    // 1x 态：允许竖向 1:1 下拉缩小关闭（不干扰双击与悬停放大镜）
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    dismissDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      vy: 0,
      engaged: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d && d.pointerId === e.pointerId) {
      // 增量从 pointerdown 时的快照算起（不依赖前一帧 state），所以是幂等的。
      setView((v) => ({ ...v, x: d.ox + (e.clientX - d.startX), y: d.oy + (e.clientY - d.startY) }));
      return;
    }
    const dd = dismissDragRef.current;
    if (dd && dd.pointerId === e.pointerId) {
      const dx = e.clientX - dd.startX;
      const dy = e.clientY - dd.startY;
      if (!dd.engaged) {
        if (Math.abs(dy) < 6) return;
        dd.engaged = true;
        setLensPos(null);
      }
      const now = performance.now();
      const dt = Math.max(1, now - dd.lastTime);
      dd.vy = (e.clientY - dd.lastY) / dt;
      dd.lastY = e.clientY;
      dd.lastTime = now;

      const dragScale = clamp(1 - Math.abs(dy) / 900, DISMISS_DRAG_MIN_SCALE, 1);
      const img = imgRef.current;
      if (img) {
        img.style.transition = "none";
        img.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${Math.round(dragScale * 1000) / 1000})`;
      }
      const panel = panelRef.current;
      if (panel) {
        const bgAlpha = clamp(0.9 * (1 - Math.abs(dy) / 500), 0.15, 0.9);
        panel.style.backgroundColor = `rgba(0, 0, 0, ${Math.round(bgAlpha * 100) / 100})`;
      }
      return;
    }
    if (!lensAvailable || !lensEnabled || scale > MIN_SCALE || !loaded || e.pointerType === "touch") {
      return;
    }
    const img = imgRef.current;
    const stage = stageRef.current;
    if (!img || !stage) return;
    const imgRect = img.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    if (imgRect.width <= 0 || imgRect.height <= 0) return;
    setLensPos({
      relX: e.clientX - imgRect.left,
      relY: e.clientY - imgRect.top,
      imgW: imgRect.width,
      imgH: imgRect.height,
      stageX: e.clientX - stageRect.left,
      stageY: e.clientY - stageRect.top,
    });
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
      return;
    }
    const dd = dismissDragRef.current;
    if (dd && dd.pointerId === e.pointerId) {
      const dy = e.clientY - dd.startY;
      const shouldDismiss =
        dd.engaged &&
        (Math.abs(dy) >= DISMISS_DISTANCE_PX ||
          (Math.abs(dy) >= 48 && Math.abs(dd.vy) >= DISMISS_VELOCITY_PX_MS));
      if (shouldDismiss) {
        close();
        dismissDragRef.current = null;
        return;
      }
      const wasEngaged = dd.engaged;
      dismissDragRef.current = null;
      if (wasEngaged) {
        const img = imgRef.current;
        const panel = panelRef.current;
        if (img) {
          if (typeof img.animate === "function" && !prefersReducedMotion()) {
            const fromT = img.style.transform || "translate3d(0, 0, 0) scale(1)";
            img.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
            img.animate(
              [{ transform: fromT }, { transform: "translate(0px, 0px) scale(1)" }],
              { duration: 240, easing: motionEaseCss.drawer },
            );
          } else {
            img.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
          }
        }
        if (panel) {
          panel.style.backgroundColor = "";
        }
      }
    }
  };

  if (!mounted || !open || total === 0 || !current) return null;

  const lensActive = lensAvailable && lensEnabled && scale === MIN_SCALE && loaded;

  const imgStyle: CSSProperties = {
    transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
    cursor:
      scale > MIN_SCALE
        ? dragRef.current
          ? "grabbing"
          : "grab"
        : lensActive
          ? "crosshair"
          : "zoom-in",
    transition: dragRef.current ? "none" : "transform 160ms ease-out",
    touchAction: "none",
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      ref={panelRef}
      tabIndex={-1}
      className={cn("fixed inset-0 z-[var(--hl-z-overlay,50)] flex flex-col bg-black/90 outline-none", className)}
    >
      {/* 顶部条：序号 + caption/alt + 关闭 */}
      <div ref={headerRef} className="flex shrink-0 items-center justify-between gap-4 px-4 py-3 text-white">
        <div className="min-w-0 flex-1">
          <span id={titleId} className="text-sm font-medium tabular-nums">
            {index + 1} / {total}
          </span>
          {(current.caption ?? current.alt) && (
            <p className="mt-0.5 truncate text-xs text-white/70">{current.caption ?? current.alt}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {lensAvailable && (
            <button
              type="button"
              data-slot="image-viewer-lens-toggle"
              aria-label={lensEnabled ? "关闭放大镜" : "开启放大镜"}
              aria-pressed={lensEnabled}
              title={lensEnabled ? "关闭放大镜 (L)" : "开启放大镜 (L)"}
              onClick={() => setLensEnabled((v) => !v)}
              className={cn(
                "grid size-9 place-items-center rounded-[var(--hl-radius-control,var(--radius))] transition-colors",
                lensEnabled
                  ? "bg-white/20 text-white"
                  : "text-white/80 hover:bg-white/10 hover:text-white",
              )}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden>
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <path d="M20 20l-3.5-3.5M11 8v6M8 11h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          )}
          <button
            type="button"
            aria-label="关闭图片查看器"
            onClick={close}
            className="grid size-9 place-items-center rounded-[var(--hl-radius-control,var(--radius))] text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* 舞台：点空白处关闭；图片区域阻止冒泡 */}
      <div
        ref={stageRef}
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {/* 加载中：spinner（图未就绪时显示，淡入图后消失） */}
        {!loaded && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
            <span className="size-9 animate-spin rounded-full border-2 border-white/25 border-t-white/80" />
          </div>
        )}

        {/* 仅渲染当前图（不一次性塞所有大图）。加载完成淡入。 */}
        <img
          key={current.src}
          ref={imgRef}
          src={current.src}
          alt={current.alt ?? ""}
          draggable={false}
          onLoad={() => setLoaded(true)}
          onDoubleClick={onDoubleClick}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setLensPos(null)}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          style={imgStyle}
          className={cn(
            "max-h-full max-w-full select-none object-contain transition-opacity duration-[var(--hl-duration-slow,300ms)]",
            loaded ? "opacity-100" : "opacity-0",
          )}
        />

        {/* 悬停放大镜：仅 1x 加载完成态随指针出现，pointer-events-none 不拦点击/双击/滚轮 */}
        {lensActive && lensPos && (
          <div
            data-slot="image-viewer-lens"
            aria-hidden="true"
            className="pointer-events-none absolute overflow-hidden rounded-full border-2 border-white/85 bg-black/90 shadow-2xl"
            style={{
              width: lensSize,
              height: lensSize,
              left: lensPos.stageX - lensSize / 2,
              top: lensPos.stageY - lensSize / 2,
            }}
          >
            <img
              src={current.src}
              alt=""
              draggable={false}
              className="pointer-events-none absolute max-w-none select-none"
              style={{
                width: lensPos.imgW * lensZoom,
                height: lensPos.imgH * lensZoom,
                left: lensSize / 2 - lensPos.relX * lensZoom,
                top: lensSize / 2 - lensPos.relY * lensZoom,
              }}
            />
          </div>
        )}

        {/* 左右翻页 */}
        {total > 1 && (
          <>
            <button
              type="button"
              aria-label="上一张"
              disabled={index === 0}
              onClick={goPrev}
              className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden>
                <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="下一张"
              disabled={index === total - 1}
              onClick={goNext}
              className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden>
                <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* 底部缩略图条 */}
      {total > 1 && (
        <div ref={stripRef} className="shrink-0 overflow-x-auto px-4 py-3">
          <div className="mx-auto flex w-max gap-2">
            {images.map((img, i) => (
              <button
                key={img.src + i}
                type="button"
                aria-label={`查看第 ${i + 1} 张`}
                aria-current={i === index}
                onClick={() => onIndexChange(i)}
                className={cn(
                  "h-14 w-20 shrink-0 overflow-hidden rounded-[var(--radius)] border-2 transition-opacity",
                  i === index ? "border-white opacity-100" : "border-transparent opacity-50 hover:opacity-80",
                )}
              >
                <img src={img.src} alt="" draggable={false} className="size-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
