import type {
  DesignCanvasAlignment,
  DesignCanvasBounds,
  DesignCanvasDistribution,
  DesignCanvasItem,
  DesignCanvasPoint,
  DesignCanvasRect,
  DesignCanvasResizeDirection,
  DesignCanvasRulerTick,
  DesignCanvasSmartGuide,
  DesignCanvasViewport,
} from "./design-canvas.types";

// DesignCanvas 几何 —— 纯函数（无 DOM / React），便于单测。
//
// 视口数学（screenToCanvas / zoomAtPoint / clampZoom）刻意**不重写**：Flow 已经有一份带单测的实现，
// 坐标约定（屏幕点 = 世界点 * zoom + pan）也完全相同。两个画布若各自维护一份指针锚定缩放，
// 迟早漂移成「Flow 滚轮跟手、DesignCanvas 差半像素」这种没道理可讲的差异。
// 这里从 `../flow/flow-geometry` 直接取那个模块（不是从 `../flow` 的 index 取），
// 避免为了三个纯函数把整个 Flow 组件拖进模块图。
//
// 本文件只写 DesignCanvas 独有的部分：反向变换、吸附、矩形归一、八向 resize（含负宽高翻转）、
// 多元素包围盒、旋转角度计算、框选相交、智能参考线、对齐/分布、标尺刻度。
// 这些名字与 Flow 的导出零重叠 —— 主 barrel 是 `export *`，重名会在那里撞车。

/** 世界坐标 → 屏幕坐标（相对容器左上角）。Flow 只提供了反方向，这里补齐。 */
export function canvasToScreen(point: DesignCanvasPoint, vp: DesignCanvasViewport): DesignCanvasPoint {
  return {
    x: point.x * vp.zoom + vp.x,
    y: point.y * vp.zoom + vp.y,
  };
}

/** 按步长吸附到网格。step <= 0（或非有限）时原样返回，调用方无需先判空。 */
export function snapTo(value: number, step: number): number {
  if (!Number.isFinite(step) || step <= 0) return value;
  return Math.round(value / step) * step;
}

/** 把可能为负宽高的矩形归一成「左上角 + 非负宽高」。resize 翻转的收尾都走它。 */
export function normalizeRect(rect: DesignCanvasRect): DesignCanvasRect {
  const x = rect.width < 0 ? rect.x + rect.width : rect.x;
  const y = rect.height < 0 ? rect.y + rect.height : rect.y;
  return { x, y, width: Math.abs(rect.width), height: Math.abs(rect.height) };
}

/** 平移矩形（世界单位增量）。snap > 0 时吸附**左上角**，尺寸不变——避免拖动中途尺寸被吸附偷改。 */
export function moveRect(
  rect: DesignCanvasRect,
  dx: number,
  dy: number,
  snap = 0,
): DesignCanvasRect {
  return {
    x: snapTo(rect.x + dx, snap),
    y: snapTo(rect.y + dy, snap),
    width: rect.width,
    height: rect.height,
  };
}

export interface ResizeRectOptions {
  /** 最小宽 / 高（世界单位）。默认 1。 */
  minWidth?: number;
  minHeight?: number;
  /** 吸附步长（只吸附**被拖动的那条边**，锚定边纹丝不动）。默认 0。 */
  snap?: number;
}

/**
 * 八向 resize：只移动 direction 指定的边，对边作为锚点不动。
 *
 * 越过锚定边时**允许翻转**（与 Figma / Sketch 一致）：矩形不是卡死在最小尺寸，而是翻到另一侧继续长大。
 * 实现上先算出可能为负的宽高，再按符号施加最小尺寸，最后 normalizeRect 归一 ——
 * 若先归一再限最小尺寸，翻转的瞬间矩形会「粘」在锚定边上抖动。
 *
 * dx/dy 是**世界单位**增量（屏幕像素请先除以 zoom）。
 */
export function resizeRect(
  rect: DesignCanvasRect,
  direction: DesignCanvasResizeDirection,
  dx: number,
  dy: number,
  options: ResizeRectOptions = {},
): DesignCanvasRect {
  const minWidth = options.minWidth ?? 1;
  const minHeight = options.minHeight ?? 1;
  const snap = options.snap ?? 0;

  let left = rect.x;
  let right = rect.x + rect.width;
  let top = rect.y;
  let bottom = rect.y + rect.height;

  const movesWest = direction.includes("w");
  const movesEast = direction.includes("e");
  const movesNorth = direction.includes("n");
  const movesSouth = direction.includes("s");

  if (movesWest) left = snapTo(left + dx, snap);
  if (movesEast) right = snapTo(right + dx, snap);
  if (movesNorth) top = snapTo(top + dy, snap);
  if (movesSouth) bottom = snapTo(bottom + dy, snap);

  // 最小尺寸沿「远离锚定边」的方向施加，翻转后同样成立（signed 宽高保号）。
  if (movesWest || movesEast) {
    const signed = right - left;
    if (Math.abs(signed) < minWidth) {
      const sign = signed < 0 ? -1 : 1;
      if (movesWest) left = right - minWidth * sign;
      else right = left + minWidth * sign;
    }
  }
  if (movesNorth || movesSouth) {
    const signed = bottom - top;
    if (Math.abs(signed) < minHeight) {
      const sign = signed < 0 ? -1 : 1;
      if (movesNorth) top = bottom - minHeight * sign;
      else bottom = top + minHeight * sign;
    }
  }

  return normalizeRect({ x: left, y: top, width: right - left, height: bottom - top });
}

/** 多元素包围盒（世界坐标）。空数组返回 null。结果可直接喂 Flow 的 fitViewport。 */
export function itemsBounds(rects: DesignCanvasRect[]): DesignCanvasBounds | null {
  if (rects.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const r of rects) {
    const n = normalizeRect(r);
    minX = Math.min(minX, n.x);
    minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.width);
    maxY = Math.max(maxY, n.y + n.height);
  }
  return { minX, minY, maxX, maxY };
}

/** 将角度归一到 [0, 360)，消除 -0 与浮点微误差。 */
export function normalizeAngle(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  const wrapped = ((deg % 360) + 360) % 360;
  const rounded = Math.round(wrapped * 100) / 100;
  return rounded === 360 || rounded === 0 ? 0 : rounded;
}

/** 按步进吸附旋转角度（如 Shift 15° 步进）。 */
export function snapAngle(deg: number, step = 15): number {
  if (!Number.isFinite(step) || step <= 0) return normalizeAngle(deg);
  return normalizeAngle(Math.round(deg / step) * step);
}

/**
 * 由中心点、起手指针与当前指针计算旋转后的目标角度（deg）。
 * snapStep > 0 时自动吸附到步进倍数（如 Shift 15°）。
 */
export function computeRotation(
  center: DesignCanvasPoint,
  pointer: DesignCanvasPoint,
  startPointer: DesignCanvasPoint,
  initialRotation = 0,
  snapStep = 0,
): number {
  const startRad = Math.atan2(startPointer.y - center.y, startPointer.x - center.x);
  const currentRad = Math.atan2(pointer.y - center.y, pointer.x - center.x);
  const deltaDeg = ((currentRad - startRad) * 180) / Math.PI;
  const next = initialRotation + deltaDeg;
  return snapStep > 0 ? snapAngle(next, snapStep) : normalizeAngle(next);
}

/** 两点构造规范化矩形（用于框选 Marquee）。 */
export function rectFromPoints(a: DesignCanvasPoint, b: DesignCanvasPoint): DesignCanvasRect {
  return normalizeRect({
    x: a.x,
    y: a.y,
    width: b.x - a.x,
    height: b.y - a.y,
  });
}

/** 轴对齐矩形是否相交（用于框选命中判定）。 */
export function rectsIntersect(a: DesignCanvasRect, b: DesignCanvasRect): boolean {
  const na = normalizeRect(a);
  const nb = normalizeRect(b);
  return (
    na.x <= nb.x + nb.width &&
    na.x + na.width >= nb.x &&
    na.y <= nb.y + nb.height &&
    na.y + na.height >= nb.y
  );
}

export interface SmartGuidesResult {
  x: number;
  y: number;
  guides: DesignCanvasSmartGuide[];
}

/**
 * 计算拖动元素（或联合选区包围盒）与参考目标（其他元素 + 画板）的智能吸附位置与参考线。
 * 每轴独立取距离最近的吸附点（<= threshold），同时输出所有重合的对齐参考线段。
 */
export function computeSmartGuides(
  moving: DesignCanvasRect,
  targets: DesignCanvasRect[],
  threshold = 6,
): SmartGuidesResult {
  if (targets.length === 0 || !Number.isFinite(threshold) || threshold <= 0) {
    return { x: moving.x, y: moving.y, guides: [] };
  }

  const mLeft = moving.x;
  const mCenterX = moving.x + moving.width / 2;
  const mRight = moving.x + moving.width;
  const mTop = moving.y;
  const mCenterY = moving.y + moving.height / 2;
  const mBottom = moving.y + moving.height;

  const movingXAnchors = [mLeft, mCenterX, mRight];
  const movingYAnchors = [mTop, mCenterY, mBottom];

  let bestDx: number | null = null;
  let bestAbsDx = threshold + Number.EPSILON;
  let bestDy: number | null = null;
  let bestAbsDy = threshold + Number.EPSILON;

  for (const rawTarget of targets) {
    const t = normalizeRect(rawTarget);
    const tXs = [t.x, t.x + t.width / 2, t.x + t.width];
    const tYs = [t.y, t.y + t.height / 2, t.y + t.height];

    for (const mx of movingXAnchors) {
      for (const tx of tXs) {
        const diff = tx - mx;
        const abs = Math.abs(diff);
        if (abs < bestAbsDx) {
          bestAbsDx = abs;
          bestDx = diff;
        }
      }
    }
    for (const my of movingYAnchors) {
      for (const ty of tYs) {
        const diff = ty - my;
        const abs = Math.abs(diff);
        if (abs < bestAbsDy) {
          bestAbsDy = abs;
          bestDy = diff;
        }
      }
    }
  }

  const snappedX = moving.x + (bestDx ?? 0);
  const snappedY = moving.y + (bestDy ?? 0);
  const snapped: DesignCanvasRect = {
    x: snappedX,
    y: snappedY,
    width: moving.width,
    height: moving.height,
  };

  const guides: DesignCanvasSmartGuide[] = [];
  const eps = 1e-4;
  const sXs = [snapped.x, snapped.x + snapped.width / 2, snapped.x + snapped.width];
  const sYs = [snapped.y, snapped.y + snapped.height / 2, snapped.y + snapped.height];

  const vMap = new Map<number, { start: number; end: number }>();
  const hMap = new Map<number, { start: number; end: number }>();

  for (const rawTarget of targets) {
    const t = normalizeRect(rawTarget);
    const tXs = [t.x, t.x + t.width / 2, t.x + t.width];
    const tYs = [t.y, t.y + t.height / 2, t.y + t.height];

    if (bestDx !== null) {
      for (const sx of sXs) {
        for (const tx of tXs) {
          if (Math.abs(sx - tx) <= eps) {
            const key = Math.round(tx * 100) / 100;
            const start = Math.min(snapped.y, t.y);
            const end = Math.max(snapped.y + snapped.height, t.y + t.height);
            const existing = vMap.get(key);
            if (existing) {
              existing.start = Math.min(existing.start, start);
              existing.end = Math.max(existing.end, end);
            } else {
              vMap.set(key, { start, end });
            }
          }
        }
      }
    }

    if (bestDy !== null) {
      for (const sy of sYs) {
        for (const ty of tYs) {
          if (Math.abs(sy - ty) <= eps) {
            const key = Math.round(ty * 100) / 100;
            const start = Math.min(snapped.x, t.x);
            const end = Math.max(snapped.x + snapped.width, t.x + t.width);
            const existing = hMap.get(key);
            if (existing) {
              existing.start = Math.min(existing.start, start);
              existing.end = Math.max(existing.end, end);
            } else {
              hMap.set(key, { start, end });
            }
          }
        }
      }
    }
  }

  for (const [position, span] of vMap.entries()) {
    guides.push({ orientation: "vertical", position, start: span.start, end: span.end });
  }
  for (const [position, span] of hMap.entries()) {
    guides.push({ orientation: "horizontal", position, start: span.start, end: span.end });
  }

  return { x: snappedX, y: snappedY, guides };
}

/**
 * 在 resize 过程中对当前移动的边应用智能参考线吸附。
 */
export function computeResizeSmartGuides(
  rect: DesignCanvasRect,
  direction: DesignCanvasResizeDirection,
  targets: DesignCanvasRect[],
  threshold = 6,
  minWidth = 1,
  minHeight = 1,
): { rect: DesignCanvasRect; guides: DesignCanvasSmartGuide[] } {
  if (targets.length === 0 || !Number.isFinite(threshold) || threshold <= 0) {
    return { rect, guides: [] };
  }

  let left = rect.x;
  let right = rect.x + rect.width;
  let top = rect.y;
  let bottom = rect.y + rect.height;

  const movesW = direction.includes("w");
  const movesE = direction.includes("e");
  const movesN = direction.includes("n");
  const movesS = direction.includes("s");

  const guides: DesignCanvasSmartGuide[] = [];

  if (movesW || movesE) {
    const activeX = movesW ? left : right;
    let bestTarget: { pos: number; t: DesignCanvasRect } | null = null;
    let bestAbs = threshold + Number.EPSILON;
    for (const raw of targets) {
      const t = normalizeRect(raw);
      for (const tx of [t.x, t.x + t.width / 2, t.x + t.width]) {
        const abs = Math.abs(tx - activeX);
        if (abs < bestAbs) {
          bestAbs = abs;
          bestTarget = { pos: tx, t };
        }
      }
    }
    if (bestTarget) {
      if (movesW && right - bestTarget.pos >= minWidth) {
        left = bestTarget.pos;
        guides.push({
          orientation: "vertical",
          position: bestTarget.pos,
          start: Math.min(top, bestTarget.t.y),
          end: Math.max(bottom, bestTarget.t.y + bestTarget.t.height),
        });
      } else if (movesE && bestTarget.pos - left >= minWidth) {
        right = bestTarget.pos;
        guides.push({
          orientation: "vertical",
          position: bestTarget.pos,
          start: Math.min(top, bestTarget.t.y),
          end: Math.max(bottom, bestTarget.t.y + bestTarget.t.height),
        });
      }
    }
  }

  if (movesN || movesS) {
    const activeY = movesN ? top : bottom;
    let bestTarget: { pos: number; t: DesignCanvasRect } | null = null;
    let bestAbs = threshold + Number.EPSILON;
    for (const raw of targets) {
      const t = normalizeRect(raw);
      for (const ty of [t.y, t.y + t.height / 2, t.y + t.height]) {
        const abs = Math.abs(ty - activeY);
        if (abs < bestAbs) {
          bestAbs = abs;
          bestTarget = { pos: ty, t };
        }
      }
    }
    if (bestTarget) {
      if (movesN && bottom - bestTarget.pos >= minHeight) {
        top = bestTarget.pos;
        guides.push({
          orientation: "horizontal",
          position: bestTarget.pos,
          start: Math.min(left, bestTarget.t.x),
          end: Math.max(right, bestTarget.t.x + bestTarget.t.width),
        });
      } else if (movesS && bestTarget.pos - top >= minHeight) {
        bottom = bestTarget.pos;
        guides.push({
          orientation: "horizontal",
          position: bestTarget.pos,
          start: Math.min(left, bestTarget.t.x),
          end: Math.max(right, bestTarget.t.x + bestTarget.t.width),
        });
      }
    }
  }

  return {
    rect: normalizeRect({ x: left, y: top, width: right - left, height: bottom - top }),
    guides,
  };
}

/**
 * 对齐指定 id 集合中的未锁定元素。
 * - 多选（>=2 个未锁定元素）：按它们的联合包围盒对齐；
 * - 单选且传入 artboard：对齐到画板矩形；
 * - 其余情况原样返回。
 */
export function alignItems(
  items: DesignCanvasItem[],
  ids: string[],
  alignment: DesignCanvasAlignment,
  artboard?: DesignCanvasRect,
): DesignCanvasItem[] {
  const idSet = new Set(ids);
  const targets = items.filter((it) => idSet.has(it.id) && !it.locked);
  if (targets.length === 0) return items;

  let refBounds: DesignCanvasBounds | null = null;
  if (targets.length >= 2) {
    refBounds = itemsBounds(targets);
  } else if (artboard) {
    refBounds = {
      minX: artboard.x,
      minY: artboard.y,
      maxX: artboard.x + artboard.width,
      maxY: artboard.y + artboard.height,
    };
  }
  if (!refBounds) return items;

  const refCenterX = (refBounds.minX + refBounds.maxX) / 2;
  const refCenterY = (refBounds.minY + refBounds.maxY) / 2;

  return items.map((it) => {
    if (!idSet.has(it.id) || it.locked) return it;
    switch (alignment) {
      case "left":
        return { ...it, x: refBounds.minX };
      case "center":
        return { ...it, x: refCenterX - it.width / 2 };
      case "right":
        return { ...it, x: refBounds.maxX - it.width };
      case "top":
        return { ...it, y: refBounds.minY };
      case "middle":
        return { ...it, y: refCenterY - it.height / 2 };
      case "bottom":
        return { ...it, y: refBounds.maxY - it.height };
    }
  });
}

/**
 * 等距分布指定 id 集合中的 3 个及以上未锁定元素（首尾元素位置保持不动，中间元素按间距均分）。
 */
export function distributeItems(
  items: DesignCanvasItem[],
  ids: string[],
  axis: DesignCanvasDistribution,
): DesignCanvasItem[] {
  const idSet = new Set(ids);
  const targets = items.filter((it) => idSet.has(it.id) && !it.locked);
  if (targets.length < 3) return items;

  const sorted = [...targets].sort((a, b) => (axis === "horizontal" ? a.x - b.x : a.y - b.y));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  const updates = new Map<string, number>();

  if (axis === "horizontal") {
    const totalItemWidth = sorted.reduce((acc, it) => acc + it.width, 0);
    const span = last.x + last.width - first.x;
    const gap = (span - totalItemWidth) / (sorted.length - 1);
    let cursor = first.x;
    for (const it of sorted) {
      updates.set(it.id, cursor);
      cursor += it.width + gap;
    }
    return items.map((it) => (updates.has(it.id) ? { ...it, x: updates.get(it.id)! } : it));
  } else {
    const totalItemHeight = sorted.reduce((acc, it) => acc + it.height, 0);
    const span = last.y + last.height - first.y;
    const gap = (span - totalItemHeight) / (sorted.length - 1);
    let cursor = first.y;
    for (const it of sorted) {
      updates.set(it.id, cursor);
      cursor += it.height + gap;
    }
    return items.map((it) => (updates.has(it.id) ? { ...it, y: updates.get(it.id)! } : it));
  }
}

const NICE_STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000];

/**
 * 计算坐标标尺在当前视口偏移与缩放下的主/次刻度列表（纯函数，可直接单测）。
 */
export function computeRulerTicks(
  viewportOffset: number,
  zoom: number,
  lengthPx: number,
  minMajorSpacingPx = 72,
): { majorStep: number; ticks: DesignCanvasRulerTick[] } {
  if (!Number.isFinite(zoom) || zoom <= 0 || !Number.isFinite(lengthPx) || lengthPx <= 0) {
    return { majorStep: 100, ticks: [] };
  }

  const targetWorldStep = minMajorSpacingPx / zoom;
  let majorStep = NICE_STEPS[NICE_STEPS.length - 1];
  for (const s of NICE_STEPS) {
    if (s >= targetWorldStep) {
      majorStep = s;
      break;
    }
  }
  const subdivisions = majorStep % 2 === 0 ? 5 : 4;
  const minorStep = majorStep / subdivisions;

  const minWorld = -viewportOffset / zoom;
  const maxWorld = (lengthPx - viewportOffset) / zoom;

  const firstIndex = Math.floor(minWorld / minorStep) - 1;
  const lastIndex = Math.ceil(maxWorld / minorStep) + 1;
  const ticks: DesignCanvasRulerTick[] = [];

  for (let i = firstIndex; i <= lastIndex; i++) {
    const world = Math.round(i * minorStep * 1000) / 1000;
    const screen = world * zoom + viewportOffset;
    if (screen < -1 || screen > lengthPx + 1) continue;
    const major = ((i % subdivisions) + subdivisions) % subdivisions === 0;
    ticks.push({
      world,
      screen,
      major,
      label: major ? String(Math.round(world)) : undefined,
    });
  }

  return { majorStep, ticks };
}
