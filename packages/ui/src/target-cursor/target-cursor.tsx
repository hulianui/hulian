"use client";
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "../lib/cn";
import type { TargetCursorProps } from "./target-cursor.types";

// 吸取自 React Bits TargetCursor：一个跟随鼠标的自定义光标——中心一颗圆点 + 四角「准星括号」，
// 空闲时四角绕中心持续自转；悬停到命中元素（targetSelector）时四角平滑回正并展开包裹其包围盒，形成瞄准框。
// 瑚琏化：
// 1. 去 gsap 依赖——位置、自转与包裹跟随统一在单个 requestAnimationFrame 循环内做 lerp 插值（零运行时依赖），
//    彻底避免 CSS 独立 rotate 与 transform translate 叠乘导致绕原点公转、或暂停在随机角导致框体歪斜。
// 2. 颜色全吃 token（默认 var(--color-foreground)，dot 背景 / 四角描边同源），替原始写死 #fff；
//    去掉 mix-blend-difference（它在亮色主题下对深色 foreground 会与明暗底色双向抵消隐身）。
// 3. reduced-motion：useReducedMotion 关掉自转与插值（DOM 结构两态一致），跟随与包裹直接置位。
// 4. RSC：副作用全在 useEffect 内、SSR/jsdom 下一律 guard，根节点恒定渲染（含纯触屏端，仅隐藏）。
// 5. 作用域：默认**容器作用域**——根节点 absolute 锚到父容器、pointer 事件只听容器、
//    指针离开容器即隐藏，多实例（文档画廊多 state 并排）互不干扰；
//    fullScreen=true 才回到原始整页 fixed 模式（事件挂 window、接管 body 光标）。

const CORNER_SIZE = 12;
const BORDER_WIDTH = 3;

export function TargetCursor({
  targetSelector = ".cursor-target",
  spinDuration = 2,
  hideDefaultCursor = true,
  fullScreen = false,
  color = "var(--color-foreground)",
  hoverDuration = 0.2,
  className,
  style,
}: TargetCursorProps) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const cornersRef = useRef<HTMLDivElement[]>([]);
  const visibleRef = useRef(fullScreen);
  const cfgRef = useRef({ spinDuration, hoverDuration });
  cfgRef.current = { spinDuration, hoverDuration };

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;

    // 纯触屏设备（无精细悬停指针）：不接管光标，保持 DOM 但停所有监听；
    // 避免用 "ontouchstart" in window 误伤带触屏的笔记本桌面鼠标。
    const isTouchOnly =
      window.matchMedia?.("(hover: none) and (pointer: coarse)").matches ?? false;
    if (isTouchOnly) return;

    const corners = cornersRef.current;
    const dot = dotRef.current;

    // 容器作用域：以父元素为舞台；全屏模式 container 为 null
    const container = fullScreen ? null : root.parentElement;

    // absolute 根要锚到容器左上角，容器必须是定位上下文；static 时就地补 relative（卸载还原）
    let restorePosition: (() => void) | null = null;
    if (container) {
      const computed = window.getComputedStyle(container);
      if (computed.position === "static") {
        const prev = container.style.position;
        container.style.position = "relative";
        restorePosition = () => {
          container.style.position = prev;
        };
      }
    }

    // 隐藏默认光标：容器模式只藏容器内，全屏模式接管 body
    let restoreCursor: (() => void) | null = null;
    if (hideDefaultCursor) {
      const host = container ?? document.body;
      const prev = host.style.cursor;
      host.style.cursor = "none";
      restoreCursor = () => {
        host.style.cursor = prev;
      };
    }

    // 容器左上角（含边框）的 viewport 坐标——把鼠标/目标的 viewport 坐标换算为容器局部坐标。
    // 每帧重算，滚动/容器移动自然跟随。
    const origin = () => {
      if (!container) return { x: 0, y: 0 };
      const r = container.getBoundingClientRect();
      return { x: r.left + container.clientLeft, y: r.top + container.clientTop };
    };

    // 当前光标中心点（容器局部坐标；全屏模式即 viewport 坐标），lerp 平滑跟随鼠标
    let px = container ? 0 : window.innerWidth / 2;
    let py = container ? 0 : window.innerHeight / 2;
    let mx = px;
    let my = py;

    let visible = !container; // 容器模式初始隐藏，指针进入/移动于容器内即现身
    visibleRef.current = visible;
    let activeTarget: Element | null = null;
    let strength = 0; // 0=空闲(四角默认位) 1=完全包裹目标
    let spinAngle = 0; // 空闲态自转角度（deg）
    let clickScale = 1; // 按下缩放，直接合入 translate3d 后保证绕光标自身中心缩放
    let targetCorners: Array<{ x: number; y: number }> | null = null; // viewport 坐标
    let raf = 0;
    let lastTime = 0;

    // 四角空闲态相对光标中心的「中心点」坐标（每角 12×12，角中心距光标中心 ±12px → 外框 36×36）
    const HALF = CORNER_SIZE / 2;
    const idleCenters = [
      { x: -CORNER_SIZE, y: -CORNER_SIZE },
      { x: CORNER_SIZE, y: -CORNER_SIZE },
      { x: CORNER_SIZE, y: CORNER_SIZE },
      { x: -CORNER_SIZE, y: CORNER_SIZE },
    ];

    const computeTargetCorners = (el: Element) => {
      const r = el.getBoundingClientRect();
      return [
        { x: r.left - BORDER_WIDTH, y: r.top - BORDER_WIDTH },
        { x: r.right + BORDER_WIDTH - CORNER_SIZE, y: r.top - BORDER_WIDTH },
        {
          x: r.right + BORDER_WIDTH - CORNER_SIZE,
          y: r.bottom + BORDER_WIDTH - CORNER_SIZE,
        },
        { x: r.left - BORDER_WIDTH, y: r.bottom + BORDER_WIDTH - CORNER_SIZE },
      ];
    };

    const normalizeSignedDeg = (deg: number) => {
      const m = ((deg + 180) % 360 + 360) % 360 - 180;
      return m;
    };

    // lerp 系数：跟随固定较快；reduced 时直接置位
    const followK = reduce ? 1 : 0.18;

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) * 0.001, 0.1) : 0;
      lastTime = now;
      const o = origin();
      const { spinDuration: curSpin, hoverDuration: curHover } = cfgRef.current;
      const strengthK = reduce ? 1 : Math.min(1, 0.08 / Math.max(curHover, 0.01));

      // 光标中心跟随鼠标（局部坐标）；translate3d 在前、scale 在后，绕光标自身中心缩放
      px += (mx - o.x - px) * followK;
      py += (my - o.y - py) * followK;
      root.style.transform = `translate3d(${px}px, ${py}px, 0) scale(${clickScale})`;

      // 悬停目标时每帧同步包围盒，滚动/动画位移动态贴合
      if (activeTarget && visible) {
        targetCorners = computeTargetCorners(activeTarget);
      }

      // 包裹强度趋向目标态
      const wantStrength = activeTarget && visible ? 1 : 0;
      strength += (wantStrength - strength) * strengthK;
      if (wantStrength === 1 && strength > 0.995) {
        strength = 1;
        // 完全锁定后归零自转基角，移出目标时从 0° 平滑恢复自转，无 ±180° 跳变
        spinAngle = 0;
      } else if (wantStrength === 0 && strength < 0.005) {
        strength = 0;
      }

      // 空闲自转：reduced-motion 停转；悬停目标时暂停推进，角朝向随 (1 - strength) 回正到 0°
      if (!reduce && !activeTarget && curSpin > 0) {
        spinAngle = (spinAngle + (360 / curSpin) * dt * (1 - strength)) % 360;
      } else if (reduce) {
        spinAngle = 0;
      }

      const rad = (spinAngle * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      const cornerDeg = reduce ? 0 : normalizeSignedDeg(spinAngle) * (1 - strength);

      // 四角插值：空闲旋转刚体 ↔ 目标包围盒（相对光标中心，回正到 0deg）
      for (let i = 0; i < corners.length; i++) {
        const node = corners[i];
        if (!node) continue;
        const ic = idleCenters[i]!;
        const rcx = ic.x * cosA - ic.y * sinA;
        const rcy = ic.x * sinA + ic.y * cosA;

        let cx = rcx;
        let cy = rcy;
        if (targetCorners && strength > 0) {
          const tgt = targetCorners[i]!;
          const tcx = tgt.x - o.x - px + HALF;
          const tcy = tgt.y - o.y - py + HALF;
          cx = rcx + (tcx - rcx) * strength;
          cy = rcy + (tcy - rcy) * strength;
        }
        node.style.transform = `translate3d(${cx - HALF}px, ${cy - HALF}px, 0) rotate(${cornerDeg}deg)`;
      }

      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    const revealAt = (clientX: number, clientY: number) => {
      visible = true;
      visibleRef.current = true;
      root.style.opacity = "1";
      const o = origin();
      mx = clientX;
      my = clientY;
      px = mx - o.x;
      py = my - o.y;
    };

    const onMove = (e: MouseEvent) => {
      if (container && !visible) {
        revealAt(e.clientX, e.clientY);
        return;
      }
      mx = e.clientX;
      my = e.clientY;
    };

    const onOver = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(targetSelector) ?? null;
      // 容器模式：只认容器内部的命中目标，杜绝跨实例抢目标
      const scoped = el && container && !container.contains(el) ? null : el;
      if (scoped === activeTarget) return;
      activeTarget = scoped;
      root.dataset.active = scoped ? "true" : "false";
      if (scoped) {
        // 锁定瞬间将自转角归一化到 [-180, 180)，沿最短角弧平滑回正到 0°
        spinAngle = normalizeSignedDeg(spinAngle);
        targetCorners = computeTargetCorners(scoped);
      }
    };

    const onOut = (e: MouseEvent) => {
      const related = e.relatedTarget as Element | null;
      const next = related?.closest?.(targetSelector) ?? null;
      const nextScoped = next && container && !container.contains(next) ? null : next;
      if (activeTarget && !nextScoped) {
        activeTarget = null;
        root.dataset.active = "false";
        // 保留 targetCorners 让强度回落动画平滑，下次悬停再覆盖
      }
    };

    const onDown = () => {
      clickScale = 0.9;
      if (dot) dot.style.transform = "translate(-50%, -50%) scale(0.7)";
    };
    const onUp = () => {
      clickScale = 1;
      if (dot) dot.style.transform = "translate(-50%, -50%) scale(1)";
    };

    // 容器模式：进入容器现身（贴位到当前指针，避免从旧位置飞入）；离开即隐藏并清目标
    const onEnter = (e: MouseEvent) => {
      revealAt(e.clientX, e.clientY);
    };
    const onLeave = () => {
      visible = false;
      visibleRef.current = false;
      root.style.opacity = "0";
      activeTarget = null;
      clickScale = 1;
      root.dataset.active = "false";
    };

    const onScrollOrResize = () => {
      if (activeTarget) targetCorners = computeTargetCorners(activeTarget);
    };

    // 事件作用域：容器模式全部挂容器（互不干扰多实例），全屏模式挂 window
    const host: HTMLElement | Window = container ?? window;
    host.addEventListener("mousemove", onMove as EventListener);
    host.addEventListener("mouseover", onOver as EventListener, { passive: true });
    host.addEventListener("mouseout", onOut as EventListener, { passive: true });
    host.addEventListener("mousedown", onDown as EventListener);
    host.addEventListener("mouseup", onUp as EventListener);
    if (container) {
      container.addEventListener("mouseenter", onEnter);
      container.addEventListener("mouseleave", onLeave);
    }
    // scroll 用 capture 捕获嵌套滚动容器；目标包围盒按需重算
    window.addEventListener("scroll", onScrollOrResize, { passive: true, capture: true });
    window.addEventListener("resize", onScrollOrResize);

    return () => {
      window.cancelAnimationFrame(raf);
      host.removeEventListener("mousemove", onMove as EventListener);
      host.removeEventListener("mouseover", onOver as EventListener);
      host.removeEventListener("mouseout", onOut as EventListener);
      host.removeEventListener("mousedown", onDown as EventListener);
      host.removeEventListener("mouseup", onUp as EventListener);
      if (container) {
        container.removeEventListener("mouseenter", onEnter);
        container.removeEventListener("mouseleave", onLeave);
      }
      window.removeEventListener("scroll", onScrollOrResize, { capture: true });
      window.removeEventListener("resize", onScrollOrResize);
      restoreCursor?.();
      restorePosition?.();
    };
  }, [targetSelector, hideDefaultCursor, fullScreen, reduce]);

  // 不用 border 简写再清两边（CSS 生成顺序里 border 简写会覆写 border-right/bottom 导致变成封闭小方块），
  // 改为显式只给每角需要的两条相邻边设 3px 描边，构成利落的 L 形准星括号。
  const cornerBase =
    "absolute left-0 top-0 h-3 w-3 will-change-transform [border-color:var(--hulian-tc-color)]";

  const setCorner = (i: number) => (el: HTMLDivElement | null) => {
    if (el) cornersRef.current[i] = el;
  };

  return (
    <div
      ref={rootRef}
      aria-hidden
      data-active="false"
      className={cn(
        "pointer-events-none left-0 top-0 h-0 w-0 will-change-transform",
        fullScreen ? "fixed z-[9999]" : "absolute z-50",
        className,
      )}
      style={
        {
          "--hulian-tc-color": color,
          "--hulian-tc-spin": `${spinDuration}s`,
          // 容器模式初始隐藏（指针进入容器才现身）；用 ref 保持重渲染不覆写可见态
          opacity: fullScreen ? undefined : visibleRef.current ? 1 : 0,
          ...style,
        } as CSSProperties
      }
    >
      {/* 中心圆点 */}
      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full [background:var(--hulian-tc-color)] will-change-transform"
      />
      {/* 四角括号：仅设两条相邻边，构成 L 形准星角 */}
      <div ref={setCorner(0)} className={cn(cornerBase, "border-l-[3px] border-t-[3px]")} />
      <div ref={setCorner(1)} className={cn(cornerBase, "border-r-[3px] border-t-[3px]")} />
      <div ref={setCorner(2)} className={cn(cornerBase, "border-b-[3px] border-r-[3px]")} />
      <div ref={setCorner(3)} className={cn(cornerBase, "border-b-[3px] border-l-[3px]")} />
    </div>
  );
}
