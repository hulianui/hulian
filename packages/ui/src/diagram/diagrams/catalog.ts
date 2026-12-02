import type { DiagramType, SemanticPattern } from "../types";

export type DiagramKernelFamily =
  | "graph-zone"
  | "hierarchy"
  | "matrix"
  | "analytical"
  | "flow-time"
  | "axonometric";

export interface DiagramCatalogEntry {
  type: DiagramType;
  name: string;
  family: DiagramKernelFamily;
  summary: string;
  maxNodesBudget: number;
}

/**
 * 全部 54 种视觉类型元数据注册表（可用于文档站索引、AI 选型、复杂度预算检查）。
 */
export const DIAGRAM_CATALOG: readonly DiagramCatalogEntry[] = [
  // Graph & Zone (17)
  { type: "architecture", name: "Architecture", family: "graph-zone", summary: "Components + connections + nested trust/traffic zones", maxNodesBudget: 9 },
  { type: "architecture-delta", name: "Architecture Delta", family: "graph-zone", summary: "Synchronized Before / After topologies with Changes ledger", maxNodesBudget: 12 },
  { type: "it-current-state", name: "IT Current-State", family: "graph-zone", summary: "Legacy IT landscape grouped by phase or department", maxNodesBudget: 12 },
  { type: "deployment", name: "Deployment", family: "graph-zone", summary: "Zones, hosts, artifacts, replicas, and ports", maxNodesBudget: 9 },
  { type: "high-level", name: "High-Level Stack", family: "graph-zone", summary: "End-to-end data or platform stack on container cluster", maxNodesBudget: 12 },
  { type: "data-flow", name: "Data Flow", family: "graph-zone", summary: "Role-scoped pipeline data flow and bottlenecks", maxNodesBudget: 9 },
  { type: "dp-integration", name: "DP Integration", family: "graph-zone", summary: "Data platform integration topology: Sources → Core → Consumers", maxNodesBudget: 12 },
  { type: "medallion", name: "Medallion", family: "graph-zone", summary: "Multi-tier Bronze / Silver / Gold data quality layers", maxNodesBudget: 12 },
  { type: "flowchart", name: "Flowchart", family: "graph-zone", summary: "Decision logic with branches and policy traces", maxNodesBudget: 9 },
  { type: "state-machine", name: "State Machine", family: "graph-zone", summary: "States, guarded transitions, and lifecycle phases", maxNodesBudget: 9 },
  { type: "swimlane", name: "Swimlane", family: "graph-zone", summary: "Cross-functional process with explicit actor handoffs", maxNodesBudget: 12 },
  { type: "process", name: "Process", family: "graph-zone", summary: "Sequential stages with optional repeated semantic slots", maxNodesBudget: 9 },
  { type: "procedure-chart", name: "Procedure Chart", family: "graph-zone", summary: "Administrative workflow with AFMAN 38-102 symbols", maxNodesBudget: 12 },
  { type: "event-modeling", name: "Event Modeling", family: "graph-zone", summary: "UI, Commands, Events, and Read Models across time slices", maxNodesBudget: 12 },
  { type: "dependency-graph", name: "Dependency Graph", family: "graph-zone", summary: "Fan-in/cycle dependency graph and arc diagram variant", maxNodesBudget: 12 },
  { type: "schedule-network", name: "Schedule Network", family: "graph-zone", summary: "PERT/CPM precedence network with critical path & float", maxNodesBudget: 12 },
  { type: "sbgn", name: "SBGN", family: "graph-zone", summary: "Bipartite biological species/process network", maxNodesBudget: 12 },
  // Hierarchy & Modeling (8)
  { type: "tree", name: "Tree", family: "hierarchy", summary: "Parent-child hierarchy & traceable block decomposition", maxNodesBudget: 12 },
  { type: "org-chart", name: "Org Chart", family: "hierarchy", summary: "Team/agent ownership, reporting, and escalation", maxNodesBudget: 12 },
  { type: "nested", name: "Nested", family: "hierarchy", summary: "Hierarchy communicated through spatial containment", maxNodesBudget: 9 },
  { type: "layer-stack", name: "Layer Stack", family: "hierarchy", summary: "Stacked abstraction, governance, or compensating security layers", maxNodesBudget: 7 },
  { type: "er", name: "ER / Data Model", family: "hierarchy", summary: "Conceptual entities, keys, and cardinality relations", maxNodesBudget: 9 },
  { type: "database-schema", name: "Database Schema", family: "hierarchy", summary: "Physical SQL tables, constraints, indexes, and FKs", maxNodesBudget: 9 },
  { type: "uml-class", name: "UML Class", family: "hierarchy", summary: "Classes with attributes, methods, and inheritance", maxNodesBudget: 9 },
  { type: "git-graph", name: "Git Graph", family: "hierarchy", summary: "Branches, merges, releases, and hotfix commit lanes", maxNodesBudget: 16 },
  // Matrix & Blueprint (7)
  { type: "quadrant", name: "Quadrant", family: "matrix", summary: "2×2 prioritization quadrant and consultant scenario matrix", maxNodesBudget: 12 },
  { type: "wardley-map", name: "Wardley Map", family: "matrix", summary: "Value chain visibility against component evolution", maxNodesBudget: 12 },
  { type: "user-journey", name: "User Journey", family: "matrix", summary: "Experience stages paired with sentiment curve and pain points", maxNodesBudget: 8 },
  { type: "service-blueprint", name: "Service Blueprint", family: "matrix", summary: "Frontstage vs backstage service steps across line of visibility", maxNodesBudget: 8 },
  { type: "story-map", name: "Story Map", family: "matrix", summary: "Narrative backbone sliced into prioritized releases", maxNodesBudget: 12 },
  { type: "dp-security-matrix", name: "DP Security Matrix", family: "matrix", summary: "Per-role / per-component access permissions grid", maxNodesBudget: 24 },
  { type: "requirement-traceability", name: "Requirement Traceability", family: "matrix", summary: "Requirements → Design → Tests with explicit coverage gaps", maxNodesBudget: 18 },
  // Analytical & Geometric (14)
  { type: "bar", name: "Bar & Dumbbell", family: "analytical", summary: "Vertical, horizontal, and dumbbell categorical comparisons", maxNodesBudget: 12 },
  { type: "line", name: "Line / Slope / Ridge / Stream / Bump", family: "analytical", summary: "Trends, slopegraph, ridgeline, streamgraph, and rank bump charts", maxNodesBudget: 12 },
  { type: "radar", name: "Radar / Spider", family: "analytical", summary: "Multi-entity quantitative scoring across 3–6 criteria", maxNodesBudget: 6 },
  { type: "waterfall", name: "Waterfall", family: "analytical", summary: "Start total bridged to end total by signed contributions", maxNodesBudget: 10 },
  { type: "scatter", name: "Scatter / Bubble / Beeswarm / Box", family: "analytical", summary: "2D correlation, 3D bubble, beeswarm, and 5-number box plots", maxNodesBudget: 40 },
  { type: "polar", name: "Polar / Radial Lollipop", family: "analytical", summary: "Cyclic quantitative series with angle=category, radius=value", maxNodesBudget: 16 },
  { type: "unit-grid", name: "Unit Grid", family: "analytical", summary: "Bounded whole counted in 100 discrete equal units", maxNodesBudget: 6 },
  { type: "venn", name: "Venn", family: "analytical", summary: "2-set or 3-set overlap and intersection", maxNodesBudget: 3 },
  { type: "loop", name: "Loop / Flywheel", family: "analytical", summary: "Reinforcing cycle with state-accumulating center hub", maxNodesBudget: 8 },
  { type: "fishbone", name: "Fishbone", family: "analytical", summary: "Root-cause categories converging on one observed effect", maxNodesBudget: 8 },
  { type: "packet-structure", name: "Packet Structure", family: "analytical", summary: "Fixed-width protocol fields sized by bit offset and length", maxNodesBudget: 24 },
  { type: "heatmap", name: "Heatmap", family: "analytical", summary: "Cross-tabulated matrix with fill encoding magnitude", maxNodesBudget: 36 },
  { type: "treemap", name: "Treemap / Marimekko", family: "analytical", summary: "Part-of-whole proportional area tiling", maxNodesBudget: 16 },
  { type: "pyramid", name: "Pyramid / Funnel", family: "analytical", summary: "Ranked hierarchy or stage conversion drop-off", maxNodesBudget: 7 },
  // Flow & Time (6)
  { type: "sequence", name: "Sequence", family: "flow-time", summary: "Time-ordered messages between actors along lifelines", maxNodesBudget: 8 },
  { type: "gantt", name: "Gantt", family: "flow-time", summary: "Tasks, durations, progress, and today marker on a timeline", maxNodesBudget: 12 },
  { type: "sankey", name: "Sankey", family: "flow-time", summary: "Quantity splitting and merging across stages", maxNodesBudget: 12 },
  { type: "kanban", name: "Kanban", family: "flow-time", summary: "Work-in-progress columns with WIP limits and blocked cards", maxNodesBudget: 16 },
  { type: "timeline", name: "Timeline", family: "flow-time", summary: "Chronological events alternating along a horizontal axis", maxNodesBudget: 9 },
  { type: "steps", name: "Steps", family: "flow-time", summary: "Short numbered method with icons and concise explanations", maxNodesBudget: 6 },
  // Axonometric (2)
  { type: "exploded-axonometric", name: "Exploded Axonometric", family: "axonometric", summary: "Isometric stacked parts pulled apart along one vertical axis", maxNodesBudget: 7 },
  { type: "axonometric-plan", name: "Axonometric Plan", family: "axonometric", summary: "Isometric top-angle floor, warehouse, or campus spatial plan", maxNodesBudget: 12 },
] as const;

export interface SemanticPatternCatalogEntry {
  pattern: SemanticPattern;
  name: string;
  nearestType: DiagramType;
  trigger: string;
}

/** 全部 9 种语义模式路由表（对齐 references/semantic-patterns.md）。 */
export const SEMANTIC_PATTERN_CATALOG: readonly SemanticPatternCatalogEntry[] = [
  { pattern: "fan-in-queue", name: "Fan-in queue / bottleneck", nearestType: "data-flow", trigger: "Many arrivals competing for finite service capacity" },
  { pattern: "stage-framework", name: "Stage framework with semantic slots", nearestType: "process", trigger: "Repeated Question / Input / Governance / Output slots across stages" },
  { pattern: "unstructured-to-artifact", name: "Unstructured input → structured artifact", nearestType: "data-flow", trigger: "Loose conversation normalized into a durable structured record" },
  { pattern: "paired-policy-traces", name: "Paired policy-evaluation traces", nearestType: "flowchart", trigger: "Two rule traces with PASS/FAIL/SKIPPED/NOT REACHED and first divergence" },
  { pattern: "secure-paved-road", name: "Secure paved road", nearestType: "architecture", trigger: "Trust boundaries plus permitted and blocked ingress/deploy paths" },
  { pattern: "governance-catalog", name: "Governance / control catalog", nearestType: "layer-stack", trigger: "Controls grouped by enforcement surface (write/merge/deploy/run)" },
  { pattern: "compensating-security-layers", name: "Compensating security layers", nearestType: "layer-stack", trigger: "Layered defenses with explicit escaped & residual risk propagation" },
  { pattern: "traceable-block-decomposition", name: "Traceable block decomposition", nearestType: "tree", trigger: "ID-addressable decomposition with per-block I/O and code link" },
  { pattern: "lifecycle-phase-map", name: "Lifecycle phase map", nearestType: "state-machine", trigger: "Subject progressing through phases, retries, waits, and terminal outcomes" },
] as const;
