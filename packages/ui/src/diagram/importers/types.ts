import type { DiagramSpec } from "../diagrams/diagram";
import type { DiagramType } from "../types";

export type ImportSourceFormat = "mermaid" | "drawio" | "excalidraw" | "plantuml";

export interface ImportedNode {
  id: string;
  label: string;
  zone?: string;
  kind?: string;
}

export interface ImportedEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface ImportedContainer {
  id: string;
  label: string;
}

export interface DiagramImportDigest {
  format: ImportSourceFormat;
  detectedType: DiagramType;
  nodes: ImportedNode[];
  edges: ImportedEdge[];
  containers: ImportedContainer[];
  /** 度数 >= 3 的枢纽节点 ID。 */
  hubs: string[];
  /** 是否超出默认 9 节点 / 12 连线复杂度预算。 */
  budgetFlags: string[];
  /** 保真账本：记录合并、裁剪或保留说明（对齐 SKILL.md §11）。 */
  fidelityLedger: string[];
}

export interface DiagramImportResult {
  digest: DiagramImportDigest;
  spec: DiagramSpec;
}

export function buildBudgetAndHubs(
  nodes: ImportedNode[],
  edges: ImportedEdge[],
): { hubs: string[]; budgetFlags: string[] } {
  const degree = new Map<string, number>();
  for (const e of edges) {
    degree.set(e.from, (degree.get(e.from) ?? 0) + 1);
    degree.set(e.to, (degree.get(e.to) ?? 0) + 1);
  }
  const hubs = [...degree.entries()]
    .filter(([, d]) => d >= 3)
    .map(([id]) => id);

  const budgetFlags: string[] = [];
  if (nodes.length > 9) {
    budgetFlags.push(`nodes=${nodes.length} exceeds default budget (9)`);
  }
  if (edges.length > 12) {
    budgetFlags.push(`edges=${edges.length} exceeds default budget (12)`);
  }
  return { hubs, budgetFlags };
}
