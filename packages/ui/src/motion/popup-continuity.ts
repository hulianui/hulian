"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animatePillFlip,
  isCoarsePointer,
  prefersReducedMotion,
  resolveVisualRect,
  type PillRect,
} from "./pill-flip";
import { motionEaseCss } from "./tokens";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** 模式 f 条目交错间隔（ms）：严格落在 20–50ms 规范区间（25ms）。 */
export const POPUP_ITEM_STAGGER_MS = 25;
const MAX_STAGGER_ITEMS = 10;
const MAX_STAGGER_LIST_SIZE = 24;

export interface PopupContinuityOptions {
  /** 需要交错淡入与追踪高亮的条目选择器（如 `[role="menuitem"]` / `[role="option"]`）。 */
  itemSelector?: string;
  /** 是否启用跟随 `data-highlighted` 的滑动高亮块。@default false */
  slidingHighlight?: boolean;
}

function layoutRectInContainer(item: HTMLElement, container: HTMLElement): PillRect | null {
  if (item.offsetWidth <= 0 || item.offsetHeight <= 0 || container.offsetWidth <= 0) return null;
  let left = 0;
  let top = 0;
  let cur: HTMLElement | null = item;
  while (cur && cur !== container) {
    left += cur.offsetLeft;
    top += cur.offsetTop;
    const parent = cur.offsetParent as HTMLElement | null;
    if (!parent) return null;
    if (parent !== container) {
      left += parent.clientLeft - parent.scrollLeft;
      top += parent.clientTop - parent.scrollTop;
    }
    cur = parent;
  }
  if (cur !== container) return null;
  return {
    left,
    top,
    width: item.offsetWidth,
    height: item.offsetHeight,
  };
}

function rectInScrollContainer(item: HTMLElement, container: HTMLElement): PillRect | null {
  // 优先走 offsetParent 布局坐标系：完全不受面板展开 scale() 与条目交错 translate3d(0, 4px, 0) 影响。
  // jsdom 等无布局引擎环境（offsetWidth=0）回落到 getBoundingClientRect。
  const layoutRect = layoutRectInContainer(item, container);
  if (layoutRect) return layoutRect;

  const iRect = item.getBoundingClientRect();
  const cRect = container.getBoundingClientRect();
  if (iRect.width <= 0 || iRect.height <= 0 || cRect.width <= 0 || cRect.height <= 0) return null;
  // 面板展开期间存在 scale 变换，折回容器未缩放坐标系避免首帧高亮块偏小/偏移
  const rawScaleX = container.offsetWidth > 0 ? cRect.width / container.offsetWidth : 1;
  const rawScaleY = container.offsetHeight > 0 ? cRect.height / container.offsetHeight : 1;
  const scaleX = rawScaleX > 0 ? rawScaleX : 1;
  const scaleY = rawScaleY > 0 ? rawScaleY : 1;
  return {
    left: (iRect.left - cRect.left) / scaleX + container.scrollLeft - container.clientLeft,
    top: (iRect.top - cRect.top) / scaleY + container.scrollTop - container.clientTop,
    width: iRect.width / scaleX,
    height: iRect.height / scaleY,
  };
}

function rectsClose(a: PillRect, b: PillRect): boolean {
  return (
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

interface HighlightState {
  rect: PillRect;
  target: HTMLElement;
}

/**
 * 控件面板连续性增强 Hook（模式 f）：
 * 1. 面板挂载时自 Base UI `--transform-origin` 边角以 drawer 曲线平滑展开（桌面 260ms / 移动 380ms）；
 * 2. 展开过半后，对前 10 个可见条目按 25ms 间隔依次轻移淡入（超长/虚拟列表跳过防尾项滞后）；
 * 3. 可选监听 `data-highlighted` 变更，在滚动容器内驱动单一滑动高亮块随指针与键盘平滑移动；
 * 4. `prefers-reduced-motion: reduce` 下跳过位移与交错，保留 Base UI 原生淡入淡出。
 */
export function usePopupContinuity({
  itemSelector,
  slidingHighlight = false,
}: PopupContinuityOptions = {}) {
  const [popupNode, setPopupNode] = useState<HTMLElement | null>(null);
  const highlightElRef = useRef<HTMLSpanElement | null>(null);
  const prevHighlightRef = useRef<HighlightState | null>(null);
  const highlightAnimRef = useRef<Animation | null>(null);
  const highlightAnimKindRef = useRef<"enter" | "flip" | null>(null);
  const openAtRef = useRef(0);
  const staggerDelayMapRef = useRef<WeakMap<HTMLElement, number>>(new WeakMap());
  const [highlight, setHighlight] = useState<HighlightState | null>(null);

  // 1. 边角展开 + 25ms 条目交错淡入
  useIsoLayoutEffect(() => {
    const popup = popupNode;
    const staggerDelays = new WeakMap<HTMLElement, number>();
    staggerDelayMapRef.current = staggerDelays;
    openAtRef.current = typeof performance !== "undefined" ? performance.now() : 0;

    if (!popup || typeof popup.animate !== "function" || prefersReducedMotion()) return;

    const anims: Animation[] = [];
    const duration = isCoarsePointer() ? 380 : 260;

    anims.push(
      popup.animate(
        [
          { transform: "scale(0.92)", opacity: 0 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration, easing: motionEaseCss.drawer },
      ),
    );

    if (itemSelector) {
      const items = Array.from(popup.querySelectorAll<HTMLElement>(itemSelector));
      if (items.length > 0 && items.length <= MAX_STAGGER_LIST_SIZE) {
        // 面板刚展开即衔接首项淡入，避免首段空窗期把高亮块/分组标题先露出来；
        // 同时为超过 MAX_STAGGER_ITEMS 的尾项套用封顶延迟，避免底部条目未受动画控制而抢先于顶部出现。
        const baseDelay = Math.round(duration * 0.15);
        const openingUpward = popup.getAttribute("data-side") === "top";
        const enterOffsetY = openingUpward ? 4 : -4;
        const animatedGroupLabels = new Set<HTMLElement>();

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (typeof item.animate !== "function") continue;
          const step = Math.min(i, MAX_STAGGER_ITEMS);
          const delay = baseDelay + step * POPUP_ITEM_STAGGER_MS;
          staggerDelays.set(item, delay);

          // 分组标题与其首个选项同频入场，避免底部 group label 先于上方选项冒出来
          const group = item.closest<HTMLElement>('[role="group"]');
          if (group && popup.contains(group)) {
            const labelId = group.getAttribute("aria-labelledby");
            const candidateLabel = labelId ? popup.ownerDocument.getElementById(labelId) : null;
            const groupLabel = candidateLabel && popup.contains(candidateLabel) ? candidateLabel : null;
            if (
              groupLabel &&
              !animatedGroupLabels.has(groupLabel) &&
              typeof groupLabel.animate === "function"
            ) {
              animatedGroupLabels.add(groupLabel);
              anims.push(
                groupLabel.animate(
                  [
                    { opacity: 0, transform: `translate3d(0, ${enterOffsetY}px, 0)` },
                    { transform: "translate3d(0, 0, 0)" },
                  ],
                  {
                    duration: 160,
                    delay,
                    easing: motionEaseCss.out,
                    fill: "backwards",
                  },
                ),
              );
            }
          }

          anims.push(
            item.animate(
              [
                { opacity: 0, transform: `translate3d(0, ${enterOffsetY}px, 0)` },
                // 结束帧不硬写 opacity: 1，由 WAAPI 隐式取元素底层计算值（如 data-[disabled] 的 0.5），
                // 避免禁用项在交错淡入期间被临时拉亮到 1、动画结束才骤然置灰。
                { transform: "translate3d(0, 0, 0)" },
              ],
              {
                duration: 160,
                delay,
                easing: motionEaseCss.out,
                fill: "backwards",
              },
            ),
          );
        }
      }
    }

    return () => {
      staggerDelayMapRef.current = new WeakMap();
      for (const a of anims) a.cancel();
    };
  }, [popupNode, itemSelector]);

  // 2. 监听 data-highlighted 变更及面板/条目尺寸变化（如首次打开 --anchor-width 异步落位）
  useEffect(() => {
    const popup = popupNode;
    if (!popup || !slidingHighlight || !itemSelector) {
      setHighlight(null);
      prevHighlightRef.current = null;
      return;
    }

    let observedActive: HTMLElement | null = null;
    let ro: ResizeObserver | null = null;

    const syncHighlight = () => {
      // itemSelector 可能是逗号分隔的多选择器（如 Menu 的 menuitem / menuitemcheckbox / menuitemradio），
      // 不能直接拼 `${itemSelector}[data-highlighted]`（只会把属性选择器挂到最后一段，导致前几段无条件命中首项）。
      let active: HTMLElement | null = null;
      for (const candidate of popup.querySelectorAll<HTMLElement>("[data-highlighted]")) {
        if (candidate.matches(itemSelector)) {
          active = candidate;
          break;
        }
      }
      if (ro && observedActive !== active) {
        if (observedActive) ro.unobserve(observedActive);
        if (active) ro.observe(active);
        observedActive = active;
      }
      if (!active) {
        setHighlight(null);
        prevHighlightRef.current = null;
        return;
      }
      const next = rectInScrollContainer(active, popup);
      if (!next) return;
      setHighlight((prev) =>
        prev && prev.target === active && rectsClose(prev.rect, next)
          ? prev
          : { rect: next, target: active },
      );
    };

    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(syncHighlight);
      ro.observe(popup);
    }

    syncHighlight();

    const mo =
      typeof MutationObserver !== "undefined" ? new MutationObserver(syncHighlight) : null;
    mo?.observe(popup, {
      attributes: true,
      attributeFilter: ["data-highlighted"],
      subtree: true,
    });

    return () => {
      mo?.disconnect();
      ro?.disconnect();
      highlightAnimRef.current?.cancel();
      highlightAnimRef.current = null;
      highlightAnimKindRef.current = null;
    };
  }, [popupNode, slidingHighlight, itemSelector]);

  // 3. 高亮块几何变更 → 纯 transform 垂直滑移
  useIsoLayoutEffect(() => {
    if (!highlight || highlight.rect.width <= 0 || highlight.rect.height <= 0) return;
    const el = highlightElRef.current;
    const prev = prevHighlightRef.current;
    prevHighlightRef.current = highlight;
    if (!el) return;

    if (!prev) {
      // 首次挂出高亮块时，若目标选项仍在交错入场延迟内，同步延迟淡入，
      // 避免底部/中间的选中高亮块在顶部选项出现前先单独闪现。
      const targetDelay = staggerDelayMapRef.current.get(highlight.target);
      if (targetDelay != null && !prefersReducedMotion() && typeof el.animate === "function") {
        const elapsed =
          typeof performance !== "undefined" ? performance.now() - openAtRef.current : 0;
        const remainingDelay = Math.max(0, Math.round(targetDelay - elapsed));
        if (remainingDelay > 0) {
          highlightAnimRef.current?.cancel();
          highlightAnimKindRef.current = "enter";
          highlightAnimRef.current = el.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 160,
            delay: remainingDelay,
            easing: motionEaseCss.out,
            fill: "backwards",
          });
        }
      }
      return;
    }

    // 同一高亮项仅因容器/条目尺寸重排（如首次打开 --anchor-width 异步撑宽）更新几何时直接吸附，
    // 避免播放横向拉伸动画，同时保留首帧入场淡入不被提前打断。
    if (prev.target === highlight.target) {
      if (highlightAnimKindRef.current === "flip") {
        highlightAnimRef.current?.cancel();
        highlightAnimRef.current = null;
        highlightAnimKindRef.current = null;
      }
      return;
    }

    const fromRect = resolveVisualRect(el, prev.rect, highlightAnimRef.current);

    highlightAnimKindRef.current = "flip";
    highlightAnimRef.current = animatePillFlip(el, fromRect, highlight.rect, {
      axis: "vertical",
      compressCrossAxis: false,
      duration: 140,
      prevAnimation: highlightAnimRef.current,
    });
  }, [highlight]);

  const highlightRect = highlight?.rect ?? null;

  return {
    popupRef: setPopupNode,
    highlightElRef,
    highlightRect,
    hasSlidingHighlight: Boolean(highlightRect && highlightRect.width > 0),
  };
}
