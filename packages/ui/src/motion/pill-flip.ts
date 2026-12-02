import { motionEaseCss } from "./tokens";

export interface PillRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type PillInputSource = "pointer" | "keyboard" | "programmatic";

export interface PillFlipOptions {
  /** 主运动轴；缺省按位移较大的轴自动判定。 */
  axis?: "horizontal" | "vertical";
  /** 是否在伸展峰值压缩交叉轴（胶囊为 true，2px 细下划线为 false）。@default true */
  compressCrossAxis?: boolean;
  /** 交叉轴压缩比（默认 0.85 = 压缩约 15%）。@default 0.85 */
  compression?: number;
  /** 触发来源：键盘触发缩短时长。 */
  inputSource?: PillInputSource;
  /** 显式时长覆写（毫秒）。 */
  duration?: number;
  /** 瞬态滑块模式（如 TabBar：移动期间可见，落位后回归透明以保持静止画面与原态一致）。 */
  transientFade?: boolean;
}

/** 手机端胶囊时长（ms）：落在 400–450ms 规范区间。 */
export const PILL_DURATION_MOBILE = 420;
/** 桌面端胶囊时长（ms）：取手机端的 2/3。 */
export const PILL_DURATION_DESKTOP = 280;
/** 键盘触发时长（ms）：在桌面端基础上进一步缩短。 */
export const PILL_DURATION_KEYBOARD = 190;
/** 减弱动态效果时的纯淡入淡出时长（ms）。 */
export const REDUCED_FADE_DURATION = 150;

const LEADING_PROGRESS = 0.82;
const TRAILING_PROGRESS = 0.24;
const MID_OFFSET = 0.38;
const MAX_STRETCH_RATIO = 1.65;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCoarsePointer(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export function resolvePillDuration(inputSource: PillInputSource = "pointer"): number {
  if (inputSource === "keyboard") return PILL_DURATION_KEYBOARD;
  return isCoarsePointer() ? PILL_DURATION_MOBILE : PILL_DURATION_DESKTOP;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/** 解析元素当前计算出的 2D/3D 变换矩阵，提取平移与缩放分量。 */
export function parseTransformMatrix(
  transform: string | null | undefined,
): { tx: number; ty: number; sx: number; sy: number } | null {
  if (!transform || transform === "none") return null;

  const m2d = /^matrix\(([^)]+)\)$/.exec(transform.trim());
  if (m2d) {
    const p = m2d[1].split(",").map((s) => Number.parseFloat(s.trim()));
    if (p.length === 6 && p.every(Number.isFinite)) {
      return { sx: p[0], sy: p[3], tx: p[4], ty: p[5] };
    }
  }

  const m3d = /^matrix3d\(([^)]+)\)$/.exec(transform.trim());
  if (m3d) {
    const p = m3d[1].split(",").map((s) => Number.parseFloat(s.trim()));
    if (p.length === 16 && p.every(Number.isFinite)) {
      return { sx: p[0], sy: p[5], tx: p[12], ty: p[13] };
    }
  }

  return null;
}

/**
 * 中途打断接管：若上一段 WAAPI 动画仍在运行，将当前帧的矩阵叠回旧的静止目标矩形，
 * 还原此刻肉眼看到的真实矩形，作为新动画的 0% 起点（绝不跳回终点再重跑）。
 */
export function resolveVisualRect(
  el: HTMLElement | null,
  restingRect: PillRect,
  runningAnim: Animation | null,
): PillRect {
  if (!el || !runningAnim || runningAnim.playState !== "running") return restingRect;
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return restingRect;
  }
  const parsed = parseTransformMatrix(window.getComputedStyle(el).transform);
  if (!parsed) return restingRect;

  const cx = restingRect.left + restingRect.width / 2 + parsed.tx;
  const cy = restingRect.top + restingRect.height / 2 + parsed.ty;
  const width = Math.max(1, restingRect.width * Math.abs(parsed.sx));
  const height = Math.max(1, restingRect.height * Math.abs(parsed.sy));
  return {
    left: cx - width / 2,
    top: cy - height / 2,
    width,
    height,
  };
}

/** 计算相对于终态矩形 `to`（以默认中心点 50% 50% 为变换原点）的合成层 transform 字符串。 */
function rectToTransform(rect: PillRect, to: PillRect): string {
  const fromCx = rect.left + rect.width / 2;
  const fromCy = rect.top + rect.height / 2;
  const toCx = to.left + to.width / 2;
  const toCy = to.top + to.height / 2;
  const tx = round(fromCx - toCx);
  const ty = round(fromCy - toCy);
  const sx = round(rect.width / to.width);
  const sy = round(rect.height / to.height);
  return `translate3d(${tx}px, ${ty}px, 0) scale(${sx}, ${sy})`;
}

/**
 * 计算共享选中胶囊的三段 FLIP 关键帧：
 * - 0%：精确重合起点矩形；
 * - 38%：前缘先走、后缘跟进，胶囊沿主轴伸展（上限 1.65× 防圆角失真），交叉轴压缩约 15%；
 * - 100%：精确归零至终态，交接回静止元素零跳变。
 */
export function computePillKeyframes(
  from: PillRect,
  to: PillRect,
  options?: Pick<PillFlipOptions, "axis" | "compressCrossAxis" | "compression" | "transientFade">,
): Keyframe[] | null {
  if (from.width <= 0 || from.height <= 0 || to.width <= 0 || to.height <= 0) return null;

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const dw = Math.abs(to.width - from.width);
  const dh = Math.abs(to.height - from.height);
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && dw < 0.5 && dh < 0.5) return null;

  const axis = options?.axis ?? (Math.abs(dy) > Math.abs(dx) ? "vertical" : "horizontal");
  const compressCrossAxis = options?.compressCrossAxis ?? true;
  const compression = options?.compression ?? 0.85;
  const transientFade = options?.transientFade ?? false;

  let midRect: PillRect;
  if (axis === "horizontal") {
    const movingRight = dx >= 0;
    const fromRight = from.left + from.width;
    const toRight = to.left + to.width;
    const maxSpan = Math.max(from.width, to.width) * MAX_STRETCH_RATIO;
    const minSpan = Math.min(from.width, to.width);

    let midLeft: number;
    let midRight: number;
    if (movingRight) {
      midRight = lerp(fromRight, toRight, LEADING_PROGRESS);
      midLeft = lerp(from.left, to.left, TRAILING_PROGRESS);
      if (midRight - midLeft > maxSpan) midLeft = midRight - maxSpan;
      if (midRight - midLeft < minSpan) midLeft = midRight - minSpan;
    } else {
      midLeft = lerp(from.left, to.left, LEADING_PROGRESS);
      midRight = lerp(fromRight, toRight, TRAILING_PROGRESS);
      if (midRight - midLeft > maxSpan) midRight = midLeft + maxSpan;
      if (midRight - midLeft < minSpan) midRight = midLeft + minSpan;
    }

    const baseHeight = lerp(from.height, to.height, 0.5);
    const midHeight = compressCrossAxis ? baseHeight * compression : baseHeight;
    const midCy = lerp(from.top + from.height / 2, to.top + to.height / 2, 0.5);
    midRect = {
      left: midLeft,
      top: midCy - midHeight / 2,
      width: Math.max(1, midRight - midLeft),
      height: Math.max(1, midHeight),
    };
  } else {
    const movingDown = dy >= 0;
    const fromBottom = from.top + from.height;
    const toBottom = to.top + to.height;
    const maxSpan = Math.max(from.height, to.height) * MAX_STRETCH_RATIO;
    const minSpan = Math.min(from.height, to.height);

    let midTop: number;
    let midBottom: number;
    if (movingDown) {
      midBottom = lerp(fromBottom, toBottom, LEADING_PROGRESS);
      midTop = lerp(from.top, to.top, TRAILING_PROGRESS);
      if (midBottom - midTop > maxSpan) midTop = midBottom - maxSpan;
      if (midBottom - midTop < minSpan) midTop = midBottom - minSpan;
    } else {
      midTop = lerp(from.top, to.top, LEADING_PROGRESS);
      midBottom = lerp(fromBottom, toBottom, TRAILING_PROGRESS);
      if (midBottom - midTop > maxSpan) midBottom = midTop + maxSpan;
      if (midBottom - midTop < minSpan) midBottom = midTop + minSpan;
    }

    const baseWidth = lerp(from.width, to.width, 0.5);
    const midWidth = compressCrossAxis ? baseWidth * compression : baseWidth;
    const midCx = lerp(from.left + from.width / 2, to.left + to.width / 2, 0.5);
    midRect = {
      left: midCx - midWidth / 2,
      top: midTop,
      width: Math.max(1, midWidth),
      height: Math.max(1, midBottom - midTop),
    };
  }

  const startTransform = rectToTransform(from, to);
  const midTransform = rectToTransform(midRect, to);
  const endTransform = "translate3d(0px, 0px, 0) scale(1, 1)";

  if (transientFade) {
    return [
      { transform: startTransform, opacity: 0.45, offset: 0 },
      { transform: midTransform, opacity: 1, offset: MID_OFFSET },
      { transform: endTransform, opacity: 0.75, offset: 0.78 },
      { transform: endTransform, opacity: 0, offset: 1 },
    ];
  }

  return [
    { transform: startTransform, offset: 0 },
    { transform: midTransform, offset: MID_OFFSET },
    { transform: endTransform, offset: 1 },
  ];
}

/** 对胶囊指示器播放纯 transform 的 FLIP WAAPI 动画；支持打断、减弱动效与 jsdom 安全降级。 */
export function animatePillFlip(
  el: HTMLElement | null,
  from: PillRect,
  to: PillRect,
  options?: PillFlipOptions & { prevAnimation?: Animation | null },
): Animation | null {
  options?.prevAnimation?.cancel();
  if (!el || typeof el.animate !== "function") return null;
  if (prefersReducedMotion()) return null;

  const keyframes = computePillKeyframes(from, to, options);
  if (!keyframes) return null;

  const duration = options?.duration ?? resolvePillDuration(options?.inputSource);
  return el.animate(keyframes, {
    duration,
    easing: motionEaseCss.drawer,
  });
}

/**
 * 标签内容同侧进入过渡：新面板从所选标签一侧轻微滑入并后段淡入；
 * 减弱动态效果下移除位移，仅保留 ~150ms 淡入。
 */
export function animatePanelEnter(
  el: HTMLElement | null,
  direction: -1 | 0 | 1,
  options?: {
    orientation?: "horizontal" | "vertical";
    inputSource?: PillInputSource;
    prevAnimation?: Animation | null;
  },
): Animation | null {
  options?.prevAnimation?.cancel();
  if (!el || typeof el.animate !== "function" || direction === 0) return null;

  if (prefersReducedMotion()) {
    return el.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: REDUCED_FADE_DURATION,
      easing: "ease-out",
    });
  }

  const distance = 14 * direction;
  const startTransform =
    options?.orientation === "vertical"
      ? `translate3d(0, ${distance}px, 0)`
      : `translate3d(${distance}px, 0, 0)`;
  const midTransform =
    options?.orientation === "vertical"
      ? `translate3d(0, ${round(distance * 0.45)}px, 0)`
      : `translate3d(${round(distance * 0.45)}px, 0, 0)`;

  return el.animate(
    [
      { opacity: 0, transform: startTransform, offset: 0 },
      { opacity: 0.15, transform: midTransform, offset: 0.35 },
      { opacity: 1, transform: "translate3d(0, 0, 0)", offset: 1 },
    ],
    {
      duration: resolvePillDuration(options?.inputSource),
      easing: motionEaseCss.drawer,
    },
  );
}
