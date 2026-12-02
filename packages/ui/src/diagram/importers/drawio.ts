import type { DiagramSpec } from "../diagrams/diagram";
import {
  buildBudgetAndHubs,
  type DiagramImportResult,
  type ImportedContainer,
  type ImportedEdge,
  type ImportedNode,
} from "./types";

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getAttr(tag: string, name: string): string | undefined {
  const m = tag.match(new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)')`));
  return m ? (m[1] ?? m[2]) : undefined;
}

/**
 * 纯 TS draw.io (.drawio / mxGraph XML) 解析器。
 * 丢弃源几何/脏样式，仅提取节点、容器分组与连接关系并重绘为瑚琏编辑风架构图。
 */
export function parseDrawio(xml: string, title = "Imported draw.io Diagram"): DiagramImportResult {
  const cells = xml.match(/<mxCell\b[^>]*>/g) ?? [];
  const rawNodes = new Map<string, { id: string; label: string; parent?: string; style: string }>();
  const edges: ImportedEdge[] = [];

  for (const tag of cells) {
    const id = getAttr(tag, "id");
    if (!id || id === "0" || id === "1") continue;
    const value = decodeXmlEntities(getAttr(tag, "value") ?? "");
    const style = getAttr(tag, "style") ?? "";
    const parent = getAttr(tag, "parent");
    const isEdge = getAttr(tag, "edge") === "1";
    const isVertex = getAttr(tag, "vertex") === "1";

    if (isEdge) {
      const from = getAttr(tag, "source");
      const to = getAttr(tag, "target");
      if (from && to) {
        edges.push({
          from,
          to,
          label: value || undefined,
          dashed: /dashed=1/i.test(style),
        });
      }
    } else if (isVertex && value) {
      rawNodes.set(id, { id, label: value, parent, style });
    }
  }

  // 识别被其他节点作为 parent 引用的容器节点
  const parentRefs = new Set<string>();
  for (const n of rawNodes.values()) {
    if (n.parent && rawNodes.has(n.parent)) {
      parentRefs.add(n.parent);
    }
  }

  const containers: ImportedContainer[] = [];
  const nodes: ImportedNode[] = [];

  for (const n of rawNodes.values()) {
    if (parentRefs.has(n.id) || /swimlane|container=1/i.test(n.style)) {
      containers.push({ id: n.id, label: n.label });
    } else {
      nodes.push({
        id: n.id,
        label: n.label,
        zone: n.parent && parentRefs.has(n.parent) ? n.parent : undefined,
      });
    }
  }

  const nodeIds = new Set(nodes.map((n) => n.id));
  const validEdges = edges.filter((e) => nodeIds.has(e.from) && nodeIds.has(e.to));
  const { hubs, budgetFlags } = buildBudgetAndHubs(nodes, validEdges);

  const spec: DiagramSpec = {
    type: "architecture",
    title,
    zones: containers,
    nodes: nodes.map((n) => ({ id: n.id, label: n.label, zone: n.zone })),
    edges: validEdges,
  };

  return {
    digest: {
      format: "drawio",
      detectedType: "architecture",
      nodes,
      edges: validEdges,
      containers,
      hubs,
      budgetFlags,
      fidelityLedger: [
        `Extracted ${nodes.length} vertices, ${containers.length} containers, and ${validEdges.length} edges from draw.io XML; discarded source pixel coordinates and styling.`,
      ],
    },
    spec,
  };
}
