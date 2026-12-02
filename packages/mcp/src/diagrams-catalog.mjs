// @hulianui/ui/diagram 54 种视觉类型 + 9 种语义模式元数据（与 packages/ui/src/diagram/diagrams/catalog.ts 同源，
// 由 packages/mcp/test/diagrams.test.mjs 做同步一致性校验，防止漂移）。

export const DIAGRAMS_PKG = "@hulianui/ui/diagram";

export const DIAGRAM_FAMILIES = [
  "graph-zone",
  "hierarchy",
  "matrix",
  "analytical",
  "flow-time",
  "axonometric",
];

export const DIAGRAM_CATALOG = [
  // Graph & Zone (17)
  { type: "architecture", component: "ArchitectureDiagram", family: "graph-zone", maxNodesBudget: 9, requiredProps: ["title", "nodes", "edges"], summary: "Components + connections + nested trust/traffic zones" },
  { type: "architecture-delta", component: "ArchitectureDeltaDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "before", "after", "changes"], summary: "Synchronized Before / After topologies with Changes ledger" },
  { type: "it-current-state", component: "ItCurrentStateDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "departments", "systems", "links"], summary: "Legacy IT landscape grouped by phase or department" },
  { type: "deployment", component: "DeploymentDiagram", family: "graph-zone", maxNodesBudget: 9, requiredProps: ["title", "zones", "nodes", "edges"], summary: "Zones, hosts, artifacts, replicas, and ports" },
  { type: "high-level", component: "HighLevelDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "tiers", "components", "connections"], summary: "End-to-end data or platform stack on container cluster" },
  { type: "data-flow", component: "DataFlowDiagram", family: "graph-zone", maxNodesBudget: 9, requiredProps: ["title", "nodes", "flows"], summary: "Role-scoped pipeline data flow and bottlenecks" },
  { type: "dp-integration", component: "DpIntegrationDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "sources", "core", "consumers", "edges"], summary: "Data platform integration topology: Sources -> Core -> Consumers" },
  { type: "medallion", component: "MedallionDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "tiers", "edges"], summary: "Multi-tier Bronze / Silver / Gold data quality layers" },
  { type: "flowchart", component: "FlowchartDiagram", family: "graph-zone", maxNodesBudget: 9, requiredProps: ["title", "nodes", "edges"], summary: "Decision logic with branches and policy traces" },
  { type: "state-machine", component: "StateMachineDiagram", family: "graph-zone", maxNodesBudget: 9, requiredProps: ["title", "states", "transitions"], summary: "States, guarded transitions, and lifecycle phases" },
  { type: "swimlane", component: "SwimlaneDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "lanes", "steps", "handoffs"], summary: "Cross-functional process with explicit actor handoffs" },
  { type: "process", component: "ProcessDiagram", family: "graph-zone", maxNodesBudget: 9, requiredProps: ["title", "stages"], summary: "Sequential stages with optional repeated semantic slots" },
  { type: "procedure-chart", component: "ProcedureChartDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "steps"], summary: "Administrative workflow with AFMAN 38-102 symbols" },
  { type: "event-modeling", component: "EventModelingDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "stages", "items"], summary: "UI, Commands, Events, and Read Models across time slices" },
  { type: "dependency-graph", component: "DependencyGraphDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "nodes", "edges"], summary: "Fan-in/cycle dependency graph and arc diagram variant" },
  { type: "schedule-network", component: "ScheduleNetworkDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "tasks"], summary: "PERT/CPM precedence network with critical path & float" },
  { type: "sbgn", component: "SbgnDiagram", family: "graph-zone", maxNodesBudget: 12, requiredProps: ["title", "nodes", "arcs"], summary: "Bipartite biological species/process network" },
  // Hierarchy & Modeling (8)
  { type: "tree", component: "DiagramTree", family: "hierarchy", maxNodesBudget: 12, requiredProps: ["title", "root"], summary: "Parent-child hierarchy & traceable block decomposition" },
  { type: "org-chart", component: "OrgChartDiagram", family: "hierarchy", maxNodesBudget: 12, requiredProps: ["title", "root"], summary: "Team/agent ownership, reporting, and escalation" },
  { type: "nested", component: "NestedDiagram", family: "hierarchy", maxNodesBudget: 9, requiredProps: ["title", "root"], summary: "Hierarchy communicated through spatial containment" },
  { type: "layer-stack", component: "LayerStackDiagram", family: "hierarchy", maxNodesBudget: 7, requiredProps: ["title", "layers"], summary: "Stacked abstraction, governance, or compensating security layers" },
  { type: "er", component: "ErDiagram", family: "hierarchy", maxNodesBudget: 9, requiredProps: ["title", "entities", "relations"], summary: "Conceptual entities, keys, and cardinality relations" },
  { type: "database-schema", component: "DatabaseSchemaDiagram", family: "hierarchy", maxNodesBudget: 9, requiredProps: ["title", "entities", "relations"], summary: "Physical SQL tables, constraints, indexes, and FKs" },
  { type: "uml-class", component: "UmlClassDiagram", family: "hierarchy", maxNodesBudget: 9, requiredProps: ["title", "entities", "relations"], summary: "Classes with attributes, methods, and inheritance" },
  { type: "git-graph", component: "GitGraphDiagram", family: "hierarchy", maxNodesBudget: 16, requiredProps: ["title", "branches", "commits"], summary: "Branches, merges, releases, and hotfix commit lanes" },
  // Matrix & Blueprint (7)
  { type: "quadrant", component: "QuadrantDiagram", family: "matrix", maxNodesBudget: 12, requiredProps: ["title", "xAxisLabel", "yAxisLabel", "quadrantLabels", "points"], summary: "2x2 prioritization quadrant and consultant scenario matrix" },
  { type: "wardley-map", component: "WardleyMapDiagram", family: "matrix", maxNodesBudget: 12, requiredProps: ["title", "nodes", "links"], summary: "Value chain visibility against component evolution" },
  { type: "user-journey", component: "UserJourneyDiagram", family: "matrix", maxNodesBudget: 8, requiredProps: ["title", "stages"], summary: "Experience stages paired with sentiment curve and pain points" },
  { type: "service-blueprint", component: "ServiceBlueprintDiagram", family: "matrix", maxNodesBudget: 8, requiredProps: ["title", "columns"], summary: "Frontstage vs backstage service steps across line of visibility" },
  { type: "story-map", component: "StoryMapDiagram", family: "matrix", maxNodesBudget: 12, requiredProps: ["title", "releaseNames", "backbone"], summary: "Narrative backbone sliced into prioritized releases" },
  { type: "dp-security-matrix", component: "DpSecurityMatrixDiagram", family: "matrix", maxNodesBudget: 24, requiredProps: ["title", "roles", "components", "matrix"], summary: "Per-role / per-component access permissions grid" },
  { type: "requirement-traceability", component: "RequirementTraceabilityDiagram", family: "matrix", maxNodesBudget: 18, requiredProps: ["title", "requirements", "designs", "tests", "reqToDesign", "designToTest"], summary: "Requirements -> Design -> Tests with explicit coverage gaps" },
  // Analytical & Geometric (14)
  { type: "bar", component: "BarDiagram", family: "analytical", maxNodesBudget: 12, requiredProps: ["title", "data"], summary: "Vertical, horizontal, and dumbbell categorical comparisons" },
  { type: "line", component: "LineDiagram", family: "analytical", maxNodesBudget: 12, requiredProps: ["title", "labels", "series"], summary: "Trends, slopegraph, ridgeline, streamgraph, and rank bump charts" },
  { type: "radar", component: "RadarDiagram", family: "analytical", maxNodesBudget: 6, requiredProps: ["title", "axes", "series"], summary: "Multi-entity quantitative scoring across 3-6 criteria" },
  { type: "waterfall", component: "WaterfallDiagram", family: "analytical", maxNodesBudget: 10, requiredProps: ["title", "steps"], summary: "Start total bridged to end total by signed contributions" },
  { type: "scatter", component: "ScatterDiagram", family: "analytical", maxNodesBudget: 40, requiredProps: ["title"], summary: "2D correlation, 3D bubble, beeswarm, and 5-number box plots" },
  { type: "polar", component: "PolarDiagram", family: "analytical", maxNodesBudget: 16, requiredProps: ["title", "data"], summary: "Cyclic quantitative series with angle=category, radius=value" },
  { type: "unit-grid", component: "UnitGridDiagram", family: "analytical", maxNodesBudget: 6, requiredProps: ["title", "segments"], summary: "Bounded whole counted in 100 discrete equal units" },
  { type: "venn", component: "VennDiagram", family: "analytical", maxNodesBudget: 3, requiredProps: ["title", "sets"], summary: "2-set or 3-set overlap and intersection" },
  { type: "loop", component: "LoopDiagram", family: "analytical", maxNodesBudget: 8, requiredProps: ["title", "hubLabel", "steps"], summary: "Reinforcing cycle with state-accumulating center hub" },
  { type: "fishbone", component: "FishboneDiagram", family: "analytical", maxNodesBudget: 8, requiredProps: ["title", "effect", "categories"], summary: "Root-cause categories converging on one observed effect" },
  { type: "packet-structure", component: "PacketStructureDiagram", family: "analytical", maxNodesBudget: 24, requiredProps: ["title", "fields"], summary: "Fixed-width protocol fields sized by bit offset and length" },
  { type: "heatmap", component: "HeatmapDiagram", family: "analytical", maxNodesBudget: 36, requiredProps: ["title", "rows", "columns", "values"], summary: "Cross-tabulated matrix with fill encoding magnitude" },
  { type: "treemap", component: "TreemapDiagram", family: "analytical", maxNodesBudget: 16, requiredProps: ["title", "items"], summary: "Part-of-whole proportional area tiling" },
  { type: "pyramid", component: "PyramidDiagram", family: "analytical", maxNodesBudget: 7, requiredProps: ["title", "stages"], summary: "Ranked hierarchy or stage conversion drop-off" },
  // Flow & Time (6)
  { type: "sequence", component: "SequenceDiagram", family: "flow-time", maxNodesBudget: 8, requiredProps: ["title", "actors", "messages"], summary: "Time-ordered messages between actors along lifelines" },
  { type: "gantt", component: "GanttDiagram", family: "flow-time", maxNodesBudget: 12, requiredProps: ["title", "ticks", "tasks"], summary: "Tasks, durations, progress, and today marker on a timeline" },
  { type: "sankey", component: "SankeyDiagram", family: "flow-time", maxNodesBudget: 12, requiredProps: ["title", "nodes", "links"], summary: "Quantity splitting and merging across stages" },
  { type: "kanban", component: "KanbanDiagram", family: "flow-time", maxNodesBudget: 16, requiredProps: ["title", "columns"], summary: "Work-in-progress columns with WIP limits and blocked cards" },
  { type: "timeline", component: "TimelineDiagram", family: "flow-time", maxNodesBudget: 9, requiredProps: ["title", "events"], summary: "Chronological events alternating along a horizontal axis" },
  { type: "steps", component: "StepsDiagram", family: "flow-time", maxNodesBudget: 6, requiredProps: ["title", "steps"], summary: "Short numbered method with icons and concise explanations" },
  // Axonometric (2)
  { type: "exploded-axonometric", component: "ExplodedAxonometricDiagram", family: "axonometric", maxNodesBudget: 7, requiredProps: ["title", "parts"], summary: "Isometric stacked parts pulled apart along one vertical axis" },
  { type: "axonometric-plan", component: "AxonometricPlanDiagram", family: "axonometric", maxNodesBudget: 12, requiredProps: ["title", "blocks"], summary: "Isometric top-angle floor, warehouse, or campus spatial plan" },
];

export const SEMANTIC_PATTERNS = [
  { pattern: "fan-in-queue", nearestType: "data-flow", trigger: "Many arrivals competing for finite service capacity" },
  { pattern: "stage-framework", nearestType: "process", trigger: "Repeated Question / Input / Governance / Output slots across stages" },
  { pattern: "unstructured-to-artifact", nearestType: "data-flow", trigger: "Loose conversation normalized into a durable structured record" },
  { pattern: "paired-policy-traces", nearestType: "flowchart", trigger: "Two rule traces with PASS/FAIL/SKIPPED/NOT REACHED and first divergence" },
  { pattern: "secure-paved-road", nearestType: "architecture", trigger: "Trust boundaries plus permitted and blocked ingress/deploy paths" },
  { pattern: "governance-catalog", nearestType: "layer-stack", trigger: "Controls grouped by enforcement surface (write/merge/deploy/run)" },
  { pattern: "compensating-security-layers", nearestType: "layer-stack", trigger: "Layered defenses with explicit escaped & residual risk propagation" },
  { pattern: "traceable-block-decomposition", nearestType: "tree", trigger: "ID-addressable decomposition with per-block I/O and code link" },
  { pattern: "lifecycle-phase-map", nearestType: "state-machine", trigger: "Subject progressing through phases, retries, waits, and terminal outcomes" },
];
