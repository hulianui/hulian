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
  thickness = 8,
  label,
  showGrade = true,
  decimals,
  suffix,
  formatValue,
  className,
}: ScoreRingProps) {
  const pct = Math.max(0, Math.min(1, value / max));
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const grade = resolveGrade(value, grades);
  const toneColor = resolveTone(grade.tone);
  const precision =
    decimals !== undefined && Number.isFinite(decimals) ? Math.max(0, Math.floor(decimals)) : undefined;
  const ariaValueNow = precision !== undefined ? Number(value.toFixed(precision)) : Math.round(value);
  const formattedNumber = precision !== undefined ? value.toFixed(precision) : Math.round(value);
  const renderedValue = formatValue ? (
    formatValue(value)
  ) : suffix !== undefined && suffix !== null ? (
    <>
      {formattedNumber}
      <span className="ml-0.5 text-sm font-semibold">{suffix}</span>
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
      className={cn("relative inline-grid place-items-center", className)}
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
          strokeWidth={thickness}
          className="stroke-surface-hover"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ stroke: toneColor }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">
        <div>
          <div className="text-xl font-bold tabular-nums text-foreground">{renderedValue}</div>
          {showGrade && (
            <div className="mt-0.5 text-xs font-semibold" style={{ color: toneColor }}>
              {grade.label}
            </div>
          )}
          {label && <div className="mt-0.5 text-[length:var(--hl-text-2xs,0.6875rem)] text-muted-foreground">{label}</div>}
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
