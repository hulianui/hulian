import type { DiagramSpec } from "../diagrams/diagram";
import {
  buildBudgetAndHubs,
  type DiagramImportResult,
  type ImportedEdge,
  type ImportedNode,
} from "./types";

interface ExcalidrawElement {
  id: string;
  type: string;
  isDeleted?: boolean;
  text?: string;
  containerId?: string | null;
  strokeStyle?: string;
  startBinding?: { elementId?: string } | null;
  endBinding?: { elementId?: string } | null;
}

/**
 * 纯 TS Excalidraw (.excalidraw JSON) 解析器。
 * 将手绘形状与绑定箭头重绘为标准正交编辑风架构图。
 */
export function parseExcalidraw(
  jsonInput: string | { elements?: ExcalidrawElement[] },
  title = "Imported Excalidraw Diagram",
): DiagramImportResult {
  const doc: { elements?: ExcalidrawElement[] } =
    typeof jsonInput === "string" ? (JSON.parse(jsonInput) as { elements?: ExcalidrawElement[] }) : jsonInput;
  const elements = (doc.elements ?? []).filter((el) => !el.isDeleted);

  const textByContainer = new Map<string, string>();
  for (const el of elements) {
    if (el.type === "text" && el.containerId && el.text) {
      textByContainer.set(el.containerId, el.text.replace(/\s+/g, " ").trim());
    }
  }

  const nodes: ImportedNode[] = [];
  const edges: ImportedEdge[] = [];

  for (const el of elements) {
    if (el.type === "rectangle" || el.type === "ellipse" || el.type === "diamond") {
      const label = textByContainer.get(el.id) ?? el.id;
      nodes.push({ id: el.id, label, kind: el.type });
    } else if (el.type === "arrow" || el.type === "line") {
      const from = el.startBinding?.elementId;
      const to = el.endBinding?.elementId;
      if (from && to) {
        edges.push({
          from,
          to,
          label: textByContainer.get(el.id),
          dashed: el.strokeStyle === "dashed" || el.strokeStyle === "dotted",
        });
      }
    }
  }

  const nodeIds = new Set(nodes.map((n) => n.id));
  const validEdges = edges.filter((e) => nodeIds.has(e.from) && nodeIds.has(e.to));
  const { hubs, budgetFlags } = buildBudgetAndHubs(nodes, validEdges);

  const spec: DiagramSpec = {
    type: "architecture",
    title,
    nodes: nodes.map((n) => ({
      id: n.id,
      label: n.label,
      treatment: n.kind === "diamond" ? "focal" : "default",
    })),
    edges: validEdges,
  };

  return {
    digest: {
      format: "excalidraw",
      detectedType: "architecture",
      nodes,
      edges: validEdges,
      containers: [],
      hubs,
      budgetFlags,
      fidelityLedger: [
        `Extracted ${nodes.length} bound shapes and ${validEdges.length} bound arrows from Excalidraw JSON.`,
      ],
    },
    spec,
  };
}
