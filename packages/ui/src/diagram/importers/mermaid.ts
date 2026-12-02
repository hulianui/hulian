import type { DiagramSpec } from "../diagrams/diagram";
import type { DiagramType } from "../types";
import {
  buildBudgetAndHubs,
  type DiagramImportResult,
  type ImportedContainer,
  type ImportedEdge,
  type ImportedNode,
} from "./types";

function extractMermaidBody(raw: string): string {
  const fenced = raw.match(/```mermaid\s*([\s\S]*?)```/i);
  return (fenced ? fenced[1]! : raw).trim();
}

function cleanNodeToken(raw: string): { id: string; label: string; kind?: string } {
  const trimmed = raw.trim();
  const diamond = trimmed.match(/^([A-Za-z0-9_.-]+)\s*\{([^}]+)\}$/);
  if (diamond) return { id: diamond[1]!, label: diamond[2]!.replace(/^["']|["']$/g, ""), kind: "decision" };

  const bracket = trimmed.match(/^([A-Za-z0-9_.-]+)\s*(?:\[\(?|\(\[?)\s*([^\]\)]+?)\s*(?:\)?\]|\]?\))$/);
  if (bracket) return { id: bracket[1]!, label: bracket[2]!.replace(/^["']|["']$/g, "") };

  return { id: trimmed, label: trimmed };
}

/**
 * 纯 TS Mermaid 解析器：支持 flowchart/graph、sequenceDiagram、stateDiagram-v2、quadrantChart、erDiagram。
 * 将源内容严格作为数据解析（从不执行任何指令），输出统一摘要与可直接渲染的 DiagramSpec。
 */
export function parseMermaid(raw: string, title = "Mermaid Diagram"): DiagramImportResult {
  const body = extractMermaidBody(raw);
  const lines = body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("%%"));

  const header = lines[0] ?? "";

  // 1. Sequence diagram
  if (/^sequenceDiagram/i.test(header)) {
    const actorMap = new Map<string, { id: string; label: string }>();
    const messages: Array<{ from: string; to: string; label: string; kind: "sync" | "async" | "reply" }> = [];
    for (const line of lines.slice(1)) {
      const part = line.match(/^(?:participant|actor)\s+([A-Za-z0-9_.-]+)(?:\s+as\s+(.+))?$/i);
      if (part) {
        actorMap.set(part[1]!, { id: part[1]!, label: (part[2] ?? part[1]!).trim() });
        continue;
      }
      const msg = line.match(
        /^([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*(-->>|->>|-->|-x|->)\s*([A-Za-z0-9_.]+(?:-[A-Za-z0-9_.]+)*)\s*:\s*(.+)$/,
      );
      if (msg) {
        const [, from, op, to, label] = msg as [string, string, string, string, string];
        if (!actorMap.has(from)) actorMap.set(from, { id: from, label: from });
        if (!actorMap.has(to)) actorMap.set(to, { id: to, label: to });
        messages.push({
          from,
          to,
          label: label.trim(),
          kind: op.startsWith("--") ? "reply" : op.endsWith(")") ? "async" : "sync",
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
        format: "mermaid",
        detectedType: "sequence",
        nodes,
        edges,
        containers: [],
        hubs,
        budgetFlags,
        fidelityLedger: [`Extracted ${nodes.length} actors and ${messages.length} sequence messages.`],
      },
      spec,
    };
  }

  // 2. QuadrantChart
  if (/^quadrantChart/i.test(header)) {
    let chartTitle = title;
    let xAxis: [string, string] = ["Low", "High"];
    let yAxis: [string, string] = ["Low", "High"];
    const qLabels: [string, string, string, string] = ["Q2", "Q1", "Q3", "Q4"];
    const points: Array<{ id: string; label: string; x: number; y: number }> = [];

    for (const line of lines.slice(1)) {
      const t = line.match(/^title\s+(.+)$/i);
      if (t) {
        chartTitle = t[1]!.trim();
        continue;
      }
      const xa = line.match(/^x-axis\s+(.+?)\s*-->\s*(.+)$/i);
      if (xa) {
        xAxis = [xa[1]!.trim(), xa[2]!.trim()];
        continue;
      }
      const ya = line.match(/^y-axis\s+(.+?)\s*-->\s*(.+)$/i);
      if (ya) {
        yAxis = [ya[1]!.trim(), ya[2]!.trim()];
        continue;
      }
      const q = line.match(/^quadrant-([1-4])\s+(.+)$/i);
      if (q) {
        const idxMap: Record<string, number> = { "1": 1, "2": 0, "3": 2, "4": 3 };
        qLabels[idxMap[q[1]!]!] = q[2]!.trim();
        continue;
      }
      const pt = line.match(/^(.+?)\s*:\s*\[\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\]$/);
      if (pt) {
        const xVal = Number(pt[2]);
        const yVal = Number(pt[3]);
        points.push({
          id: `q-${points.length + 1}`,
          label: pt[1]!.trim(),
          x: xVal <= 1 ? Math.round(xVal * 100) : Math.round(xVal),
          y: yVal <= 1 ? Math.round(yVal * 100) : Math.round(yVal),
        });
      }
    }
    const nodes: ImportedNode[] = points.map((p) => ({ id: p.id, label: p.label }));
    const spec: DiagramSpec = {
      type: "quadrant",
      title: chartTitle,
      xAxisLabel: xAxis,
      yAxisLabel: yAxis,
      quadrantLabels: qLabels,
      points,
    };
    return {
      digest: {
        format: "mermaid",
        detectedType: "quadrant",
        nodes,
        edges: [],
        containers: [],
        hubs: [],
        budgetFlags: [],
        fidelityLedger: [`Preserved ${points.length} quadrant points and original axis labels without picking an artificial focal item.`],
      },
      spec,
    };
  }

  // 3. State diagram
  const isState = /^stateDiagram/i.test(header);
  const direction: "LR" | "TB" = /\b(LR|RL)\b/i.test(header) ? "LR" : "TB";
  const nodeMap = new Map<string, ImportedNode>();
  const edges: ImportedEdge[] = [];
  const containers: ImportedContainer[] = [];
  let currentZone: string | undefined;

  for (const line of lines.slice(1)) {
    const sg = line.match(/^subgraph\s+([A-Za-z0-9_.-]+)(?:\s*\[([^\]]+)\])?/i);
    if (sg) {
      currentZone = sg[1]!;
      containers.push({ id: sg[1]!, label: (sg[2] ?? sg[1]!).trim() });
      continue;
    }
    if (/^end$/i.test(line)) {
      currentZone = undefined;
      continue;
    }

    // Edge pattern: A -->|label| B  or  A --> B : label
    const edgeMatch = line.match(
      /^(.+?)\s*(-->|-.->|==>|--)\s*(?:\|([^|]+)\|)?\s*(.+?)(?:\s*:\s*(.+))?$/,
    );
    if (edgeMatch) {
      const [, rawFrom, op, pipeLabel, rawTo, colonLabel] = edgeMatch as [
        string,
        string,
        string,
        string | undefined,
        string,
        string | undefined,
      ];
      const from = cleanNodeToken(rawFrom === "[*]" ? "__start__" : rawFrom);
      const to = cleanNodeToken(rawTo === "[*]" ? "__end__" : rawTo);
      if (!nodeMap.has(from.id)) {
        nodeMap.set(from.id, { id: from.id, label: from.id === "__start__" ? "Start" : from.label, zone: currentZone, kind: from.kind });
      }
      if (!nodeMap.has(to.id)) {
        nodeMap.set(to.id, { id: to.id, label: to.id === "__end__" ? "End" : to.label, zone: currentZone, kind: to.kind });
      }
      edges.push({
        from: from.id,
        to: to.id,
        label: (pipeLabel ?? colonLabel)?.trim(),
        dashed: op === "-.->",
      });
    }
  }

  const nodes = [...nodeMap.values()];
  const { hubs, budgetFlags } = buildBudgetAndHubs(nodes, edges);
  const detectedType: DiagramType = isState ? "state-machine" : containers.length > 0 ? "architecture" : "flowchart";

  const spec: DiagramSpec =
    detectedType === "state-machine"
      ? {
          type: "state-machine",
          title,
          direction,
          states: nodes.map((n) => ({
            id: n.id,
            label: n.label,
            kind: n.id === "__start__" ? "initial" : n.id === "__end__" ? "terminal" : "normal",
          })),
          transitions: edges.map((e) => ({ from: e.from, to: e.to, event: e.label ?? "next", dashed: e.dashed })),
        }
      : detectedType === "architecture"
        ? {
            type: "architecture",
            title,
            direction,
            zones: containers,
            nodes: nodes.map((n) => ({ id: n.id, label: n.label, zone: n.zone })),
            edges: edges.map((e) => ({ from: e.from, to: e.to, label: e.label, dashed: e.dashed })),
          }
        : {
            type: "flowchart",
            title,
            direction,
            nodes: nodes.map((n) => ({
              id: n.id,
              label: n.label,
              kind: n.kind === "decision" ? "decision" : "process",
            })),
            edges: edges.map((e) => ({ from: e.from, to: e.to, label: e.label, dashed: e.dashed })),
          };

  return {
    digest: {
      format: "mermaid",
      detectedType,
      nodes,
      edges,
      containers,
      hubs,
      budgetFlags,
      fidelityLedger: [
        `Redrawn from Mermaid (${detectedType}): ${nodes.length} nodes, ${edges.length} edges, ${containers.length} subgraphs.`,
      ],
    },
    spec,
  };
}
