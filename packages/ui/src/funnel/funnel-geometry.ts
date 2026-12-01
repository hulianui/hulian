import type { FunnelConversionBase, FunnelScale, FunnelStage } from "./funnel.types";

export interface ComputeFunnelOptions {
  /** 缩放口径：proportional（默认）或 uniform。 */
  scale?: FunnelScale;
  /** 视觉最小宽度/高度比例下限（0–1）。 */
  minSize?: number;
  /** 转化率基准：previous（默认）或 first。 */
  conversionBase?: FunnelConversionBase;
}

export interface FunnelDatum<S extends FunnelStage = FunnelStage> {
  /** 原始阶段数据（透传全部字段，含 tone / 自定义字段）。 */
  stage: S;
  /** 真实宽度（vertical）/ 高度（horizontal）比例 = value / max；max=0 时为 0（不除零）。 */
  widthRatio: number;
  /** 实际视觉比例（叠加 `scale` 与 `minSize` 后）。 */
  displayRatio: number;
  /** 梯形下底视觉比例（用于 `shape="trapezoid"` 的 clip-path 衔接）。 */
  bottomRatio: number;
  /** 转化率（按 `conversionBase` 计算；首级或分母为 0 时为 null）。 */
  conversion: number | null;
}

const DEFAULT_UNIFORM_MIN_SIZE = 0.36;

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

/** 根据上下底宽度比例生成居中梯形的 CSS `clip-path: polygon(...)`。 */
export function trapezoidClipPath(topRatio: number, bottomRatio: number): string {
  const topInset = ((1 - clamp01(topRatio)) / 2) * 100;
  const bottomInset = ((1 - clamp01(bottomRatio)) / 2) * 100;
  const f = (v: number) => `${v.toFixed(2)}%`;
  return `polygon(${f(topInset)} 0%, ${f(100 - topInset)} 0%, ${f(100 - bottomInset)} 100%, ${f(bottomInset)} 100%)`;
}

/**
 * 漏斗几何纯函数：把阶段列表算成每级的宽度比、视觉比例与转化率。
 *
 * - widthRatio = value / max（max 为所有 value 的最大值；max=0 时全部 0，不除零）。
 * - displayRatio：
 *   - `scale="proportional"`：`minSize` 未传时等于 `widthRatio`，传入时取 `max(minSize, widthRatio)`；
 *   - `scale="uniform"`：按层级从 1 线性收窄到 `minSize`（默认 0.36）。
 * - 首级 conversion = null。
 * - `conversionBase="previous"`：value[i] / value[i-1]；`"first"`：value[i] / value[0]；分母为 0 时 null。
 */
export function computeFunnel<S extends FunnelStage>(
  stages: S[],
  options: ComputeFunnelOptions = {},
): FunnelDatum<S>[] {
  const { scale = "proportional", minSize, conversionBase = "previous" } = options;
  const max = stages.reduce((m, s) => (s.value > m ? s.value : m), 0);
  const n = stages.length;
  const uniformFloor = clamp01(minSize ?? DEFAULT_UNIFORM_MIN_SIZE);
  const proportionalFloor = minSize !== undefined ? clamp01(minSize) : undefined;

  const displayRatios = stages.map((stage, i) => {
    const raw = max === 0 ? 0 : stage.value / max;
    if (scale === "uniform") {
      if (n <= 1) return 1;
      return 1 - (i / (n - 1)) * (1 - uniformFloor);
    }
    return proportionalFloor !== undefined ? Math.max(proportionalFloor, raw) : raw;
  });

  return stages.map((stage, i) => {
    const widthRatio = max === 0 ? 0 : stage.value / max;
    const displayRatio = displayRatios[i];
    let bottomRatio: number;
    if (i < n - 1) {
      bottomRatio = displayRatios[i + 1];
    } else if (scale === "uniform") {
      const step = n > 1 ? (1 - uniformFloor) / (n - 1) : 0.16;
      bottomRatio = Math.max(0.18, displayRatio - step * 0.5);
    } else {
      const floor = proportionalFloor ?? 0.16;
      bottomRatio = Math.max(floor, displayRatio * 0.85);
    }

    let conversion: number | null = null;
    if (i > 0) {
      const base = conversionBase === "first" ? stages[0].value : stages[i - 1].value;
      conversion = base === 0 ? null : stage.value / base;
    }
    return { stage, widthRatio, displayRatio, bottomRatio, conversion };
  });
}
