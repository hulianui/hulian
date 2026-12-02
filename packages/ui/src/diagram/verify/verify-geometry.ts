import { segmentIntersectsRect, type Point, type Rect } from "../core/geometry";
import { estimateTextWidth } from "../core/tokens";

export type VerifySeverity = "error" | "warning";

export interface DiagramVerifyFinding {
  code:
    | "a11y-role"
    | "a11y-title-first"
    | "a11y-labelledby"
    | "a11y-bare-id"
    | "a11y-empty-meta"
    | "viewbox-missing"
    | "node-out-of-bounds"
    | "node-overlap"
    | "diagonal-connector"
    | "connector-through-node"
    | "label-clipped-by-node"
    | "label-overlap"
    | "text-overflow";
  severity: VerifySeverity;
  message: string;
}

export interface DiagramVerifyResult {
  ok: boolean;
  errors: DiagramVerifyFinding[];
  warnings: DiagramVerifyFinding[];
  stats: {
    nodeCount: number;
    connectorCount: number;
    labelCount: number;
    viewBox: [number, number, number, number] | null;
  };
}

function numAttr(el: Element, name: string): number {
  const v = Number(el.getAttribute(name));
  return Number.isFinite(v) ? v : 0;
}

function rectContains(outer: Rect, inner: Rect, eps = 1): boolean {
  return (
    inner.x >= outer.x - eps &&
    inner.y >= outer.y - eps &&
    inner.x + inner.width <= outer.x + outer.width + eps &&
    inner.y + inner.height <= outer.y + outer.height + eps
  );
}

function rectsPartiallyOverlap(a: Rect, b: Rect, eps = 0.5): boolean {
  const ox = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const oy = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  if (ox <= eps || oy <= eps) return false;
  // 合法嵌套容器不报重叠
  if (rectContains(a, b) || rectContains(b, a)) return false;
  return true;
}

function pointNearRect(p: Point, r: Rect, tol = 6): boolean {
  return (
    p.x >= r.x - tol &&
    p.x <= r.x + r.width + tol &&
    p.y >= r.y - tol &&
    p.y <= r.y + r.height + tol
  );
}

/** 解析 M/L/H/V/A 路径中的直线段（跳过圆角 A 弧本身，只检验直线段的正交与穿盒）。 */
function parsePathLineSegments(d: string): Array<{ a: Point; b: Point }> {
  const segs: Array<{ a: Point; b: Point }> = [];
  const tokens = d.match(/[MLHVAQCSZmlhvaqcsz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g);
  if (!tokens) return segs;

  let i = 0;
  let cmd = "";
  let cx = 0;
  let cy = 0;

  while (i < tokens.length) {
    const t = tokens[i]!;
    if (/^[A-Za-z]$/.test(t)) {
      cmd = t;
      i += 1;
      continue;
    }
    const nextNum = () => Number(tokens[i++] ?? 0);

    if (cmd === "M" || cmd === "m") {
      const x = nextNum();
      const y = nextNum();
      cx = cmd === "m" ? cx + x : x;
      cy = cmd === "m" ? cy + y : y;
      cmd = cmd === "m" ? "l" : "L";
    } else if (cmd === "L" || cmd === "l") {
      const x = nextNum();
      const y = nextNum();
      const nx = cmd === "l" ? cx + x : x;
      const ny = cmd === "l" ? cy + y : y;
      segs.push({ a: { x: cx, y: cy }, b: { x: nx, y: ny } });
      cx = nx;
      cy = ny;
    } else if (cmd === "H" || cmd === "h") {
      const x = nextNum();
      const nx = cmd === "h" ? cx + x : x;
      segs.push({ a: { x: cx, y: cy }, b: { x: nx, y: cy } });
      cx = nx;
    } else if (cmd === "V" || cmd === "v") {
      const y = nextNum();
      const ny = cmd === "v" ? cy + y : y;
      segs.push({ a: { x: cx, y: cy }, b: { x: cx, y: ny } });
      cy = ny;
    } else if (cmd === "A" || cmd === "a") {
      // rx ry rot large sweep x y
      i += 5;
      const x = nextNum();
      const y = nextNum();
      cx = cmd === "a" ? cx + x : x;
      cy = cmd === "a" ? cy + y : y;
    } else if (cmd === "Q" || cmd === "q") {
      i += 2;
      const x = nextNum();
      const y = nextNum();
      cx = cmd === "q" ? cx + x : x;
      cy = cmd === "q" ? cy + y : y;
    } else if (cmd === "C" || cmd === "c") {
      i += 4;
      const x = nextNum();
      const y = nextNum();
      cx = cmd === "c" ? cx + x : x;
      cy = cmd === "c" ? cy + y : y;
    } else {
      i += 1;
    }
  }
  return segs;
}

/**
 * 校验渲染后的 `<svg>` 是否满足 diagram-design 几何与无障碍契约。
 * 可直接在 Vitest 单测或 CI 门禁中调用。
 */
export function verifyDiagramSvg(svg: SVGSVGElement): DiagramVerifyResult {
  const findings: DiagramVerifyFinding[] = [];

  // 1. Accessible SVG contract
  if (svg.getAttribute("role") !== "img") {
    findings.push({
      code: "a11y-role",
      severity: "error",
      message: 'SVG element must declare role="img".',
    });
  }

  const firstElement = svg.firstElementChild;
  if (!firstElement || firstElement.tagName.toLowerCase() !== "title") {
    findings.push({
      code: "a11y-title-first",
      severity: "error",
      message: "<title> must be the first child of <svg>, before <defs>.",
    });
  }

  const labelledBy = (svg.getAttribute("aria-labelledby") ?? "").trim().split(/\s+/).filter(Boolean);
  if (labelledBy.length < 2) {
    findings.push({
      code: "a11y-labelledby",
      severity: "error",
      message: "aria-labelledby must reference both <title> and <desc> IDs.",
    });
  } else {
    for (const id of labelledBy) {
      if (id === "title" || id === "desc") {
        findings.push({
          code: "a11y-bare-id",
          severity: "error",
          message: `Bare ID "${id}" is forbidden; prefix with a diagram slug.`,
        });
      }
      const target = svg.querySelector(`[id="${id}"]`);
      if (!target || !(target.textContent ?? "").trim()) {
        findings.push({
          code: "a11y-empty-meta",
          severity: "error",
          message: `Referenced accessible element #${id} is missing or empty.`,
        });
      }
    }
  }

  // 2. ViewBox
  const vbRaw = (svg.getAttribute("viewBox") ?? "").trim().split(/\s+/).map(Number);
  const viewBox: [number, number, number, number] | null =
    vbRaw.length === 4 && vbRaw.every(Number.isFinite) && vbRaw[2]! > 0 && vbRaw[3]! > 0
      ? [vbRaw[0]!, vbRaw[1]!, vbRaw[2]!, vbRaw[3]!]
      : null;

  if (!viewBox) {
    findings.push({
      code: "viewbox-missing",
      severity: "error",
      message: "SVG must specify a valid positive viewBox.",
    });
  }

  // 3. Collect diagram nodes
  const nodeGroups = Array.from(svg.querySelectorAll('[data-diagram-node="true"]'));
  const nodes: Array<{ rect: Rect; label: string; group: Element }> = [];

  for (const g of nodeGroups) {
    const rects = Array.from(g.children).filter((el) => el.tagName.toLowerCase() === "rect");
    const polygons = Array.from(g.children).filter((el) => el.tagName.toLowerCase() === "polygon");
    let rect: Rect | null = null;
    const mainRectEl = rects[1] ?? rects[0];
    if (mainRectEl) {
      rect = {
        x: numAttr(mainRectEl, "x"),
        y: numAttr(mainRectEl, "y"),
        width: numAttr(mainRectEl, "width"),
        height: numAttr(mainRectEl, "height"),
      };
    } else if (polygons.length > 0) {
      const pts = (polygons[0]!.getAttribute("points") ?? "")
        .trim()
        .split(/\s+/)
        .map((pair) => pair.split(",").map(Number))
        .filter((p) => p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]));
      if (pts.length >= 3) {
        const xs = pts.map((p) => p[0]!);
        const ys = pts.map((p) => p[1]!);
        const minX = Math.min(...xs);
        const minY = Math.min(...ys);
        rect = { x: minX, y: minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY };
      }
    }
    if (!rect) continue;
    const label = (g.querySelector("text")?.textContent ?? "").trim() || "node";
    nodes.push({ rect, label, group: g });

    if (viewBox) {
      const [vx, vy, vw, vh] = viewBox;
      if (
        rect.x < vx - 1 ||
        rect.y < vy - 1 ||
        rect.x + rect.width > vx + vw + 1 ||
        rect.y + rect.height > vy + vh + 1
      ) {
        findings.push({
          code: "node-out-of-bounds",
          severity: "error",
          message: `Node "${label}" (${rect.x},${rect.y} ${rect.width}x${rect.height}) extends outside viewBox ${viewBox.join(" ")}.`,
        });
      }
    }

    // Text width fit check (warning when close, error when clearly clipped)
    const texts = Array.from(g.children).filter((el) => el.tagName.toLowerCase() === "text");
    for (const t of texts) {
      const content = (t.textContent ?? "").trim();
      if (!content) continue;
      const fontSize = numAttr(t, "font-size") || 12;
      const family = (t.getAttribute("font-family") ?? "").toLowerCase();
      const kind = family.includes("mono") ? "mono" : "sans";
      const estW = estimateTextWidth(content, fontSize, kind);
      if (estW > rect.width + fontSize * 0.4) {
        findings.push({
          code: "text-overflow",
          severity: "warning",
          message: `Text "${content}" (est. ${estW.toFixed(0)}px) may exceed node "${label}" width (${rect.width}px).`,
        });
      }
    }
  }

  // 4. Node-node overlap
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]!;
      const b = nodes[j]!;
      if (rectsPartiallyOverlap(a.rect, b.rect)) {
        findings.push({
          code: "node-overlap",
          severity: "error",
          message: `Nodes "${a.label}" and "${b.label}" overlap.`,
        });
      }
    }
  }

  // 5. Connectors: orthogonality & non-endpoint transit
  const connectorGroups = Array.from(svg.querySelectorAll('[data-diagram-connector="true"]'));
  for (const cg of connectorGroups) {
    const pathEl = cg.querySelector("path");
    if (!pathEl) continue;
    if (pathEl.getAttribute("data-radial-spoke") === "true") continue;
    const d = pathEl.getAttribute("d") ?? "";
    const segs = parsePathLineSegments(d);
    const isDashed = Boolean(pathEl.getAttribute("stroke-dasharray"));

    const startPt = segs[0]?.a;
    const endPt = segs[segs.length - 1]?.b;

    for (const seg of segs) {
      const dx = Math.abs(seg.b.x - seg.a.x);
      const dy = Math.abs(seg.b.y - seg.a.y);
      if (dx > 1.5 && dy > 1.5) {
        findings.push({
          code: "diagonal-connector",
          severity: "error",
          message: `Diagonal connector segment from (${seg.a.x},${seg.a.y}) to (${seg.b.x},${seg.b.y}).`,
        });
      }

      if (!isDashed) {
        for (const n of nodes) {
          if (
            (startPt && pointNearRect(startPt, n.rect)) ||
            (endPt && pointNearRect(endPt, n.rect))
          ) {
            continue;
          }
          if (segmentIntersectsRect(seg.a, seg.b, n.rect, 0)) {
            findings.push({
              code: "connector-through-node",
              severity: "error",
              message: `Connector transits through non-endpoint node "${n.label}".`,
            });
          }
        }
      }
    }
  }

  // 6. Label mask clipping & label-label overlap
  const labelGroups = Array.from(svg.querySelectorAll('[data-diagram-label="true"]'));
  const labelRects: Array<{ rect: Rect; text: string }> = [];
  for (const lg of labelGroups) {
    const maskRectEl = lg.querySelector("rect");
    if (!maskRectEl) continue;
    const maskRect: Rect = {
      x: numAttr(maskRectEl, "x"),
      y: numAttr(maskRectEl, "y"),
      width: numAttr(maskRectEl, "width"),
      height: numAttr(maskRectEl, "height"),
    };
    const labelText = (lg.querySelector("text")?.textContent ?? "").trim() || "label";
    labelRects.push({ rect: maskRect, text: labelText });
    for (const n of nodes) {
      if (rectsPartiallyOverlap(maskRect, n.rect, 0.5)) {
        findings.push({
          code: "label-clipped-by-node",
          severity: "error",
          message: `Connector label "${labelText}" mask overlaps node "${n.label}".`,
        });
      }
    }
  }
  for (let i = 0; i < labelRects.length; i++) {
    for (let j = i + 1; j < labelRects.length; j++) {
      const a = labelRects[i]!;
      const b = labelRects[j]!;
      if (rectsPartiallyOverlap(a.rect, b.rect, 0.5)) {
        findings.push({
          code: "label-overlap",
          severity: "error",
          message: `Connector labels "${a.text}" and "${b.text}" overlap.`,
        });
      }
    }
  }

  const errors = findings.filter((f) => f.severity === "error");
  const warnings = findings.filter((f) => f.severity === "warning");

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      nodeCount: nodes.length,
      connectorCount: connectorGroups.length,
      labelCount: labelGroups.length,
      viewBox,
    },
  };
}
