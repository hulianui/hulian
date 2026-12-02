import type { DiagramSpec } from "../diagrams/diagram";
import {
  buildBudgetAndHubs,
  type DiagramImportResult,
  type ImportedEdge,
  type ImportedNode,
} from "./types";

/**
 * 纯 TS PlantUML (@startuml ... @enduml) 解析器：支持 sequence、component/deployment 与 state 常见语法。
 */
export function parsePlantUml(raw: string, title = "Imported PlantUML Diagram"): DiagramImportResult {
  const fenced = raw.match(/```(?:plantuml|puml)\s*([\s\S]*?)```/i);
  const body = (fenced ? fenced[1]! : raw)
    .replace(/@startuml[^\n]*/i, "")
    .replace(/@enduml[\s\S]*/i, "");

  const lines = body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("'"));

  const isSequence = lines.some((l) => /^(?:participant|actor)\s+/i.test(l));

  if (isSequence) {
    const actorMap = new Map<string, { id: string; label: string }>();
    const messages: Array<{ from: string; to: string; label: string; kind: "sync" | "async" | "reply" }> = [];
    for (const line of lines) {
      const decl = line.match(/^(?:participant|actor)\s+"?([^"]+)"?(?:\s+as\s+([A-Za-z0-9_.-]+))?$/i);
      if (decl) {
        const label = decl[1]!.trim();
        const id = (decl[2] ?? label).trim();
        actorMap.set(id, { id, label });
        continue;
      }
      const msg = line.match(
        /^([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*(-->|->|<--|<-)\s*([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*:\s*(.+)$/,
      );
      if (msg) {
        const [, a, op, b, label] = msg as [string, string, string, string, string];
        const reversed = op.startsWith("<");
        const from = reversed ? b : a;
        const to = reversed ? a : b;
        if (!actorMap.has(from)) actorMap.set(from, { id: from, label: from });
        if (!actorMap.has(to)) actorMap.set(to, { id: to, label: to });
        messages.push({
          from,
          to,
          label: label.trim(),
          kind: op.includes("--") ? "reply" : "sync",
        });
      }
    }
    const nodes: ImportedNode[] = [...actorMap.values()];
    const edges: ImportedEdge[] = messages.map((m) => ({ from: m.from, to: m.to, label: m.label, dashed: m.kind === "reply" }));
    const { hubs, budgetFlags } = buildBudgetAndHubs(nodes, edges);
    const spec: DiagramSpec = {
      type: "sequence",
      title,
      actors: nodes,
      messages,
    };
    return {
      digest: {
        format: "plantuml",
        detectedType: "sequence",
        nodes,
        edges,
        containers: [],
        hubs,
        budgetFlags,
        fidelityLedger: [`Extracted ${nodes.length} participants and ${messages.length} PlantUML sequence messages.`],
      },
      spec,
    };
  }

  // Generic component / state arrow graph
  const nodeMap = new Map<string, ImportedNode>();
  const edges: ImportedEdge[] = [];
  for (const line of lines) {
    const comp = line.match(/^(?:component|node|database|rectangle|state)\s+"([^"]+)"(?:\s+as\s+([A-Za-z0-9_.-]+))?/i);
    if (comp) {
      const label = comp[1]!.trim();
      const id = (comp[2] ?? label).trim();
      nodeMap.set(id, { id, label });
      continue;
    }
    const rel = line.match(
      /^([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*(-->|->|\.\.>)\s*([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)(?:\s*:\s*(.+))?$/,
    );
    if (rel) {
      const [, from, op, to, label] = rel as [string, string, string, string, string | undefined];
      if (!nodeMap.has(from)) nodeMap.set(from, { id: from, label: from });
      if (!nodeMap.has(to)) nodeMap.set(to, { id: to, label: to });
      edges.push({ from, to, label: label?.trim(), dashed: op.includes(".") });
    }
  }

  const nodes = [...nodeMap.values()];
  const { hubs, budgetFlags } = buildBudgetAndHubs(nodes, edges);
  const spec: DiagramSpec = {
    type: "architecture",
    title,
    nodes: nodes.map((n) => ({ id: n.id, label: n.label })),
    edges,
  };

  return {
    digest: {
      format: "plantuml",
      detectedType: "architecture",
      nodes,
      edges,
      containers: [],
      hubs,
      budgetFlags,
      fidelityLedger: [`Extracted ${nodes.length} components and ${edges.length} relationships from PlantUML.`],
    },
    spec,
  };
}
