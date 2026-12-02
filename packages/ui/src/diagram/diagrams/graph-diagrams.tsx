import React from "react";
import {
  ceil4,
  computeFanOffsets,
  getPortPoint,
  pointsToRoundedOrthogonalPath,
  routeOrthogonalPoints,
  snap4,
  type Rect,
} from "../core/geometry";
import {
  DiagramConnectorEdge,
  DiagramFrame,
  DiagramNodeBox,
  DiagramZoneBox,
} from "../core/primitives";
import {
  containsWideScript,
  estimateTextWidth,
  resolveNodeTreatment,
  seriesColor,
} from "../core/tokens";
import type { DiagramCommonProps, NodeTreatment } from "../types";
import {
  computeGraphZoneLayout,
  computeSafeNodeWidth,
  GraphZoneKernel,
  type GraphEdgeItem,
  type GraphNodeItem,
  type GraphZoneItem,
} from "../kernels/graph-zone";

// ─── 1. Architecture ──────────────────────────────────────────────────────────
export interface ArchitectureDiagramProps extends DiagramCommonProps {
  nodes: GraphNodeItem[];
  edges: GraphEdgeItem[];
  zones?: GraphZoneItem[];
  direction?: "LR" | "TB";
  onNodeClick?: (node: GraphNodeItem) => void;
}

export function ArchitectureDiagram(props: ArchitectureDiagramProps): React.JSX.Element {
  return <GraphZoneKernel {...props} defaultEyebrow="ARCHITECTURE · HULIAN" />;
}

// ─── 2. Architecture Delta (Before / After + Changes Ledger) ──────────────────
export type ArchitectureDeltaChangeKind = "added" | "removed" | "modified" | "moved" | "rewired";

export interface ArchitectureDeltaChange {
  kind: ArchitectureDeltaChangeKind;
  subject: string;
  detail: string;
}

export interface ArchitectureDeltaNode extends GraphNodeItem {
  changeState?: "unchanged" | "added" | "removed" | "changed" | "moved";
}

export interface ArchitectureDeltaDiagramProps extends DiagramCommonProps {
  before: { label?: string; sublabel?: string; nodes: ArchitectureDeltaNode[]; edges: GraphEdgeItem[] };
  after: { label?: string; sublabel?: string; nodes: ArchitectureDeltaNode[]; edges: GraphEdgeItem[] };
  changes: ArchitectureDeltaChange[];
  preserved?: string[];
}

export function ArchitectureDeltaDiagram({
  before,
  after,
  changes,
  preserved,
  legend,
  ...frameProps
}: ArchitectureDeltaDiagramProps): React.JSX.Element {
  const beforeIds = new Set(before.nodes.map((n) => n.id));
  const afterIds = new Set(after.nodes.map((n) => n.id));
  const changedSubjects = new Set(
    changes
      .filter((c) => c.kind === "modified")
      .map((c) => c.subject.toLowerCase()),
  );
  const movedSubjects = new Set(
    changes
      .filter((c) => c.kind === "moved")
      .map((c) => c.subject.toLowerCase()),
  );

  const inferState = (
    node: ArchitectureDeltaNode,
    side: "before" | "after",
  ): NonNullable<ArchitectureDeltaNode["changeState"]> => {
    if (node.changeState) return node.changeState;
    const keyId = node.id.toLowerCase();
    const keyLbl = node.label.toLowerCase();
    if (side === "before" && !afterIds.has(node.id)) return "removed";
    if (side === "after" && !beforeIds.has(node.id)) return "added";
    if (movedSubjects.has(keyId) || movedSubjects.has(keyLbl)) return "moved";
    if (changedSubjects.has(keyId) || changedSubjects.has(keyLbl)) return "changed";
    return "unchanged";
  };

  const toDecoratedNode = (
    node: ArchitectureDeltaNode,
    side: "before" | "after",
  ): GraphNodeItem & { _deltaState: NonNullable<ArchitectureDeltaNode["changeState"]> } => {
    const state = inferState(node, side);
    const prefix =
      state === "added"
        ? "+"
        : state === "removed"
          ? "-"
          : state === "changed"
            ? "~"
            : state === "moved"
              ? "↔"
              : "=";
    const stateLabel = state.toUpperCase();
    const treatment: NodeTreatment =
      node.treatment ??
      (state === "changed"
        ? "focal"
        : state === "removed" || state === "moved"
          ? "optional"
          : "default");
    const tag = node.tag ?? `${prefix} ${node.id} · ${stateLabel}`;
    const minW = Math.max(168, ceil4(estimateTextWidth(tag.toUpperCase(), 7, "mono", 0.08) + 28));
    return {
      ...node,
      tag,
      width: node.width ?? Math.max(minW, computeSafeNodeWidth(node, minW)),
      height: node.height ?? (node.sublabel ? 68 : 60),
      treatment,
      _deltaState: state,
    };
  };

  const beforeDecorated = before.nodes.map((n) => toDecoratedNode(n, "before"));
  const afterDecorated = after.nodes.map((n) => toDecoratedNode(n, "after"));

  const left = computeGraphZoneLayout(beforeDecorated, before.edges, [], {
    direction: "TB",
    layerGap: 48,
    nodeGap: 24,
    paddingX: 20,
    paddingY: 20,
  });
  const right = computeGraphZoneLayout(afterDecorated, after.edges, [], {
    direction: "TB",
    layerGap: 48,
    nodeGap: 24,
    paddingX: 20,
    paddingY: 20,
  });

  const headerH = 54;
  const panelW = ceil4(Math.max(256, left.width, right.width));
  const ledgerW = 288;
  const colGap = 28;
  const preservedList =
    preserved ??
    beforeDecorated
      .filter((n) => n._deltaState === "unchanged")
      .map((n) => n.label);
  const ledgerItemH = 48;
  const minLedgerH = ceil4(
    changes.length * ledgerItemH + (preservedList.length > 0 ? 44 : 16),
  );
  const bodyH = ceil4(Math.max(232, left.height, right.height, minLedgerH));
  const totalW = ceil4(panelW * 2 + ledgerW + colGap * 2 + 48);
  const totalH = ceil4(headerH + bodyH + 24);

  const leftX = 24;
  const div1X = leftX + panelW + Math.floor(colGap / 2);
  const centerX = leftX + panelW + colGap;
  const div2X = centerX + ledgerW + Math.floor(colGap / 2);
  const rightX = centerX + ledgerW + colGap;

  const renderPanel = (
    layout: ReturnType<typeof computeGraphZoneLayout>,
    nodes: Array<GraphNodeItem & { _deltaState: NonNullable<ArchitectureDeltaNode["changeState"]> }>,
    offsetX: number,
    panelTitle: string,
    panelSub: string | undefined,
    tokens: Parameters<Parameters<typeof DiagramFrame>[0]["children"]>[0]["tokens"],
    idPrefix: string,
  ) => {
    const shiftX = offsetX + Math.floor((panelW - layout.width) / 2);
    const shiftY = headerH;
    const shiftedBoxes = new Map<string, Rect>();
    for (const [id, r] of layout.boxes) {
      shiftedBoxes.set(id, { ...r, x: r.x + shiftX, y: r.y + shiftY });
    }
    const obstacles = [...shiftedBoxes.values()];
    const shiftedEdges = layout.edges.map((e) => ({
      ...e,
      points: e.points.map((p) => ({ x: p.x + shiftX, y: p.y + shiftY })),
    }));
    const placed: Rect[] = [];

    return (
      <g>
        <text
          x={offsetX + 8}
          y={26}
          fill={tokens.ink}
          fontSize={13}
          fontWeight={600}
          fontFamily={tokens.fontSans}
        >
          {panelTitle}
        </text>
        {panelSub ? (
          <text
            x={offsetX + 8}
            y={42}
            fill={tokens.muted}
            fontSize={9.5}
            fontFamily={tokens.fontSans}
          >
            {panelSub}
          </text>
        ) : null}
        {shiftedEdges.map(({ edge, points, labelSide }, idx) => (
          <DiagramConnectorEdge
            key={`${offsetX}-e-${idx}`}
            points={points}
            idPrefix={idPrefix}
            label={edge.label}
            tone={edge.tone}
            dashed={edge.dashed}
            labelSide={labelSide}
            obstacles={obstacles}
            placedLabels={placed}
            tokens={tokens}
          />
        ))}
        {nodes.map((node) => {
          const rect = shiftedBoxes.get(node.id);
          if (!rect) return null;
          const isAdded = node._deltaState === "added";
          return (
            <g key={`${offsetX}-${node.id}`}>
              <DiagramNodeBox
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                label={node.label}
                sublabel={node.sublabel}
                tag={node.tag}
                treatment={node.treatment}
                icon={node.icon}
                watermark={node.watermark}
                tokens={tokens}
              />
              {isAdded ? (
                <rect
                  x={rect.x + 3}
                  y={rect.y + 3}
                  width={rect.width - 6}
                  height={rect.height - 6}
                  rx={4}
                  fill="none"
                  stroke={tokens.ink}
                  strokeWidth={0.75}
                  strokeOpacity={0.35}
                  pointerEvents="none"
                />
              ) : null}
            </g>
          );
        })}
      </g>
    );
  };

  const defaultLegend = legend ?? [
    { label: "= Unchanged", tone: "default" as const, shape: "box" as const },
    { label: "+ Added", tone: "backend" as const, shape: "box" as const },
    { label: "- Removed", tone: "default" as const, shape: "box" as const, dashed: true },
    { label: "~ Changed", tone: "focal" as const, shape: "box" as const },
    { label: "Rewired", tone: "accent" as const, shape: "line" as const },
  ];

  const totalCompCount = new Set([...beforeIds, ...afterIds]).size;
  const totalRelCount = Math.max(before.edges.length, after.edges.length);

  return (
    <DiagramFrame
      {...frameProps}
      legend={defaultLegend}
      defaultEyebrow="ARCHITECTURE DELTA · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          {renderPanel(
            left,
            beforeDecorated,
            leftX,
            before.label ?? "Before",
            before.sublabel ?? `${before.nodes.length} components · v1`,
            tokens,
            idPrefix,
          )}

          {/* Crisp editorial vertical dividers */}
          <line x1={div1X} y1={16} x2={div1X} y2={totalH - 12} stroke={tokens.rule} strokeWidth={0.9} />
          <line x1={div2X} y1={16} x2={div2X} y2={totalH - 12} stroke={tokens.rule} strokeWidth={0.9} />

          {/* Center Changes Ledger Column (matches diagram-design 3-column editorial delta layout) */}
          <g>
            <text
              x={centerX + 4}
              y={26}
              fill={tokens.ink}
              fontSize={13}
              fontWeight={600}
              fontFamily={tokens.fontSans}
            >
              Changes
            </text>
            <text
              x={centerX + 4}
              y={42}
              fill={tokens.muted}
              fontSize={9.5}
              fontFamily={tokens.fontSans}
            >
              {`${totalCompCount} components · ${totalRelCount} relationships · ${changes.length} changes`}
            </text>
            {changes.map((c, idx) => {
              const cy = headerH + 14 + idx * ledgerItemH;
              const kindLabel =
                c.kind === "added"
                  ? "ADDED"
                  : c.kind === "removed"
                    ? "REMOVED"
                    : c.kind === "moved"
                      ? "MOVED"
                      : c.kind === "rewired"
                        ? "REWIRED"
                        : "CHANGED";
              const badgeColor =
                c.kind === "added"
                  ? tokens.success
                  : c.kind === "removed"
                    ? tokens.danger
                    : c.kind === "modified"
                      ? tokens.accent
                      : tokens.muted;
              return (
                <g key={idx}>
                  {idx > 0 ? (
                    <line
                      x1={centerX + 26}
                      y1={cy - 12}
                      x2={centerX + ledgerW - 4}
                      y2={cy - 12}
                      stroke={tokens.rule}
                      strokeWidth={0.75}
                    />
                  ) : null}
                  <text
                    x={centerX + 4}
                    y={cy + 4}
                    fill={tokens.soft}
                    fontSize={8.5}
                    fontFamily={tokens.fontMono}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </text>
                  <text
                    x={centerX + 26}
                    y={cy + 3}
                    fill={badgeColor}
                    fontSize={8}
                    fontWeight={600}
                    fontFamily={tokens.fontMono}
                    letterSpacing="0.08em"
                  >
                    {`${kindLabel} · ${c.subject}`}
                  </text>
                  <text
                    x={centerX + 26}
                    y={cy + 20}
                    fill={tokens.ink}
                    fontSize={10.5}
                    fontFamily={tokens.fontSans}
                  >
                    {c.detail}
                  </text>
                </g>
              );
            })}
            {preservedList.length > 0 ? (
              <g>
                <text
                  x={centerX + 4}
                  y={headerH + 22 + changes.length * ledgerItemH}
                  fill={tokens.soft}
                  fontSize={7.5}
                  fontWeight={600}
                  fontFamily={tokens.fontMono}
                  letterSpacing="0.12em"
                >
                  PRESERVED
                </text>
                <text
                  x={centerX + 4}
                  y={headerH + 38 + changes.length * ledgerItemH}
                  fill={tokens.muted}
                  fontSize={9.5}
                  fontFamily={tokens.fontSans}
                >
                  {preservedList.join(" · ")}
                </text>
              </g>
            ) : null}
          </g>

          {renderPanel(
            right,
            afterDecorated,
            rightX,
            after.label ?? "After",
            after.sublabel ?? `${after.nodes.length} components · v2`,
            tokens,
            idPrefix,
          )}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 3. IT Current-State ──────────────────────────────────────────────────────
export interface ItCurrentStateDiagramProps extends DiagramCommonProps {
  departments: GraphZoneItem[];
  systems: GraphNodeItem[];
  links: GraphEdgeItem[];
}

export function ItCurrentStateDiagram({
  departments,
  systems,
  links,
  ...rest
}: ItCurrentStateDiagramProps): React.JSX.Element {
  return (
    <GraphZoneKernel
      {...rest}
      zones={departments}
      nodes={systems}
      edges={links}
      direction="LR"
      defaultEyebrow="IT CURRENT-STATE · HULIAN"
    />
  );
}

// ─── 4. Deployment ────────────────────────────────────────────────────────────
export interface DeploymentDiagramProps extends DiagramCommonProps {
  zones: GraphZoneItem[];
  nodes: GraphNodeItem[];
  edges: GraphEdgeItem[];
  direction?: "LR" | "TB";
}

export function DeploymentDiagram(props: DeploymentDiagramProps): React.JSX.Element {
  return <GraphZoneKernel {...props} defaultEyebrow="DEPLOYMENT · HULIAN" />;
}

// ─── 5. High-Level Stack ──────────────────────────────────────────────────────
export interface HighLevelDiagramProps extends DiagramCommonProps {
  tiers: GraphZoneItem[];
  components: GraphNodeItem[];
  connections: GraphEdgeItem[];
}

export function HighLevelDiagram({
  tiers,
  components,
  connections,
  ...rest
}: HighLevelDiagramProps): React.JSX.Element {
  return (
    <GraphZoneKernel
      {...rest}
      zones={tiers}
      nodes={components}
      edges={connections}
      direction="LR"
      defaultEyebrow="HIGH-LEVEL STACK · HULIAN"
    />
  );
}

// ─── 6. Data Flow ─────────────────────────────────────────────────────────────
export interface DataFlowDiagramProps extends DiagramCommonProps {
  nodes: GraphNodeItem[];
  flows: GraphEdgeItem[];
  zones?: GraphZoneItem[];
  direction?: "LR" | "TB";
}

export function DataFlowDiagram({
  nodes,
  flows,
  zones,
  direction = "LR",
  ...rest
}: DataFlowDiagramProps): React.JSX.Element {
  return (
    <GraphZoneKernel
      {...rest}
      nodes={nodes}
      edges={flows}
      zones={zones}
      direction={direction}
      defaultEyebrow="DATA FLOW · HULIAN"
    />
  );
}

// ─── 7. DP Integration (Sources → Core → Consumers) ───────────────────────────
export interface DpIntegrationDiagramProps extends DiagramCommonProps {
  sources: GraphNodeItem[];
  core: GraphNodeItem[];
  consumers: GraphNodeItem[];
  edges: GraphEdgeItem[];
}

export function DpIntegrationDiagram({
  sources,
  core,
  consumers,
  edges,
  ...rest
}: DpIntegrationDiagramProps): React.JSX.Element {
  const zones: GraphZoneItem[] = [
    { id: "sources", label: "Sources" },
    { id: "core", label: "Data Platform Core", accent: true },
    { id: "consumers", label: "Consumers" },
  ];
  const nodes: GraphNodeItem[] = [
    ...sources.map((n, i) => ({ ...n, zone: "sources", layer: 0, order: i, tag: n.tag ?? "SRC" })),
    ...core.map((n, i) => ({
      ...n,
      zone: "core",
      layer: 1,
      order: i,
      tag: n.tag ?? "CORE",
      treatment: n.treatment ?? ("focal" as NodeTreatment),
    })),
    ...consumers.map((n, i) => ({
      ...n,
      zone: "consumers",
      layer: 2,
      order: i,
      tag: n.tag ?? "APP",
    })),
  ];
  return (
    <GraphZoneKernel
      {...rest}
      zones={zones}
      nodes={nodes}
      edges={edges}
      direction="LR"
      defaultEyebrow="DP INTEGRATION · HULIAN"
    />
  );
}

// ─── 8. Medallion (Bronze / Silver / Gold) ────────────────────────────────────
export interface MedallionTier {
  id: "bronze" | "silver" | "gold" | string;
  label: string;
  policy?: string;
  tables: Array<{ id: string; label: string; sublabel?: string; focal?: boolean }>;
}

export interface MedallionDiagramProps extends DiagramCommonProps {
  tiers: MedallionTier[];
  edges: GraphEdgeItem[];
}

export function MedallionDiagram({
  tiers,
  edges,
  ...rest
}: MedallionDiagramProps): React.JSX.Element {
  const zones: GraphZoneItem[] = tiers.map((t, idx) => ({
    id: t.id,
    label: t.label,
    sublabel: t.policy,
    accent: idx === tiers.length - 1,
  }));
  const nodes: GraphNodeItem[] = tiers.flatMap((t, tierIdx) =>
    t.tables.map((tbl, i) => ({
      id: tbl.id,
      label: tbl.label,
      sublabel: tbl.sublabel,
      zone: t.id,
      layer: tierIdx,
      order: i,
      tag: t.id.slice(0, 6).toUpperCase(),
      treatment: tbl.focal ? "focal" : tierIdx === 0 ? "store" : "backend",
    })),
  );
  return (
    <GraphZoneKernel
      {...rest}
      zones={zones}
      nodes={nodes}
      edges={edges}
      direction="LR"
      defaultEyebrow="MEDALLION LAKEHOUSE · HULIAN"
    />
  );
}

// ─── 9. Flowchart ─────────────────────────────────────────────────────────────
export interface FlowchartNodeItem extends GraphNodeItem {
  kind?: "start" | "process" | "decision" | "end";
}

export interface FlowchartDiagramProps extends DiagramCommonProps {
  nodes: FlowchartNodeItem[];
  edges: GraphEdgeItem[];
  direction?: "LR" | "TB";
}

export function FlowchartDiagram({
  nodes,
  edges,
  direction = "TB",
  ...rest
}: FlowchartDiagramProps): React.JSX.Element {
  const mapped: GraphNodeItem[] = nodes.map((n) => ({
    ...n,
    shape:
      n.shape ??
      (n.kind === "decision"
        ? "diamond"
        : n.kind === "start" || n.kind === "end"
          ? "oval"
          : "rect"),
    tag: n.kind === "decision" || n.kind === "start" || n.kind === "end" ? undefined : n.tag,
    treatment:
      n.treatment ??
      (n.kind === "decision"
        ? "backend"
        : n.kind === "start"
          ? "default"
          : n.kind === "end"
            ? "focal"
            : "backend"),
  }));
  return (
    <GraphZoneKernel
      {...rest}
      nodes={mapped}
      edges={edges}
      direction={direction}
      defaultEyebrow="FLOWCHART · SHAPE CARRIES TYPE"
    />
  );
}

// ─── 10. State Machine (incl. Lifecycle Phase Map) ────────────────────────────
export interface StateMachineNode {
  id: string;
  label: string;
  sublabel?: string;
  kind?: "initial" | "normal" | "focal" | "terminal" | "error";
  phase?: string;
  layer?: number;
}

export interface StateMachineTransition {
  from: string;
  to: string;
  event: string;
  guard?: string;
  dashed?: boolean;
  focal?: boolean;
}

export interface StateMachineDiagramProps extends DiagramCommonProps {
  states: StateMachineNode[];
  transitions: StateMachineTransition[];
  direction?: "LR" | "TB";
}

export function StateMachineDiagram({
  states,
  transitions,
  direction = "LR",
  ...rest
}: StateMachineDiagramProps): React.JSX.Element {
  const phaseNames = [...new Set(states.map((s) => s.phase).filter((p): p is string => Boolean(p)))];
  const zones: GraphZoneItem[] = phaseNames.map((p) => ({ id: p, label: p }));
  const nodes: GraphNodeItem[] = states.map((s) => ({
    id: s.id,
    label: s.label,
    sublabel: s.sublabel,
    zone: s.phase,
    layer: s.layer,
    tag: s.kind === "error" ? "ERR" : "STATE",
    treatment:
      s.kind === "focal"
        ? "focal"
        : s.kind === "terminal"
          ? "store"
          : s.kind === "error"
            ? "danger"
            : "backend",
  }));
  const edges: GraphEdgeItem[] = transitions.map((t) => ({
    from: t.from,
    to: t.to,
    label: t.guard ? `${t.event} [${t.guard}]` : t.event,
    dashed: t.dashed,
    tone: t.focal ? "accent" : "default",
  }));

  const layout = computeGraphZoneLayout(nodes, edges, zones, {
    direction,
    paddingX: 84,
    paddingY: 56,
  });
  const allNodeRects = [...layout.boxes.values()];
  const initialState = states.find((s) => s.kind === "initial");
  const terminalState = states.find((s) => s.kind === "terminal");
  const initialBox = initialState ? layout.boxes.get(initialState.id) : undefined;
  const terminalBox = terminalState ? layout.boxes.get(terminalState.id) : undefined;
  const extraRight = terminalBox ? 56 : 0;

  return (
    <DiagramFrame
      {...rest}
      defaultEyebrow="STATE MACHINE · TRANSITIONS & GUARDS"
      contentWidth={layout.width + extraRight}
      contentHeight={layout.height}
    >
      {({ tokens, idPrefix }) => (
        <>
          {layout.zoneRects.map(({ zone, rect }) => (
            <DiagramZoneBox
              key={zone.id}
              x={rect.x}
              y={rect.y}
              width={rect.width}
              height={rect.height}
              label={zone.label}
              sublabel={zone.sublabel}
              dashed={zone.dashed}
              accent={zone.accent}
              tokens={tokens}
            />
          ))}

          {/* Standard UML filled start dot → initial state */}
          {initialBox ? (
            <g>
              <line
                x1={initialBox.x - 40}
                y1={initialBox.y + initialBox.height / 2}
                x2={initialBox.x - 2}
                y2={initialBox.y + initialBox.height / 2}
                stroke={tokens.muted}
                strokeWidth={1.2}
                markerEnd={`url(#${idPrefix}-arrow)`}
              />
              <circle
                cx={initialBox.x - 46}
                cy={initialBox.y + initialBox.height / 2}
                r={6}
                fill={tokens.ink}
              />
            </g>
          ) : null}

          {/* Standard UML terminal double ring */}
          {terminalBox ? (
            <g>
              <line
                x1={terminalBox.x + terminalBox.width}
                y1={terminalBox.y + terminalBox.height / 2}
                x2={terminalBox.x + terminalBox.width + 32}
                y2={terminalBox.y + terminalBox.height / 2}
                stroke={tokens.muted}
                strokeWidth={1.2}
                markerEnd={`url(#${idPrefix}-arrow)`}
              />
              <circle
                cx={terminalBox.x + terminalBox.width + 42}
                cy={terminalBox.y + terminalBox.height / 2}
                r={8}
                fill="none"
                stroke={tokens.ink}
                strokeWidth={1.2}
              />
              <circle
                cx={terminalBox.x + terminalBox.width + 42}
                cy={terminalBox.y + terminalBox.height / 2}
                r={5}
                fill={tokens.ink}
              />
            </g>
          ) : null}

          {layout.edges.map(({ edge, points, labelSide }, idx) => (
            <DiagramConnectorEdge
              key={edge.id ?? `${edge.from}-${edge.to}-${idx}`}
              points={points}
              idPrefix={idPrefix}
              label={edge.label}
              tone={edge.tone}
              dashed={edge.dashed}
              labelSide={labelSide}
              obstacles={allNodeRects}
              tokens={tokens}
            />
          ))}

          {nodes.map((node) => {
            const rect = layout.boxes.get(node.id);
            if (!rect) return null;
            return (
              <DiagramNodeBox
                key={node.id}
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                label={node.label}
                sublabel={node.sublabel}
                tag={node.tag}
                treatment={node.treatment}
                tokens={tokens}
              />
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 11. Swimlane ─────────────────────────────────────────────────────────────
export interface SwimlaneLane {
  id: string;
  label: string;
  role?: string;
}

export interface SwimlaneStep {
  id: string;
  lane: string;
  col: number;
  label: string;
  sublabel?: string;
  focal?: boolean;
}

export interface SwimlaneDiagramProps extends DiagramCommonProps {
  lanes: SwimlaneLane[];
  steps: SwimlaneStep[];
  handoffs: GraphEdgeItem[];
}

export function SwimlaneDiagram({
  lanes,
  steps,
  handoffs,
  ...frameProps
}: SwimlaneDiagramProps): React.JSX.Element {
  const headerW = 136;
  const colW = 196;
  const laneH = 104;
  const maxCol = Math.max(0, ...steps.map((s) => s.col));
  const totalW = ceil4(headerW + (maxCol + 1) * colW + 48);
  const totalH = ceil4(lanes.length * laneH + 40);

  const laneIdxMap = new Map(lanes.map((l, i) => [l.id, i]));
  const boxes = new Map<string, Rect>();
  for (const s of steps) {
    const row = laneIdxMap.get(s.lane) ?? 0;
    const nw = ceil4(Math.max(132, Math.min(168, estimateTextWidth(s.label, 12, "sans") + 32)));
    const nh = s.sublabel ? 60 : 48;
    const x = snap4(headerW + 24 + s.col * colW + (colW - 24 - nw) / 2);
    const y = snap4(20 + row * laneH + (laneH - nh) / 2);
    boxes.set(s.id, { x, y, width: nw, height: nh });
  }
  const allRects = [...boxes.values()];

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="SWIMLANE · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          {lanes.map((lane, idx) => {
            const ly = 20 + idx * laneH;
            return (
              <g key={lane.id}>
                <rect
                  x={16}
                  y={ly}
                  width={totalW - 32}
                  height={laneH}
                  fill={idx % 2 === 0 ? tokens.surface : tokens.paper2}
                  fillOpacity={0.5}
                  stroke={tokens.rule}
                  strokeWidth={1}
                />
                <rect
                  x={16}
                  y={ly}
                  width={headerW - 16}
                  height={laneH}
                  fill={tokens.paper2}
                  stroke={tokens.rule}
                  strokeWidth={1}
                />
                <text
                  x={28}
                  y={ly + laneH / 2 + (lane.role ? -2 : 4)}
                  fill={tokens.ink}
                  fontSize={12}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                >
                  {lane.label}
                </text>
                {lane.role ? (
                  <text
                    x={28}
                    y={ly + laneH / 2 + 14}
                    fill={tokens.muted}
                    fontSize={9}
                    fontFamily={tokens.fontMono}
                  >
                    {lane.role}
                  </text>
                ) : null}
              </g>
            );
          })}

          {handoffs.map((edge, idx) => {
            const sb = boxes.get(edge.from);
            const db = boxes.get(edge.to);
            if (!sb || !db) return null;
            const sameRow = Math.abs(sb.y - db.y) < 12;
            const sSide = sameRow ? (db.x >= sb.x ? "right" : "left") : db.y > sb.y ? "bottom" : "top";
            const tSide = sameRow ? (db.x >= sb.x ? "left" : "right") : db.y > sb.y ? "top" : "bottom";
            const start = getPortPoint(
              sb,
              sSide,
              snap4((sSide === "left" || sSide === "right" ? sb.height : sb.width) / 2),
            );
            const end = getPortPoint(
              db,
              tSide,
              snap4((tSide === "left" || tSide === "right" ? db.height : db.width) / 2),
            );
            if ((sSide === "bottom" && tSide === "top") || (sSide === "top" && tSide === "bottom")) {
              const minX = Math.max(sb.x + 12, db.x + 12);
              const maxX = Math.min(sb.x + sb.width - 12, db.x + db.width - 12);
              if (minX <= maxX) {
                const alignedX = snap4(Math.max(minX, Math.min(maxX, (start.x + end.x) / 2)));
                start.x = alignedX;
                end.x = alignedX;
              }
            } else if ((sSide === "right" && tSide === "left") || (sSide === "left" && tSide === "right")) {
              const minY = Math.max(sb.y + 10, db.y + 10);
              const maxY = Math.min(sb.y + sb.height - 10, db.y + db.height - 10);
              if (minY <= maxY) {
                const alignedY = snap4(Math.max(minY, Math.min(maxY, (start.y + end.y) / 2)));
                start.y = alignedY;
                end.y = alignedY;
              }
            }
            const obs = allRects.filter((r) => r !== sb && r !== db);
            const pts = routeOrthogonalPoints(start, end, sSide, tSide, obs, 0);
            return (
              <DiagramConnectorEdge
                key={edge.id ?? idx}
                points={pts}
                idPrefix={idPrefix}
                label={edge.label}
                tone={edge.tone}
                dashed={edge.dashed}
                obstacles={allRects}
                tokens={tokens}
              />
            );
          })}

          {steps.map((s) => {
            const r = boxes.get(s.id);
            if (!r) return null;
            return (
              <DiagramNodeBox
                key={s.id}
                x={r.x}
                y={r.y}
                width={r.width}
                height={r.height}
                label={s.label}
                sublabel={s.sublabel}
                treatment={s.focal ? "focal" : "default"}
                tokens={tokens}
              />
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 12. Process (Multi-Actor + Optional Semantic Stage Slots) ────────────────
export interface ProcessStageItem {
  id: string;
  label: string;
  actor?: string;
  slots?: Record<string, string>;
  focal?: boolean;
}

export interface ProcessDiagramProps extends DiagramCommonProps {
  stages: ProcessStageItem[];
  slotOrder?: string[];
  handoffs?: GraphEdgeItem[];
}

export function ProcessDiagram({
  stages,
  slotOrder,
  handoffs,
  ...frameProps
}: ProcessDiagramProps): React.JSX.Element {
  const keys =
    slotOrder ??
    [...new Set(stages.flatMap((s) => (s.slots ? Object.keys(s.slots) : [])))];

  if (keys.length === 0) {
    const nodes: GraphNodeItem[] = stages.map((s, idx) => ({
      id: s.id,
      label: s.label,
      sublabel: s.actor,
      layer: idx,
      tag: `S${idx + 1}`,
      treatment: s.focal ? "focal" : "default",
    }));
    const edges: GraphEdgeItem[] =
      handoffs ??
      stages.slice(0, -1).map((s, idx) => ({
        from: s.id,
        to: stages[idx + 1]!.id,
      }));
    return <GraphZoneKernel {...frameProps} nodes={nodes} edges={edges} defaultEyebrow="PROCESS · HULIAN" />;
  }

  // Semantic slot matrix view (Stage framework with semantic slots)
  const labelColW = 128;
  const colW = 192;
  const rowH = 56;
  const headerH = 52;
  const totalW = ceil4(labelColW + stages.length * colW + 48);
  const totalH = ceil4(headerH + keys.length * rowH + 40);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="PROCESS · STAGE FRAMEWORK"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          {stages.map((st, cIdx) => {
            const x = labelColW + 24 + cIdx * colW;
            return (
              <g key={st.id}>
                <rect
                  x={x}
                  y={20}
                  width={colW - 16}
                  height={headerH - 8}
                  rx={6}
                  fill={st.focal ? tokens.accentTint : tokens.surface}
                  stroke={st.focal ? tokens.accent : tokens.ruleSolid}
                  strokeWidth={st.focal ? 1.5 : 1}
                />
                <text
                  x={x + (colW - 16) / 2}
                  y={42}
                  fill={tokens.ink}
                  fontSize={12}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                  textAnchor="middle"
                >
                  {st.label}
                </text>
                {st.actor ? (
                  <text
                    x={x + (colW - 16) / 2}
                    y={56}
                    fill={tokens.muted}
                    fontSize={9}
                    fontFamily={tokens.fontMono}
                    textAnchor="middle"
                  >
                    {st.actor}
                  </text>
                ) : null}
                {cIdx < stages.length - 1 ? (
                  <path
                    d={`M ${x + colW - 16} ${42} L ${x + colW} ${42}`}
                    stroke={tokens.muted}
                    strokeWidth={1.2}
                    markerEnd={`url(#${idPrefix}-arrow)`}
                  />
                ) : null}
              </g>
            );
          })}

          {keys.map((slotKey, rIdx) => {
            const y = 20 + headerH + rIdx * rowH;
            return (
              <g key={slotKey}>
                <text
                  x={24}
                  y={y + rowH / 2 + 4}
                  fill={tokens.soft}
                  fontSize={containsWideScript(slotKey) ? 11 : 9}
                  fontWeight={600}
                  fontFamily={containsWideScript(slotKey) ? tokens.fontSans : tokens.fontMono}
                >
                  {containsWideScript(slotKey) ? slotKey : slotKey.toUpperCase()}
                </text>
                {stages.map((st, cIdx) => {
                  const x = labelColW + 24 + cIdx * colW;
                  const val = st.slots?.[slotKey] ?? "—";
                  return (
                    <g key={`${st.id}-${slotKey}`}>
                      <rect
                        x={x}
                        y={y + 4}
                        width={colW - 16}
                        height={rowH - 8}
                        rx={4}
                        fill={tokens.surface}
                        stroke={tokens.rule}
                        strokeWidth={1}
                      />
                      <text
                        x={x + 10}
                        y={y + rowH / 2 + 4}
                        fill={val === "—" ? tokens.soft : tokens.ink}
                        fontSize={11}
                        fontFamily={tokens.fontSans}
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

// ─── 13. Procedure Chart (AFMAN 38-102 Administrative Symbols) ────────────────
export type ProcedureSymbolKind = "operation" | "transport" | "inspection" | "delay" | "storage";

export interface ProcedureStepItem {
  id: string;
  actor: string;
  symbol: ProcedureSymbolKind;
  label: string;
  detail?: string;
}

export interface ProcedureChartDiagramProps extends DiagramCommonProps {
  steps: ProcedureStepItem[];
}

export function ProcedureChartDiagram({
  steps,
  ...frameProps
}: ProcedureChartDiagramProps): React.JSX.Element {
  const rowH = 52;
  const totalW = 800;
  const totalH = ceil4(60 + steps.length * rowH);
  const symbolX = 216;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="PROCEDURE CHART · AFMAN 38-102"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          <text x={28} y={32} fill={tokens.muted} fontSize={8} fontFamily={tokens.fontMono} letterSpacing="0.14em">
            ACTOR / OFFICE
          </text>
          <text x={symbolX} y={32} fill={tokens.muted} fontSize={8} fontFamily={tokens.fontMono} textAnchor="middle" letterSpacing="0.14em">
            SYMBOL
          </text>
          <text x={280} y={32} fill={tokens.muted} fontSize={8} fontFamily={tokens.fontMono} letterSpacing="0.14em">
            ACTION & PAPERWORK
          </text>
          <line x1={24} y1={42} x2={totalW - 24} y2={42} stroke={tokens.ruleSolid} strokeWidth={1} />

          {/* Vertical spine connecting symbols */}
          {steps.length > 1 ? (
            <line
              x1={symbolX}
              y1={68}
              x2={symbolX}
              y2={68 + (steps.length - 1) * rowH}
              stroke={tokens.muted}
              strokeWidth={1.2}
            />
          ) : null}

          {steps.map((s, idx) => {
            const cy = 68 + idx * rowH;
            const stroke = s.symbol === "inspection" || s.symbol === "delay" ? tokens.accent : tokens.ink;
            return (
              <g key={s.id}>
                <line
                  x1={24}
                  y1={cy + rowH / 2}
                  x2={totalW - 24}
                  y2={cy + rowH / 2}
                  stroke={tokens.rule}
                  strokeWidth={0.8}
                />
                <text x={28} y={cy + 4} fill={tokens.ink} fontSize={11} fontWeight={600} fontFamily={tokens.fontSans}>
                  {s.actor}
                </text>

                {/* AFMAN 38-102 Glyph */}
                {s.symbol === "operation" ? (
                  <circle cx={symbolX} cy={cy} r={11} fill={tokens.surface} stroke={stroke} strokeWidth={1.5} />
                ) : s.symbol === "inspection" ? (
                  <rect x={symbolX - 10} y={cy - 10} width={20} height={20} fill={tokens.accentTint} stroke={stroke} strokeWidth={1.5} />
                ) : s.symbol === "delay" ? (
                  <path
                    d={`M ${symbolX - 10} ${cy - 10} L ${symbolX} ${cy - 10} A 10 10 0 0 1 ${symbolX} ${cy + 10} L ${symbolX - 10} ${cy + 10} Z`}
                    fill={tokens.warningTint}
                    stroke={stroke}
                    strokeWidth={1.5}
                  />
                ) : s.symbol === "storage" ? (
                  <polygon
                    points={`${symbolX - 11},${cy - 9} ${symbolX + 11},${cy - 9} ${symbolX},${cy + 11}`}
                    fill={tokens.paper2}
                    stroke={stroke}
                    strokeWidth={1.5}
                  />
                ) : (
                  <polygon
                    points={`${symbolX - 11},${cy - 5} ${symbolX + 3},${cy - 5} ${symbolX + 3},${cy - 10} ${symbolX + 12},${cy} ${symbolX + 3},${cy + 10} ${symbolX + 3},${cy + 5} ${symbolX - 11},${cy + 5}`}
                    fill={tokens.linkTint}
                    stroke={tokens.link}
                    strokeWidth={1.4}
                  />
                )}

                <text x={280} y={cy + (s.detail ? -1 : 4)} fill={tokens.ink} fontSize={12} fontWeight={600} fontFamily={tokens.fontSans}>
                  {s.label}
                </text>
                {s.detail ? (
                  <text x={280} y={cy + 14} fill={tokens.muted} fontSize={10} fontFamily={tokens.fontMono}>
                    {s.detail}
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

// ─── 14. Event Modeling ───────────────────────────────────────────────────────
export interface EventModelingItem {
  id: string;
  stage: number;
  kind: "ui" | "command" | "event" | "read-model";
  label: string;
  sublabel?: string;
}

export interface EventModelingDiagramProps extends DiagramCommonProps {
  stages: string[];
  items: EventModelingItem[];
  links?: GraphEdgeItem[];
}

export function EventModelingDiagram({
  stages,
  items,
  links = [],
  ...frameProps
}: EventModelingDiagramProps): React.JSX.Element {
  const lanes: SwimlaneLane[] = [
    { id: "ui", label: "UI / Wireframe", role: "Screen" },
    { id: "command", label: "Commands", role: "Intent" },
    { id: "event", label: "Events", role: "Immutable" },
    { id: "read-model", label: "Read Models", role: "Projection" },
  ];
  const steps: SwimlaneStep[] = items.map((it) => ({
    id: it.id,
    lane: it.kind,
    col: it.stage,
    label: it.label,
    sublabel: it.sublabel ?? stages[it.stage],
    focal: it.kind === "event",
  }));
  return (
    <SwimlaneDiagram
      {...frameProps}
      lanes={lanes}
      steps={steps}
      handoffs={links}
      eyebrow={frameProps.eyebrow ?? "EVENT MODELING · HULIAN"}
    />
  );
}

// ─── 15. Dependency Graph (Graph & Arc Diagram Variant) ───────────────────────
export interface DependencyGraphDiagramProps extends DiagramCommonProps {
  nodes: GraphNodeItem[];
  edges: GraphEdgeItem[];
  mode?: "graph" | "arc";
}

export function DependencyGraphDiagram({
  nodes,
  edges,
  mode = "graph",
  ...frameProps
}: DependencyGraphDiagramProps): React.JSX.Element {
  if (mode === "graph") {
    return (
      <GraphZoneKernel
        {...frameProps}
        nodes={nodes}
        edges={edges}
        direction="LR"
        defaultEyebrow="DEPENDENCY GRAPH · HULIAN"
      />
    );
  }

  // Arc diagram variant (nodes along a baseline, semicircular skip-span arcs above/below)
  const spacing = 120;
  const paddingX = 72;
  const totalW = ceil4(Math.max(560, paddingX * 2 + Math.max(0, nodes.length - 1) * spacing));
  const maxSpan = Math.max(
    1,
    ...edges.map((e) => {
      const i = nodes.findIndex((n) => n.id === e.from);
      const j = nodes.findIndex((n) => n.id === e.to);
      return i >= 0 && j >= 0 ? Math.abs(j - i) : 1;
    }),
  );
  const arcHeadroom = ceil4(Math.min(260, (maxSpan * spacing) / 2 + 48));
  const baselineY = arcHeadroom + 24;
  const totalH = ceil4(baselineY + 120);
  const posX = new Map(nodes.map((n, idx) => [n.id, snap4(paddingX + idx * spacing)]));

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="ARC DIAGRAM · DEPENDENCY GRAPH"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          <line
            x1={paddingX - 24}
            y1={baselineY}
            x2={totalW - paddingX + 24}
            y2={baselineY}
            stroke={tokens.ruleSolid}
            strokeWidth={1}
          />
          {edges.map((edge, idx) => {
            const x1 = posX.get(edge.from);
            const x2 = posX.get(edge.to);
            if (x1 === undefined || x2 === undefined || x1 === x2) return null;
            const forward = x2 > x1;
            const nodeR = 7;
            // 起止锚点落在圆周外沿（baselineY ± 9），避免箭头被 r=7 的节点圆遮盖
            const anchorY = forward ? baselineY - (nodeR + 2) : baselineY + (nodeR + 2);
            const rx = Math.abs(x2 - x1) / 2;
            const ry = Math.min(arcHeadroom - 24, rx * 0.72);
            const sweep = forward ? 1 : 0;
            const isAccent = edge.tone === "accent" || !forward;
            const color = isAccent ? tokens.accent : tokens.link;
            return (
              <path
                key={edge.id ?? idx}
                d={`M ${x1} ${anchorY} A ${rx} ${ry} 0 0 ${sweep} ${x2} ${anchorY}`}
                fill="none"
                stroke={color}
                strokeWidth={forward ? 1.3 : 1.6}
                strokeDasharray={forward ? undefined : "4,3"}
                markerEnd={`url(#${idPrefix}-${isAccent ? "arrow-accent" : "arrow-link"})`}
              />
            );
          })}
          {nodes.map((n, idx) => {
            const x = posX.get(n.id)!;
            return (
              <g key={n.id}>
                <circle
                  cx={x}
                  cy={baselineY}
                  r={7}
                  fill={n.treatment === "focal" ? tokens.accent : tokens.surface}
                  stroke={n.treatment === "focal" ? tokens.accent : tokens.ink}
                  strokeWidth={1.6}
                />
                <text
                  x={x}
                  y={baselineY + 26}
                  fill={tokens.ink}
                  fontSize={11}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                  textAnchor="middle"
                >
                  {n.label}
                </text>
                {n.sublabel ? (
                  <text
                    x={x}
                    y={baselineY + 42}
                    fill={tokens.muted}
                    fontSize={9}
                    fontFamily={tokens.fontMono}
                    textAnchor="middle"
                  >
                    {n.sublabel}
                  </text>
                ) : (
                  <text
                    x={x}
                    y={baselineY + 42}
                    fill={tokens.soft}
                    fontSize={8}
                    fontFamily={tokens.fontMono}
                    textAnchor="middle"
                  >
                    #{idx + 1}
                  </text>
                )}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 16. Schedule Network (PERT / CPM with Automatic Critical Path) ───────────
export interface ScheduleTaskItem {
  id: string;
  label: string;
  duration: number;
  dependsOn?: string[];
}

export interface ScheduleNetworkDiagramProps extends DiagramCommonProps {
  tasks: ScheduleTaskItem[];
  unit?: string;
}

export function ScheduleNetworkDiagram({
  tasks,
  unit = "d",
  ...rest
}: ScheduleNetworkDiagramProps): React.JSX.Element {
  // CPM 正向/反向传递计算 ES, EF, LS, LF, Total Float
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const es = new Map<string, number>();
  const ef = new Map<string, number>();

  const computeForward = (id: string, visiting = new Set<string>()): number => {
    if (ef.has(id)) return ef.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const task = byId.get(id);
    if (!task) return 0;
    const start = Math.max(0, ...(task.dependsOn ?? []).map((dep) => computeForward(dep, visiting)));
    const finish = start + task.duration;
    es.set(id, start);
    ef.set(id, finish);
    return finish;
  };
  for (const t of tasks) computeForward(t.id);

  const projectDuration = Math.max(0, ...ef.values());
  const successors = new Map<string, string[]>();
  for (const t of tasks) successors.set(t.id, []);
  for (const t of tasks) {
    for (const dep of t.dependsOn ?? []) {
      if (successors.has(dep)) successors.get(dep)!.push(t.id);
    }
  }

  const ls = new Map<string, number>();
  const lf = new Map<string, number>();
  const computeBackward = (id: string, visiting = new Set<string>()): number => {
    if (ls.has(id)) return ls.get(id)!;
    if (visiting.has(id)) return projectDuration;
    visiting.add(id);
    const task = byId.get(id);
    if (!task) return projectDuration;
    const succs = successors.get(id) ?? [];
    const finish =
      succs.length === 0
        ? projectDuration
        : Math.min(...succs.map((s) => computeBackward(s, visiting)));
    const start = finish - task.duration;
    lf.set(id, finish);
    ls.set(id, start);
    return start;
  };
  for (const t of tasks) computeBackward(t.id);

  const nodes: GraphNodeItem[] = tasks.map((t) => {
    const tEs = es.get(t.id) ?? 0;
    const tEf = ef.get(t.id) ?? t.duration;
    const tFloat = (ls.get(t.id) ?? 0) - tEs;
    const critical = tFloat === 0;
    return {
      id: t.id,
      label: t.label,
      sublabel: `ES:${tEs}${unit} EF:${tEf}${unit} F:${tFloat}${unit}`,
      tag: critical ? "CRITICAL" : `${t.duration}${unit}`,
      treatment: critical ? "focal" : "default",
    };
  });

  const edges: GraphEdgeItem[] = tasks.flatMap((t) =>
    (t.dependsOn ?? []).map((dep) => {
      const bothCritical =
        (ls.get(t.id) ?? 0) - (es.get(t.id) ?? 0) === 0 &&
        (ls.get(dep) ?? 0) - (es.get(dep) ?? 0) === 0;
      return {
        from: dep,
        to: t.id,
        tone: bothCritical ? ("accent" as const) : ("default" as const),
      };
    }),
  );

  return (
    <GraphZoneKernel
      {...rest}
      nodes={nodes}
      edges={edges}
      direction="LR"
      defaultEyebrow={`SCHEDULE NETWORK · CPM (${projectDuration}${unit})`}
    />
  );
}

// ─── 17. SBGN (Systems Biology Bipartite Species/Process Graph) ───────────────
export interface SbgnNode {
  id: string;
  label: string;
  kind: "macromolecule" | "simple-chemical" | "process" | "complex";
  compartment?: string;
}

export interface SbgnArc {
  from: string;
  to: string;
  role: "consumption" | "production" | "catalysis" | "inhibition";
}

export interface SbgnDiagramProps extends DiagramCommonProps {
  nodes: SbgnNode[];
  arcs: SbgnArc[];
}

export function SbgnDiagram({
  nodes,
  arcs,
  ...rest
}: SbgnDiagramProps): React.JSX.Element {
  const compartments = [
    ...new Set(nodes.map((n) => n.compartment).filter((c): c is string => Boolean(c))),
  ];
  const zones: GraphZoneItem[] = compartments.map((c) => ({ id: c, label: c }));
  const graphNodes: GraphNodeItem[] = nodes.map((n) => ({
    id: n.id,
    label: n.label,
    zone: n.compartment,
    tag:
      n.kind === "process"
        ? "PROC"
        : n.kind === "simple-chemical"
          ? "CHEM"
          : n.kind === "complex"
            ? "CPLX"
            : "MACRO",
    treatment: n.kind === "process" ? "focal" : n.kind === "complex" ? "store" : "default",
  }));
  const edges: GraphEdgeItem[] = arcs.map((a) => ({
    from: a.from,
    to: a.to,
    label: a.role === "catalysis" ? "CAT" : a.role === "inhibition" ? "INH" : undefined,
    tone: a.role === "inhibition" ? "danger" : a.role === "catalysis" ? "link" : "default",
    dashed: a.role === "catalysis" || a.role === "inhibition",
    blocked: a.role === "inhibition",
  }));
  return (
    <GraphZoneKernel
      {...rest}
      zones={zones}
      nodes={graphNodes}
      edges={edges}
      direction="LR"
      defaultEyebrow="SBGN · BIOLOGICAL PROCESS"
    />
  );
}

// Keep unused imports clean
void computeFanOffsets;
void pointsToRoundedOrthogonalPath;
void resolveNodeTreatment;
void seriesColor;
