import React from "react";
import { ceil4, snap4 } from "../core/geometry";
import { DiagramIcon, type DiagramIconName } from "../core/icons";
import { DiagramFrame } from "../core/primitives";
import { containsWideScript, estimateTextWidth, seriesColor } from "../core/tokens";
import type { DiagramCommonProps } from "../types";

// ─── 47. Sequence Diagram ─────────────────────────────────────────────────────
export interface SequenceActor {
  id: string;
  label: string;
  sublabel?: string;
  focal?: boolean;
}

export interface SequenceMessage {
  from: string;
  to: string;
  label: string;
  kind?: "sync" | "async" | "reply";
  focal?: boolean;
}

export interface SequenceDiagramProps extends DiagramCommonProps {
  actors: SequenceActor[];
  messages: SequenceMessage[];
  autoNumber?: boolean;
}

export function SequenceDiagram({
  actors,
  messages,
  autoNumber = false,
  ...frameProps
}: SequenceDiagramProps): React.JSX.Element {
  const colW = 180;
  const padX = 36;
  const headerY = 24;
  const headerH = 48;
  const rowH = 44;
  const totalW = ceil4(Math.max(480, padX * 2 + actors.length * colW));
  const topLineY = headerY + headerH;
  const botLineY = topLineY + Math.max(2, messages.length) * rowH + 36;
  const totalH = ceil4(botLineY + 28);

  const actorX = new Map(actors.map((a, idx) => [a.id, snap4(padX + idx * colW + colW / 2)]));

  // 自动推导每个参与者的生命线激活区间（首次接收消息到最后发出消息）
  const activations = actors
    .map((a) => {
      const receivedIdx = messages.findIndex((m) => m.to === a.id);
      if (receivedIdx < 0) return null;
      let lastIdx = receivedIdx;
      messages.forEach((m, idx) => {
        if (idx >= receivedIdx && (m.from === a.id || m.to === a.id)) {
          lastIdx = idx;
        }
      });
      const y1 = snap4(topLineY + 28 + receivedIdx * rowH);
      const y2 = snap4(topLineY + 40 + lastIdx * rowH);
      return { id: a.id, cx: actorX.get(a.id)!, y: y1, h: Math.max(24, y2 - y1) };
    })
    .filter((v): v is { id: string; cx: number; y: number; h: number } => Boolean(v));

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="SEQUENCE · TIME-ORDERED MESSAGES"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          {/* Lifelines */}
          {actors.map((a) => {
            const cx = actorX.get(a.id)!;
            return (
              <line
                key={`ll-${a.id}`}
                x1={cx}
                y1={topLineY}
                x2={cx}
                y2={botLineY}
                stroke={tokens.ruleSolid}
                strokeWidth={1}
                strokeDasharray="3,3"
              />
            );
          })}

          {/* Activation bars (w=8 rects showing control duration, drawn before message arrows) */}
          {activations.map((act) => (
            <rect
              key={`act-${act.id}`}
              x={act.cx - 4}
              y={act.y}
              width={8}
              height={act.h}
              rx={1}
              fill={tokens.paper2}
              stroke={tokens.muted}
              strokeWidth={0.8}
            />
          ))}

          {/* Messages */}
          {messages.map((m, idx) => {
            const x1 = actorX.get(m.from);
            const x2 = actorX.get(m.to);
            if (x1 === undefined || x2 === undefined) return null;
            const y = snap4(topLineY + 32 + idx * rowH);
            const color = m.focal ? tokens.accent : m.kind === "async" ? tokens.link : tokens.muted;
            const marker = m.focal
              ? `${idPrefix}-arrow-accent`
              : m.kind === "async"
                ? `${idPrefix}-arrow-link`
                : `${idPrefix}-arrow`;
            const text = autoNumber ? `${idx + 1}. ${m.label}` : m.label;
            const isWide = containsWideScript(text);
            const fontSize = isWide ? 11 : 9;
            const lblW = ceil4(
              Math.max(36, estimateTextWidth(text, fontSize, isWide ? "sans" : "mono") + 14),
            );

            if (x1 === x2) {
              return (
                <g key={idx}>
                  <path
                    d={`M ${x1} ${y} L ${x1 + 36} ${y} L ${x1 + 36} ${y + 20} L ${x1 + 4} ${y + 20}`}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.3}
                    markerEnd={`url(#${marker})`}
                  />
                  <rect x={x1 + 42} y={y + 2} width={lblW} height={16} rx={2} fill={tokens.paper} />
                  <text x={x1 + 48} y={y + 13} fill={color} fontSize={fontSize} fontFamily={isWide ? tokens.fontSans : tokens.fontMono}>
                    {text}
                  </text>
                </g>
              );
            }

            const midX = (x1 + x2) / 2;
            return (
              <g key={idx}>
                <path
                  d={`M ${x1} ${y} L ${x2} ${y}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={m.focal ? 1.6 : 1.2}
                  strokeDasharray={m.kind === "reply" ? "5,4" : undefined}
                  markerEnd={`url(#${marker})`}
                />
                <rect x={snap4(midX - lblW / 2)} y={y - 22} width={lblW} height={15} rx={2} fill={tokens.paper} />
                <text
                  x={midX}
                  y={y - 11}
                  fill={color}
                  fontSize={fontSize}
                  fontFamily={isWide ? tokens.fontSans : tokens.fontMono}
                  textAnchor="middle"
                >
                  {text}
                </text>
              </g>
            );
          })}

          {/* Actor header boxes */}
          {actors.map((a) => {
            const cx = actorX.get(a.id)!;
            const bw = 136;
            return (
              <g key={a.id} data-diagram-node="true">
                <rect x={cx - bw / 2} y={headerY} width={bw} height={headerH} rx={6} fill={tokens.paper} />
                <rect
                  x={cx - bw / 2}
                  y={headerY}
                  width={bw}
                  height={headerH}
                  rx={6}
                  fill={a.focal ? tokens.accentTint : tokens.surface}
                  stroke={a.focal ? tokens.accent : tokens.ruleSolid}
                  strokeWidth={a.focal ? 1.5 : 1}
                />
                <text
                  x={cx}
                  y={headerY + (a.sublabel ? 22 : 28)}
                  fill={tokens.ink}
                  fontSize={12}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                  textAnchor="middle"
                >
                  {a.label}
                </text>
                {a.sublabel ? (
                  <text
                    x={cx}
                    y={headerY + 38}
                    fill={tokens.muted}
                    fontSize={9}
                    fontFamily={tokens.fontMono}
                    textAnchor="middle"
                  >
                    {a.sublabel}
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

// ─── 48. Gantt Chart ──────────────────────────────────────────────────────────
export interface GanttTaskItem {
  id: string;
  label: string;
  group?: string;
  start: number;
  duration: number;
  progress?: number; // 0..100
  focal?: boolean;
}

export interface GanttDiagramProps extends DiagramCommonProps {
  ticks: string[];
  tasks: GanttTaskItem[];
  todayTick?: number;
}

export function GanttDiagram({
  ticks,
  tasks,
  todayTick,
  ...frameProps
}: GanttDiagramProps): React.JSX.Element {
  const labelW = 176;
  const tickW = 72;
  const rowH = 38;
  const totalTicks = Math.max(ticks.length, ...tasks.map((t) => t.start + t.duration), 1);
  const totalW = ceil4(labelW + totalTicks * tickW + 44);
  const totalH = ceil4(60 + tasks.length * rowH + 28);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="GANTT · TIMELINE SCHEDULE"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {/* Vertical tick grid */}
          {Array.from({ length: totalTicks }, (_, i) => {
            const x = labelW + i * tickW;
            return (
              <g key={i}>
                <line x1={x} y1={42} x2={x} y2={totalH - 20} stroke={tokens.rule} strokeWidth={0.8} />
                <text x={x + tickW / 2} y={32} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontMono} textAnchor="middle">
                  {ticks[i] ?? `T${i + 1}`}
                </text>
              </g>
            );
          })}

          {typeof todayTick === "number" ? (
            <line
              x1={labelW + todayTick * tickW}
              y1={36}
              x2={labelW + todayTick * tickW}
              y2={totalH - 16}
              stroke={tokens.accent}
              strokeWidth={1.5}
              strokeDasharray="4,3"
            />
          ) : null}

          {tasks.map((t, idx) => {
            const y = 52 + idx * rowH;
            const bx = labelW + t.start * tickW;
            const bw = Math.max(12, t.duration * tickW);
            const color = t.focal ? tokens.accent : seriesColor(idx, tokens);
            return (
              <g key={t.id}>
                <text x={24} y={y + 18} fill={tokens.ink} fontSize={11} fontWeight={500} fontFamily={tokens.fontSans}>
                  {t.label}
                </text>
                <rect x={bx} y={y + 4} width={bw} height={20} rx={4} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={1.2} />
                {typeof t.progress === "number" && t.progress > 0 ? (
                  <rect
                    x={bx}
                    y={y + 4}
                    width={(bw * Math.min(100, t.progress)) / 100}
                    height={20}
                    rx={4}
                    fill={color}
                    fillOpacity={0.68}
                  />
                ) : null}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 49. Sankey Flow Diagram ──────────────────────────────────────────────────
export interface SankeyNodeItem {
  id: string;
  label: string;
  column: number;
  focal?: boolean;
}

export interface SankeyLinkItem {
  from: string;
  to: string;
  value: number;
}

export interface SankeyDiagramProps extends DiagramCommonProps {
  nodes: SankeyNodeItem[];
  links: SankeyLinkItem[];
}

export function SankeyDiagram({
  nodes,
  links,
  ...frameProps
}: SankeyDiagramProps): React.JSX.Element {
  const maxCol = Math.max(0, ...nodes.map((n) => n.column));
  const totalW = ceil4(Math.max(640, 120 + (maxCol + 1) * 200));
  const totalH = 380;
  const padX = 52;
  const padY = 40;
  const nodeW = 16;
  const usableH = totalH - padY * 2;
  const colStep = maxCol > 0 ? (totalW - padX * 2 - nodeW) / maxCol : 0;

  // Compute node totals
  const inSum = new Map<string, number>();
  const outSum = new Map<string, number>();
  for (const lk of links) {
    outSum.set(lk.from, (outSum.get(lk.from) ?? 0) + lk.value);
    inSum.set(lk.to, (inSum.get(lk.to) ?? 0) + lk.value);
  }
  const nodeValue = new Map<string, number>();
  for (const n of nodes) {
    nodeValue.set(n.id, Math.max(1, inSum.get(n.id) ?? 0, outSum.get(n.id) ?? 0));
  }

  // Layout per column
  const colGroups = new Map<number, SankeyNodeItem[]>();
  for (const n of nodes) {
    colGroups.set(n.column, [...(colGroups.get(n.column) ?? []), n]);
  }
  const maxColSum = Math.max(
    1,
    ...[...colGroups.values()].map((list) =>
      list.reduce((a, b) => a + (nodeValue.get(b.id) ?? 1), 0),
    ),
  );

  const nodeGeom = new Map<string, { x: number; y: number; h: number; idx: number }>();
  let globalIdx = 0;
  for (const [col, list] of colGroups.entries()) {
    const gap = 16;
    const avail = Math.max(40, usableH - gap * Math.max(0, list.length - 1));
    let cy = padY;
    for (const n of list) {
      const h = Math.max(18, ((nodeValue.get(n.id) ?? 1) / maxColSum) * avail);
      nodeGeom.set(n.id, { x: padX + col * colStep, y: cy, h, idx: globalIdx++ });
      cy += h + gap;
    }
  }

  const outOffset = new Map<string, number>();
  const inOffset = new Map<string, number>();
  const routedLinks = links
    .map((lk, idx) => {
      const g1 = nodeGeom.get(lk.from);
      const g2 = nodeGeom.get(lk.to);
      if (!g1 || !g2) return null;
      const sTotal = nodeValue.get(lk.from) ?? 1;
      const tTotal = nodeValue.get(lk.to) ?? 1;
      const bandH = Math.max(4, Math.min((lk.value / sTotal) * g1.h, (lk.value / tTotal) * g2.h));
      const sy = g1.y + (outOffset.get(lk.from) ?? 0) + bandH / 2;
      const ty = g2.y + (inOffset.get(lk.to) ?? 0) + bandH / 2;
      outOffset.set(lk.from, (outOffset.get(lk.from) ?? 0) + bandH);
      inOffset.set(lk.to, (inOffset.get(lk.to) ?? 0) + bandH);
      const sx = g1.x + nodeW;
      const tx = g2.x;
      const mid = (sx + tx) / 2;
      return { idx, g1Idx: g1.idx, sx, sy, tx, ty, mid, bandH };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="SANKEY · QUANTITY SPLIT & MERGE"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {routedLinks.map((rl) => {
            const color = seriesColor(rl.g1Idx, tokens);
            return (
              <path
                key={rl.idx}
                d={`M ${rl.sx} ${rl.sy} C ${rl.mid} ${rl.sy}, ${rl.mid} ${rl.ty}, ${rl.tx} ${rl.ty}`}
                fill="none"
                stroke={color}
                strokeWidth={rl.bandH}
                strokeOpacity={0.28}
              />
            );
          })}

          {nodes.map((n) => {
            const g = nodeGeom.get(n.id)!;
            const color = n.focal ? tokens.accent : seriesColor(g.idx, tokens);
            const isLast = n.column === maxCol;
            const text = `${n.label} (${nodeValue.get(n.id)})`;
            const lblW = ceil4(text.length * 6.5 + 12);
            const tx = isLast ? g.x - 8 : g.x + nodeW + 8;
            const rectX = isLast ? tx - lblW + 4 : tx - 4;
            return (
              <g key={n.id}>
                <rect x={g.x} y={g.y} width={nodeW} height={g.h} rx={3} fill={color} />
                <rect
                  x={rectX}
                  y={g.y + g.h / 2 - 8}
                  width={lblW}
                  height={16}
                  rx={3}
                  fill={tokens.paper}
                  fillOpacity={0.9}
                />
                <text
                  x={tx}
                  y={g.y + g.h / 2 + 4}
                  fill={tokens.ink}
                  fontSize={11}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                  textAnchor={isLast ? "end" : "start"}
                >
                  {text}
                </text>
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 50. Kanban Board (with WIP Limits & Blocked Items) ───────────────────────
export interface KanbanCardItem {
  id: string;
  title: string;
  owner?: string;
  blocked?: boolean;
  focal?: boolean;
}

export interface KanbanColumnItem {
  id: string;
  label: string;
  wipLimit?: number;
  cards: KanbanCardItem[];
}

export interface KanbanDiagramProps extends DiagramCommonProps {
  columns: KanbanColumnItem[];
}

export function KanbanDiagram({
  columns,
  ...frameProps
}: KanbanDiagramProps): React.JSX.Element {
  const colW = 200;
  const gap = 16;
  const cardH = 56;
  const maxCards = Math.max(1, ...columns.map((c) => c.cards.length));
  const totalW = ceil4(48 + columns.length * colW + Math.max(0, columns.length - 1) * gap);
  const totalH = ceil4(96 + maxCards * (cardH + 10) + 28);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="KANBAN · WIP & FLOW"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {columns.map((col, cIdx) => {
            const x = 24 + cIdx * (colW + gap);
            const overWip = typeof col.wipLimit === "number" && col.cards.length > col.wipLimit;
            return (
              <g key={col.id}>
                <rect
                  x={x}
                  y={20}
                  width={colW}
                  height={totalH - 40}
                  rx={8}
                  fill={tokens.paper2}
                  fillOpacity={0.55}
                  stroke={overWip ? tokens.danger : tokens.rule}
                  strokeWidth={overWip ? 1.5 : 1}
                />
                <text x={x + 12} y={42} fill={tokens.ink} fontSize={11} fontWeight={600} fontFamily={tokens.fontSans}>
                  {col.label}
                </text>
                <text
                  x={x + colW - 12}
                  y={42}
                  fill={overWip ? tokens.danger : tokens.muted}
                  fontSize={9}
                  fontWeight={600}
                  fontFamily={tokens.fontMono}
                  textAnchor="end"
                >
                  {col.cards.length}
                  {typeof col.wipLimit === "number" ? `/${col.wipLimit} WIP` : ""}
                </text>

                {col.cards.map((card, rIdx) => {
                  const cy = 58 + rIdx * (cardH + 10);
                  return (
                    <g key={card.id}>
                      <rect
                        x={x + 10}
                        y={cy}
                        width={colW - 20}
                        height={cardH}
                        rx={6}
                        fill={card.blocked ? tokens.dangerTint : card.focal ? tokens.accentTint : tokens.surface}
                        stroke={card.blocked ? tokens.danger : card.focal ? tokens.accent : tokens.ruleSolid}
                        strokeWidth={card.blocked || card.focal ? 1.4 : 1}
                      />
                      <text x={x + 20} y={cy + 22} fill={tokens.ink} fontSize={11} fontWeight={600} fontFamily={tokens.fontSans}>
                        {card.title}
                      </text>
                      <text x={x + 20} y={cy + 40} fill={card.blocked ? tokens.danger : tokens.muted} fontSize={9} fontFamily={tokens.fontMono}>
                        {card.blocked ? "BLOCKED" : card.owner ?? card.id}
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

// ─── 51. Timeline ─────────────────────────────────────────────────────────────
export interface TimelineEventItem {
  id: string;
  date: string;
  title: string;
  detail?: string;
  focal?: boolean;
}

export interface TimelineDiagramProps extends DiagramCommonProps {
  events: TimelineEventItem[];
}

export function TimelineDiagram({
  events,
  ...frameProps
}: TimelineDiagramProps): React.JSX.Element {
  const stepW = 168;
  const totalW = ceil4(Math.max(560, 80 + events.length * stepW));
  const totalH = 280;
  const axisY = totalH / 2;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="TIMELINE · CHRONOLOGY"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          <line x1={36} y1={axisY} x2={totalW - 36} y2={axisY} stroke={tokens.ruleSolid} strokeWidth={2} />
          {events.map((ev, idx) => {
            const x = snap4(84 + idx * stepW);
            const above = idx % 2 === 0;
            const stemEnd = above ? axisY - 32 : axisY + 32;
            const cardY = above ? stemEnd - 64 : stemEnd;
            return (
              <g key={ev.id}>
                <line x1={x} y1={axisY} x2={x} y2={stemEnd} stroke={ev.focal ? tokens.accent : tokens.muted} strokeWidth={1.2} />
                <circle cx={x} cy={axisY} r={6} fill={ev.focal ? tokens.accent : tokens.surface} stroke={ev.focal ? tokens.accent : tokens.ink} strokeWidth={2} />
                <rect
                  x={x - 68}
                  y={cardY}
                  width={136}
                  height={64}
                  rx={6}
                  fill={ev.focal ? tokens.accentTint : tokens.surface}
                  stroke={ev.focal ? tokens.accent : tokens.ruleSolid}
                />
                <text x={x} y={cardY + 18} fill={ev.focal ? tokens.accent : tokens.muted} fontSize={8} fontWeight={600} fontFamily={tokens.fontMono} textAnchor="middle">
                  {ev.date}
                </text>
                <text x={x} y={cardY + 36} fill={tokens.ink} fontSize={11} fontWeight={600} fontFamily={tokens.fontSans} textAnchor="middle">
                  {ev.title}
                </text>
                {ev.detail ? (
                  <text x={x} y={cardY + 52} fill={tokens.muted} fontSize={9} fontFamily={tokens.fontSans} textAnchor="middle">
                    {ev.detail}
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

// ─── 52. Steps Diagram ────────────────────────────────────────────────────────
export interface StepsCardItem {
  id: string;
  title: string;
  detail?: string;
  icon?: DiagramIconName;
  focal?: boolean;
}

export interface StepsDiagramProps extends DiagramCommonProps {
  steps: StepsCardItem[];
}

export function StepsDiagram({
  steps,
  ...frameProps
}: StepsDiagramProps): React.JSX.Element {
  const cardW = 204;
  const gap = 32;
  const totalW = ceil4(64 + steps.length * cardW + Math.max(0, steps.length - 1) * gap);
  const totalH = 204;

  const wrapDetail = (text: string, maxChars = 26): string[] => {
    if (text.length <= maxChars) return [text];
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let curr = "";
    for (const word of words) {
      if (!curr) {
        curr = word;
      } else if (curr.length + 1 + word.length <= maxChars) {
        curr += ` ${word}`;
      } else {
        lines.push(curr);
        curr = word;
      }
    }
    if (curr) lines.push(curr);
    return lines.slice(0, 2);
  };

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="STEPS · ORDERED METHOD"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          {steps.map((s, idx) => {
            const x = 32 + idx * (cardW + gap);
            const y = 36;
            const h = 128;
            const detailLines = s.detail ? wrapDetail(s.detail) : [];
            return (
              <g key={s.id}>
                {idx < steps.length - 1 ? (
                  <path
                    d={`M ${x + cardW} ${y + h / 2} L ${x + cardW + gap - 4} ${y + h / 2}`}
                    stroke={tokens.muted}
                    strokeWidth={1.4}
                    markerEnd={`url(#${idPrefix}-arrow)`}
                  />
                ) : null}
                <rect
                  x={x}
                  y={y}
                  width={cardW}
                  height={h}
                  rx={6}
                  fill={s.focal ? tokens.accentTint : tokens.surface}
                  stroke={s.focal ? tokens.accent : tokens.ruleSolid}
                  strokeWidth={s.focal ? 1.5 : 1}
                />
                <text x={x + 14} y={y + 24} fill={s.focal ? tokens.accent : tokens.muted} fontSize={10} fontWeight={600} fontFamily={tokens.fontMono}>
                  0{idx + 1}
                </text>
                {s.icon ? (
                  <DiagramIcon name={s.icon} x={x + cardW - 28} y={y + 12} size={16} color={s.focal ? tokens.accent : tokens.muted} />
                ) : null}
                <text x={x + 14} y={y + 56} fill={tokens.ink} fontSize={12.5} fontWeight={600} fontFamily={tokens.fontSans}>
                  {s.title}
                </text>
                {detailLines.map((line, lIdx) => (
                  <text
                    key={lIdx}
                    x={x + 14}
                    y={y + 78 + lIdx * 15}
                    fill={tokens.muted}
                    fontSize={10}
                    fontFamily={tokens.fontSans}
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}
