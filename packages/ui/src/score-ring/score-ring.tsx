import { memo } from "react";
import { cn } from "../lib/cn";
import { resolveTone } from "../lib/tone";
import { resolveGrade, DEFAULT_GRADES } from "./score-ring.grade";
import type { ScoreRingProps } from "./score-ring.types";

// 评分环：带 A-F 等级带的半径仪表盘，区别于线性 Meter/Progress。
// 圆环用 SVG stroke-dasharray + dashoffset 控进度（非 CSS transform，见库 svg-circular-progress-ring 约定）。
// CSS var 颜色须走 style（SVG 属性不解析 var()）。
function ScoreRingImpl({
  value,
  max = 100,
  grades = DEFAULT_GRADES,
  size = 96,
  thickness,
  label,
  showGrade = true,
  decimals,
  suffix,
  formatValue,
  className,
}: ScoreRingProps) {
  // 未显式传 thickness 时随直径等比缩放（默认 size=96 时仍为 8px；小环 40px 为 4px，不再把内径挤扁）
  const resolvedThickness = thickness ?? Math.max(4, Math.round(size / 12));
  const pct = Math.max(0, Math.min(1, value / max));
  const r = Math.max(1, (size - resolvedThickness) / 2);
  const c = 2 * Math.PI * r;
  const grade = resolveGrade(value, grades);
  const toneColor = resolveTone(grade.tone);
  const precision =
    decimals !== undefined && Number.isFinite(decimals) ? Math.max(0, Math.floor(decimals)) : undefined;
  const ariaValueNow = precision !== undefined ? Number(value.toFixed(precision)) : Math.round(value);
  const formattedNumber = precision !== undefined ? value.toFixed(precision) : Math.round(value);

  // 按环内净直径与展示行数自适应字号，保证任意 size（40px~160px）环心文字居中不撞环、不溢出；
  // 默认 size=96、thickness=8（inner=80）时精确对齐原 20px / 12px / 11px 视觉阶梯。
  const inner = Math.max(16, size - resolvedThickness * 2);
  const hasLabel = label !== undefined && label !== null && label !== "";
  const rows = 1 + (showGrade ? 1 : 0) + (hasLabel ? 1 : 0);
  const valueScale = rows === 1 ? 0.36 : rows === 2 ? 0.28 : 0.25;
  const plainText =
    formatValue
      ? ""
      : `${formattedNumber}${typeof suffix === "string" || typeof suffix === "number" ? suffix : ""}`;
  const lenFactor = plainText.length >= 4 ? 0.84 : plainText.length === 3 ? 0.9 : 1;
  const valueFontSize = Math.round(Math.max(10, Math.min(32, inner * valueScale * lenFactor)) * 10) / 10;
  const suffixFontSize = Math.round(Math.max(9, valueFontSize * 0.7) * 10) / 10;
  const gradeFontSize = Math.round(Math.max(9, Math.min(14, inner * 0.15)) * 10) / 10;
  const labelFontSize = Math.round(Math.max(8.5, Math.min(13, inner * 0.1375)) * 10) / 10;
  const rowGapClass = inner < 56 ? "mt-px" : "mt-0.5";

  const renderedValue = formatValue ? (
    formatValue(value)
  ) : suffix !== undefined && suffix !== null ? (
    <>
      {formattedNumber}
      <span className="ml-0.5 font-semibold" style={{ fontSize: suffixFontSize }}>
        {suffix}
      </span>
    </>
  ) : (
    formattedNumber
  );
  const ariaValueText =
    typeof renderedValue === "string"
      ? renderedValue
      : !formatValue && typeof suffix === "string" && suffix.length > 0
        ? `${formattedNumber}${suffix}`
        : undefined;

  return (
    <div
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      role="meter"
      aria-valuenow={ariaValueNow}
      aria-valuetext={ariaValueText}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={resolvedThickness}
          className="stroke-surface-hover"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={resolvedThickness}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ stroke: toneColor }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">
        <div className="min-w-0" style={{ maxWidth: Math.round(inner * 0.88) }}>
          <div
            className="font-bold tabular-nums text-foreground"
            style={{ fontSize: valueFontSize }}
          >
            {renderedValue}
          </div>
          {showGrade && (
            <div
              className={cn(rowGapClass, "truncate font-semibold")}
              style={{ color: toneColor, fontSize: gradeFontSize }}
            >
              {grade.label}
            </div>
          )}
          {hasLabel && (
            <div
              className={cn(rowGapClass, "truncate text-muted-foreground")}
              style={{ fontSize: labelFontSize }}
            >
              {label}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
ScoreRingImpl.displayName = "ScoreRing";

// 评分环成组出现（质检看板一排若干维度），父级一动就整排重算周长/等级/描边几何。
// props 全是原语时 React 无法自己 bailout，只能靠 memo —— 与 Button/Checkbox/Chip 同一处方。
// 环内几何是纯算术（一次三角 + 一次等级查表），memo 一挡就整块不跑，无需再叠 useMemo。
export const ScoreRing = memo(ScoreRingImpl);
ScoreRing.displayName = "ScoreRing";
