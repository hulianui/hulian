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

function rectInScrollContainer(item: HTMLElement, container: HTMLElement): PillRect | null {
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
  const prevHighlightRef = useRef<PillRect | null>(null);
  const highlightAnimRef = useRef<Animation | null>(null);
  const [highlightRect, setHighlightRect] = useState<PillRect | null>(null);

  // 1. 边角展开 + 25ms 条目交错淡入
  useIsoLayoutEffect(() => {
    const popup = popupNode;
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
        const baseDelay = Math.round(duration * 0.45);
        const limit = Math.min(items.length, MAX_STAGGER_ITEMS);
        for (let i = 0; i < limit; i++) {
          const item = items[i];
          if (typeof item.animate !== "function") continue;
          anims.push(
            item.animate(
              [
                { opacity: 0, transform: "translate3d(0, 4px, 0)" },
                // 结束帧不硬写 opacity: 1，由 WAAPI 隐式取元素底层计算值（如 data-[disabled] 的 0.5），
                // 避免禁用项在交错淡入期间被临时拉亮到 1、动画结束才骤然置灰。
                { transform: "translate3d(0, 0, 0)" },
              ],
              {
                duration: 160,
                delay: baseDelay + i * POPUP_ITEM_STAGGER_MS,
                easing: motionEaseCss.out,
                fill: "backwards",
              },
            ),
          );
        }
      }
    }

    return () => {
      for (const a of anims) a.cancel();
    };
  }, [popupNode, itemSelector]);

  // 2. 监听 data-highlighted 驱动滑动高亮块
  useEffect(() => {
    const popup = popupNode;
    if (!popup || !slidingHighlight || !itemSelector) {
      setHighlightRect(null);
      prevHighlightRef.current = null;
      return;
    }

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
      if (!active) {
        setHighlightRect(null);
        prevHighlightRef.current = null;
        return;
      }
      const next = rectInScrollContainer(active, popup);
      if (!next) return;
      setHighlightRect(next);
    };

    syncHighlight();

    if (typeof MutationObserver === "undefined") return;
    const mo = new MutationObserver(syncHighlight);
    mo.observe(popup, {
      attributes: true,
      attributeFilter: ["data-highlighted"],
      subtree: true,
    });

    return () => {
      mo.disconnect();
      highlightAnimRef.current?.cancel();
      highlightAnimRef.current = null;
    };
  }, [popupNode, slidingHighlight, itemSelector]);

  // 3. 高亮块几何变更 → 纯 transform 垂直滑移
  useIsoLayoutEffect(() => {
    if (!highlightRect || highlightRect.width <= 0 || highlightRect.height <= 0) return;
    const el = highlightElRef.current;
    if (!prevHighlightRef.current || !el) {
      prevHighlightRef.current = highlightRect;
      return;
    }

    const fromRect = resolveVisualRect(el, prevHighlightRef.current, highlightAnimRef.current);
    prevHighlightRef.current = highlightRect;

    highlightAnimRef.current = animatePillFlip(el, fromRect, highlightRect, {
      axis: "vertical",
      compressCrossAxis: false,
      duration: 140,
      prevAnimation: highlightAnimRef.current,
    });
  }, [highlightRect]);

  return {
    popupRef: setPopupNode,
    highlightElRef,
    highlightRect,
    hasSlidingHighlight: Boolean(highlightRect && highlightRect.width > 0),
  };
}
