import React from "react";
import { ceil4 } from "../core/geometry";
import { DiagramFrame } from "../core/primitives";
import { seriesColor } from "../core/tokens";
import type { DiagramCommonProps } from "../types";

/** 标准 30° 等距轴测投影：将 3D 逻辑坐标 (x, y, z) 映射到 2D SVG 坐标。 */
function isoProject(x: number, y: number, z: number, originX: number, originY: number) {
  const cos30 = 0.8660254;
  const sin30 = 0.5;
  return {
    x: originX + (x - y) * cos30,
    y: originY + (x + y) * sin30 - z,
  };
}

function isoPrismPolygons(
  x: number,
  y: number,
  z: number,
  dx: number,
  dy: number,
  dz: number,
  ox: number,
  oy: number,
) {
  const p = (px: number, py: number, pz: number) => isoProject(px, py, pz, ox, oy);
  const top = [p(x, y, z + dz), p(x + dx, y, z + dz), p(x + dx, y + dy, z + dz), p(x, y + dy, z + dz)];
  const left = [p(x, y + dy, z), p(x + dx, y + dy, z), p(x + dx, y + dy, z + dz), p(x, y + dy, z + dz)];
  const right = [p(x + dx, y, z), p(x + dx, y + dy, z), p(x + dx, y + dy, z + dz), p(x + dx, y, z + dz)];
  const fmt = (pts: Array<{ x: number; y: number }>) =>
    pts.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");
  return { top: fmt(top), left: fmt(left), right: fmt(right), centerTop: p(x + dx / 2, y + dy / 2, z + dz) };
}

// ─── 53. Exploded Axonometric (Teardown / Assembly Layers) ────────────────────
export interface ExplodedPartItem {
  id: string;
  label: string;
  detail?: string;
  thickness?: number;
  focal?: boolean;
}

export interface ExplodedAxonometricDiagramProps extends DiagramCommonProps {
  /** 从底到顶排列的部件列表。 */
  parts: ExplodedPartItem[];
}

export function ExplodedAxonometricDiagram({
  parts,
  ...frameProps
}: ExplodedAxonometricDiagramProps): React.JSX.Element {
  const totalW = 720;
  const stepZ = 62;
  const totalH = ceil4(Math.max(340, 180 + parts.length * stepZ));
  const originX = 240;
  const originY = totalH - 120;
  const slabW = 128;
  const slabD = 96;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="EXPLODED AXONOMETRIC · ASSEMBLY"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {/* Central assembly axis guide */}
          {parts.length > 1 ? (
            <line
              x1={isoProject(slabW / 2, slabD / 2, 0, originX, originY).x}
              y1={isoProject(slabW / 2, slabD / 2, 0, originX, originY).y}
              x2={isoProject(slabW / 2, slabD / 2, (parts.length - 1) * stepZ + 28, originX, originY).x}
              y2={isoProject(slabW / 2, slabD / 2, (parts.length - 1) * stepZ + 28, originX, originY).y}
              stroke={tokens.ruleSolid}
              strokeDasharray="4,4"
              strokeWidth={1.2}
            />
          ) : null}

          {parts.map((part, idx) => {
            const z = idx * stepZ;
            const dz = part.thickness ?? 16;
            const poly = isoPrismPolygons(0, 0, z, slabW, slabD, dz, originX, originY);
            const color = part.focal ? tokens.accent : seriesColor(idx, tokens);
            const leaderX = 436;
            const leaderY = poly.centerTop.y;
            return (
              <g key={part.id}>
                <polygon points={poly.left} fill={color} fillOpacity={0.28} stroke={color} strokeWidth={1.1} />
                <polygon points={poly.right} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={1.1} />
                <polygon points={poly.top} fill={tokens.surface} stroke={color} strokeWidth={1.4} />
                <line
                  x1={poly.centerTop.x + 68}
                  y1={leaderY}
                  x2={leaderX - 8}
                  y2={leaderY}
                  stroke={color}
                  strokeDasharray="3,3"
                  strokeWidth={1}
                />
                <text x={leaderX} y={leaderY + 2} fill={tokens.ink} fontSize={12} fontWeight={600} fontFamily={tokens.fontSans}>
                  0{idx + 1}. {part.label}
                </text>
                {part.detail ? (
                  <text x={leaderX} y={leaderY + 17} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontMono}>
                    {part.detail}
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

// ─── 54. Axonometric Plan (Isometric Floor / Campus / Site Plan) ───────────────
export interface AxonometricZoneBlock {
  id: string;
  label: string;
  /** Grid coordinates in plan units (0..10) */
  x: number;
  y: number;
  w: number;
  d: number;
  height?: number;
  focal?: boolean;
}

export interface AxonometricPlanDiagramProps extends DiagramCommonProps {
  blocks: AxonometricZoneBlock[];
}

export function AxonometricPlanDiagram({
  blocks,
  ...frameProps
}: AxonometricPlanDiagramProps): React.JSX.Element {
  const totalW = 760;
  const totalH = 440;
  const maxPlanX = Math.max(6, ...blocks.map((b) => b.x + b.w));
  const maxPlanY = Math.max(5, ...blocks.map((b) => b.y + b.d));
  const unit = Math.min(54, Math.max(32, Math.floor(420 / Math.max(maxPlanX, maxPlanY))));
  const siteW = maxPlanX * unit;
  const siteD = maxPlanY * unit;
  const originX = Math.round(totalW / 2 + (siteD - siteW) * 0.43);
  const originY = Math.round(totalH / 2 - (siteW + siteD) * 0.25 + 12);

  // Painter's algorithm sort: back-to-front by (x + y)
  const sorted = [...blocks].sort((a, b) => a.x + a.y - (b.x + b.y));

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="AXONOMETRIC PLAN · SPATIAL LAYOUT"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {/* Base site plinth (tightly fitted to plan footprint) */}
          {(() => {
            const plinth = isoPrismPolygons(-8, -8, -8, siteW + 16, siteD + 16, 8, originX, originY);
            return (
              <g>
                <polygon points={plinth.left} fill={tokens.rule} fillOpacity={0.6} stroke={tokens.ruleSolid} strokeWidth={0.9} />
                <polygon points={plinth.right} fill={tokens.paper2} stroke={tokens.ruleSolid} strokeWidth={0.9} />
                <polygon points={plinth.top} fill={tokens.paper2} fillOpacity={0.75} stroke={tokens.ruleSolid} strokeWidth={1.1} />
              </g>
            );
          })()}
          {sorted.map((b, idx) => {
            const poly = isoPrismPolygons(
              b.x * unit,
              b.y * unit,
              0,
              b.w * unit,
              b.d * unit,
              b.height ?? 32,
              originX,
              originY,
            );
            const color = b.focal ? tokens.accent : seriesColor(idx, tokens);
            return (
              <g key={b.id}>
                <polygon points={poly.left} fill={color} fillOpacity={0.28} stroke={color} strokeWidth={1.1} />
                <polygon points={poly.right} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={1.1} />
                <polygon points={poly.top} fill={b.focal ? tokens.accentTint : tokens.surface} stroke={color} strokeWidth={1.4} />
                <text
                  x={poly.centerTop.x}
                  y={poly.centerTop.y + 4}
                  fill={b.focal ? tokens.accent : tokens.ink}
                  fontSize={10.5}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                  textAnchor="middle"
                >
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
