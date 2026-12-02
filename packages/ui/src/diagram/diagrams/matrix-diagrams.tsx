import React from "react";
import { ceil4, snap4 } from "../core/geometry";
import { DiagramFrame } from "../core/primitives";
import { seriesColor } from "../core/tokens";
import type { DiagramCommonProps } from "../types";

// ─── 26. Quadrant (incl. Consultant 2x2 Matrix) ───────────────────────────────
export interface QuadrantPointItem {
  id: string;
  label: string;
  /** 0..100 */
  x: number;
  /** 0..100 */
  y: number;
  focal?: boolean;
}

export interface QuadrantDiagramProps extends DiagramCommonProps {
  xAxisLabel: [string, string];
  yAxisLabel: [string, string];
  quadrantLabels: [string, string, string, string]; // [topLeft, topRight, bottomLeft, bottomRight]
  points: QuadrantPointItem[];
  consultantMode?: boolean;
}

export function QuadrantDiagram({
  xAxisLabel,
  yAxisLabel,
  quadrantLabels,
  points,
  consultantMode = false,
  ...frameProps
}: QuadrantDiagramProps): React.JSX.Element {
  const totalW = 680;
  const totalH = 520;
  const padL = 76;
  const padR = 44;
  const padT = 44;
  const padB = 60;
  const plotW = totalW - padL - padR;
  const plotH = totalH - padT - padB;
  const midX = padL + plotW / 2;
  const midY = padT + plotH / 2;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow={consultantMode ? "SCENARIO MATRIX 2×2 · HULIAN" : "QUADRANT · HULIAN"}
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {/* 4 Quadrant cells */}
          <rect x={padL} y={padT} width={plotW / 2} height={plotH / 2} fill={tokens.surface} stroke={tokens.rule} />
          <rect
            x={midX}
            y={padT}
            width={plotW / 2}
            height={plotH / 2}
            fill={tokens.accentTint}
            stroke={tokens.rule}
          />
          <rect x={padL} y={midY} width={plotW / 2} height={plotH / 2} fill={tokens.paper2} fillOpacity={0.5} stroke={tokens.rule} />
          <rect x={midX} y={midY} width={plotW / 2} height={plotH / 2} fill={tokens.surface} stroke={tokens.rule} />

          {/* Crosshair axes */}
          <line x1={midX} y1={padT} x2={midX} y2={padT + plotH} stroke={tokens.ruleSolid} strokeWidth={1.2} />
          <line x1={padL} y1={midY} x2={padL + plotW} y2={midY} stroke={tokens.ruleSolid} strokeWidth={1.2} />

          {/* Quadrant titles */}
          <text x={padL + 12} y={padT + 20} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontMono} letterSpacing="0.08em">
            {quadrantLabels[0].toUpperCase()}
          </text>
          <text x={padL + plotW - 12} y={padT + 20} fill={tokens.accent} fontSize={9} fontWeight={600} fontFamily={tokens.fontMono} textAnchor="end" letterSpacing="0.08em">
            {quadrantLabels[1].toUpperCase()}
          </text>
          <text x={padL + 12} y={padT + plotH - 12} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontMono} letterSpacing="0.08em">
            {quadrantLabels[2].toUpperCase()}
          </text>
          <text x={padL + plotW - 12} y={padT + plotH - 12} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontMono} textAnchor="end" letterSpacing="0.08em">
            {quadrantLabels[3].toUpperCase()}
          </text>

          {/* Axis labels (placed along crosshair ends so they never collide with quadrant corner titles) */}
          <text x={padL + 12} y={midY + 14} fill={tokens.soft} fontSize={8.5} fontFamily={tokens.fontMono}>
            ← {xAxisLabel[0].toUpperCase()}
          </text>
          <text x={padL + plotW - 12} y={midY + 14} fill={tokens.soft} fontSize={8.5} fontFamily={tokens.fontMono} textAnchor="end">
            {xAxisLabel[1].toUpperCase()} →
          </text>
          <text x={midX + 8} y={padT + 14} fill={tokens.soft} fontSize={8.5} fontFamily={tokens.fontMono}>
            ↑ {yAxisLabel[1].toUpperCase()}
          </text>
          <text x={midX + 8} y={padT + plotH - 8} fill={tokens.soft} fontSize={8.5} fontFamily={tokens.fontMono}>
            ↓ {yAxisLabel[0].toUpperCase()}
          </text>

          {/* Plotted items */}
          {points.map((pt) => {
            const cx = padL + (Math.max(2, Math.min(98, pt.x)) / 100) * plotW;
            const cy = padT + ((100 - Math.max(2, Math.min(98, pt.y))) / 100) * plotH;
            const flipLeft = pt.x > 74;
            return (
              <g key={pt.id}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={pt.focal ? 7 : 5}
                  fill={pt.focal ? tokens.accent : tokens.ink}
                  stroke={tokens.paper}
                  strokeWidth={2}
                />
                <text
                  x={flipLeft ? cx - 10 : cx + 10}
                  y={cy + 4}
                  fill={pt.focal ? tokens.accent : tokens.ink}
                  fontSize={11}
                  fontWeight={pt.focal ? 600 : 500}
                  fontFamily={tokens.fontSans}
                  textAnchor={flipLeft ? "end" : "start"}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 27. Wardley Map ──────────────────────────────────────────────────────────
export interface WardleyNodeItem {
  id: string;
  label: string;
  /** 0 (Invisible) .. 100 (Visible) */
  visibility: number;
  /** 0 (Genesis) .. 100 (Commodity) */
  evolution: number;
  /** Optional target evolution for moving arrow */
  evolveTo?: number;
  focal?: boolean;
}

export interface WardleyLinkItem {
  from: string;
  to: string;
}

export interface WardleyMapDiagramProps extends DiagramCommonProps {
  nodes: WardleyNodeItem[];
  links: WardleyLinkItem[];
}

export function WardleyMapDiagram({
  nodes,
  links,
  ...frameProps
}: WardleyMapDiagramProps): React.JSX.Element {
  const totalW = 800;
  const totalH = 480;
  const padL = 72;
  const padR = 40;
  const padT = 36;
  const padB = 56;
  const plotW = totalW - padL - padR;
  const plotH = totalH - padT - padB;
  const stages = ["Genesis", "Custom-Built", "Product", "Commodity"];

  const posOf = (n: WardleyNodeItem) => ({
    x: padL + (Math.max(2, Math.min(98, n.evolution)) / 100) * plotW,
    y: padT + ((100 - Math.max(2, Math.min(98, n.visibility))) / 100) * plotH,
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="WARDLEY MAP · VALUE CHAIN × EVOLUTION"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          <rect x={padL} y={padT} width={plotW} height={plotH} fill={tokens.surface} stroke={tokens.ruleSolid} />
          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1={padL + plotW * ratio}
              y1={padT}
              x2={padL + plotW * ratio}
              y2={padT + plotH}
              stroke={tokens.rule}
              strokeDasharray="4,4"
            />
          ))}

          {stages.map((s, idx) => (
            <text
              key={s}
              x={padL + (plotW / 4) * (idx + 0.5)}
              y={padT + plotH + 22}
              fill={tokens.muted}
              fontSize={9}
              fontFamily={tokens.fontMono}
              textAnchor="middle"
            >
              {s.toUpperCase()}
            </text>
          ))}
          <text x={padL - 12} y={padT + 14} fill={tokens.soft} fontSize={9} fontFamily={tokens.fontMono} textAnchor="end">
            VISIBLE
          </text>
          <text x={padL - 12} y={padT + plotH - 4} fill={tokens.soft} fontSize={9} fontFamily={tokens.fontMono} textAnchor="end">
            INFRA
          </text>

          {/* Value chain dependencies */}
          {links.map((lk, idx) => {
            const a = byId.get(lk.from);
            const b = byId.get(lk.to);
            if (!a || !b) return null;
            const pa = posOf(a);
            const pb = posOf(b);
            return (
              <line
                key={idx}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke={tokens.muted}
                strokeWidth={1.2}
                strokeOpacity={0.75}
              />
            );
          })}

          {/* Evolution arrows */}
          {nodes.map((n) => {
            if (typeof n.evolveTo !== "number") return null;
            const p1 = posOf(n);
            const x2 = padL + (Math.max(2, Math.min(98, n.evolveTo)) / 100) * plotW;
            return (
              <path
                key={`ev-${n.id}`}
                d={`M ${p1.x + 8} ${p1.y} L ${x2 - 8} ${p1.y}`}
                stroke={tokens.accent}
                strokeWidth={1.5}
                strokeDasharray="4,3"
                markerEnd={`url(#${idPrefix}-arrow-accent)`}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map((n) => {
            const p = posOf(n);
            const nearRight = n.evolution > 80;
            const hasArrow = typeof n.evolveTo === "number";
            const lx = hasArrow ? p.x : nearRight ? p.x - 10 : p.x + 10;
            const ly = hasArrow ? p.y - 12 : p.y - 6;
            const anchor = hasArrow ? "middle" : nearRight ? "end" : "start";
            const lblW = ceil4(n.label.length * 6.5 + 10);
            const rectX = anchor === "middle" ? lx - lblW / 2 : anchor === "end" ? lx - lblW + 4 : lx - 4;
            return (
              <g key={n.id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={6}
                  fill={n.focal ? tokens.accent : tokens.surface}
                  stroke={n.focal ? tokens.accent : tokens.ink}
                  strokeWidth={1.8}
                />
                <rect
                  x={rectX}
                  y={ly - 11}
                  width={lblW}
                  height={15}
                  rx={2}
                  fill={tokens.surface}
                  fillOpacity={0.88}
                />
                <text
                  x={lx}
                  y={ly}
                  fill={n.focal ? tokens.accent : tokens.ink}
                  fontSize={11}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                  textAnchor={anchor}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 28. User Journey ─────────────────────────────────────────────────────────
export interface UserJourneyStage {
  id: string;
  stage: string;
  action: string;
  /** -2 (frustrated) to +2 (delighted) */
  sentiment: number;
  painPoint?: string;
}

export interface UserJourneyDiagramProps extends DiagramCommonProps {
  persona?: string;
  stages: UserJourneyStage[];
}

export function UserJourneyDiagram({
  persona,
  stages,
  ...frameProps
}: UserJourneyDiagramProps): React.JSX.Element {
  const colW = 168;
  const padX = 36;
  const totalW = ceil4(Math.max(560, padX * 2 + stages.length * colW));
  const curveTop = 140;
  const curveH = 128;
  const totalH = 356;

  const points = stages.map((s, idx) => {
    const cx = padX + idx * colW + colW / 2;
    const clamped = Math.max(-2, Math.min(2, s.sentiment));
    const cy = curveTop + ((2 - clamped) / 4) * curveH;
    return { x: cx, y: cy, stage: s };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow={persona ? `USER JOURNEY · ${persona.toUpperCase()}` : "USER JOURNEY · HULIAN"}
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {/* Neutral baseline */}
          <line
            x1={padX}
            y1={curveTop + curveH / 2}
            x2={totalW - padX}
            y2={curveTop + curveH / 2}
            stroke={tokens.ruleSolid}
            strokeDasharray="4,4"
          />

          {/* Stage columns */}
          {stages.map((s, idx) => {
            const x = padX + idx * colW + 8;
            return (
              <g key={s.id}>
                <rect
                  x={x}
                  y={24}
                  width={colW - 16}
                  height={88}
                  rx={6}
                  fill={tokens.surface}
                  stroke={tokens.rule}
                />
                <text x={x + 10} y={44} fill={tokens.muted} fontSize={8} fontFamily={tokens.fontMono}>
                  0{idx + 1} · {s.stage.toUpperCase()}
                </text>
                <text x={x + 10} y={66} fill={tokens.ink} fontSize={11} fontWeight={600} fontFamily={tokens.fontSans}>
                  {s.action}
                </text>
                {s.painPoint ? (
                  <text x={x + 10} y={totalH - 28} fill={tokens.danger} fontSize={10} fontFamily={tokens.fontSans}>
                    ! {s.painPoint}
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* Emotion curve */}
          {points.length > 1 ? (
            <polyline fill="none" stroke={tokens.accent} strokeWidth={2} points={polyline} />
          ) : null}

          {points.map((p) => (
            <g key={p.stage.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={6}
                fill={p.stage.sentiment < 0 ? tokens.danger : p.stage.sentiment > 0 ? tokens.success : tokens.surface}
                stroke={tokens.paper}
                strokeWidth={2}
              />
              <text
                x={p.x}
                y={p.y - 12}
                fill={tokens.muted}
                fontSize={9}
                fontFamily={tokens.fontMono}
                textAnchor="middle"
              >
                {p.stage.sentiment > 0 ? `+${p.stage.sentiment}` : p.stage.sentiment}
              </text>
            </g>
          ))}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 29. Service Blueprint (with Line of Visibility) ──────────────────────────
export interface ServiceBlueprintColumn {
  id: string;
  stage: string;
  customer: string;
  frontstage: string;
  backstage: string;
  support?: string;
  focal?: boolean;
}

export interface ServiceBlueprintDiagramProps extends DiagramCommonProps {
  columns: ServiceBlueprintColumn[];
}

export function ServiceBlueprintDiagram({
  columns,
  ...frameProps
}: ServiceBlueprintDiagramProps): React.JSX.Element {
  const labelW = 140;
  const colW = 176;
  const rowH = 68;
  const rows: Array<{ key: "customer" | "frontstage" | "backstage" | "support"; label: string }> = [
    { key: "customer", label: "Customer Actions" },
    { key: "frontstage", label: "Frontstage" },
    { key: "backstage", label: "Backstage" },
    { key: "support", label: "Support Systems" },
  ];
  const totalW = ceil4(labelW + columns.length * colW + 40);
  const totalH = ceil4(68 + rows.length * rowH + 24);
  const visibilityLineY = 56 + rowH * 2;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="SERVICE BLUEPRINT · LINE OF VISIBILITY"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {columns.map((c, idx) => (
            <text
              key={c.id}
              x={labelW + 16 + idx * colW + (colW - 12) / 2}
              y={36}
              fill={tokens.ink}
              fontSize={11}
              fontWeight={600}
              fontFamily={tokens.fontSans}
              textAnchor="middle"
            >
              {c.stage}
            </text>
          ))}

          {rows.map((r, rIdx) => {
            const y = 56 + rIdx * rowH;
            return (
              <g key={r.key}>
                <text x={20} y={y + rowH / 2 + 4} fill={tokens.muted} fontSize={10} fontWeight={600} fontFamily={tokens.fontSans}>
                  {r.label}
                </text>
                {columns.map((col, cIdx) => {
                  const x = labelW + 16 + cIdx * colW;
                  const text = col[r.key] ?? "—";
                  return (
                    <g key={`${r.key}-${col.id}`}>
                      <rect
                        x={x}
                        y={y + 8}
                        width={colW - 12}
                        height={rowH - 16}
                        rx={5}
                        fill={col.focal && rIdx === 2 ? tokens.accentTint : rIdx < 2 ? tokens.surface : tokens.paper2}
                        stroke={col.focal && rIdx === 2 ? tokens.accent : tokens.rule}
                        strokeWidth={col.focal && rIdx === 2 ? 1.4 : 1}
                      />
                      <text
                        x={x + (colW - 12) / 2}
                        y={y + rowH / 2 + 4}
                        fill={text === "—" ? tokens.soft : tokens.ink}
                        fontSize={10}
                        fontFamily={tokens.fontSans}
                        textAnchor="middle"
                      >
                        {text}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Line of Visibility */}
          <line
            x1={20}
            y1={visibilityLineY}
            x2={totalW - 20}
            y2={visibilityLineY}
            stroke={tokens.accent}
            strokeWidth={1.6}
            strokeDasharray="6,4"
          />
          <rect x={totalW - 168} y={visibilityLineY - 9} width={144} height={16} rx={2} fill={tokens.paper} />
          <text
            x={totalW - 96}
            y={visibilityLineY + 2}
            fill={tokens.accent}
            fontSize={8}
            fontWeight={600}
            fontFamily={tokens.fontMono}
            textAnchor="middle"
            letterSpacing="0.08em"
          >
            LINE OF VISIBILITY
          </text>
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 30. Story Map (Backbone + Release Cut Lines) ─────────────────────────────
export interface StoryMapBackbone {
  id: string;
  activity: string;
  releases: string[][]; // releases[releaseIndex] = stories in this activity
}

export interface StoryMapDiagramProps extends DiagramCommonProps {
  releaseNames: string[];
  backbone: StoryMapBackbone[];
}

export function StoryMapDiagram({
  releaseNames,
  backbone,
  ...frameProps
}: StoryMapDiagramProps): React.JSX.Element {
  const labelW = 104;
  const colW = 168;
  const headerH = 56;
  const cardH = 34;
  const releaseH = 92;
  const totalW = ceil4(labelW + backbone.length * colW + 40);
  const totalH = ceil4(headerH + releaseNames.length * releaseH + 40);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="STORY MAP · RELEASE SLICES"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {/* Backbone row */}
          {backbone.map((b, cIdx) => {
            const x = labelW + 16 + cIdx * colW;
            return (
              <g key={b.id}>
                <rect
                  x={x}
                  y={20}
                  width={colW - 12}
                  height={40}
                  rx={6}
                  fill={tokens.ink}
                />
                <text
                  x={x + (colW - 12) / 2}
                  y={44}
                  fill={tokens.paper}
                  fontSize={11}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                  textAnchor="middle"
                >
                  {b.activity}
                </text>
              </g>
            );
          })}

          {/* Release rows with cut lines */}
          {releaseNames.map((relName, rIdx) => {
            const y = 76 + rIdx * releaseH;
            return (
              <g key={relName}>
                {rIdx > 0 ? (
                  <line
                    x1={20}
                    y1={y - 8}
                    x2={totalW - 20}
                    y2={y - 8}
                    stroke={rIdx === 1 ? tokens.accent : tokens.ruleSolid}
                    strokeWidth={rIdx === 1 ? 1.5 : 1}
                    strokeDasharray="5,4"
                  />
                ) : null}
                <text
                  x={20}
                  y={y + 24}
                  fill={rIdx === 0 ? tokens.accent : tokens.muted}
                  fontSize={9}
                  fontWeight={600}
                  fontFamily={tokens.fontMono}
                >
                  {relName.toUpperCase()}
                </text>

                {backbone.map((b, cIdx) => {
                  const x = labelW + 16 + cIdx * colW;
                  const stories = b.releases[rIdx] ?? [];
                  return stories.slice(0, 2).map((story, sIdx) => (
                    <g key={`${b.id}-${rIdx}-${sIdx}`}>
                      <rect
                        x={x}
                        y={y + sIdx * (cardH + 6)}
                        width={colW - 12}
                        height={cardH}
                        rx={4}
                        fill={rIdx === 0 ? tokens.accentTint : tokens.surface}
                        stroke={rIdx === 0 ? tokens.accent : tokens.rule}
                      />
                      <text
                        x={x + 10}
                        y={y + sIdx * (cardH + 6) + 21}
                        fill={tokens.ink}
                        fontSize={10}
                        fontFamily={tokens.fontSans}
                      >
                        {story}
                      </text>
                    </g>
                  ));
                })}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 31. DP Security Matrix (Role × Component Permissions) ────────────────────
export type SecurityPermission = "NONE" | "READ" | "WRITE" | "ADMIN" | "DENY";

export interface DpSecurityMatrixDiagramProps extends DiagramCommonProps {
  roles: string[];
  components: string[];
  /** permissions[roleIndex][componentIndex] */
  matrix: SecurityPermission[][];
}

export function DpSecurityMatrixDiagram({
  roles,
  components,
  matrix,
  ...frameProps
}: DpSecurityMatrixDiagramProps): React.JSX.Element {
  const roleW = 148;
  const cellW = 112;
  const cellH = 36;
  const headerH = 44;
  const totalW = ceil4(roleW + components.length * cellW + 40);
  const totalH = ceil4(headerH + roles.length * cellH + 36);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="DP SECURITY MATRIX · RBAC"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {components.map((comp, cIdx) => (
            <text
              key={comp}
              x={roleW + 16 + cIdx * cellW + cellW / 2}
              y={32}
              fill={tokens.ink}
              fontSize={10}
              fontWeight={600}
              fontFamily={tokens.fontMono}
              textAnchor="middle"
            >
              {comp}
            </text>
          ))}

          {roles.map((role, rIdx) => {
            const y = headerH + 8 + rIdx * cellH;
            return (
              <g key={role}>
                <text x={20} y={y + 22} fill={tokens.ink} fontSize={11} fontWeight={600} fontFamily={tokens.fontSans}>
                  {role}
                </text>
                {components.map((comp, cIdx) => {
                  const perm = matrix[rIdx]?.[cIdx] ?? "NONE";
                  const x = roleW + 16 + cIdx * cellW;
                  const fill =
                    perm === "ADMIN"
                      ? tokens.accentTint
                      : perm === "WRITE"
                        ? tokens.linkTint
                        : perm === "READ"
                          ? tokens.successTint
                          : perm === "DENY"
                            ? tokens.dangerTint
                            : tokens.paper2;
                  const textColor =
                    perm === "ADMIN"
                      ? tokens.accent
                      : perm === "WRITE"
                        ? tokens.link
                        : perm === "READ"
                          ? tokens.success
                          : perm === "DENY"
                            ? tokens.danger
                            : tokens.soft;
                  return (
                    <g key={`${role}-${comp}`}>
                      <rect
                        x={x + 4}
                        y={y + 3}
                        width={cellW - 8}
                        height={cellH - 6}
                        rx={4}
                        fill={fill}
                        stroke={tokens.rule}
                      />
                      <text
                        x={x + cellW / 2}
                        y={y + 22}
                        fill={textColor}
                        fontSize={9}
                        fontWeight={600}
                        fontFamily={tokens.fontMono}
                        textAnchor="middle"
                      >
                        {perm === "NONE" ? "—" : perm}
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

// ─── 32. Requirement Traceability (Req → Design → Test with Explicit Gaps) ────
export interface TraceItem {
  id: string;
  label: string;
}

export interface RequirementTraceabilityDiagramProps extends DiagramCommonProps {
  requirements: TraceItem[];
  designs: TraceItem[];
  tests: TraceItem[];
  reqToDesign: Array<{ from: string; to: string }>;
  designToTest: Array<{ from: string; to: string }>;
}

export function RequirementTraceabilityDiagram({
  requirements,
  designs,
  tests,
  reqToDesign,
  designToTest,
  ...frameProps
}: RequirementTraceabilityDiagramProps): React.JSX.Element {
  const colW = 200;
  const gapX = 112;
  const rowH = 52;
  const maxRows = Math.max(requirements.length, designs.length, tests.length, 1);
  const totalW = ceil4(48 + colW * 3 + gapX * 2);
  const totalH = ceil4(76 + maxRows * rowH + 24);

  const colX = [24, 24 + colW + gapX, 24 + (colW + gapX) * 2] as const;
  const pos = new Map<string, { x: number; y: number }>();

  const registerCol = (items: TraceItem[], cx: number) => {
    items.forEach((it, idx) => {
      pos.set(it.id, { x: snap4(cx), y: snap4(60 + idx * rowH) });
    });
  };
  registerCol(requirements, colX[0]);
  registerCol(designs, colX[1]);
  registerCol(tests, colX[2]);

  const coveredReqs = new Set(reqToDesign.map((l) => l.from));
  const coveredDesigns = new Set(designToTest.map((l) => l.from));

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="REQUIREMENT TRACEABILITY · GAP CHECK"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          {["REQUIREMENTS", "DESIGN ELEMENTS", "TESTS"].map((hdr, idx) => (
            <text
              key={hdr}
              x={colX[idx]! + colW / 2}
              y={36}
              fill={tokens.muted}
              fontSize={9}
              fontWeight={600}
              fontFamily={tokens.fontMono}
              textAnchor="middle"
              letterSpacing="0.12em"
            >
              {hdr}
            </text>
          ))}

          {/* Links */}
          {[...reqToDesign, ...designToTest].map((lk, idx) => {
            const p1 = pos.get(lk.from);
            const p2 = pos.get(lk.to);
            if (!p1 || !p2) return null;
            const sx = p1.x + colW;
            const sy = p1.y + 20;
            const ex = p2.x;
            const ey = p2.y + 20;
            const mid = (sx + ex) / 2;
            return (
              <path
                key={idx}
                d={`M ${sx} ${sy} C ${mid} ${sy}, ${mid} ${ey}, ${ex} ${ey}`}
                fill="none"
                stroke={tokens.muted}
                strokeWidth={1.2}
                markerEnd={`url(#${idPrefix}-arrow)`}
              />
            );
          })}

          {[
            { items: requirements, check: (id: string) => !coveredReqs.has(id) },
            { items: designs, check: (id: string) => !coveredDesigns.has(id) },
            { items: tests, check: () => false },
          ].map((col, cIdx) =>
            col.items.map((it) => {
              const p = pos.get(it.id)!;
              const isGap = col.check(it.id);
              return (
                <g key={`${cIdx}-${it.id}`}>
                  <rect
                    x={p.x}
                    y={p.y}
                    width={colW}
                    height={40}
                    rx={6}
                    fill={isGap ? tokens.dangerTint : tokens.surface}
                    stroke={isGap ? tokens.danger : tokens.ruleSolid}
                    strokeWidth={isGap ? 1.4 : 1}
                    strokeDasharray={isGap ? "4,3" : undefined}
                  />
                  <text
                    x={p.x + 10}
                    y={p.y + 16}
                    fill={isGap ? tokens.danger : tokens.accent}
                    fontSize={8}
                    fontWeight={600}
                    fontFamily={tokens.fontMono}
                  >
                    {it.id} {isGap ? "· GAP" : ""}
                  </text>
                  <text
                    x={p.x + 10}
                    y={p.y + 31}
                    fill={tokens.ink}
                    fontSize={10}
                    fontFamily={tokens.fontSans}
                  >
                    {it.label}
                  </text>
                </g>
              );
            }),
          )}
        </>
      )}
    </DiagramFrame>
  );
}

void seriesColor;
