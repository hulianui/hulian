"use client";
import { useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { prefersReducedMotion } from "./pill-flip";
import { motionEaseCss } from "./tokens";

export type SheetSide = "bottom" | "top" | "left" | "right";

export interface UseSheetDragDismissOptions {
  side: SheetSide;
  popupRef: RefObject<HTMLElement | null>;
  backdropRef?: RefObject<HTMLElement | null>;
  onDismiss: () => void;
  enabled?: boolean;
}

const ENGAGE_THRESHOLD_PX = 8;
const DISMISS_VELOCITY_PX_MS = 0.5;
const RUBBER_BAND = 0.16;

/** 判断事件目标到面板根之间是否存在还能沿拖拽方向继续滚动的容器，有则让位给滚动。 */
function canScrollFurther(target: EventTarget | null, boundary: HTMLElement | null, side: SheetSide): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== boundary) {
    if (side === "bottom" && node.scrollHeight > node.clientHeight && node.scrollTop > 0) return true;
    if (
      side === "top" &&
      node.scrollHeight > node.clientHeight &&
      node.scrollTop + node.clientHeight < node.scrollHeight - 1
    ) {
      return true;
    }
    if (side === "right" && node.scrollWidth > node.clientWidth && node.scrollLeft > 0) return true;
    if (
      side === "left" &&
      node.scrollWidth > node.clientWidth &&
      node.scrollLeft + node.clientWidth < node.scrollWidth - 1
    ) {
      return true;
    }
    node = node.parentElement;
  }
  return false;
}

function signedOffset(dx: number, dy: number, side: SheetSide): number {
  switch (side) {
    case "bottom":
      return dy;
    case "top":
      return -dy;
    case "right":
      return dx;
    case "left":
      return -dx;
  }
}

function translateFor(offset: number, side: SheetSide): string {
  switch (side) {
    case "bottom":
      return `translate3d(0, ${offset}px, 0)`;
    case "top":
      return `translate3d(0, ${-offset}px, 0)`;
    case "right":
      return `translate3d(${offset}px, 0, 0)`;
    case "left":
      return `translate3d(${-offset}px, 0, 0)`;
  }
}

/**
 * 抽屉 / 动作面板 1:1 手势拖拽关闭 Hook（模式 c + 第 3/4 节）：
 * - 按住面板沿关闭方向拖拽时，关闭过渡并 1:1 跟随（自动避开内部滚动容器与交互控件）；
 * - 同步按位移比例减弱遮罩浓度；
 * - 松手依据释放速度与位移阈值决定关闭（交由 Base UI 原生离场）或平滑弹回原位。
 */
export function useSheetDragDismiss({
  side,
  popupRef,
  backdropRef,
  onDismiss,
  enabled = true,
}: UseSheetDragDismissOptions) {
  const sessionRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastOffset: number;
    lastTime: number;
    velocity: number;
    engaged: boolean;
    savedTransition: string;
  } | null>(null);

  if (!enabled) return {};

  const resetStyles = (animateBack: boolean) => {
    const popup = popupRef.current;
    const backdrop = backdropRef?.current;
    if (popup) {
      const fromTransform = popup.style.transform;
      popup.style.transform = "";
      popup.style.transition = sessionRef.current?.savedTransition ?? "";
      if (
        animateBack &&
        fromTransform &&
        typeof popup.animate === "function" &&
        !prefersReducedMotion()
      ) {
        popup.animate([{ transform: fromTransform }, { transform: "translate3d(0, 0, 0)" }], {
          duration: 240,
          easing: motionEaseCss.drawer,
        });
      }
    }
    if (backdrop) {
      backdrop.style.opacity = "";
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    // 跳过文本输入与范围滑块，避免拖选文字或拖进度条误触发关闭。
    const el = e.target instanceof HTMLElement ? e.target : null;
    if (el?.closest('input, textarea, select, [contenteditable="true"], [role="slider"]')) return;
    if (canScrollFurther(e.target, popupRef.current, side)) return;

    sessionRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastOffset: 0,
      lastTime: performance.now(),
      velocity: 0,
      engaged: false,
      savedTransition: popupRef.current?.style.transition ?? "",
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const s = sessionRef.current;
    if (!s || s.pointerId !== e.pointerId) return;
    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    const raw = signedOffset(dx, dy, side);
    const cross = side === "bottom" || side === "top" ? Math.abs(dx) : Math.abs(dy);

    if (!s.engaged) {
      if (raw < ENGAGE_THRESHOLD_PX || cross > raw * 1.1) return;
      s.engaged = true;
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      if (popupRef.current) popupRef.current.style.transition = "none";
    }

    const offset = raw >= 0 ? raw : raw * RUBBER_BAND;
    const now = performance.now();
    const dt = Math.max(1, now - s.lastTime);
    s.velocity = (offset - s.lastOffset) / dt;
    s.lastOffset = offset;
    s.lastTime = now;

    const popup = popupRef.current;
    if (popup) {
      popup.style.transform = translateFor(Math.round(offset * 100) / 100, side);
    }
    const backdrop = backdropRef?.current;
    if (backdrop && offset > 0) {
      const rect = popup?.getBoundingClientRect();
      const span = Math.max(
        200,
        side === "bottom" || side === "top" ? (rect?.height ?? 320) : (rect?.width ?? 320),
      );
      backdrop.style.opacity = String(Math.max(0.1, Math.round((1 - offset / span) * 100) / 100));
    }
  };

  const finish = (e: ReactPointerEvent<HTMLElement>, canceled: boolean) => {
    const s = sessionRef.current;
    if (!s || s.pointerId !== e.pointerId) return;
    const wasEngaged = s.engaged;
    const offset = s.lastOffset;
    const velocity = s.velocity;

    if (!wasEngaged) {
      sessionRef.current = null;
      return;
    }

    const rect = popupRef.current?.getBoundingClientRect();
    const span =
      side === "bottom" || side === "top" ? (rect?.height ?? 320) : (rect?.width ?? 320);
    const threshold = Math.min(span * 0.3, 120);
    const shouldDismiss = !canceled && (offset >= threshold || (offset >= 36 && velocity >= DISMISS_VELOCITY_PX_MS));

    if (shouldDismiss) {
      if (popupRef.current) popupRef.current.style.transition = s.savedTransition;
      if (backdropRef?.current) backdropRef.current.style.opacity = "";
      sessionRef.current = null;
      onDismiss();
    } else {
      resetStyles(true);
      sessionRef.current = null;
    }
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => finish(e, false),
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => finish(e, true),
  };
}
