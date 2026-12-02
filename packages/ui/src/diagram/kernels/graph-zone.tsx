import React from "react";
import {
  ceil4,
  chooseSides,
  computeConnectorLabelPlacement,
  computeFanOffsets,
  getPortPoint,
  layoutLayeredNodes,
  polylineHitsAnyObstacle,
  routeOrthogonalPoints,
  snap4,
  type BoxSide,
  type LabelBoxPlacement,
  type Rect,
} from "../core/geometry";
import type { DiagramIconName } from "../core/icons";
import {
  DiagramConnectorEdge,
  DiagramFrame,
  DiagramNodeBox,
  DiagramZoneBox,
  measureConnectorLabel,
} from "../core/primitives";
import { containsWideScript, estimateTextWidth } from "../core/tokens";
import type { ConnectorTone, DiagramCommonProps, NodeTreatment } from "../types";

export interface GraphNodeItem {
  id: string;
  label: string;
  sublabel?: string;
  tag?: string;
  treatment?: NodeTreatment;
  icon?: DiagramIconName;
  badge?: string;
  /** 可选右下角半透明序号水印（如 "01", "02"）。 */
  watermark?: string;
  /** 可选节点形状：rect（默认）| oval（起止胶囊）| diamond（决策菱形）。 */
  shape?: "rect" | "oval" | "diamond";
  zone?: string;
  layer?: number;
  order?: number;
  width?: number;
  height?: number;
  step?: number;
}

export interface GraphEdgeItem {
  id?: string;
  from: string;
  to: string;
  label?: string;
  /** 可选标签放置侧（横线段上方或下方），不传时按流向自动分配。 */
  labelSide?: "above" | "below";
  tone?: ConnectorTone;
  dashed?: boolean;
  blocked?: boolean;
  step?: number;
}

export interface GraphZoneItem {
  id: string;
  label: string;
  sublabel?: string;
  dashed?: boolean;
  accent?: boolean;
}

export interface GraphZoneKernelProps extends DiagramCommonProps {
  nodes: GraphNodeItem[];
  edges: GraphEdgeItem[];
  zones?: GraphZoneItem[];
  direction?: "LR" | "TB";
  defaultEyebrow?: string;
  layerGap?: number;
  nodeGap?: number;
  onNodeClick?: (node: GraphNodeItem) => void;
}

export function computeSafeNodeWidth(node: GraphNodeItem, minWidth = 136): number {
  if (typeof node.width === "number") return ceil4(Math.max(80, node.width));
  const titleW = estimateTextWidth(node.label, 12, "sans") + 32;
  const subW = node.sublabel
    ? estimateTextWidth(
        node.sublabel,
        containsWideScript(node.sublabel) ? 11 : 9,
        containsWideScript(node.sublabel) ? "sans" : "mono",
      ) + 28
    : 0;
  return ceil4(Math.max(minWidth, titleW, subW));
}

export interface ComputedGraphLayout {
  boxes: Map<string, Rect>;
  zoneRects: Array<{ zone: GraphZoneItem; rect: Rect }>;
  edges: Array<{
    edge: GraphEdgeItem;
    points: Array<{ x: number; y: number }>;
    labelSide: "above" | "below";
  }>;
  width: number;
  height: number;
}

/**
 * 计算分区 + 分层节点 + 正交扇出连线的完整几何布局。
 */
export function computeGraphZoneLayout(
  nodes: GraphNodeItem[],
  edges: GraphEdgeItem[],
  zones: GraphZoneItem[] = [],
  options: {
    direction?: "LR" | "TB";
    layerGap?: number;
    nodeGap?: number;
    paddingX?: number;
    paddingY?: number;
  } = {},
): ComputedGraphLayout {
  const {
    direction = "LR",
    layerGap = 96,
    nodeGap = 72,
    paddingX = 56,
    paddingY = 56,
  } = options;

  // 忽略反向回程边参与拓扑分层，确保双向边（A→B & B→A）不把两个节点推乱层级
  const seenPair = new Set<string>();
  const layoutEdges: Array<{ from: string; to: string }> = [];
  const reverseEdgeSet = new Set<number>();
  edges.forEach((e, idx) => {
    const revKey = `${e.to}->${e.from}`;
    if (seenPair.has(revKey)) {
      reverseEdgeSet.add(idx);
      return;
    }
    seenPair.add(`${e.from}->${e.to}`);
    layoutEdges.push({ from: e.from, to: e.to });
  });

  const auto = layoutLayeredNodes(
    nodes.map((n, idx) => ({
      id: n.id,
      width: computeSafeNodeWidth(n, n.shape === "diamond" ? 176 : 148),
      height: ceil4(
        n.height ?? (n.shape === "diamond" ? 88 : n.sublabel ? 68 : 56),
      ),
      layer: n.layer,
      order: n.order ?? idx,
      zone: n.zone,
    })),
    layoutEdges,
    {
      direction,
      layerGap,
      nodeGap,
      paddingX,
      paddingY: zones.length > 0 ? paddingY + 24 : paddingY,
    },
  );

  // 为每个 zone 计算包围盒；横向多栏分区时自动对齐顶底边，呈现规整阶段列
  const zoneRects: Array<{ zone: GraphZoneItem; rect: Rect }> = [];
  for (const z of zones) {
    const members = nodes
      .filter((n) => n.zone === z.id)
      .map((n) => auto.boxes.get(n.id))
      .filter((r): r is Rect => Boolean(r));
    if (members.length === 0) continue;
    const minX = Math.min(...members.map((r) => r.x)) - 20;
    const minY = Math.min(...members.map((r) => r.y)) - 34;
    const maxX = Math.max(...members.map((r) => r.x + r.width)) + 20;
    const maxY = Math.max(...members.map((r) => r.y + r.height)) + 18;
    zoneRects.push({
      zone: z,
      rect: {
        x: snap4(Math.max(12, minX)),
        y: snap4(Math.max(12, minY)),
        width: ceil4(maxX - Math.max(12, minX)),
        height: ceil4(maxY - Math.max(12, minY)),
      },
    });
  }
  if (direction === "LR" && zoneRects.length >= 2) {
    // 仅当各 zone 横向互不重叠（阶段列模式）时统一顶底高度
    const sortedZ = [...zoneRects].sort((a, b) => a.rect.x - b.rect.x);
    const disjointX = sortedZ.every(
      (zr, i) => i === 0 || zr.rect.x >= sortedZ[i - 1]!.rect.x + sortedZ[i - 1]!.rect.width - 4,
    );
    if (disjointX) {
      const topY = Math.min(...zoneRects.map((zr) => zr.rect.y));
      const botY = Math.max(...zoneRects.map((zr) => zr.rect.y + zr.rect.height));
      for (const zr of zoneRects) {
        zr.rect = {
          ...zr.rect,
          y: topY,
          height: ceil4(botY - topY),
        };
      }
    }
  }

  // 统计每条边两端的出入边，按节点边分组扇出附着点
  interface EdgeMeta {
    edge: GraphEdgeItem;
    originalIdx: number;
    isReverse: boolean;
    srcBox: Rect;
    dstBox: Rect;
    srcSide: BoxSide;
    dstSide: BoxSide;
  }

  const allBoxEntries = [...auto.boxes.entries()];
  const validEdges: EdgeMeta[] = [];
  const portGroups = new Map<string, number[]>();

  edges.forEach((edge, idx) => {
    const srcBox = auto.boxes.get(edge.from);
    const dstBox = auto.boxes.get(edge.to);
    if (!srcBox || !dstBox || edge.from === edge.to) return;
    const obstacles = allBoxEntries
      .filter(([id]) => id !== edge.from && id !== edge.to)
      .map(([, rect]) => rect);
    const { sourceSide, targetSide } = chooseSides(srcBox, dstBox, direction, obstacles);
    validEdges.push({
      edge,
      originalIdx: idx,
      isReverse: reverseEdgeSet.has(idx),
      srcBox,
      dstBox,
      srcSide: sourceSide,
      dstSide: targetSide,
    });
    const sKey = `out:${edge.from}:${sourceSide}`;
    const tKey = `in:${edge.to}:${targetSide}`;
    portGroups.set(sKey, [...(portGroups.get(sKey) ?? []), idx]);
    portGroups.set(tKey, [...(portGroups.get(tKey) ?? []), idx]);
  });

  // 按目标坐标排序同边出射点，确保上方目标用上端口、下方目标用下端口（永不交叉！）
  const metaByIdx = new Map(validEdges.map((m) => [m.originalIdx, m]));
  const portOffsetMap = new Map<string, number>();
  for (const [key, indices] of portGroups.entries()) {
    const [dir, nodeId, side] = key.split(":") as ["out" | "in", string, BoxSide];
    const box = auto.boxes.get(nodeId);
    if (!box) continue;
    const sorted = [...indices].sort((a, b) => {
      const ma = metaByIdx.get(a);
      const mb = metaByIdx.get(b);
      if (!ma || !mb) return a - b;
      const otherA = dir === "out" ? ma.dstBox : ma.srcBox;
      const otherB = dir === "out" ? mb.dstBox : mb.srcBox;
      return side === "left" || side === "right"
        ? otherA.y + otherA.height / 2 - (otherB.y + otherB.height / 2)
        : otherA.x + otherA.width / 2 - (otherB.x + otherB.width / 2);
    });
    const edgeLen = side === "left" || side === "right" ? box.height : box.width;
    const offsets = computeFanOffsets(edgeLen, sorted.length);
    sorted.forEach((edgeIdx, k) => {
      portOffsetMap.set(`${key}:${edgeIdx}`, offsets[k] ?? snap4(edgeLen / 2));
    });
  }

  // 检测双向同行边，使其上下错位 ±10px（如 HTTPS 在上、RESP 虚线在下）
  const hasReverseFor = (from: string, to: string) =>
    edges.some((e) => e.from === to && e.to === from);

  const routedEdges = validEdges.map((meta, idx) => {
    const sKey = `out:${meta.edge.from}:${meta.srcSide}:${meta.originalIdx}`;
    const tKey = `in:${meta.edge.to}:${meta.dstSide}:${meta.originalIdx}`;
    let srcOffset =
      portOffsetMap.get(sKey) ??
      snap4((meta.srcSide === "left" || meta.srcSide === "right" ? meta.srcBox.height : meta.srcBox.width) / 2);
    let dstOffset =
      portOffsetMap.get(tKey) ??
      snap4((meta.dstSide === "left" || meta.dstSide === "right" ? meta.dstBox.height : meta.dstBox.width) / 2);

    const pairedBidirectional =
      hasReverseFor(meta.edge.from, meta.edge.to) &&
      Math.abs(meta.srcBox.y - meta.dstBox.y) < 12 &&
      (meta.srcSide === "left" || meta.srcSide === "right");

    if (pairedBidirectional) {
      const shift = meta.isReverse ? 10 : -10;
      srcOffset = snap4(meta.srcBox.height / 2 + shift);
      dstOffset = snap4(meta.dstBox.height / 2 + shift);
    }

    const startPt = getPortPoint(meta.srcBox, meta.srcSide, srcOffset);
    const endPt = getPortPoint(meta.dstBox, meta.dstSide, dstOffset);
    const obstacles = allBoxEntries
      .filter(([id]) => id !== meta.edge.from && id !== meta.edge.to)
      .map(([, rect]) => rect);

    // 消除因 4px 取整或单口对多口扇入造成的微小 S 形歪折：
    // 对向边且某侧为单端口时，在安全边距内对齐端口坐标，拉出完全笔直的横/竖线
    if (!pairedBidirectional) {
      const srcGroupKey = `out:${meta.edge.from}:${meta.srcSide}`;
      const dstGroupKey = `in:${meta.edge.to}:${meta.dstSide}`;
      const srcSingle = (portGroups.get(srcGroupKey)?.length ?? 0) <= 1;
      const dstSingle = (portGroups.get(dstGroupKey)?.length ?? 0) <= 1;
      const oppositeVert =
        (meta.srcSide === "bottom" && meta.dstSide === "top") ||
        (meta.srcSide === "top" && meta.dstSide === "bottom");
      const oppositeHoriz =
        (meta.srcSide === "right" && meta.dstSide === "left") ||
        (meta.srcSide === "left" && meta.dstSide === "right");

      if (oppositeVert && startPt.x !== endPt.x) {
        const minX = Math.max(meta.srcBox.x + 12, meta.dstBox.x + 12);
        const maxX = Math.min(meta.srcBox.x + meta.srcBox.width - 12, meta.dstBox.x + meta.dstBox.width - 12);
        if (minX <= maxX) {
          let targetX: number | null = null;
          if (srcSingle && dstSingle) {
            targetX = snap4(Math.max(minX, Math.min(maxX, (startPt.x + endPt.x) / 2)));
          } else if (srcSingle && endPt.x >= minX && endPt.x <= maxX) {
            targetX = endPt.x;
          } else if (dstSingle && startPt.x >= minX && startPt.x <= maxX) {
            targetX = startPt.x;
          }
          if (
            targetX !== null &&
            !polylineHitsAnyObstacle([{ x: targetX, y: startPt.y }, { x: targetX, y: endPt.y }], obstacles)
          ) {
            startPt.x = targetX;
            endPt.x = targetX;
          }
        }
      } else if (oppositeHoriz && startPt.y !== endPt.y) {
        const minY = Math.max(meta.srcBox.y + 10, meta.dstBox.y + 10);
        const maxY = Math.min(meta.srcBox.y + meta.srcBox.height - 10, meta.dstBox.y + meta.dstBox.height - 10);
        if (minY <= maxY) {
          let targetY: number | null = null;
          if (srcSingle && dstSingle) {
            targetY = snap4(Math.max(minY, Math.min(maxY, (startPt.y + endPt.y) / 2)));
          } else if (srcSingle && endPt.y >= minY && endPt.y <= maxY) {
            targetY = endPt.y;
          } else if (dstSingle && startPt.y >= minY && startPt.y <= maxY) {
            targetY = startPt.y;
          }
          if (
            targetY !== null &&
            !polylineHitsAnyObstacle([{ x: startPt.x, y: targetY }, { x: endPt.x, y: targetY }], obstacles)
          ) {
            startPt.y = targetY;
            endPt.y = targetY;
          }
        }
      }
    }

    const parallelOffset = ((idx % 3) - 1) * 12;
    const points = routeOrthogonalPoints(
      startPt,
      endPt,
      meta.srcSide,
      meta.dstSide,
      obstacles,
      parallelOffset,
    );

    // 优先使用显式 labelSide；否则下降的 L 线或反向回程线置于下方，正向/上行线置于上方
    const goingDown =
      meta.dstSide === "top" ||
      (meta.srcSide === "right" &&
        meta.dstBox.y + meta.dstBox.height / 2 > meta.srcBox.y + meta.srcBox.height / 2 + 12);
    const labelSide: "above" | "below" =
      meta.edge.labelSide ?? (meta.isReverse || goingDown ? "below" : "above");

    return { edge: meta.edge, points, labelSide };
  });

  // 扩展画布以容纳任何绕行走廊
  let maxX = auto.width;
  let maxY = auto.height;
  let minShiftX = 0;
  let minShiftY = 0;

  for (const re of routedEdges) {
    for (const pt of re.points) {
      if (pt.x < 24) minShiftX = Math.max(minShiftX, ceil4(24 - pt.x));
      if (pt.y < 24) minShiftY = Math.max(minShiftY, ceil4(24 - pt.y));
    }
  }
  for (const zr of zoneRects) {
    if (zr.rect.x < 16) minShiftX = Math.max(minShiftX, ceil4(16 - zr.rect.x));
    if (zr.rect.y < 16) minShiftY = Math.max(minShiftY, ceil4(16 - zr.rect.y));
  }

  if (minShiftX > 0 || minShiftY > 0) {
    for (const [, rect] of auto.boxes) {
      rect.x += minShiftX;
      rect.y += minShiftY;
    }
    for (const zr of zoneRects) {
      zr.rect.x += minShiftX;
      zr.rect.y += minShiftY;
    }
    for (const re of routedEdges) {
      for (const pt of re.points) {
        pt.x += minShiftX;
        pt.y += minShiftY;
      }
    }
  }

  for (const [, rect] of auto.boxes) {
    maxX = Math.max(maxX, rect.x + rect.width + 48);
    maxY = Math.max(maxY, rect.y + rect.height + 48);
  }
  for (const zr of zoneRects) {
    maxX = Math.max(maxX, zr.rect.x + zr.rect.width + 32);
    maxY = Math.max(maxY, zr.rect.y + zr.rect.height + 32);
  }
  for (const re of routedEdges) {
    for (const pt of re.points) {
      maxX = Math.max(maxX, pt.x + 48);
      maxY = Math.max(maxY, pt.y + 48);
    }
  }

  return {
    boxes: auto.boxes,
    zoneRects,
    edges: routedEdges,
    width: ceil4(maxX),
    height: ceil4(maxY),
  };
}

/**
 * 有向图 + 分区正交路由统一渲染内核。
 */
export function GraphZoneKernel({
  nodes,
  edges,
  zones = [],
  direction = "LR",
  layerGap,
  nodeGap,
  onNodeClick,
  defaultEyebrow = "ARCHITECTURE · HULIAN",
  ...frameProps
}: GraphZoneKernelProps): React.JSX.Element {
  const layout = computeGraphZoneLayout(nodes, edges, zones, {
    direction,
    layerGap,
    nodeGap,
  });

  const allNodeRects = [...layout.boxes.values()];
  const stepNums = [
    ...nodes.map((n) => n.step).filter((s): s is number => typeof s === "number"),
    ...edges.map((e) => e.step).filter((s): s is number => typeof s === "number"),
  ];
  const stepCount = stepNums.length > 0 ? Math.max(...stepNums) + 1 : nodes.length;

  return (
    <DiagramFrame
      {...frameProps}
      defaultEyebrow={defaultEyebrow}
      contentWidth={layout.width}
      contentHeight={layout.height}
      motionStepCount={stepCount}
    >
      {({ tokens, idPrefix, activeStep, highlightNodes, highlightEdges, dimOthers }) => {
        const placedLabels: Rect[] = [];
        const precomputedLabelPlacements: Array<LabelBoxPlacement | undefined> = layout.edges.map(
          ({ edge, points, labelSide }, idx) => {
            if (!edge.label || !edge.label.trim()) return undefined;
            const { maskW, maskH } = measureConnectorLabel(edge.label);
            const siblingPaths = layout.edges
              .filter((_, j) => j !== idx)
              .map((other) => other.points);
            const placement = computeConnectorLabelPlacement(
              points,
              maskW,
              maskH,
              allNodeRects,
              8,
              labelSide,
              placedLabels,
              siblingPaths,
            );
            placedLabels.push(placement.rect);
            return placement;
          },
        );
        const nodeFocusSet = highlightNodes && highlightNodes.length > 0 ? new Set(highlightNodes) : null;
        const edgeFocusSet = highlightEdges && highlightEdges.length > 0 ? new Set(highlightEdges) : null;
        const hasFocus = Boolean(nodeFocusSet || edgeFocusSet);

        return (
          <>
            {/* Layer 1: Zones */}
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

            {/* Layer 2: Connectors (drawn before nodes) */}
            {layout.edges.map(({ edge, points, labelSide }, idx) => {
              const edgeStep = edge.step ?? idx;
              const edgeKey = `${edge.from}->${edge.to}`;
              const explicitEdgeHit = Boolean(
                edgeFocusSet && ((edge.id && edgeFocusSet.has(edge.id)) || edgeFocusSet.has(edgeKey)),
              );
              const inferredEdgeHit = Boolean(
                !edgeFocusSet && nodeFocusSet && nodeFocusSet.has(edge.from) && nodeFocusSet.has(edge.to),
              );
              const highlighted = explicitEdgeHit || inferredEdgeHit;
              const stepDimmed = activeStep !== null && edgeStep > activeStep;
              const focusDimmed = hasFocus && dimOthers && !highlighted;
              const dimmed = stepDimmed || focusDimmed;
              return (
                <DiagramConnectorEdge
                  key={edge.id ?? `${edge.from}-${edge.to}-${idx}`}
                  points={points}
                  idPrefix={idPrefix}
                  label={edge.label}
                  tone={edge.blocked ? "danger" : edge.tone}
                  dashed={edge.dashed}
                  blocked={edge.blocked}
                  obstacles={allNodeRects}
                  labelSide={labelSide}
                  labelPlacement={precomputedLabelPlacements[idx]}
                  tokens={tokens}
                  dimmed={dimmed}
                  highlighted={highlighted}
                />
              );
            })}

            {/* Layer 3: Nodes */}
            {nodes.map((node, idx) => {
              const rect = layout.boxes.get(node.id);
              if (!rect) return null;
              const nodeStep = node.step ?? idx;
              const highlighted = Boolean(nodeFocusSet?.has(node.id));
              const stepDimmed = activeStep !== null && nodeStep > activeStep;
              const focusDimmed = Boolean(nodeFocusSet) && dimOthers && !highlighted;
              const dimmed = stepDimmed || focusDimmed;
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
                  icon={node.icon}
                  badge={node.badge}
                  watermark={node.watermark}
                  shape={node.shape}
                  tokens={tokens}
                  dimmed={dimmed}
                  highlighted={highlighted}
                  onClick={onNodeClick ? () => onNodeClick(node) : undefined}
                />
              );
            })}
          </>
        );
      }}
    </DiagramFrame>
  );
}
