"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { specBySlug } from "../lib/registry";
import { useLazyMount } from "./use-lazy-mount";

const BOX_H = 132;
const PAD_X = 12;
const PAD_Y = 8;
/**
 * 桌面文档槽参考宽（与详情页 ExamplesSection 预览区实测宽度一致：max-w-6xl 扣目录与内边距 ≈ 860px）。
 * 大组件示例（Layout / AdminLayout / FitScreen / PreviewSandbox / ProTable / @container 组件等）
 * 都按这个宽度编写：如果直接塞进 ~300px 的缩略图卡里，要么被压成竖条、要么 @container /
 * ResizeObserver / w-full 坍缩成 0px 细线。
 */
const DESKTOP_STAGE_W = 860;
const MIN_SCALE = 0.18;
/** 极高组件兜底顶部裁切时的缩放上限：宽骨架按满宽铺开（~0.35x），窄长件也能露出足够多的顶部结构。 */
const TOP_CROP_MAX_SCALE = 0.42;

type StageLayout = {
  /** null = 贴合宿主内宽（小控件与单行横条保持 1:1）；数字 = 切到桌面文档槽宽后再等比缩放。 */
  stageW: number | null;
  scale: number;
  alignTop: boolean;
};

const INITIAL_LAYOUT: StageLayout = { stageW: null, scale: 1, alignTop: false };

function readAppliedScale(el: HTMLElement): number {
  const transform = getComputedStyle(el).transform;
  if (!transform || transform === "none") return 1;
  const match = transform.match(/matrix\(([^,]+)/);
  const parsed = match ? Number.parseFloat(match[1]) : 1;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function collectVisibleRects(parent: Element, out: DOMRect[]) {
  for (const child of Array.from(parent.children)) {
    const tag = child.tagName;
    if (tag === "STYLE" || tag === "SCRIPT") continue;
    const style = getComputedStyle(child);
    if (style.display === "none") continue;
    if (style.display === "contents") {
      collectVisibleRects(child, out);
      continue;
    }
    const rect = child.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) out.push(rect);
  }
}

/**
 * 量取舞台里**真实内容**的未缩放宽高（而非舞台自身的 860px 容器宽）：
 *   - 固定宽的小件（Button / Switch / ScrollArea）只按其自身边界算缩放，不会被 860px 舞台误缩小；
 *   - 撑满容器的大件（Layout / FitScreen / PreviewSandbox / ProForm）在舞台里拿到真实桌面宽度再缩。
 */
function measureStageContent(stage: HTMLElement): { width: number; height: number } {
  const applied = readAppliedScale(stage);
  const rects: DOMRect[] = [];
  collectVisibleRects(stage, rects);

  let width = 0;
  let height = 0;
  if (rects.length > 0) {
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    for (const r of rects) {
      if (r.left < minX) minX = r.left;
      if (r.right > maxX) maxX = r.right;
      if (r.top < minY) minY = r.top;
      if (r.bottom > maxY) maxY = r.bottom;
    }
    width = (maxX - minX) / applied;
    height = (maxY - minY) / applied;
  }

  // 横向溢出兜底（如宽表格未设 overflow-hidden），以及 jsdom 无真实 rect 时的回退
  if (stage.scrollWidth > stage.clientWidth + 1) {
    width = Math.max(width, stage.scrollWidth);
  }
  if (stage.scrollHeight > stage.clientHeight + 1) {
    height = Math.max(height, stage.scrollHeight);
  }
  if (width === 0 && height === 0) {
    width = stage.scrollWidth;
    height = stage.scrollHeight;
  }
  return { width, height };
}

/**
 * 组件画廊卡片上的活预览 —— 直接复用该组件 showcase 的第一个示例（examples[0]），
 * 也就是文档页「基础用法」那一段，保证画廊看到的和点进去看到的是同一个东西。
 *
 * **两档舞台 + 自适应缩放**：
 *   1. 默认舞台宽 = 宿主内宽（而非 shrink-to-fit flex 子项），避免 `w-full` / `@container` /
 *      `ResizeObserver` 组件坍缩到 0px，同时让 Button / Banner / Navbar 等小件保持 1:1 清晰；
 *   2. 一旦内容高度超过预览槽（说明本来就必须缩放），舞台自动扩到 860px 桌面文档槽宽再量一次
 *      （useLayoutEffect 同步完成，首帧不闪），让 Layout / AdminLayout / FitScreen / Masonry
 *      按真实桌面比例展开后等比缩进卡片；
 *   3. 极高组件触底（缩放后仍高于预览槽）时切顶部对齐，露出组件头部而不是居中把上下都裁掉。
 *
 * pointer-events-none + aria-hidden + inert：纯视觉。卡片自己的链接负责导航与无障碍名字，
 * 预览里的按钮/输入框不该抢焦点，也不该在读屏里念第二遍。
 */
export function ComponentThumbnail({ slug }: { slug: string }) {
  const { ref: hostRef, mounted } = useLazyMount<HTMLDivElement>();
  const stageRef = useRef<HTMLDivElement>(null);
  const desktopLatchRef = useRef(false);
  const [layout, setLayout] = useState<StageLayout>(INITIAL_LAYOUT);
  const spec = specBySlug[slug];
  const example = spec?.examples?.[0];

  // slug 变化时重置桌面宽锁存（单向锁存防窄/宽临界点反复震荡）
  useLayoutEffect(() => {
    desktopLatchRef.current = false;
    setLayout(INITIAL_LAYOUT);
  }, [slug]);

  useLayoutEffect(() => {
    const host = hostRef.current;
    const stage = stageRef.current;
    if (!host || !stage) return; // 未挂载 → stageRef 为空，保持初始态

    const measure = () => {
      const availW = Math.max(0, host.clientWidth - PAD_X * 2);
      const availH = Math.max(0, host.clientHeight - PAD_Y * 2);
      // 尺寸未就绪(首帧)→ 等 ResizeObserver，别把 scale 算成 0 闪一下空白
      if (!availW || !availH) return;

      const { width: contentW, height: contentH } = measureStageContent(stage);
      if (!contentW && !contentH) return;

      // 高度超出预览槽 → 必然需要缩放；先把舞台扩到桌面宽，让大骨架按真实比例布局后再量
      if (!desktopLatchRef.current && contentH > availH + 1) {
        desktopLatchRef.current = true;
        setLayout((prev) =>
          prev.stageW === DESKTOP_STAGE_W ? prev : { ...prev, stageW: DESKTOP_STAGE_W },
        );
        return;
      }

      const stageW = desktopLatchRef.current ? DESKTOP_STAGE_W : null;
      const needW = contentW / availW;
      const needH = contentH / availH;
      const need = Math.max(needW, needH);

      let nextScale: number;
      let nextAlignTop = false;
      if (need <= 1) {
        nextScale = 1;
      } else if (1 / need >= MIN_SCALE) {
        nextScale = 1 / need;
      } else {
        // 极高组件：按全高硬塞会缩成低于 0.18 的糊点，改为保宽顶对齐裁切，露出清晰顶部
        const fitWidthScale = contentW > 0 ? availW / contentW : MIN_SCALE;
        nextScale = Math.max(MIN_SCALE, Math.min(TOP_CROP_MAX_SCALE, fitWidthScale));
        nextAlignTop = contentH * nextScale > availH + 2;
      }

      setLayout((prev) => {
        if (
          prev.stageW === stageW &&
          prev.alignTop === nextAlignTop &&
          Math.abs(prev.scale - nextScale) < 0.005
        ) {
          return prev;
        }
        return { stageW, scale: nextScale, alignTop: nextAlignTop };
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [mounted, hostRef, layout.stageW]);

  return (
    <div
      ref={hostRef}
      data-component-thumbnail={slug}
      data-mounted={mounted ? "" : undefined}
      className={
        layout.alignTop
          ? "pointer-events-none flex w-full items-start justify-center overflow-hidden bg-bg pt-2"
          : "pointer-events-none flex w-full items-center justify-center overflow-hidden bg-bg"
      }
      style={{ height: BOX_H }}
      aria-hidden
      inert
    >
      {mounted && example ? (
        <div
          ref={stageRef}
          className="relative flex shrink-0 flex-wrap items-center justify-center gap-2"
          style={{
            width: layout.stageW ?? `calc(100% - ${PAD_X * 2}px)`,
            transform: `scale(${layout.scale})`,
            transformOrigin: layout.alignTop ? "top center" : "center center",
          }}
        >
          {example.render()}
        </div>
      ) : (
        // 占位与已挂载态同底色，滚动时不闪异色。不做骨架动画——它自己也是个动效。
        <div className="size-full bg-surface/30" />
      )}
    </div>
  );
}
