"use client";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";
const REDUCED_FADE_MS = 150;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function flipDuration(): number {
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    if (window.matchMedia("(pointer: coarse)").matches) return 380;
  }
  return 280;
}

/**
 * 列表/网格筛选重排 FLIP Hook（模式 d + h）：
 * - 同行/同列留存项：纯 transform 从旧坐标平滑移向新坐标（ease-in-out）；
 * - 跨行/跨列项：禁止斜穿网格，从新行/列首端水平滑入落位；
 * - 新增项：在位移完成 ~45% 后淡入；
 * - ResizeObserver 静默更新基准坐标（窗口缩放/断点切换静态豁免，绝不触发重排动画）；
 * - prefers-reduced-motion: reduce 下移除位移，仅对新项保留 150ms 淡入。
 */
export function useFlipList(containerRef: RefObject<HTMLElement | null>, signature: string) {
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const runningAnimsRef = useRef<Map<HTMLElement, Animation>>(new Map());
  const mountedRef = useRef(false);

  useIsoLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      prevRectsRef.current = new Map();
      return;
    }

    const nodes = Array.from(container.querySelectorAll<HTMLElement>("[data-flip-id]"));
    // 先中止残留动画再采样真实静止终态矩形，确保快速连续打字筛选可即时从新终态重算。
    for (const anim of runningAnimsRef.current.values()) anim.cancel();
    runningAnimsRef.current.clear();

    const nextRects = new Map<string, DOMRect>();
    for (const el of nodes) {
      const id = el.dataset.flipId;
      if (id) nextRects.set(id, el.getBoundingClientRect());
    }

    const prevRects = prevRectsRef.current;
    prevRectsRef.current = nextRects;

    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    const reduced = prefersReducedMotion();
    const duration = flipDuration();

    for (const el of nodes) {
      if (typeof el.animate !== "function") continue;
      const id = el.dataset.flipId;
      if (!id) continue;
      const next = nextRects.get(id);
      if (!next || next.width <= 0 || next.height <= 0) continue;

      const prev = prevRects.get(id);
      if (!prev) {
        const anim = reduced
          ? el.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: REDUCED_FADE_MS,
              easing: "ease-out",
            })
          : el.animate(
              [
                { opacity: 0, transform: "translate3d(0, 8px, 0)", offset: 0 },
                { opacity: 0, transform: "translate3d(0, 8px, 0)", offset: 0.45 },
                { opacity: 1, transform: "translate3d(0, 0, 0)", offset: 1 },
              ],
              { duration, easing: EASE_IN_OUT },
            );
        runningAnimsRef.current.set(el, anim);
        continue;
      }

      if (reduced) continue;

      const dx = Math.round((prev.left - next.left) * 100) / 100;
      const dy = Math.round((prev.top - next.top) * 100) / 100;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;

      // 跨行/跨列位移（两轴均有明显跳变）：禁止斜穿网格，改由新行首端轻移淡入落位。
      const crossRow = Math.abs(dx) > 40 && Math.abs(dy) > 40;
      const anim = crossRow
        ? el.animate(
            [
              {
                opacity: 0,
                transform: `translate3d(${dx > 0 ? -24 : 24}px, 0, 0)`,
                offset: 0,
              },
              {
                opacity: 0.2,
                transform: `translate3d(${dx > 0 ? -18 : 18}px, 0, 0)`,
                offset: 0.35,
              },
              { opacity: 1, transform: "translate3d(0, 0, 0)", offset: 1 },
            ],
            { duration, easing: EASE_IN_OUT },
          )
        : el.animate(
            [
              { transform: `translate3d(${dx}px, ${dy}px, 0)` },
              { transform: "translate3d(0, 0, 0)" },
            ],
            { duration, easing: EASE_IN_OUT },
          );
      runningAnimsRef.current.set(el, anim);
    }
  }, [containerRef, signature]);

  // 静态豁免：容器或视口尺寸改变时只静默刷新坐标快照，不触发任何动画。
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      const nodes = Array.from(container.querySelectorAll<HTMLElement>("[data-flip-id]"));
      const snapshot = new Map<string, DOMRect>();
      for (const el of nodes) {
        const id = el.dataset.flipId;
        if (id) snapshot.set(id, el.getBoundingClientRect());
      }
      prevRectsRef.current = snapshot;
    });
    ro.observe(container);
    return () => {
      ro.disconnect();
      for (const anim of runningAnimsRef.current.values()) anim.cancel();
      runningAnimsRef.current.clear();
    };
  }, [containerRef]);
}
