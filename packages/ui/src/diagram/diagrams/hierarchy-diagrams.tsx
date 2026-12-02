import React from "react";
import {
  ceil4,
  pointsToRoundedOrthogonalPath,
  routeOrthogonalPoints,
  snap4,
  type Rect,
} from "../core/geometry";
import {
  DiagramConnectorEdge,
  DiagramFrame,
  DiagramNodeBox,
} from "../core/primitives";
import { containsWideScript, estimateTextWidth, seriesColor } from "../core/tokens";
import type { DiagramCommonProps, NodeTreatment } from "../types";

// ─── 18. Tree (incl. Traceable Block Decomposition) ───────────────────────────
export interface TreeNodeItem {
  id: string;
  label: string;
  sublabel?: string;
  codeId?: string;
  tag?: string;
  treatment?: NodeTreatment;
  children?: TreeNodeItem[];
}

export interface DiagramTreeProps extends DiagramCommonProps {
  root: TreeNodeItem;
  orientation?: "TB" | "LR";
}

interface PlacedTreeNode {
  item: TreeNodeItem;
  rect: Rect;
  parentId?: string;
}

function layoutTreeNodes(
  root: TreeNodeItem,
  orientation: "TB" | "LR",
): { placed: PlacedTreeNode[]; width: number; height: number } {
  const placed: PlacedTreeNode[] = [];
  const nodeW = 148;
  const nodeH = 60;
  const gapX = 28;
  const gapY = 56;

  // 计算每棵子树所占叶子槽宽
  const subtreeSpan = new Map<string, number>();
  const measure = (node: TreeNodeItem): number => {
    if (!node.children || node.children.length === 0) {
      subtreeSpan.set(node.id, 1);
      return 1;
    }
    const sum = node.children.reduce((acc, c) => acc + measure(c), 0);
    subtreeSpan.set(node.id, sum);
    return sum;
  };
  const totalLeaves = measure(root);

  const place = (
    node: TreeNodeItem,
    depth: number,
    slotStart: number,
    parentId?: string,
  ): void => {
    const span = subtreeSpan.get(node.id) ?? 1;
    const centerSlot = slotStart + span / 2;

    if (orientation === "TB") {
      const slotUnit = nodeW + gapX;
      const x = snap4(36 + centerSlot * slotUnit - nodeW / 2);
      const y = snap4(36 + depth * (nodeH + gapY));
      placed.push({ item: node, rect: { x, y, width: nodeW, height: nodeH }, parentId });
    } else {
      const slotUnit = nodeH + 24;
      const x = snap4(36 + depth * (nodeW + 72));
      const y = snap4(36 + centerSlot * slotUnit - nodeH / 2);
      placed.push({ item: node, rect: { x, y, width: nodeW, height: nodeH }, parentId });
    }

    let cursor = slotStart;
    for (const child of node.children ?? []) {
      const cSpan = subtreeSpan.get(child.id) ?? 1;
      place(child, depth + 1, cursor, node.id);
      cursor += cSpan;
    }
  };
  place(root, 0, 0);

  const maxX = Math.max(360, ...placed.map((p) => p.rect.x + p.rect.width + 40));
  const maxY = Math.max(220, ...placed.map((p) => p.rect.y + p.rect.height + 40));
  void totalLeaves;
  return { placed, width: ceil4(maxX), height: ceil4(maxY) };
}

export function DiagramTree({
  root,
  orientation = "TB",
  ...frameProps
}: DiagramTreeProps): React.JSX.Element {
  const { placed, width, height } = layoutTreeNodes(root, orientation);
  const byId = new Map(placed.map((p) => [p.item.id, p]));
  const allRects = placed.map((p) => p.rect);

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="TREE · HULIAN"
      contentWidth={width}
      contentHeight={height}
    >
      {({ tokens, idPrefix }) => (
        <>
          {placed.map((p) => {
            if (!p.parentId) return null;
            const parent = byId.get(p.parentId);
            if (!parent) return null;
            const sSide = orientation === "TB" ? "bottom" : "right";
            const tSide = orientation === "TB" ? "top" : "left";
            const start =
              orientation === "TB"
                ? { x: snap4(parent.rect.x + parent.rect.width / 2), y: parent.rect.y + parent.rect.height }
                : { x: parent.rect.x + parent.rect.width, y: snap4(parent.rect.y + parent.rect.height / 2) };
            const end =
              orientation === "TB"
                ? { x: snap4(p.rect.x + p.rect.width / 2), y: p.rect.y }
                : { x: p.rect.x, y: snap4(p.rect.y + p.rect.height / 2) };
            const pts = routeOrthogonalPoints(start, end, sSide, tSide, [], 0);
            return (
              <DiagramConnectorEdge
                key={`${p.parentId}-${p.item.id}`}
                points={pts}
                idPrefix={idPrefix}
                obstacles={allRects}
                tokens={tokens}
              />
            );
          })}

          {placed.map((p) => (
            <DiagramNodeBox
              key={p.item.id}
              x={p.rect.x}
              y={p.rect.y}
              width={p.rect.width}
              height={p.rect.height}
              label={p.item.label}
              sublabel={p.item.sublabel}
              tag={p.item.codeId ?? p.item.tag}
              treatment={p.item.treatment}
              tokens={tokens}
            />
          ))}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 19. Org Chart ────────────────────────────────────────────────────────────
export interface OrgNodeItem {
  id: string;
  name: string;
  role: string;
  team?: string;
  focal?: boolean;
  reports?: OrgNodeItem[];
}

export interface OrgChartDiagramProps extends DiagramCommonProps {
  root: OrgNodeItem;
}

export function OrgChartDiagram({ root, ...rest }: OrgChartDiagramProps): React.JSX.Element {
  const toTree = (n: OrgNodeItem): TreeNodeItem => ({
    id: n.id,
    label: n.name,
    sublabel: n.role,
    tag: n.team,
    treatment: n.focal ? "focal" : "default",
    children: n.reports?.map(toTree),
  });
  return <DiagramTree {...rest} root={toTree(root)} orientation="TB" eyebrow={rest.eyebrow ?? "ORG CHART · HULIAN"} />;
}

// ─── 20. Nested (Containment / Scope) ─────────────────────────────────────────
export interface NestedScopeItem {
  id: string;
  label: string;
  sublabel?: string;
  accent?: boolean;
  children?: NestedScopeItem[];
}

export interface NestedDiagramProps extends DiagramCommonProps {
  root: NestedScopeItem;
}

export function NestedDiagram({ root, ...frameProps }: NestedDiagramProps): React.JSX.Element {
  const totalW = 760;
  const calcDepth = (n: NestedScopeItem): number =>
    !n.children || n.children.length === 0 ? 1 : 1 + Math.max(...n.children.map(calcDepth));
  const calcWeight = (n: NestedScopeItem): number => {
    if (!n.children || n.children.length === 0) return 1;
    return Math.max(1.5, n.children.reduce((sum, c) => sum + calcWeight(c), 0));
  };

  const depth = calcDepth(root);
  const totalH = ceil4(Math.max(260, depth * 108));

  const renderNested = (
    node: NestedScopeItem,
    rect: Rect,
    level: number,
    tokens: Parameters<Parameters<typeof DiagramFrame>[0]["children"]>[0]["tokens"],
  ): React.JSX.Element => {
    const kids = node.children ?? [];
    const padX = 16;
    const padTop = 36;
    const padBottom = 16;
    const innerW = Math.max(40, rect.width - padX * 2);
    const innerH = Math.max(56, rect.height - padTop - padBottom);
    const gap = 14;
    const usableW = Math.max(40, innerW - gap * Math.max(0, kids.length - 1));
    const weights = kids.map((c) => calcWeight(c));
    const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
    let cursorX = rect.x + padX;
    const childRects = kids.map((_, idx) => {
      const w = Math.floor((usableW * weights[idx]!) / totalWeight);
      const r: Rect = { x: cursorX, y: rect.y + padTop, width: w, height: innerH };
      cursorX += w + gap;
      return r;
    });
    const showSubInline =
      Boolean(node.sublabel) && rect.width > (node.label.length + (node.sublabel?.length ?? 0)) * 6.5 + 36;

    return (
      <g key={node.id}>
        <rect
          x={snap4(rect.x)}
          y={snap4(rect.y)}
          width={ceil4(rect.width)}
          height={ceil4(rect.height)}
          rx={8}
          fill={node.accent ? tokens.accentTint : level % 2 === 0 ? tokens.surface : tokens.paper2}
          stroke={node.accent ? tokens.accent : tokens.ruleSolid}
          strokeWidth={node.accent ? 1.5 : 1}
        />
        <text
          x={snap4(rect.x + 12)}
          y={snap4(rect.y + 22)}
          fill={node.accent ? tokens.accent : tokens.ink}
          fontSize={rect.width < 150 ? 10.5 : 12}
          fontWeight={600}
          fontFamily={tokens.fontSans}
        >
          {node.label}
        </text>
        {node.sublabel && showSubInline ? (
          <text
            x={snap4(rect.x + rect.width - 12)}
            y={snap4(rect.y + 22)}
            fill={tokens.muted}
            fontSize={9}
            fontFamily={tokens.fontMono}
            textAnchor="end"
          >
            {node.sublabel}
          </text>
        ) : node.sublabel && kids.length === 0 ? (
          <text
            x={snap4(rect.x + 12)}
            y={snap4(rect.y + 38)}
            fill={tokens.muted}
            fontSize={9}
            fontFamily={tokens.fontMono}
          >
            {node.sublabel}
          </text>
        ) : null}
        {kids.map((child, idx) =>
          renderNested(child, childRects[idx]!, level + 1, tokens),
        )}
      </g>
    );
  };

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="NESTED CONTAINMENT · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) =>
        renderNested(root, { x: 24, y: 20, width: totalW - 48, height: totalH - 40 }, 0, tokens)
      }
    </DiagramFrame>
  );
}

// ─── 21. Layer Stack (incl. Governance Catalog & Compensating Security Layers) ─
export interface LayerStackItem {
  id: string;
  label: string;
  sublabel?: string;
  items?: string[];
  residualRisk?: string;
  focal?: boolean;
}

export interface LayerStackDiagramProps extends DiagramCommonProps {
  layers: LayerStackItem[];
}

export function LayerStackDiagram({
  layers,
  ...frameProps
}: LayerStackDiagramProps): React.JSX.Element {
  const layerH = 72;
  const gap = 14;
  const hasRisk = layers.some((l) => Boolean(l.residualRisk));
  const totalW = hasRisk ? 880 : 760;
  const totalH = ceil4(48 + layers.length * (layerH + gap));

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="LAYER STACK · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {layers.map((layer, idx) => {
            const y = snap4(24 + idx * (layerH + gap));
            const mainW = hasRisk ? totalW - 216 : totalW - 64;
            const chips = layer.items ?? [];
            return (
              <g key={layer.id}>
                <rect
                  x={32}
                  y={y}
                  width={mainW}
                  height={layerH}
                  rx={6}
                  fill={layer.focal ? tokens.accentTint : tokens.surface}
                  stroke={layer.focal ? tokens.accent : tokens.ruleSolid}
                  strokeWidth={layer.focal ? 1.5 : 1}
                />
                <text
                  x={48}
                  y={y + 24}
                  fill={tokens.ink}
                  fontSize={12}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                >
                  {layer.label}
                </text>
                <text
                  x={22}
                  y={y + layerH / 2 + 3}
                  fill={layer.focal ? tokens.accent : tokens.soft}
                  fontSize={8}
                  fontWeight={600}
                  fontFamily={tokens.fontMono}
                  textAnchor="end"
                >
                  L{layers.length - idx}
                </text>
                {layer.sublabel ? (
                  <text
                    x={48}
                    y={y + 40}
                    fill={tokens.muted}
                    fontSize={9}
                    fontFamily={tokens.fontMono}
                  >
                    {layer.sublabel}
                  </text>
                ) : null}

                {chips.length > 0 ? (
                  <g>
                    {chips.slice(0, 5).map((chip, cIdx) => {
                      const chipW = Math.min(116, Math.floor((mainW - 220) / Math.max(1, Math.min(5, chips.length))) - 8);
                      const cx = 228 + cIdx * (chipW + 8);
                      return (
                        <g key={cIdx}>
                          <rect
                            x={cx}
                            y={y + 20}
                            width={chipW}
                            height={30}
                            rx={4}
                            fill={tokens.paper}
                            stroke={tokens.rule}
                            strokeWidth={1}
                          />
                          <text
                            x={cx + chipW / 2}
                            y={y + 39}
                            fill={tokens.ink}
                            fontSize={10}
                            fontFamily={tokens.fontSans}
                            textAnchor="middle"
                          >
                            {chip}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                ) : null}

                {hasRisk && layer.residualRisk ? (
                  <g>
                    <rect
                      x={32 + mainW + 16}
                      y={y + 14}
                      width={136}
                      height={44}
                      rx={4}
                      fill={tokens.warningTint}
                      stroke={tokens.warning}
                      strokeWidth={1}
                      strokeDasharray="4,3"
                    />
                    <text
                      x={32 + mainW + 84}
                      y={y + 30}
                      fill={tokens.warning}
                      fontSize={8}
                      fontFamily={tokens.fontMono}
                      textAnchor="middle"
                    >
                      RESIDUAL
                    </text>
                    <text
                      x={32 + mainW + 84}
                      y={y + 46}
                      fill={tokens.ink}
                      fontSize={10}
                      fontFamily={tokens.fontSans}
                      textAnchor="middle"
                    >
                      {layer.residualRisk}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

// ─── 22. ER / Data Model ──────────────────────────────────────────────────────
export interface EntityField {
  name: string;
  type: string;
  key?: "PK" | "FK" | "UK" | "IDX";
  nullable?: boolean;
}

export interface EntityCardItem {
  id: string;
  name: string;
  stereotype?: string;
  fields: EntityField[];
  methods?: string[];
  focal?: boolean;
}

export interface EntityRelationItem {
  from: string;
  to: string;
  label?: string;
  cardinality?: string;
  dashed?: boolean;
}

export interface ErDiagramProps extends DiagramCommonProps {
  entities: EntityCardItem[];
  relations: EntityRelationItem[];
}

function EntityModelCanvas({
  entities,
  relations,
  defaultEyebrow,
  ...frameProps
}: ErDiagramProps & { defaultEyebrow: string }): React.JSX.Element {
  const cols = entities.length === 4 ? 2 : Math.min(3, Math.max(1, entities.length));
  const cardW = 228;
  const gapX = 104;
  const gapY = 72;
  const headerH = 34;
  const rowH = 22;

  const boxes = new Map<string, Rect>();
  const rowHeights: number[] = [];

  entities.forEach((e, idx) => {
    const r = Math.floor(idx / cols);
    const bodyLines = e.fields.length + (e.methods ? e.methods.length + 0.5 : 0);
    const h = ceil4(headerH + Math.max(1, bodyLines) * rowH + 14);
    rowHeights[r] = Math.max(rowHeights[r] ?? 0, h);
  });

  entities.forEach((e, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const yOffset = rowHeights.slice(0, r).reduce((a, b) => a + b + gapY, 36);
    const bodyLines = e.fields.length + (e.methods ? e.methods.length + 0.5 : 0);
    const h = ceil4(headerH + Math.max(1, bodyLines) * rowH + 14);
    boxes.set(e.id, {
      x: snap4(36 + c * (cardW + gapX)),
      y: snap4(yOffset),
      width: cardW,
      height: h,
    });
  });

  const allRects = [...boxes.values()];
  const totalW = ceil4(Math.max(400, 36 * 2 + cols * cardW + (cols - 1) * gapX));
  const totalH = ceil4(
    Math.max(220, rowHeights.reduce((a, b) => a + b + gapY, 36) + 24),
  );

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow={defaultEyebrow}
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens, idPrefix }) => (
        <>
          {relations.map((rel, idx) => {
            const sb = boxes.get(rel.from);
            const db = boxes.get(rel.to);
            if (!sb || !db) return null;
            const dx = db.x - sb.x;
            const dy = db.y - sb.y;
            const horiz = Math.abs(dx) >= Math.abs(dy);
            const sSide = horiz ? (dx >= 0 ? "right" : "left") : dy >= 0 ? "bottom" : "top";
            const tSide = horiz ? (dx >= 0 ? "left" : "right") : dy >= 0 ? "top" : "bottom";
            const start =
              sSide === "right"
                ? { x: sb.x + sb.width, y: snap4(sb.y + headerH / 2 + 8) }
                : sSide === "left"
                  ? { x: sb.x, y: snap4(sb.y + headerH / 2 + 8) }
                  : sSide === "bottom"
                    ? { x: snap4(sb.x + sb.width / 2), y: sb.y + sb.height }
                    : { x: snap4(sb.x + sb.width / 2), y: sb.y };
            const end =
              tSide === "left"
                ? { x: db.x, y: snap4(db.y + headerH / 2 + 8) }
                : tSide === "right"
                  ? { x: db.x + db.width, y: snap4(db.y + headerH / 2 + 8) }
                  : tSide === "top"
                    ? { x: snap4(db.x + db.width / 2), y: db.y }
                    : { x: snap4(db.x + db.width / 2), y: db.y + db.height };
            const obs = allRects.filter((r) => r !== sb && r !== db);
            const pts = routeOrthogonalPoints(start, end, sSide, tSide, obs, 0);
            const edgeLabel = [rel.cardinality, rel.label].filter(Boolean).join(" ");
            return (
              <DiagramConnectorEdge
                key={idx}
                points={pts}
                idPrefix={idPrefix}
                label={edgeLabel || undefined}
                tone={rel.dashed ? "link" : "default"}
                dashed={rel.dashed}
                obstacles={allRects}
                tokens={tokens}
              />
            );
          })}

          {entities.map((e) => {
            const r = boxes.get(e.id)!;
            return (
              <g key={e.id} data-diagram-node="true">
                <rect x={r.x} y={r.y} width={r.width} height={r.height} rx={6} fill={tokens.paper} />
                <rect
                  x={r.x}
                  y={r.y}
                  width={r.width}
                  height={r.height}
                  rx={6}
                  fill={tokens.surface}
                  stroke={e.focal ? tokens.accent : tokens.ruleSolid}
                  strokeWidth={e.focal ? 1.5 : 1}
                />
                <rect
                  x={r.x}
                  y={r.y}
                  width={r.width}
                  height={headerH}
                  rx={6}
                  fill={e.focal ? tokens.accentTint : tokens.paper2}
                />
                <line
                  x1={r.x}
                  y1={r.y + headerH}
                  x2={r.x + r.width}
                  y2={r.y + headerH}
                  stroke={e.focal ? tokens.accent : tokens.ruleSolid}
                  strokeWidth={1}
                />
                <text
                  x={r.x + 12}
                  y={r.y + 22}
                  fill={tokens.ink}
                  fontSize={12}
                  fontWeight={600}
                  fontFamily={tokens.fontSans}
                >
                  {e.name}
                </text>
                {e.stereotype ? (
                  <text
                    x={r.x + r.width - 10}
                    y={r.y + 21}
                    fill={tokens.muted}
                    fontSize={8}
                    fontFamily={tokens.fontMono}
                    textAnchor="end"
                  >
                    {e.stereotype}
                  </text>
                ) : null}

                {e.fields.map((f, fIdx) => {
                  const fy = r.y + headerH + 18 + fIdx * rowH;
                  return (
                    <g key={f.name}>
                      {f.key ? (
                        <text
                          x={r.x + 10}
                          y={fy}
                          fill={f.key === "PK" ? tokens.accent : tokens.link}
                          fontSize={8}
                          fontWeight={600}
                          fontFamily={tokens.fontMono}
                        >
                          {f.key}
                        </text>
                      ) : null}
                      <text
                        x={r.x + (f.key ? 34 : 12)}
                        y={fy}
                        fill={tokens.ink}
                        fontSize={10}
                        fontFamily={tokens.fontMono}
                      >
                        {f.name}
                      </text>
                      <text
                        x={r.x + r.width - 10}
                        y={fy}
                        fill={tokens.muted}
                        fontSize={9}
                        fontFamily={tokens.fontMono}
                        textAnchor="end"
                      >
                        {f.type}
                        {f.nullable ? "?" : ""}
                      </text>
                    </g>
                  );
                })}

                {e.methods && e.methods.length > 0 ? (
                  <g>
                    <line
                      x1={r.x}
                      y1={r.y + headerH + e.fields.length * rowH + 6}
                      x2={r.x + r.width}
                      y2={r.y + headerH + e.fields.length * rowH + 6}
                      stroke={tokens.rule}
                      strokeWidth={1}
                    />
                    {e.methods.map((m, mIdx) => (
                      <text
                        key={m}
                        x={r.x + 12}
                        y={r.y + headerH + (e.fields.length + mIdx) * rowH + 22}
                        fill={tokens.muted}
                        fontSize={9}
                        fontFamily={tokens.fontMono}
                      >
                        {m}
                      </text>
                    ))}
                  </g>
                ) : null}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

export function ErDiagram(props: ErDiagramProps): React.JSX.Element {
  return <EntityModelCanvas {...props} defaultEyebrow="ER / DATA MODEL · HULIAN" />;
}

// ─── 23. Database Schema ──────────────────────────────────────────────────────
export type DatabaseSchemaDiagramProps = ErDiagramProps;

export function DatabaseSchemaDiagram(props: DatabaseSchemaDiagramProps): React.JSX.Element {
  return <EntityModelCanvas {...props} defaultEyebrow="DATABASE SCHEMA · HULIAN" />;
}

// ─── 24. UML Class ────────────────────────────────────────────────────────────
export type UmlClassDiagramProps = ErDiagramProps;

export function UmlClassDiagram(props: UmlClassDiagramProps): React.JSX.Element {
  return <EntityModelCanvas {...props} defaultEyebrow="UML CLASS · HULIAN" />;
}

// ─── 25. Git Graph ────────────────────────────────────────────────────────────
export interface GitCommitNode {
  id: string;
  branch: string;
  message: string;
  parents?: string[];
  tag?: string;
  focal?: boolean;
}

export interface GitGraphDiagramProps extends DiagramCommonProps {
  branches: string[];
  commits: GitCommitNode[];
}

export function GitGraphDiagram({
  branches,
  commits,
  ...frameProps
}: GitGraphDiagramProps): React.JSX.Element {
  const laneGap = 52;
  const colGap = 112;
  const leftMargin = 116;
  const topMargin = 44;

  const branchIdx = new Map(branches.map((b, i) => [b, i]));
  const totalW = ceil4(Math.max(480, leftMargin + commits.length * colGap + 60));
  const totalH = ceil4(Math.max(180, topMargin + branches.length * laneGap + 36));

  const posMap = new Map<string, { x: number; y: number; branchIdx: number }>();
  commits.forEach((c, idx) => {
    const bIdx = branchIdx.get(c.branch) ?? 0;
    posMap.set(c.id, {
      x: snap4(leftMargin + idx * colGap + 24),
      y: snap4(topMargin + bIdx * laneGap),
      branchIdx: bIdx,
    });
  });

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow="GIT GRAPH · HULIAN"
      contentWidth={totalW}
      contentHeight={totalH}
    >
      {({ tokens }) => (
        <>
          {/* Branch guide rails */}
          {branches.map((branch, idx) => {
            const y = snap4(topMargin + idx * laneGap);
            const color = idx === 0 ? tokens.ink : seriesColor(idx - 1, tokens);
            return (
              <g key={branch}>
                <line
                  x1={leftMargin}
                  y1={y}
                  x2={totalW - 36}
                  y2={y}
                  stroke={color}
                  strokeOpacity={0.22}
                  strokeWidth={1.5}
                />
                <text
                  x={24}
                  y={y + 4}
                  fill={color}
                  fontSize={10}
                  fontWeight={600}
                  fontFamily={tokens.fontMono}
                >
                  {branch}
                </text>
              </g>
            );
          })}

          {/* Parent-child commit connections */}
          {commits.map((c) => {
            const curr = posMap.get(c.id)!;
            return (c.parents ?? []).map((pid, pIdx) => {
              const parent = posMap.get(pid);
              if (!parent) return null;
              const color =
                curr.branchIdx === 0 ? tokens.ink : seriesColor(curr.branchIdx - 1, tokens);
              const d =
                parent.y === curr.y
                  ? `M ${parent.x} ${parent.y} L ${curr.x} ${curr.y}`
                  : pointsToRoundedOrthogonalPath(
                      [
                        { x: parent.x, y: parent.y },
                        { x: snap4((parent.x + curr.x) / 2), y: parent.y },
                        { x: snap4((parent.x + curr.x) / 2), y: curr.y },
                        { x: curr.x, y: curr.y },
                      ],
                      8,
                    );
              return (
                <path
                  key={`${pid}-${c.id}-${pIdx}`}
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                />
              );
            });
          })}

          {/* Commit nodes */}
          {commits.map((c) => {
            const pos = posMap.get(c.id)!;
            const color = c.focal
              ? tokens.accent
              : pos.branchIdx === 0
                ? tokens.ink
                : seriesColor(pos.branchIdx - 1, tokens);
            return (
              <g key={c.id}>
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={7}
                  fill={c.focal ? tokens.accent : tokens.surface}
                  stroke={color}
                  strokeWidth={2}
                />
                {c.tag ? (
                  <g>
                    <rect
                      x={pos.x - 24}
                      y={pos.y - 28}
                      width={48}
                      height={15}
                      rx={2}
                      fill={tokens.accentTint}
                      stroke={tokens.accent}
                      strokeWidth={0.9}
                    />
                    <text
                      x={pos.x}
                      y={pos.y - 18}
                      fill={tokens.accent}
                      fontSize={8}
                      fontWeight={600}
                      fontFamily={tokens.fontMono}
                      textAnchor="middle"
                    >
                      {c.tag}
                    </text>
                  </g>
                ) : null}
                {(() => {
                  const msgW = ceil4(Math.max(40, c.message.length * 6.4 + 12));
                  return (
                    <g>
                      <rect
                        x={pos.x - msgW / 2}
                        y={pos.y + 11}
                        width={msgW}
                        height={14}
                        rx={3}
                        fill={tokens.paper}
                        fillOpacity={0.92}
                      />
                      <text
                        x={pos.x}
                        y={pos.y + 21}
                        fill={tokens.ink}
                        fontSize={10}
                        fontWeight={500}
                        fontFamily={tokens.fontSans}
                        textAnchor="middle"
                      >
                        {c.message}
                      </text>
                    </g>
                  );
                })()}
              </g>
            );
          })}
        </>
      )}
    </DiagramFrame>
  );
}

void containsWideScript;
void estimateTextWidth;
