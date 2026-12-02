import React from "react";
import { ceil4, snap4 } from "../core/geometry";
import { DiagramFrame } from "../core/primitives";
import { seriesColor } from "../core/tokens";
import type { DiagramCommonProps } from "../types";

// ─── 33. Bar & Dumbbell Chart ─────────────────────────────────────────────────
export interface BarDatum {
  label: string;
  value: number;
  /** Optional second value for dumbbell comparison */
  compareValue?: number;
  focal?: boolean;
}

export interface BarDiagramProps extends DiagramCommonProps {
  data: BarDatum[];
  variantMode?: "vertical" | "horizontal" | "dumbbell";
  unit?: string;
}

export function BarDiagram({
  data,
  variantMode = "vertical",
  unit = "",
  ...frameProps
}: BarDiagramProps): React.JSX.Element {
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.value, d.compareValue ?? 0]),
  );

  if (variantMode === "horizontal" || variantMode === "dumbbell") {
    const rowH = 38;
    const labelW = 140;
    const totalW = 720;
    const plotW = totalW - labelW - 88;
    const totalH = ceil4(52 + data.length * rowH + 24);
    return (
      <DiagramFrame
        {...frameProps}
        defaultEyebrow={variantMode === "dumbbell" ? "DUMBBELL CHART · HULIAN" : "BAR CHART · HULIAN"}
        contentWidth={totalW}
        contentHeight={totalH}
      >
        {({ tokens }) => (
          <>
            {data.map((d, idx) => {
              const y = 36 + idx * rowH;
              const x1 = labelW + (d.value / maxVal) * plotW;
              const x2 =
                typeof d.compareValue === "number"
                  ? labelW + (d.compareValue / maxVal) * plotW
                  : labelW;
              return (
                <g key={d.label}>
                  <text x={labelW - 12} y={y + 18} fill={tokens.ink} fontSize={11} fontFamily={tokens.fontSans} textAnchor="end">
                    {d.label}
                  </text>
                  {variantMode === "dumbbell" ? (
                    <>
                      <line
                        x1={Math.min(x1, x2)}
                        y1={y + 14}
                        x2={Math.max(x1, x2)}
                        y2={y + 14}
                        stroke={tokens.muted}
                        strokeWidth={2}
                      />
                      <circle cx={x2} cy={y + 14} r={5} fill={tokens.surface} stroke={tokens.muted} strokeWidth={1.8} />
                      <circle cx={x1} cy={y + 14} r={6} fill={d.focal ? tokens.accent : tokens.ink} />
                    </>
                  ) : (
                    <rect
                      x={labelW}
                      y={y + 4}
                      width={Math.max(4, x1 - labelW)}
                      height={20}
                      rx={3}
                      fill={d.focal ? tokens.accent : tokens.muted}
                      fillOpacity={d.focal ? 0.92 : 0.72}
                    />
                  )}
                  <text
                    x={Math.max(x1, x2) + 10}
                    y={y + 18}
                    fill={d.focal ? tokens.accent : tokens.muted}
                    fontSize={10}
                    fontFamily={tokens.fontMono}
                  >
                    {d.value}
                    {unit}
                  </text>
                </g>
              );
            })}
          </>
        )}
      </DiagramFrame>
    );
  }

  const totalW = ceil4(Math.max(520, 100 + data.length * 80));
  const totalH = 340;
  const padL = 56;
  const padB = 56;
  const padT = 36;
  const plotW = totalW - padL - 36;
  const plotH = totalH - padT - padB;
  const slotW = plotW / Math.max(1, data.length);
  const barW = Math.min(44, Math.max(18, slotW * 0.56));

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="BAR CHART · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          <line x1={padL} y1={padT + plotH} x2={totalW - 36} y2={padT + plotH} stroke={tokens.ruleSolid} />
          {data.map((d, idx) => {
            const h = (d.value / maxVal) * plotH;
            const x = padL + idx * slotW + (slotW - barW) / 2;
            const y = padT + plotH - h;
            return (
              <g key={d.label}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={Math.max(2, h)}
                  rx={3}
                  fill={d.focal ? tokens.accent : tokens.muted}
                  fillOpacity={d.focal ? 0.92 : 0.72}
                />
                <text x={x + barW / 2} y={y - 6} fill={d.focal ? tokens.accent : tokens.muted} fontSize={9} fontFamily={tokens.fontMono} textAnchor="middle">
                  {d.value}
                  {unit}
                </text>
                <text x={x + barW / 2} y={padT + plotH + 20} fill={tokens.ink} fontSize={10} fontFamily={tokens.fontSans} textAnchor="middle">
                  {d.label}
                </text>
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 34. Line Chart (Line / Slopegraph / Ridgeline / Streamgraph / Bump) ──────
export interface LineSeriesItem {
  id: string;
  label: string;
  values: number[];
  focal?: boolean;
}

export interface LineDiagramProps extends DiagramCommonProps {
  labels: string[];
  series: LineSeriesItem[];
  variantMode?: "line" | "slopegraph" | "ridgeline" | "streamgraph" | "bump";
}

export function LineDiagram({
  labels,
  series,
  variantMode = "line",
  ...frameProps
}: LineDiagramProps): React.JSX.Element {
  const totalW = 760;
  const totalH = variantMode === "ridgeline" ? ceil4(80 + series.length * 56) : 360;
  const padL = 64;
  const padR = 112;
  const padT = 36;
  const padB = 48;
  const plotW = totalW - padL - padR;
  const plotH = totalH - padT - padB;

  const allVals = series.flatMap((s) => s.values);
  const minVal = variantMode === "bump" ? 1 : Math.min(0, ...allVals);
  const maxVal = Math.max(minVal + 1, ...allVals);
  const xAt = (i: number) =>
    labels.length <= 1 ? padL + plotW / 2 : padL + (i / (labels.length - 1)) * plotW;
  const yAt = (v: number) => {
    const ratio = (v - minVal) / (maxVal - minVal);
    return variantMode === "bump"
      ? padT + ratio * plotH // Rank 1 at top
      : padT + (1 - ratio) * plotH;
  };

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow={`${variantMode.toUpperCase()} CHART · HULIAN`}
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={tokens.ruleSolid} />
          {labels.map((lbl, idx) => (
            <text
              key={`${lbl}-${idx}`}
              x={xAt(idx)}
              y={padT + plotH + 22}
              fill={tokens.muted}
              fontSize={9}
              fontFamily={tokens.fontMono}
              textAnchor="middle"
            >
              {lbl}
            </text>
          ))}

          {series.map((s, sIdx) => {
            const color = s.focal ? tokens.accent : seriesColor(sIdx, tokens);
            const baseline =
              variantMode === "ridgeline" ? padT + (sIdx + 1) * 48 : padT + plotH;
            const pts = s.values.map((v, i) => ({
              x: xAt(i),
              y:
                variantMode === "ridgeline"
                  ? baseline - (v / Math.max(1, maxVal)) * 38
                  : yAt(v),
            }));
            const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
            const areaD =
              pts.length > 1
                ? `M ${pts[0]!.x} ${baseline} ` +
                  pts.map((p) => `L ${p.x} ${p.y}`).join(" ") +
                  ` L ${pts[pts.length - 1]!.x} ${baseline} Z`
                : "";
            const last = pts[pts.length - 1];
            return (
              <g key={s.id}>
                {variantMode === "ridgeline" || variantMode === "streamgraph" ? (
                  <path d={areaD} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={1.6} />
                ) : (
                  <polyline fill="none" stroke={color} strokeWidth={s.focal ? 2.4 : 1.6} points={poly} />
                )}
                {pts.map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r={s.focal ? 4 : 3} fill={color} />
                ))}
                {last ? (
                  <text
                    x={last.x + 10}
                    y={last.y + 4}
                    fill={color}
                    fontSize={10}
                    fontWeight={s.focal ? 600 : 500}
                    fontFamily={tokens.fontSans}
                  >
                    {s.label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 35. Radar / Spider Chart ─────────────────────────────────────────────────
export interface RadarSeriesItem {
  id: string;
  label: string;
  values: number[];
  focal?: boolean;
}

export interface RadarDiagramProps extends DiagramCommonProps {
  axes: string[];
  series: RadarSeriesItem[];
  maxValue?: number;
}

export function RadarDiagram({
  axes,
  series,
  maxValue = 100,
  ...frameProps
}: RadarDiagramProps): React.JSX.Element {
  const totalW = 620;
  const totalH = 440;
  const cx = totalW / 2;
  const cy = totalH / 2 + 4;
  const radius = 142;
  const n = Math.max(3, axes.length);

  const ptAt = (idx: number, val: number) => {
    const angle = -Math.PI / 2 + (idx / n) * Math.PI * 2;
    const r = (Math.max(0, Math.min(maxValue, val)) / maxValue) * radius;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
  };

  const defaultLegend =
    frameProps.legend ??
    (series.length > 1
      ? series.map((s) => ({
          label: s.label,
          tone: (s.focal ? "focal" : "default") as "focal" | "default",
          shape: "box" as const,
        }))
      : undefined);

  return (
    <DiagramFrame
      {...frameProps}
      legend={defaultLegend}
      defaultEyebrow="RADAR / SPIDER · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {[0.25, 0.5, 0.75, 1].map((ring) => (
            <g key={ring}>
              <polygon
                points={axes
                  .map((_, i) => {
                    const p = ptAt(i, maxValue * ring);
                    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  })
                  .join(" ")}
                fill="none"
                stroke={tokens.rule}
                strokeWidth={1}
              />
              <text
                x={cx + 4}
                y={cy - radius * ring + 3}
                fill={tokens.soft}
                fontSize={8}
                fontFamily={tokens.fontMono}
              >
                {Math.round(maxValue * ring)}
              </text>
            </g>
          ))}

          {axes.map((axis, i) => {
            const angle = -Math.PI / 2 + (i / n) * Math.PI * 2;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const outer = ptAt(i, maxValue);
            const lx = cx + cos * (radius + 22);
            const ly = cy + sin * (radius + 22);
            const anchor = Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end";
            const dy = sin < -0.5 ? -2 : sin > 0.5 ? 10 : 4;
            return (
              <g key={axis}>
                <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke={tokens.rule} />
                <text
                  x={lx}
                  y={ly + dy}
                  fill={tokens.ink}
                  fontSize={10.5}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                  textAnchor={anchor}
                >
                  {axis}
                </text>
              </g>
            );
          })}

          {series.map((s, sIdx) => {
            const color = s.focal ? tokens.accent : seriesColor(sIdx, tokens);
            const poly = axes
              .map((_, i) => {
                const p = ptAt(i, s.values[i] ?? 0);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(" ");
            return (
              <polygon
                key={s.id}
                points={poly}
                fill={color}
                fillOpacity={s.focal ? 0.22 : 0.14}
                stroke={color}
                strokeWidth={s.focal ? 2 : 1.5}
              />
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 36. Waterfall Chart ──────────────────────────────────────────────────────
export interface WaterfallStep {
  label: string;
  delta: number;
  kind?: "total" | "delta";
}

export interface WaterfallDiagramProps extends DiagramCommonProps {
  steps: WaterfallStep[];
  unit?: string;
}

export function WaterfallDiagram({
  steps,
  unit = "",
  ...frameProps
}: WaterfallDiagramProps): React.JSX.Element {
  const totalW = ceil4(Math.max(580, 108 + steps.length * 96));
  const totalH = 368;
  const padL = 60;
  const padT = 44;
  const padB = 56;
  const plotW = totalW - padL - 36;
  const plotH = totalH - padT - padB;

  let running = 0;
  const bars = steps.map((s, idx) => {
    const isTotal = s.kind === "total" || idx === 0 || idx === steps.length - 1;
    if (idx === 0) {
      running = s.delta;
      return { ...s, start: 0, end: running, isTotal: true };
    }
    if (isTotal) {
      return { ...s, start: 0, end: running, isTotal: true };
    }
    const start = running;
    running += s.delta;
    return { ...s, start, end: running, isTotal: false };
  });

  const vals = bars.flatMap((b) => [b.start, b.end, 0]);
  const minV = Math.min(...vals);
  const maxV = Math.max(minV + 1, ...vals) * 1.08;
  const yOf = (v: number) => padT + ((maxV - v) / (maxV - minV)) * plotH;
  const slotW = plotW / Math.max(1, bars.length);
  const barW = Math.min(54, slotW * 0.58);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(minV + (maxV - minV) * r));

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="WATERFALL BRIDGE · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {ticks.map((t, i) => (
            <g key={i}>
              <line x1={padL} y1={yOf(t)} x2={totalW - 36} y2={yOf(t)} stroke={tokens.rule} strokeDasharray={t === 0 ? undefined : "3,4"} />
              <text x={padL - 8} y={yOf(t) + 3} fill={tokens.soft} fontSize={8.5} fontFamily={tokens.fontMono} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          <line x1={padL} y1={yOf(0)} x2={totalW - 36} y2={yOf(0)} stroke={tokens.ruleSolid} strokeWidth={1.1} />
          {bars.map((b, idx) => {
            const x = padL + idx * slotW + (slotW - barW) / 2;
            const yTop = yOf(Math.max(b.start, b.end));
            const yBot = yOf(Math.min(b.start, b.end));
            const fill = b.isTotal
              ? tokens.paper2
              : b.delta >= 0
                ? tokens.successTint
                : tokens.accentTint;
            const stroke = b.isTotal
              ? tokens.ink
              : b.delta >= 0
                ? tokens.success
                : tokens.accent;
            const prev = idx > 0 ? bars[idx - 1] : null;
            return (
              <g key={`${b.label}-${idx}`}>
                {prev ? (
                  <line
                    x1={padL + (idx - 1) * slotW + (slotW + barW) / 2}
                    y1={yOf(prev.end)}
                    x2={x}
                    y2={yOf(prev.end)}
                    stroke={tokens.muted}
                    strokeWidth={0.9}
                    strokeDasharray="3,3"
                  />
                ) : null}
                <rect
                  x={x}
                  y={yTop}
                  width={barW}
                  height={Math.max(3, yBot - yTop)}
                  rx={2}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={b.isTotal ? 1.2 : 1.3}
                />
                <text x={x + barW / 2} y={yTop - 7} fill={stroke} fontSize={9.5} fontWeight={600} fontFamily={tokens.fontMono} textAnchor="middle">
                  {b.isTotal ? b.end : b.delta > 0 ? `+${b.delta}` : b.delta}
                  {unit}
                </text>
                <text x={x + barW / 2} y={padT + plotH + 22} fill={tokens.ink} fontSize={10} fontFamily={tokens.fontSans} textAnchor="middle">
                  {b.label}
                </text>
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 37. Scatter Plot (Scatter / Bubble / Beeswarm / Boxplot) ─────────────────
export interface ScatterPoint {
  id: string;
  label?: string;
  x: number;
  y: number;
  size?: number;
  group?: string;
  focal?: boolean;
}

export interface BoxPlotGroup {
  label: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  focal?: boolean;
}

export interface ScatterDiagramProps extends DiagramCommonProps {
  variantMode?: "scatter" | "bubble" | "beeswarm" | "boxplot";
  points?: ScatterPoint[];
  boxGroups?: BoxPlotGroup[];
  xLabel?: string;
  yLabel?: string;
}

export function ScatterDiagram({
  variantMode = "scatter",
  points = [],
  boxGroups = [],
  xLabel = "X",
  yLabel = "Y",
  ...frameProps
}: ScatterDiagramProps): React.JSX.Element {
  const totalW = 680;
  const totalH = 400;
  const padL = 68;
  const padR = 52;
  const padT = 36;
  const padB = 52;
  const plotW = totalW - padL - padR;
  const plotH = totalH - padT - padB;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow={`${variantMode.toUpperCase()} PLOT · HULIAN`}
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => {
        if (variantMode === "boxplot" && boxGroups.length > 0) {
          const allV = boxGroups.flatMap((g) => [g.min, g.max]);
          const minV = Math.min(...allV);
          const maxV = Math.max(minV + 1, ...allV);
          const yOf = (v: number) => padT + ((maxV - v) / (maxV - minV)) * plotH;
          const slotW = plotW / boxGroups.length;
          return (
            <>
              <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={tokens.ruleSolid} />
              {boxGroups.map((g, idx) => {
                const cx = padL + idx * slotW + slotW / 2;
                const bw = Math.min(44, slotW * 0.45);
                const stroke = g.focal ? tokens.accent : tokens.ink;
                return (
                  <g key={g.label}>
                    <line x1={cx} y1={yOf(g.min)} x2={cx} y2={yOf(g.max)} stroke={stroke} strokeWidth={1.2} />
                    <line x1={cx - 10} y1={yOf(g.min)} x2={cx + 10} y2={yOf(g.min)} stroke={stroke} />
                    <line x1={cx - 10} y1={yOf(g.max)} x2={cx + 10} y2={yOf(g.max)} stroke={stroke} />
                    <rect
                      x={cx - bw / 2}
                      y={yOf(g.q3)}
                      width={bw}
                      height={Math.max(4, yOf(g.q1) - yOf(g.q3))}
                      rx={3}
                      fill={g.focal ? tokens.accentTint : tokens.surface}
                      stroke={stroke}
                      strokeWidth={1.4}
                    />
                    <line x1={cx - bw / 2} y1={yOf(g.median)} x2={cx + bw / 2} y2={yOf(g.median)} stroke={stroke} strokeWidth={2} />
                    <text x={cx} y={padT + plotH + 22} fill={tokens.ink} fontSize={10} fontFamily={tokens.fontSans} textAnchor="middle">
                      {g.label}
                    </text>
                  </g>
                );
              })}
            </>
          );
        }

        const xs = points.map((p) => p.x);
        const ys = points.map((p) => p.y);
        const minX = Math.min(0, ...xs);
        const maxX = Math.max(minX + 1, ...xs);
        const minY = Math.min(0, ...ys);
        const maxY = Math.max(minY + 1, ...ys);
        const groups = [...new Set(points.map((p) => p.group ?? "default"))];

        return (
          <>
            {[0.25, 0.5, 0.75, 1].map((ratio) => {
              const gy = padT + (1 - ratio) * plotH;
              const gx = padL + ratio * plotW;
              return (
                <g key={ratio}>
                  <line x1={padL} y1={gy} x2={padL + plotW} y2={gy} stroke={tokens.rule} strokeDasharray="3,4" />
                  <line x1={gx} y1={padT} x2={gx} y2={padT + plotH} stroke={tokens.rule} strokeDasharray="3,4" />
                </g>
              );
            })}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={tokens.ruleSolid} />
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={tokens.ruleSolid} />
            <text x={padL + plotW / 2} y={padT + plotH + 34} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontMono} textAnchor="middle">
              {xLabel.toUpperCase()}
            </text>
            <text
              x={18}
              y={padT + plotH / 2}
              fill={tokens.muted}
              fontSize={9}
              fontFamily={tokens.fontMono}
              textAnchor="middle"
              transform={`rotate(-90 18 ${padT + plotH / 2})`}
            >
              {yLabel.toUpperCase()}
            </text>
            {points.map((p, idx) => {
              const cx = padL + ((p.x - minX) / (maxX - minX)) * plotW;
              const cy =
                variantMode === "beeswarm"
                  ? padT + plotH / 2 + ((idx % 5) - 2) * 14
                  : padT + ((maxY - p.y) / (maxY - minY)) * plotH;
              const r =
                variantMode === "bubble" ? Math.max(5, Math.min(24, (p.size ?? 10) * 0.4)) : 5;
              const gIdx = groups.indexOf(p.group ?? "default");
              const color = p.focal ? tokens.accent : seriesColor(gIdx, tokens);
              const flipLeft = cx > padL + plotW * 0.78;
              return (
                <g key={p.id}>
                  <circle cx={cx} cy={cy} r={r} fill={color} fillOpacity={0.7} stroke={color} strokeWidth={1.2} />
                  {p.label ? (
                    <text
                      x={flipLeft ? cx - r - 6 : cx + r + 6}
                      y={cy + 3}
                      fill={tokens.ink}
                      fontSize={9.5}
                      fontWeight={500}
                      fontFamily={tokens.fontSans}
                      textAnchor={flipLeft ? "end" : "start"}
                    >
                      {p.label}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </>
        );
      }}
    </DiagramFrame>
  );
}

// ─── 38. Polar / Radial Lollipop Chart ────────────────────────────────────────
export interface PolarDatum {
  label: string;
  value: number;
  focal?: boolean;
}

export interface PolarDiagramProps extends DiagramCommonProps {
  data: PolarDatum[];
  maxValue?: number;
}

export function PolarDiagram({
  data,
  maxValue,
  ...frameProps
}: PolarDiagramProps): React.JSX.Element {
  const totalW = 520;
  const totalH = 440;
  const cx = totalW / 2;
  const cy = totalH / 2;
  const maxR = 148;
  const ceiling = maxValue ?? Math.max(1, ...data.map((d) => d.value));

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="POLAR / RADIAL LOLLIPOP · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {[0.25, 0.5, 0.75, 1].map((r) => (
            <g key={r}>
              <circle cx={cx} cy={cy} r={maxR * r} fill="none" stroke={tokens.ruleSolid} strokeOpacity={r === 1 ? 0.8 : 0.45} strokeWidth={r === 1 ? 1.1 : 0.9} />
              <text x={cx + 4} y={cy - maxR * r + 3} fill={tokens.soft} fontSize={8} fontFamily={tokens.fontMono}>
                {Math.round(ceiling * r)}
              </text>
            </g>
          ))}
          {data.map((d, idx) => {
            const angle = -Math.PI / 2 + (idx / Math.max(1, data.length)) * Math.PI * 2;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const len = (d.value / ceiling) * maxR;
            const x = cx + cos * len;
            const y = cy + sin * len;
            const ox = cx + cos * maxR;
            const oy = cy + sin * maxR;
            const lx = cx + cos * (maxR + 24);
            const ly = cy + sin * (maxR + 24);
            const color = d.focal ? tokens.accent : tokens.link;
            return (
              <g key={d.label}>
                <line x1={cx} y1={cy} x2={ox} y2={oy} stroke={tokens.rule} strokeWidth={0.8} />
                <line x1={cx} y1={cy} x2={x} y2={y} stroke={color} strokeWidth={d.focal ? 2.4 : 1.8} />
                <circle cx={x} cy={y} r={d.focal ? 5.5 : 4.5} fill={d.focal ? color : tokens.surface} stroke={color} strokeWidth={1.8} />
                <text x={lx} y={ly + 1} fill={tokens.ink} fontSize={9.5} fontWeight={600} fontFamily={tokens.fontMono} textAnchor="middle">
                  {d.label}
                </text>
                <text x={lx} y={ly + 12} fill={d.focal ? tokens.accent : tokens.muted} fontSize={8} fontFamily={tokens.fontMono} textAnchor="middle">
                  {d.value}
                </text>
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r={3} fill={tokens.ink} />
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 39. Unit Grid (100-unit Waffle) ──────────────────────────────────────────
export interface UnitGridSegment {
  label: string;
  count: number;
  focal?: boolean;
}

export interface UnitGridDiagramProps extends DiagramCommonProps {
  segments: UnitGridSegment[];
  totalUnits?: number;
}

export function UnitGridDiagram({
  segments,
  totalUnits = 100,
  ...frameProps
}: UnitGridDiagramProps): React.JSX.Element {
  const cols = 10;
  const rows = Math.ceil(totalUnits / cols);
  const cell = 24;
  const gap = 6;
  const gridW = cols * (cell + gap);
  const gridH = rows * (cell + gap);
  const totalW = ceil4(gridW + 240);
  const totalH = ceil4(Math.max(280, gridH + 56));

  const flatColors: Array<{ segIdx: number; focal: boolean }> = [];
  segments.forEach((s, segIdx) => {
    for (let k = 0; k < s.count && flatColors.length < totalUnits; k++) {
      flatColors.push({ segIdx, focal: Boolean(s.focal) });
    }
  });

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow={`UNIT GRID · ${totalUnits} UNITS`}
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {Array.from({ length: totalUnits }, (_, idx) => {
            const r = Math.floor(idx / cols);
            const c = idx % cols;
            const entry = flatColors[idx];
            const fill = !entry
              ? tokens.paper2
              : entry.focal
                ? tokens.accent
                : seriesColor(entry.segIdx, tokens);
            return (
              <rect
                key={idx}
                x={32 + c * (cell + gap)}
                y={28 + r * (cell + gap)}
                width={cell}
                height={cell}
                rx={4}
                fill={fill}
                stroke={tokens.rule}
              />
            );
          })}

          {segments.map((s, idx) => {
            const x = 48 + gridW;
            const y = 44 + idx * 36;
            const color = s.focal ? tokens.accent : seriesColor(idx, tokens);
            return (
              <g key={s.label}>
                <rect x={x} y={y - 10} width={14} height={14} rx={3} fill={color} />
                <text x={x + 22} y={y + 1} fill={tokens.ink} fontSize={12} fontWeight={600} fontFamily={tokens.fontSans}>
                  {s.label}
                </text>
                <text x={x + 22} y={y + 15} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontMono}>
                  {s.count} / {totalUnits} ({Math.round((s.count / totalUnits) * 100)}%)
                </text>
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 40. Venn Diagram (2 or 3 Sets) ───────────────────────────────────────────
export interface VennSetItem {
  id: string;
  label: string;
  items?: string[];
  focal?: boolean;
}

export interface VennDiagramProps extends DiagramCommonProps {
  sets: VennSetItem[];
  intersectionLabel?: string;
}

export function VennDiagram({
  sets,
  intersectionLabel,
  ...frameProps
}: VennDiagramProps): React.JSX.Element {
  const totalW = 640;
  const totalH = 380;
  const three = sets.length >= 3;
  const centers = three
    ? [
        { x: 256, y: 156 },
        { x: 384, y: 156 },
        { x: 320, y: 244 },
      ]
    : [
        { x: 244, y: 192 },
        { x: 396, y: 192 },
      ];
  const r = three ? 104 : 124;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="VENN DIAGRAM · SET OVERLAP"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {sets.slice(0, 3).map((s, idx) => {
            const c = centers[idx]!;
            const color = s.focal ? tokens.accent : seriesColor(idx, tokens);
            return (
              <g key={s.id}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={r}
                  fill={color}
                  fillOpacity={0.14}
                  stroke={color}
                  strokeWidth={1.6}
                />
                <text
                  x={c.x + (idx === 0 ? -36 : idx === 1 ? 36 : 0)}
                  y={c.y + (idx === 2 ? 48 : -24)}
                  fill={tokens.ink}
                  fontSize={12}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                  textAnchor="middle"
                >
                  {s.label}
                </text>
              </g>
            );
          })}
          {intersectionLabel ? (
            <text
              x={320}
              y={three ? 196 : 196}
              fill={tokens.accent}
              fontSize={11}
              fontWeight={600}
              fontFamily={tokens.fontMono}
              textAnchor="middle"
            >
              {intersectionLabel}
            </text>
          ) : null}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 41. Loop / Flywheel Diagram ──────────────────────────────────────────────
export interface LoopStepItem {
  id: string;
  label: string;
  sublabel?: string;
  focal?: boolean;
}

export interface LoopDiagramProps extends DiagramCommonProps {
  hubLabel: string;
  hubSublabel?: string;
  steps: LoopStepItem[];
}

export function LoopDiagram({
  hubLabel,
  hubSublabel,
  steps,
  ...frameProps
}: LoopDiagramProps): React.JSX.Element {
  const totalW = 680;
  const totalH = 480;
  const cx = totalW / 2;
  const cy = totalH / 2;
  const orbitR = 166;
  const n = Math.max(3, steps.length);
  const hubW = ceil4(Math.max(128, hubLabel.length * 7.5 + 28));
  const hubH = hubSublabel ? 56 : 44;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="LOOP / FLYWHEEL · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          {/* Orbit guide circle */}
          <circle cx={cx} cy={cy} r={orbitR} fill="none" stroke={tokens.ruleSolid} strokeWidth={1.4} strokeDasharray="5,4" />

          {/* Center hub (editorial rounded card sized to hubLabel so text never overflows) */}
          <rect
            x={cx - hubW / 2}
            y={cy - hubH / 2}
            width={hubW}
            height={hubH}
            rx={10}
            fill={tokens.ink}
            stroke={tokens.ink}
            strokeWidth={1.5}
          />
          <text x={cx} y={cy + (hubSublabel ? -3 : 4)} fill={tokens.paper} fontSize={12} fontWeight={600} fontFamily={tokens.fontSans} textAnchor="middle">
            {hubLabel}
          </text>
          {hubSublabel ? (
            <text x={cx} y={cy + 14} fill={tokens.paper} fillOpacity={0.75} fontSize={8.5} fontFamily={tokens.fontMono} textAnchor="middle">
              {hubSublabel}
            </text>
          ) : null}

          {steps.map((s, idx) => {
            const angle = -Math.PI / 2 + (idx / n) * Math.PI * 2;
            const cardW = ceil4(Math.max(128, s.label.length * 7.2 + 24));
            const sx = snap4(cx + Math.cos(angle) * orbitR - cardW / 2);
            const sy = snap4(cy + Math.sin(angle) * orbitR - 26);
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const hubEdgeDist =
              Math.min(
                Math.abs(cos) > 1e-3 ? hubW / 2 / Math.abs(cos) : Number.POSITIVE_INFINITY,
                Math.abs(sin) > 1e-3 ? hubH / 2 / Math.abs(sin) : Number.POSITIVE_INFINITY,
              ) + 6;
            const spokeX = cx + cos * hubEdgeDist;
            const spokeY = cy + sin * hubEdgeDist;
            const endX = cx + cos * (orbitR - 36);
            const endY = cy + sin * (orbitR - 36);
            return (
              <g key={s.id}>
                {/* Radial write-back spoke (explicitly exempted from orthogonal rule) */}
                <path
                  d={`M ${endX.toFixed(1)} ${endY.toFixed(1)} L ${spokeX.toFixed(1)} ${spokeY.toFixed(1)}`}
                  data-radial-spoke="true"
                  stroke={tokens.muted}
                  strokeWidth={1}
                  strokeDasharray="3,3"
                  markerEnd={`url(#${idPrefix}-arrow)`}
                />
                <rect
                  x={sx}
                  y={sy}
                  width={cardW}
                  height={52}
                  rx={6}
                  fill={s.focal ? tokens.accentTint : tokens.surface}
                  stroke={s.focal ? tokens.accent : tokens.ruleSolid}
                  strokeWidth={s.focal ? 1.5 : 1}
                />
                <text x={sx + cardW / 2} y={sy + (s.sublabel ? 22 : 30)} fill={tokens.ink} fontSize={11} fontWeight={600} fontFamily={tokens.fontSans} textAnchor="middle">
                  {s.label}
                </text>
                {s.sublabel ? (
                  <text x={sx + cardW / 2} y={sy + 38} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontMono} textAnchor="middle">
                    {s.sublabel}
                  </text>
                ) : null}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 42. Fishbone / Ishikawa Root-Cause Diagram ───────────────────────────────
export interface FishboneCategory {
  id: string;
  label: string;
  causes: string[];
  focal?: boolean;
}

export interface FishboneDiagramProps extends DiagramCommonProps {
  effect: string;
  categories: FishboneCategory[];
}

export function FishboneDiagram({
  effect,
  categories,
  ...frameProps
}: FishboneDiagramProps): React.JSX.Element {
  const topCats = categories.filter((_, i) => i % 2 === 0);
  const botCats = categories.filter((_, i) => i % 2 === 1);
  const pairCount = Math.max(topCats.length, botCats.length, 1);
  const pairSpacing = 228;
  const totalW = ceil4(Math.max(760, 260 + pairCount * pairSpacing));
  const totalH = 420;
  const spineY = totalH / 2;
  const headX = totalW - 172;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="FISHBONE · ROOT-CAUSE ANALYSIS"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          {/* Central spine */}
          <path
            d={`M 36 ${spineY} L ${headX - 8} ${spineY}`}
            stroke={tokens.ink}
            strokeWidth={2}
            markerEnd={`url(#${idPrefix}-arrow)`}
          />
          {/* Effect head */}
          <rect x={headX} y={spineY - 34} width={148} height={68} rx={6} fill={tokens.accentTint} stroke={tokens.accent} strokeWidth={1.6} />
          <text x={headX + 74} y={spineY + 4} fill={tokens.ink} fontSize={11.5} fontWeight={600} fontFamily={tokens.fontSans} textAnchor="middle">
            {effect}
          </text>

          {/* Upper and lower ribs */}
          {[
            { items: topCats, dir: -1 },
            { items: botCats, dir: 1 },
          ].map(({ items, dir }) =>
            items.map((cat, idx) => {
              const attachX = 216 + idx * pairSpacing;
              const endX = attachX - 60;
              const endY = spineY + dir * 144;
              const color = cat.focal ? tokens.accent : tokens.muted;
              return (
                <g key={cat.id}>
                  <line x1={endX} y1={endY} x2={attachX} y2={spineY} stroke={color} strokeWidth={1.5} />
                  <rect
                    x={endX - 54}
                    y={dir < 0 ? endY - 26 : endY + 4}
                    width={108}
                    height={22}
                    rx={4}
                    fill={cat.focal ? tokens.accentTint : tokens.surface}
                    stroke={color}
                  />
                  <text
                    x={endX}
                    y={dir < 0 ? endY - 12 : endY + 18}
                    fill={tokens.ink}
                    fontSize={10}
                    fontWeight={600}
                    fontFamily={tokens.fontSans}
                    textAnchor="middle"
                  >
                    {cat.label}
                  </text>
                  {cat.causes.slice(0, 3).map((cause, cIdx) => {
                    const ratio = (cIdx + 1) / (Math.min(3, cat.causes.length) + 1);
                    const rx = endX + (attachX - endX) * ratio;
                    const ry = endY + (spineY - endY) * ratio;
                    const twigW = 104;
                    return (
                      <g key={cIdx}>
                        <line x1={rx - twigW} y1={ry} x2={rx} y2={ry} stroke={tokens.ruleSolid} strokeWidth={1} />
                        <text x={rx - 10} y={ry - 5} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontSans} textAnchor="end">
                          {cause}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            }),
          )}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 43. Packet Structure (Bit-Offset Aligned Fields) ─────────────────────────
export interface PacketField {
  label: string;
  bits: number;
  focal?: boolean;
}

export interface PacketStructureDiagramProps extends DiagramCommonProps {
  bitsPerRow?: number;
  fields: PacketField[];
}

export function PacketStructureDiagram({
  bitsPerRow = 32,
  fields,
  ...frameProps
}: PacketStructureDiagramProps): React.JSX.Element {
  const totalW = 768;
  const padX = 32;
  const rowW = totalW - padX * 2;
  const rowH = 44;

  // Slice fields across rows cleanly
  const rows: Array<Array<{ label: string; startBit: number; span: number; focal?: boolean }>> = [];
  let bitCursor = 0;
  for (const f of fields) {
    let remaining = Math.max(1, f.bits);
    while (remaining > 0) {
      const rowIdx = Math.floor(bitCursor / bitsPerRow);
      const colBit = bitCursor % bitsPerRow;
      const take = Math.min(remaining, bitsPerRow - colBit);
      if (!rows[rowIdx]) rows[rowIdx] = [];
      rows[rowIdx]!.push({ label: f.label, startBit: colBit, span: take, focal: f.focal });
      bitCursor += take;
      remaining -= take;
    }
  }

  const totalH = ceil4(64 + Math.max(1, rows.length) * rowH + 24);
  const bitW = rowW / bitsPerRow;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow={`PACKET STRUCTURE · ${bitsPerRow}-BIT ROW`}
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {/* Bit offset ruler */}
          {[0, 8, 16, 24, bitsPerRow - 1]
            .filter((b) => b < bitsPerRow)
            .map((b) => (
              <text
                key={b}
                x={padX + b * bitW + 2}
                y={34}
                fill={tokens.muted}
                fontSize={8}
                fontFamily={tokens.fontMono}
              >
                {b}
              </text>
            ))}

          {rows.map((row, rIdx) => {
            const y = 46 + rIdx * rowH;
            return (
              <g key={rIdx}>
                {row.map((seg, sIdx) => {
                  const x = padX + seg.startBit * bitW;
                  const w = seg.span * bitW;
                  return (
                    <g key={sIdx}>
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={rowH}
                        fill={seg.focal ? tokens.accentTint : tokens.surface}
                        stroke={seg.focal ? tokens.accent : tokens.ruleSolid}
                        strokeWidth={1}
                      />
                      <text
                        x={x + w / 2}
                        y={y + rowH / 2 + 4}
                        fill={tokens.ink}
                        fontSize={10}
                        fontWeight={600}
                        fontFamily={tokens.fontMono}
                        textAnchor="middle"
                      >
                        {seg.label} ({seg.span}b)
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 44. Heatmap ──────────────────────────────────────────────────────────────
export interface HeatmapDiagramProps extends DiagramCommonProps {
  rows: string[];
  columns: string[];
  values: number[][];
}

export function HeatmapDiagram({
  rows,
  columns,
  values,
  ...frameProps
}: HeatmapDiagramProps): React.JSX.Element {
  const labelW = 112;
  const cellW = 72;
  const cellH = 38;
  const totalW = ceil4(labelW + columns.length * cellW + 40);
  const totalH = ceil4(56 + rows.length * cellH + 28);
  const flat = values.flat();
  const minV = Math.min(0, ...flat);
  const maxV = Math.max(minV + 1, ...flat);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="HEATMAP · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {columns.map((c, idx) => (
            <text
              key={c}
              x={labelW + idx * cellW + cellW / 2}
              y={32}
              fill={tokens.muted}
              fontSize={9}
              fontFamily={tokens.fontMono}
              textAnchor="middle"
            >
              {c}
            </text>
          ))}
          {rows.map((r, rIdx) => {
            const y = 44 + rIdx * cellH;
            return (
              <g key={r}>
                <text x={labelW - 10} y={y + 23} fill={tokens.ink} fontSize={10} fontWeight={500} fontFamily={tokens.fontSans} textAnchor="end">
                  {r}
                </text>
                {columns.map((c, cIdx) => {
                  const val = values[rIdx]?.[cIdx] ?? 0;
                  const ratio = (val - minV) / (maxV - minV);
                  const x = labelW + cIdx * cellW;
                  return (
                    <g key={`${r}-${c}`}>
                      <rect
                        x={x + 2}
                        y={y + 2}
                        width={cellW - 4}
                        height={cellH - 4}
                        rx={4}
                        fill={tokens.accent}
                        fillOpacity={0.08 + ratio * 0.72}
                        stroke={tokens.rule}
                      />
                      <text
                        x={x + cellW / 2}
                        y={y + 23}
                        fill={ratio > 0.65 ? tokens.inkStrong : tokens.ink}
                        fontSize={10}
                        fontFamily={tokens.fontMono}
                        textAnchor="middle"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 45. Treemap & Marimekko ──────────────────────────────────────────────────
export interface TreemapItem {
  id: string;
  label: string;
  value: number;
  focal?: boolean;
}

export interface TreemapDiagramProps extends DiagramCommonProps {
  items: TreemapItem[];
}

export function TreemapDiagram({
  items,
  ...frameProps
}: TreemapDiagramProps): React.JSX.Element {
  const totalW = 720;
  const totalH = 380;
  const pad = 24;
  const sorted = [...items].sort((a, b) => b.value - a.value);

  interface PlacedTile {
    item: TreemapItem;
    x: number;
    y: number;
    w: number;
    h: number;
    idx: number;
  }
  const tiles: PlacedTile[] = [];

  // Simple recursive slice-and-dice preserving readable aspect ratio
  const layoutSlice = (
    list: TreemapItem[],
    x: number,
    y: number,
    w: number,
    h: number,
    offsetIdx: number,
  ): void => {
    if (list.length === 0) return;
    if (list.length === 1) {
      tiles.push({ item: list[0]!, x, y, w, h, idx: offsetIdx });
      return;
    }
    const sum = list.reduce((a, b) => a + Math.max(0.1, b.value), 0);
    let acc = 0;
    let split = 1;
    for (let i = 0; i < list.length - 1; i++) {
      acc += Math.max(0.1, list[i]!.value);
      split = i + 1;
      if (acc >= sum / 2) break;
    }
    const left = list.slice(0, split);
    const right = list.slice(split);
    const ratio = acc / sum;

    if (w >= h) {
      const w1 = w * ratio;
      layoutSlice(left, x, y, w1, h, offsetIdx);
      layoutSlice(right, x + w1, y, w - w1, h, offsetIdx + split);
    } else {
      const h1 = h * ratio;
      layoutSlice(left, x, y, w, h1, offsetIdx);
      layoutSlice(right, x, y + h1, w, h - h1, offsetIdx + split);
    }
  };

  layoutSlice(sorted, pad, pad, totalW - pad * 2, totalH - pad * 2, 0);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="TREEMAP · PROPORTIONAL AREA"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {tiles.map((t) => {
            const color = t.item.focal ? tokens.accent : seriesColor(t.idx, tokens);
            return (
              <g key={t.item.id}>
                <rect
                  x={t.x + 2}
                  y={t.y + 2}
                  width={Math.max(4, t.w - 4)}
                  height={Math.max(4, t.h - 4)}
                  rx={4}
                  fill={color}
                  fillOpacity={t.item.focal ? 0.24 : 0.16}
                  stroke={color}
                  strokeWidth={1.2}
                />
                {t.w > 56 && t.h > 36 ? (
                  <>
                    <text x={t.x + 10} y={t.y + 21} fill={tokens.ink} fontSize={t.w < 110 ? 9.5 : 11} fontWeight={600} fontFamily={tokens.fontSans}>
                      {(() => {
                        const maxC = Math.max(4, Math.floor((t.w - 18) / (t.w < 110 ? 5.8 : 6.8)));
                        return t.item.label.length > maxC ? `${t.item.label.slice(0, maxC - 1)}…` : t.item.label;
                      })()}
                    </text>
                    <text x={t.x + 10} y={t.y + 36} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontMono}>
                      {t.item.value}
                    </text>
                  </>
                ) : null}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 46. Pyramid / Funnel ─────────────────────────────────────────────────────
export interface PyramidStage {
  label: string;
  value?: number;
  note?: string;
  focal?: boolean;
}

export interface PyramidDiagramProps extends DiagramCommonProps {
  stages: PyramidStage[];
  variantMode?: "pyramid" | "funnel";
}

export function PyramidDiagram({
  stages,
  variantMode = "pyramid",
  ...frameProps
}: PyramidDiagramProps): React.JSX.Element {
  const totalW = 680;
  const rowH = 54;
  const totalH = ceil4(56 + stages.length * rowH + 24);
  const cx = 256;
  const maxW = 360;
  const minW = 96;
  const n = Math.max(1, stages.length);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow={variantMode === "funnel" ? "CONVERSION FUNNEL · HULIAN" : "PYRAMID HIERARCHY · HULIAN"}
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {stages.map((s, idx) => {
            const topRatio = idx / n;
            const botRatio = (idx + 1) / n;
            const wTop =
              variantMode === "pyramid"
                ? minW + (maxW - minW) * topRatio
                : maxW - (maxW - minW) * topRatio;
            const wBot =
              variantMode === "pyramid"
                ? minW + (maxW - minW) * botRatio
                : maxW - (maxW - minW) * botRatio;
            const y1 = 28 + idx * rowH;
            const y2 = y1 + rowH - 6;
            const color = s.focal ? tokens.accent : seriesColor(idx, tokens);
            const pts = `${cx - wTop / 2},${y1} ${cx + wTop / 2},${y1} ${cx + wBot / 2},${y2} ${cx - wBot / 2},${y2}`;
            return (
              <g key={s.label}>
                <polygon points={pts} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={1.3} />
                <text x={cx} y={(y1 + y2) / 2 + 4} fill={tokens.ink} fontSize={11} fontWeight={600} fontFamily={tokens.fontSans} textAnchor="middle">
                  {s.label}
                </text>
                <text x={cx + maxW / 2 + 24} y={(y1 + y2) / 2 + 4} fill={tokens.muted} fontSize={10} fontFamily={tokens.fontMono}>
                  {typeof s.value === "number" ? `${s.value}` : ""}
                  {s.note ? ` · ${s.note}` : ""}
                </text>
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}
