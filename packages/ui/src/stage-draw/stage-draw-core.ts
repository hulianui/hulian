import type {
  StageDrawPoint,
  StageDrawRect,
  StageDrawStroke,
} from "./stage-draw.types";

let strokeSequence = 0;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * 将屏幕指针坐标归一化到 [0, 1] × [0, 1]，确保缩放或改分辨率后笔迹与底层内容保持相对位置一致。
 */
export function normalizePoint(
  clientX: number,
  clientY: number,
  rect: StageDrawRect,
  pressure?: number,
): StageDrawPoint {
  const x =
    rect.width > 0 && Number.isFinite(rect.width)
      ? clamp01((clientX - rect.left) / rect.width)
      : 0;
  const y =
    rect.height > 0 && Number.isFinite(rect.height)
      ? clamp01((clientY - rect.top) / rect.height)
      : 0;

  if (pressure !== undefined && Number.isFinite(pressure)) {
    return { x, y, pressure: clamp01(pressure) };
  }
  return { x, y };
}

/**
 * 将归一化点列转换为平滑的 SVG Path `d` 字符串：
 * - 0 点：空串
 * - 1 点：极短线段（配合 round linecap 渲染圆点）
 * - 2 点：直线段
 * - 3+ 点：中点二次贝塞尔曲线（C1 切线连续）
 */
export function strokeToSvgPath(
  points: readonly StageDrawPoint[],
  width: number,
  height: number,
): string {
  if (
    points.length === 0 ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return "";
  }

  const sx = (p: StageDrawPoint) => round2(p.x * width);
  const sy = (p: StageDrawPoint) => round2(p.y * height);

  const first = points[0];
  const x0 = sx(first);
  const y0 = sy(first);

  if (points.length === 1) {
    return `M ${x0} ${y0} L ${round2(x0 + 0.01)} ${y0}`;
  }

  if (points.length === 2) {
    const second = points[1];
    return `M ${x0} ${y0} L ${sx(second)} ${sy(second)}`;
  }

  const parts: string[] = [`M ${x0} ${y0}`];

  for (let i = 1; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const cx = sx(curr);
    const cy = sy(curr);
    const mx = round2((cx + sx(next)) / 2);
    const my = round2((cy + sy(next)) / 2);
    parts.push(`Q ${cx} ${cy} ${mx} ${my}`);
  }

  const last = points[points.length - 1];
  parts.push(`L ${sx(last)} ${sy(last)}`);
  return parts.join(" ");
}

function pointToSegmentDistanceSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    const rx = px - ax;
    const ry = py - ay;
    return rx * rx + ry * ry;
  }
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  const rx = px - projX;
  const ry = py - projY;
  return rx * rx + ry * ry;
}

/**
 * 命中检测：判断归一化指针点是否落在笔迹折线的 `threshold` 半径内（供橡皮擦工具使用）。
 */
export function hitTestStroke(
  stroke: Pick<StageDrawStroke, "points">,
  point: StageDrawPoint,
  threshold: number,
): boolean {
  const { points } = stroke;
  if (points.length === 0 || !Number.isFinite(threshold) || threshold < 0) {
    return false;
  }

  const limitSq = threshold * threshold;
  if (points.length === 1) {
    const dx = point.x - points[0].x;
    const dy = point.y - points[0].y;
    return dx * dx + dy * dy <= limitSq;
  }

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (pointToSegmentDistanceSq(point.x, point.y, a.x, a.y, b.x, b.y) <= limitSq) {
      return true;
    }
  }
  return false;
}

/**
 * 过滤掉超过 `decayMs` 衰减时长的激光尾迹点。
 */
export function pruneLaserPoints<T extends { t: number }>(
  points: readonly T[],
  now: number,
  decayMs: number,
): T[] {
  if (points.length === 0 || !Number.isFinite(decayMs) || decayMs <= 0) {
    return [];
  }
  return points.filter((p) => now - p.t <= decayMs);
}

/**
 * 生成单调唯一的笔迹 ID。
 */
export function createStrokeId(): string {
  strokeSequence += 1;
  const suffix = Math.random().toString(36).slice(2, 7);
  return `sd-${strokeSequence}-${suffix}`;
}
