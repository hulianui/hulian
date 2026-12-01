import { memo } from "react";
import { cn } from "../lib/cn";
import { computeFunnel, trapezoidClipPath } from "./funnel-geometry";
import type { FunnelProps, FunnelStage, FunnelTone } from "./funnel.types";

// 条的填充色吃 token，按 per-stage tone 切换；缺省 brand。
const TONE_BAR: Record<FunnelTone, string> = {
  neutral: "bg-muted-foreground",
  brand: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

// 条上文字（label/value）对应 tone 的前景色，保证对比度。
const TONE_FG: Record<FunnelTone, string> = {
  neutral: "text-foreground",
  brand: "text-primary-foreground",
  success: "text-success-foreground",
  warning: "text-warning-foreground",
  danger: "text-danger-foreground",
};

function pct(ratio: number): string {
  return `${(ratio * 100).toFixed(1)}%`;
}

function conversionText(conversion: number): string {
  return `${(conversion * 100).toFixed(1)}%`;
}

function FunnelImpl<S extends FunnelStage>({
  stages,
  orientation = "vertical",
  shape = "bar",
  scale = "proportional",
  minSize,
  conversionBase = "previous",
  showConversion = true,
  ariaLabel = "漏斗图",
  conversionLabel = "转化",
  renderStage,
  onStageClick,
  className,
}: FunnelProps<S>) {
  const data = computeFunnel(stages, { scale, minSize, conversionBase });
  const clickable = typeof onStageClick === "function";

  if (orientation === "horizontal") {
    return (
      <div
        className={cn("flex items-end gap-2", className)}
        role="list"
        aria-label={ariaLabel}
      >
        {data.map(({ stage, widthRatio, displayRatio, conversion }, i) => {
          const tone = stage.tone ?? "brand";
          const fgClassName = TONE_FG[tone];
          const content = renderStage ? (
            renderStage(stage, { widthRatio, displayRatio, conversion, index: i, tone, fgClassName })
          ) : (
            <>
              <span className="text-sm font-semibold">{stage.value}</span>
              <span className="text-xs opacity-90">{stage.label}</span>
            </>
          );
          return (
            <div key={stage.id} className="flex flex-1 flex-col items-center gap-1.5" role="listitem">
              {showConversion && conversion !== null ? (
                <span className="rounded-full bg-surface-hover px-1.5 py-0.5 text-[length:var(--hl-text-2xs,0.6875rem)] font-medium tabular-nums text-muted-foreground">
                  {conversionText(conversion)}
                </span>
              ) : (
                showConversion && <span className="h-[18px]" aria-hidden />
              )}
              <div className="flex h-40 w-full items-end justify-center">
                {clickable ? (
                  <button
                    type="button"
                    onClick={() => onStageClick?.(stage)}
                    style={{ height: pct(displayRatio) }}
                    className={cn(
                      "flex min-h-7 w-full flex-col items-center justify-center gap-0.5 rounded-[var(--radius)] px-1 transition-opacity hover:opacity-85",
                      TONE_BAR[tone],
                      fgClassName,
                    )}
                  >
                    {content}
                  </button>
                ) : (
                  <div
                    style={{ height: pct(displayRatio) }}
                    className={cn(
                      "flex min-h-7 w-full flex-col items-center justify-center gap-0.5 rounded-[var(--radius)] px-1",
                      TONE_BAR[tone],
                      fgClassName,
                    )}
                  >
                    {content}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const isTrapezoid = shape === "trapezoid";

  // vertical：每级一行，bar 居中按宽度比 / trapezoid 按上下底宽衔接连续梯形；级间显转化率徽标。
  return (
    <div
      className={cn("flex flex-col", isTrapezoid && !showConversion ? "gap-1" : "gap-2", className)}
      role="list"
      aria-label={ariaLabel}
    >
      {data.map(({ stage, widthRatio, displayRatio, bottomRatio, conversion }, i) => {
        const tone = stage.tone ?? "brand";
        const fgClassName = TONE_FG[tone];
        const content = renderStage ? (
          renderStage(stage, { widthRatio, displayRatio, conversion, index: i, tone, fgClassName })
        ) : (
          <>
            <span className="truncate text-sm font-medium">{stage.label}</span>
            <span className="shrink-0 text-sm font-semibold tabular-nums">{stage.value}</span>
          </>
        );
        const safeInnerWidth = pct(Math.min(displayRatio, bottomRatio));
        const bar = isTrapezoid ? (
          clickable ? (
            <button
              type="button"
              onClick={() => onStageClick?.(stage)}
              style={{ clipPath: trapezoidClipPath(displayRatio, bottomRatio) }}
              className={cn(
                "flex w-full justify-center py-2 transition-opacity hover:opacity-85",
                TONE_BAR[tone],
                fgClassName,
              )}
            >
              <span
                style={{ width: safeInnerWidth }}
                className="flex min-w-[4rem] items-center justify-between gap-2 px-3"
              >
                {content}
              </span>
            </button>
          ) : (
            <div
              style={{ clipPath: trapezoidClipPath(displayRatio, bottomRatio) }}
              className={cn("flex w-full justify-center py-2", TONE_BAR[tone], fgClassName)}
            >
              <span
                style={{ width: safeInnerWidth }}
                className="flex min-w-[4rem] items-center justify-between gap-2 px-3"
              >
                {content}
              </span>
            </div>
          )
        ) : clickable ? (
          <button
            type="button"
            onClick={() => onStageClick?.(stage)}
            style={{ width: pct(displayRatio) }}
            className={cn(
              "flex min-w-[4rem] items-center justify-between gap-3 rounded-[var(--radius)] px-3 py-2 transition-opacity hover:opacity-85",
              TONE_BAR[tone],
              fgClassName,
            )}
          >
            {content}
          </button>
        ) : (
          <div
            style={{ width: pct(displayRatio) }}
            className={cn(
              "flex min-w-[4rem] items-center justify-between gap-3 rounded-[var(--radius)] px-3 py-2",
              TONE_BAR[tone],
              fgClassName,
            )}
          >
            {content}
          </div>
        );
        return (
          <div key={stage.id} role="listitem">
            {showConversion && conversion !== null ? (
              <div className="mb-1 flex justify-center">
                <span className="rounded-full bg-surface-hover px-2 py-0.5 text-[length:var(--hl-text-2xs,0.6875rem)] font-medium tabular-nums text-muted-foreground">
                  {conversionLabel} {conversionText(conversion)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-center">{bar}</div>
          </div>
        );
      })}
    </div>
  );
}
FunnelImpl.displayName = "Funnel";

// stages 引用不变时整张漏斗（含 computeFunnel 几何）本可整块跳过，React 却无法自己 bailout ——
// 只能靠 memo，与 Button/Checkbox/Chip 同一处方。几何是纯函数、只在真正重渲染时跑一次，
// memo 已把「白跑」那条路堵死，不再叠 useMemo（stages 变了几何本来就必须重算）。
//
// 泛型组件被 memo 包一层后 React 的类型会把 S 擦成约束上界，这里断言回 FunnelImpl 的签名，
// 保住 `<Funnel<MyStage> …>` 与 renderStage/onStageClick 回调里的 stage 精确类型。
export const Funnel = memo(FunnelImpl) as unknown as typeof FunnelImpl;
Funnel.displayName = "Funnel";
