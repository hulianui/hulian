/**
 * 4px 网格几何、正交圆角折线路由、端口扇出与分层布局算法。
 * 严格落实 diagram-design SKILL.md §6 六条连接线铁律与 §7 4px 网格。
 */

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type BoxSide = "left" | "right" | "top" | "bottom";

/** 对齐到 4px 网格。 */
export function snap4(value: number): number {
  return Math.round(value / 4) * 4;
}

/** 向上取整到 4px 网格。 */
export function ceil4(value: number): number {
  return Math.ceil(value / 4) * 4;
}

/**
 * 计算一条边上 N 个连接器的均匀附着点：offset = L * k / (N + 1)。
 * 确保端口距边角至少 8px，相邻端口间距 ≥ 12px（极短边 ≥ 8px）。
 */
export function computeFanOffsets(length: number, count: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [snap4(length / 2)];
  const margin = Math.min(12, Math.max(8, Math.floor(length * 0.14)));
  const usable = Math.max(0, length - margin * 2);
  const rawStep = length / (count + 1);
  if (rawStep >= 12 && rawStep >= margin) {
    return Array.from({ length: count }, (_, idx) => snap4((length * (idx + 1)) / (count + 1)));
  }
  const step = count > 1 ? usable / (count - 1) : 0;
  return Array.from({ length: count }, (_, idx) => Math.round(margin + step * idx));
}

export function getPortPoint(box: Rect, side: BoxSide, offset: number): Point {
  switch (side) {
    case "left":
      return { x: box.x, y: box.y + offset };
    case "right":
      return { x: box.x + box.width, y: box.y + offset };
    case "top":
      return { x: box.x + offset, y: box.y };
    case "bottom":
      return { x: box.x + offset, y: box.y + box.height };
  }
}

/** 根据两个盒子相对位置选择最佳出入边（保证正交出射/入射，并优先使用优雅的 L 型单拐进入目标顶/底中心）。 */
export function chooseSides(
  source: Rect,
  target: Rect,
  direction: "LR" | "TB" = "LR",
  obstacles: Rect[] = [],
): { sourceSide: BoxSide; targetSide: BoxSide } {
  const sx = source.x + source.width / 2;
  const sy = source.y + source.height / 2;
  const tx = target.x + target.width / 2;
  const ty = target.y + target.height / 2;
  const dx = tx - sx;
  const dy = ty - sy;

  if (direction === "LR") {
    // 优先判断图 1 经典单拐 L 型：源在左、目标在右上方/右下方，且 L 路径无障碍
    if (target.x > source.x + source.width + 16) {
      if (target.y + target.height + 12 <= sy) {
        const elbow = { x: snap4(tx), y: snap4(sy - 10) };
        const pts = [
          { x: source.x + source.width, y: elbow.y },
          elbow,
          { x: elbow.x, y: target.y + target.height },
        ];
        if (!polylineHitsAnyObstacle(pts, obstacles)) {
          return { sourceSide: "right", targetSide: "bottom" };
        }
      }
      if (target.y - 12 >= sy) {
        const elbow = { x: snap4(tx), y: snap4(sy + 10) };
        const pts = [
          { x: source.x + source.width, y: elbow.y },
          elbow,
          { x: elbow.x, y: target.y },
        ];
        if (!polylineHitsAnyObstacle(pts, obstacles)) {
          return { sourceSide: "right", targetSide: "top" };
        }
      }
    }

    if (Math.abs(dx) >= Math.abs(dy) * 0.45) {
      return dx >= 0
        ? { sourceSide: "right", targetSide: "left" }
        : { sourceSide: "left", targetSide: "right" };
    }
    return dy >= 0
      ? { sourceSide: "bottom", targetSide: "top" }
      : { sourceSide: "top", targetSide: "bottom" };
  }

  // TB 方向：如果目标在源左/右侧且纵向错开，优先 L 型单拐
  if (Math.abs(dy) >= Math.abs(dx) * 0.45) {
    return dy >= 0
      ? { sourceSide: "bottom", targetSide: "top" }
      : { sourceSide: "top", targetSide: "bottom" };
  }
  return dx >= 0
    ? { sourceSide: "right", targetSide: "left" }
    : { sourceSide: "left", targetSide: "right" };
}

/** 检测水平或垂直线段是否穿过给定矩形内部（严格内部，排除端点触边）。 */
export function segmentIntersectsRect(a: Point, b: Point, rect: Rect, pad = 2): boolean {
  const rx1 = rect.x - pad;
  const ry1 = rect.y - pad;
  const rx2 = rect.x + rect.width + pad;
  const ry2 = rect.y + rect.height + pad;

  if (Math.abs(a.x - b.x) < 0.5) {
    const x = a.x;
    const minY = Math.min(a.y, b.y);
    const maxY = Math.max(a.y, b.y);
    return x > rx1 && x < rx2 && maxY > ry1 && minY < ry2;
  }
  if (Math.abs(a.y - b.y) < 0.5) {
    const y = a.y;
    const minX = Math.min(a.x, b.x);
    const maxX = Math.max(a.x, b.x);
    return y > ry1 && y < ry2 && maxX > rx1 && minX < rx2;
  }
  return false;
}

/** 检查整条正交折线是否避开所有非端点障碍物。 */
export function polylineHitsAnyObstacle(points: Point[], obstacles: Rect[]): boolean {
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    for (const obs of obstacles) {
      if (segmentIntersectsRect(a, b, obs, 2)) {
        return true;
      }
    }
  }
  return false;
}

function simplifyOrthogonal(points: Point[]): Point[] {
  const dedup: Point[] = [];
  for (const pt of points) {
    const prev = dedup[dedup.length - 1];
    if (!prev || Math.abs(prev.x - pt.x) > 0.5 || Math.abs(prev.y - pt.y) > 0.5) {
      dedup.push(pt);
    }
  }
  const result: Point[] = [];
  for (const pt of dedup) {
    while (result.length >= 2) {
      const a = result[result.length - 2]!;
      const b = result[result.length - 1]!;
      const sameX = Math.abs(a.x - b.x) < 0.5 && Math.abs(b.x - pt.x) < 0.5;
      const sameY = Math.abs(a.y - b.y) < 0.5 && Math.abs(b.y - pt.y) < 0.5;
      if (sameX || sameY) {
        result.pop();
      } else {
        break;
      }
    }
    result.push(pt);
  }
  return result;
}

/**
 * 构建带障碍绕行的正交折线控制点：
 * - 始终垂直于出边/入边离开与进入（绝不沿盒边贴线）
 * - 支持 parallelOffset，让并行连线保持 ≥12px 间距
 * - 若直连穿过非端点盒子，自动向画布上下/左右外侧走廊绕行
 */
export function routeOrthogonalPoints(
  start: Point,
  end: Point,
  sourceSide: BoxSide,
  targetSide: BoxSide,
  obstacles: Rect[] = [],
  parallelOffset = 0,
): Point[] {
  const stub = 16;
  const sOut: Point =
    sourceSide === "right"
      ? { x: start.x + stub, y: start.y }
      : sourceSide === "left"
        ? { x: start.x - stub, y: start.y }
        : sourceSide === "bottom"
          ? { x: start.x, y: start.y + stub }
          : { x: start.x, y: start.y - stub };

  const tIn: Point =
    targetSide === "left"
      ? { x: end.x - stub, y: end.y }
      : targetSide === "right"
        ? { x: end.x + stub, y: end.y }
        : targetSide === "top"
          ? { x: end.x, y: end.y - stub }
          : { x: end.x, y: end.y + stub };

  const horizontalStart = sourceSide === "left" || sourceSide === "right";
  const horizontalEnd = targetSide === "left" || targetSide === "right";

  // 1. 尝试直接直线（共轴且方向一致）
  if (
    horizontalStart &&
    horizontalEnd &&
    Math.abs(start.y - end.y) < 0.5 &&
    ((sourceSide === "right" && targetSide === "left" && end.x > start.x) ||
      (sourceSide === "left" && targetSide === "right" && end.x < start.x))
  ) {
    const direct = [start, end];
    if (!polylineHitsAnyObstacle(direct, obstacles)) {
      return direct;
    }
  }
  if (
    !horizontalStart &&
    !horizontalEnd &&
    Math.abs(start.x - end.x) < 0.5 &&
    ((sourceSide === "bottom" && targetSide === "top" && end.y > start.y) ||
      (sourceSide === "top" && targetSide === "bottom" && end.y < start.y))
  ) {
    const direct = [start, end];
    if (!polylineHitsAnyObstacle(direct, obstacles)) {
      return direct;
    }
  }

  // 2. 标准中点正交折线候选集
  const candidates: Point[][] = [];

  if (horizontalStart && horizontalEnd) {
    const midX = snap4((sOut.x + tIn.x) / 2 + parallelOffset);
    if (
      (sourceSide === "right" && targetSide === "left" && tIn.x >= sOut.x) ||
      (sourceSide === "left" && targetSide === "right" && tIn.x <= sOut.x)
    ) {
      candidates.push([start, { x: midX, y: start.y }, { x: midX, y: end.y }, end]);
    }
    // 绕行走廊（上侧与下侧）
    const allY = obstacles.flatMap((o) => [o.y, o.y + o.height]);
    const topClear = snap4(Math.min(start.y, end.y, ...allY) - 24 - Math.abs(parallelOffset));
    const botClear = snap4(Math.max(start.y, end.y, ...allY) + 24 + Math.abs(parallelOffset));
    candidates.push([
      start,
      sOut,
      { x: sOut.x, y: topClear },
      { x: tIn.x, y: topClear },
      tIn,
      end,
    ]);
    candidates.push([
      start,
      sOut,
      { x: sOut.x, y: botClear },
      { x: tIn.x, y: botClear },
      tIn,
      end,
    ]);
  } else if (!horizontalStart && !horizontalEnd) {
    const midY = snap4((sOut.y + tIn.y) / 2 + parallelOffset);
    if (
      (sourceSide === "bottom" && targetSide === "top" && tIn.y >= sOut.y) ||
      (sourceSide === "top" && targetSide === "bottom" && tIn.y <= sOut.y)
    ) {
      candidates.push([start, { x: start.x, y: midY }, { x: end.x, y: midY }, end]);
    }
    const allX = obstacles.flatMap((o) => [o.x, o.x + o.width]);
    const leftClear = snap4(Math.min(start.x, end.x, ...allX) - 24 - Math.abs(parallelOffset));
    const rightClear = snap4(Math.max(start.x, end.x, ...allX) + 24 + Math.abs(parallelOffset));
    candidates.push([
      start,
      sOut,
      { x: leftClear, y: sOut.y },
      { x: leftClear, y: tIn.y },
      tIn,
      end,
    ]);
    candidates.push([
      start,
      sOut,
      { x: rightClear, y: sOut.y },
      { x: rightClear, y: tIn.y },
      tIn,
      end,
    ]);
  } else if (horizontalStart && !horizontalEnd) {
    candidates.push([start, { x: end.x, y: start.y }, end]);
    candidates.push([start, sOut, { x: sOut.x, y: tIn.y }, tIn, end]);
  } else {
    candidates.push([start, { x: start.x, y: end.y }, end]);
    candidates.push([start, sOut, { x: tIn.x, y: sOut.y }, tIn, end]);
  }

  for (const cand of candidates) {
    const clean = simplifyOrthogonal(cand);
    if (!polylineHitsAnyObstacle(clean, obstacles)) {
      return clean;
    }
  }
  return simplifyOrthogonal(candidates[candidates.length - 1] ?? [start, sOut, tIn, end]);
}

/**
 * 将正交折线点集转成带圆角（r=8 或紧凑 r=6）的 SVG `d` 字符串。
 */
export function pointsToRoundedOrthogonalPath(points: Point[], radius = 8): string {
  const pts = simplifyOrthogonal(points);
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0]!.x} ${pts[0]!.y}`;
  if (pts.length === 2) {
    return `M ${pts[0]!.x} ${pts[0]!.y} L ${pts[1]!.x} ${pts[1]!.y}`;
  }

  const parts: string[] = [`M ${pts[0]!.x} ${pts[0]!.y}`];
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1]!;
    const curr = pts[i]!;
    const next = pts[i + 1]!;

    const d1x = curr.x - prev.x;
    const d1y = curr.y - prev.y;
    const len1 = Math.hypot(d1x, d1y);
    const d2x = next.x - curr.x;
    const d2y = next.y - curr.y;
    const len2 = Math.hypot(d2x, d2y);

    const r = Math.min(radius, len1 / 2, len2 / 2);
    if (r < 1) {
      parts.push(`L ${curr.x} ${curr.y}`);
      continue;
    }

    const p1x = curr.x - (d1x / len1) * r;
    const p1y = curr.y - (d1y / len1) * r;
    const p2x = curr.x + (d2x / len2) * r;
    const p2y = curr.y + (d2y / len2) * r;

    // 叉积决定圆弧顺/逆时针
    const cross = d1x * d2y - d1y * d2x;
    const sweep = cross > 0 ? 1 : 0;

    parts.push(`L ${p1x.toFixed(1)} ${p1y.toFixed(1)}`);
    parts.push(`A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sweep} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`);
  }
  const last = pts[pts.length - 1]!;
  parts.push(`L ${last.x} ${last.y}`);
  return parts.join(" ");
}

export interface LabelBoxPlacement {
  rect: Rect;
  textX: number;
  textY: number;
}

function rectsOverlap(a: Rect, b: Rect, pad = 2): boolean {
  return (
    a.x < b.x + b.width + pad &&
    a.x + a.width + pad > b.x &&
    a.y < b.y + b.height + pad &&
    a.y + a.height + pad > b.y
  );
}

/**
 * 为箭头标签计算不压线（间距 6–10px）、不与任何节点重叠、不撞其他连线、也不与已有标签重叠的遮罩位置。
 * 支持 `preferSide`（above/below）和横段自由区间滑移，防止两根相邻平行线的标签互相挤到狭缝里。
 */
export function computeConnectorLabelPlacement(
  points: Point[],
  labelWidth: number,
  labelHeight: number,
  nodes: Rect[],
  gap = 8,
  preferSide: "above" | "below" = "above",
  placedLabels: Rect[] = [],
  avoidPaths: Point[][] = [],
): LabelBoxPlacement {
  const w = ceil4(labelWidth);
  const h = ceil4(labelHeight);

  // 选出所有线段并按长度降序优先尝试
  const segs: Array<{ a: Point; b: Point; len: number; horiz: boolean }> = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ a, b, len, horiz: Math.abs(a.y - b.y) < 0.5 });
  }
  segs.sort((x, y) => y.len - x.len);

  const hitsAnyPath = (rect: Rect) =>
    avoidPaths.some((path) => {
      for (let i = 0; i < path.length - 1; i++) {
        if (segmentIntersectsRect(path[i]!, path[i + 1]!, rect, 2)) return true;
      }
      return false;
    });

  const isClear = (rect: Rect, checkPaths = true) =>
    rect.y >= 4 &&
    rect.x >= 4 &&
    !nodes.some((n) => rectsOverlap(rect, n, 4)) &&
    !placedLabels.some((l) => rectsOverlap(rect, l, 2)) &&
    (!checkPaths || !hitsAnyPath(rect));

  for (const checkPaths of [true, false]) {
    for (const seg of segs) {
      if (seg.horiz) {
        const minX = Math.min(seg.a.x, seg.b.x);
        const maxX = Math.max(seg.a.x, seg.b.x);
        const midX = (minX + maxX) / 2;
        // 优先尝试中点，再尝试偏源端/偏自由端（如 35% / 65%），保持 preferSide 优先！
        const anchorXs = [
          midX,
          minX + (maxX - minX) * 0.35,
          minX + (maxX - minX) * 0.65,
        ];
        const yOrder =
          preferSide === "below"
            ? [snap4(seg.a.y + gap), snap4(seg.a.y - gap - h)]
            : [snap4(seg.a.y - gap - h), snap4(seg.a.y + gap)];

        for (const y of yOrder) {
          for (const ax of anchorXs) {
            const rect: Rect = { x: snap4(ax - w / 2), y, width: w, height: h };
            if (isClear(rect, checkPaths)) {
              return {
                rect,
                textX: rect.x + rect.width / 2,
                textY: rect.y + rect.height / 2 + 3,
              };
            }
          }
        }
      } else {
        const midY = (seg.a.y + seg.b.y) / 2;
        const candidates: Rect[] = [
          { x: snap4(seg.a.x + gap), y: snap4(midY - h / 2), width: w, height: h },
          { x: snap4(seg.a.x - gap - w), y: snap4(midY - h / 2), width: w, height: h },
        ];
        for (const rect of candidates) {
          if (isClear(rect, checkPaths)) {
            return {
              rect,
              textX: rect.x + rect.width / 2,
              textY: rect.y + rect.height / 2 + 3,
            };
          }
        }
      }
    }
  }

  const best = segs[0] ?? { a: { x: 0, y: 0 }, b: { x: 40, y: 0 }, horiz: true };
  const midX = (best.a.x + best.b.x) / 2;
  const midY = (best.a.y + best.b.y) / 2;
  const fallback: Rect = best.horiz
    ? preferSide === "below"
      ? { x: snap4(midX - w / 2), y: snap4(best.a.y + gap), width: w, height: h }
      : { x: snap4(midX - w / 2), y: snap4(best.a.y - gap - h), width: w, height: h }
    : { x: snap4(best.a.x + gap), y: snap4(midY - h / 2), width: w, height: h };

  return {
    rect: fallback,
    textX: fallback.x + fallback.width / 2,
    textY: fallback.y + fallback.height / 2 + 3,
  };
}

export interface AutoLayoutNodeInput {
  id: string;
  width?: number;
  height?: number;
  layer?: number;
  order?: number;
  zone?: string;
}

export interface AutoLayoutEdgeInput {
  from: string;
  to: string;
}

export interface AutoLayoutResult {
  boxes: Map<string, Rect>;
  width: number;
  height: number;
}

/**
 * 轻量分层布局器（支持显式 layer/zone 或根据边自动拓扑分层），所有坐标严格落 4px 网格。
 */
export function layoutLayeredNodes(
  nodes: AutoLayoutNodeInput[],
  edges: AutoLayoutEdgeInput[],
  options: {
    direction?: "LR" | "TB";
    defaultWidth?: number;
    defaultHeight?: number;
    layerGap?: number;
    nodeGap?: number;
    paddingX?: number;
    paddingY?: number;
  } = {},
): AutoLayoutResult {
  const {
    direction = "LR",
    defaultWidth = 152,
    defaultHeight = 64,
    layerGap = 88,
    nodeGap = 36,
    paddingX = 48,
    paddingY = 48,
  } = options;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const inDegree = new Map<string, number>();
  const outgoing = new Map<string, string[]>();

  for (const n of nodes) {
    inDegree.set(n.id, 0);
    outgoing.set(n.id, []);
  }
  for (const e of edges) {
    if (!nodeMap.has(e.from) || !nodeMap.has(e.to) || e.from === e.to) continue;
    outgoing.get(e.from)!.push(e.to);
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
  }

  // 自动计算拓扑层级（保留显式 layer 覆盖）
  const layerOf = new Map<string, number>();
  const queue: string[] = [];
  for (const n of nodes) {
    if (typeof n.layer === "number") {
      layerOf.set(n.id, n.layer);
    } else if ((inDegree.get(n.id) ?? 0) === 0) {
      layerOf.set(n.id, 0);
      queue.push(n.id);
    }
  }
  const visitedCount = new Map<string, number>();
  while (queue.length > 0) {
    const id = queue.shift()!;
    const currLayer = layerOf.get(id) ?? 0;
    for (const nextId of outgoing.get(id) ?? []) {
      const nextNode = nodeMap.get(nextId);
      if (nextNode && typeof nextNode.layer === "number") continue;
      const candidate = currLayer + 1;
      const existing = layerOf.get(nextId) ?? -1;
      if (candidate > existing && (visitedCount.get(nextId) ?? 0) < nodes.length) {
        layerOf.set(nextId, candidate);
        visitedCount.set(nextId, (visitedCount.get(nextId) ?? 0) + 1);
        queue.push(nextId);
      }
    }
  }

  // 处理孤立环或未赋值节点
  for (const n of nodes) {
    if (!layerOf.has(n.id)) {
      layerOf.set(n.id, typeof n.layer === "number" ? n.layer : 0);
    }
  }

  // 归一化层号为 0..K-1
  const uniqueLayers = [...new Set(layerOf.values())].sort((a, b) => a - b);
  const layerIdxMap = new Map(uniqueLayers.map((val, idx) => [val, idx]));

  const groups: AutoLayoutNodeInput[][] = Array.from({ length: uniqueLayers.length }, () => []);
  for (const n of nodes) {
    const idx = layerIdxMap.get(layerOf.get(n.id) ?? 0) ?? 0;
    groups[idx]!.push(n);
  }
  for (const g of groups) {
    g.sort((a, b) => {
      if ((a.zone ?? "") !== (b.zone ?? "")) return (a.zone ?? "").localeCompare(b.zone ?? "");
      return (a.order ?? 0) - (b.order ?? 0);
    });
  }

  const boxes = new Map<string, Rect>();

  if (direction === "LR") {
    const colWidths = groups.map((g) =>
      Math.max(defaultWidth, ...g.map((n) => ceil4(n.width ?? defaultWidth))),
    );
    const colHeights = groups.map(
      (g) =>
        g.reduce((sum, n) => sum + ceil4(n.height ?? defaultHeight), 0) +
        Math.max(0, g.length - 1) * nodeGap,
    );
    const maxColHeight = Math.max(defaultHeight, ...colHeights);

    let cursorX = paddingX;
    for (let c = 0; c < groups.length; c++) {
      const g = groups[c]!;
      const colW = colWidths[c]!;
      const colH = colHeights[c]!;
      let cursorY = snap4(paddingY + (maxColHeight - colH) / 2);
      for (const n of g) {
        const w = ceil4(n.width ?? defaultWidth);
        const h = ceil4(n.height ?? defaultHeight);
        boxes.set(n.id, {
          x: snap4(cursorX + (colW - w) / 2),
          y: cursorY,
          width: w,
          height: h,
        });
        cursorY = snap4(cursorY + h + nodeGap);
      }
      cursorX = snap4(cursorX + colW + layerGap);
    }

    const totalW = ceil4(Math.max(320, cursorX - layerGap + paddingX));
    const totalH = ceil4(Math.max(200, paddingY * 2 + maxColHeight));
    return { boxes, width: totalW, height: totalH };
  }

  // TB 方向
  const rowHeights = groups.map((g) =>
    Math.max(defaultHeight, ...g.map((n) => ceil4(n.height ?? defaultHeight))),
  );
  const rowWidths = groups.map(
    (g) =>
      g.reduce((sum, n) => sum + ceil4(n.width ?? defaultWidth), 0) +
      Math.max(0, g.length - 1) * nodeGap,
  );
  const maxRowWidth = Math.max(defaultWidth, ...rowWidths);

  let cursorY = paddingY;
  for (let r = 0; r < groups.length; r++) {
    const g = groups[r]!;
    const rowH = rowHeights[r]!;
    const rowW = rowWidths[r]!;
    let cursorX = snap4(paddingX + (maxRowWidth - rowW) / 2);
    for (const n of g) {
      const w = ceil4(n.width ?? defaultWidth);
      const h = ceil4(n.height ?? defaultHeight);
      boxes.set(n.id, {
        x: cursorX,
        y: snap4(cursorY + (rowH - h) / 2),
        width: w,
        height: h,
      });
      cursorX = snap4(cursorX + w + nodeGap);
    }
    cursorY = snap4(cursorY + rowH + layerGap);
  }

  const totalW = ceil4(Math.max(320, paddingX * 2 + maxRowWidth));
  const totalH = ceil4(Math.max(200, cursorY - layerGap + paddingY));
  return { boxes, width: totalW, height: totalH };
}
