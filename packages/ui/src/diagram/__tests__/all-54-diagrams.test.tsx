import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  DIAGRAM_CATALOG,
  Diagram,
  SEMANTIC_PATTERN_CATALOG,
  verifyDiagramSvg,
  type DiagramSpec,
} from "../index";
import { DIAGRAM_DEMO_SPECS } from "../diagram.demo-specs";

const ALL_54_SPECS: DiagramSpec[] = [
  // 1-17 Graph & Zone
  {
    type: "architecture",
    title: "Architecture",
    zones: [{ id: "content", label: "Content" }],
    nodes: [
      { id: "reader", label: "Reader", sublabel: "Browser", tag: "EXT", treatment: "external" },
      { id: "edge", label: "Cloudflare", sublabel: "Pages · cache", tag: "EDGE", watermark: "01" },
      { id: "origin", label: "Astro Origin", sublabel: "SSR + MDX", tag: "ORIG", treatment: "focal", watermark: "02" },
      { id: "mdx", label: "MDX Bundle", sublabel: "src/content/*.mdx", tag: "BUN", zone: "content", treatment: "backend" },
      { id: "cms", label: "Content CMS", sublabel: "assets · og images", tag: "CMS", zone: "content", treatment: "store" },
    ],
    edges: [
      { from: "reader", to: "edge", label: "HTTPS", tone: "link" },
      { from: "edge", to: "reader", label: "RESP", dashed: true },
      { from: "edge", to: "origin", label: "SSR", tone: "accent" },
      { from: "origin", to: "mdx", label: "READ MDX" },
      { from: "origin", to: "cms", label: "QUERY" },
    ],
  },
  {
    type: "architecture-delta",
    title: "Architecture Delta",
    before: {
      nodes: [
        { id: "a", label: "Monolith" },
        { id: "b", label: "Single DB" },
      ],
      edges: [{ from: "a", to: "b", label: "SQL" }],
    },
    after: {
      nodes: [
        { id: "a", label: "API" },
        { id: "q", label: "Queue", treatment: "focal" },
        { id: "b", label: "Worker DB" },
      ],
      edges: [
        { from: "a", to: "q", label: "PUB" },
        { from: "q", to: "b", label: "SUB" },
      ],
    },
    changes: [{ kind: "added", subject: "Queue", detail: "Decouples peak write bursts" }],
  },
  {
    type: "it-current-state",
    title: "IT Current State",
    departments: [
      { id: "sales", label: "Sales" },
      { id: "fin", label: "Finance" },
    ],
    systems: [
      { id: "crm", label: "Legacy CRM", zone: "sales" },
      { id: "erp", label: "ERP Core", zone: "fin", treatment: "focal" },
    ],
    links: [{ from: "crm", to: "erp", label: "CSV SYNC", dashed: true }],
  },
  {
    type: "deployment",
    title: "Deployment",
    zones: [{ id: "k8s", label: "K8s Cluster", accent: true }],
    nodes: [
      { id: "cdn", label: "Cloud CDN", icon: "cloud" },
      { id: "pod", label: "Web Pods x3", sublabel: "port:3000", zone: "k8s", icon: "kubernetes" },
    ],
    edges: [{ from: "cdn", to: "pod", label: "TLS", tone: "link" }],
  },
  {
    type: "high-level",
    title: "High Level Stack",
    tiers: [{ id: "app", label: "Application Tier" }],
    components: [
      { id: "fe", label: "Next.js", zone: "app" },
      { id: "be", label: "API Cluster", zone: "app", treatment: "focal" },
    ],
    connections: [{ from: "fe", to: "be", label: "JSON" }],
  },
  {
    type: "data-flow",
    title: "Data Flow",
    nodes: [
      { id: "in", label: "Producers", tag: "IN" },
      { id: "q", label: "Queue 3/5", treatment: "focal", tag: "QUEUE" },
      { id: "out", label: "Sink", tag: "OUT" },
    ],
    flows: [
      { from: "in", to: "q", label: "8/SEC" },
      { from: "q", to: "out", label: "3/SEC", tone: "accent" },
    ],
  },
  {
    type: "dp-integration",
    title: "DP Integration",
    sources: [{ id: "s1", label: "CRM DB" }],
    core: [{ id: "c1", label: "Lakehouse" }],
    consumers: [{ id: "u1", label: "BI Dash" }],
    edges: [
      { from: "s1", to: "c1", label: "CDC" },
      { from: "c1", to: "u1", label: "SQL" },
    ],
  },
  {
    type: "medallion",
    title: "Medallion",
    tiers: [
      { id: "bronze", label: "Bronze Raw", tables: [{ id: "b1", label: "raw_events" }] },
      { id: "silver", label: "Silver Clean", tables: [{ id: "s1", label: "clean_orders" }] },
      { id: "gold", label: "Gold Mart", tables: [{ id: "g1", label: "revenue_daily", focal: true }] },
    ],
    edges: [
      { from: "b1", to: "s1", label: "DEDUP" },
      { from: "s1", to: "g1", label: "AGG", tone: "accent" },
    ],
  },
  {
    type: "flowchart",
    title: "Flowchart",
    nodes: [
      { id: "st", label: "Request", kind: "start" },
      { id: "ck", label: "Auth Valid?", kind: "decision" },
      { id: "ok", label: "Proceed", kind: "end" },
    ],
    edges: [
      { from: "st", to: "ck" },
      { from: "ck", to: "ok", label: "PASS", tone: "success" },
    ],
  },
  {
    type: "state-machine",
    title: "State Machine",
    states: [
      { id: "draft", label: "Draft", kind: "initial" },
      { id: "review", label: "In Review", kind: "focal" },
      { id: "done", label: "Published", kind: "terminal" },
    ],
    transitions: [
      { from: "draft", to: "review", event: "submit" },
      { from: "review", to: "done", event: "approve", guard: "valid", focal: true },
    ],
  },
  {
    type: "swimlane",
    title: "Swimlane",
    lanes: [
      { id: "cust", label: "Customer" },
      { id: "ops", label: "Operations" },
    ],
    steps: [
      { id: "s1", lane: "cust", col: 0, label: "Place Order" },
      { id: "s2", lane: "ops", col: 1, label: "Fulfill", focal: true },
    ],
    handoffs: [{ from: "s1", to: "s2", label: "ORDER" }],
  },
  {
    type: "process",
    title: "Process",
    stages: [
      { id: "p1", label: "Discover", slots: { Input: "Brief", Output: "PRD" } },
      { id: "p2", label: "Build", focal: true, slots: { Input: "PRD", Output: "Release" } },
    ],
  },
  {
    type: "procedure-chart",
    title: "Procedure Chart",
    steps: [
      { id: "1", actor: "Clerk", symbol: "operation", label: "Draft Form" },
      { id: "2", actor: "Auditor", symbol: "inspection", label: "Verify Total" },
      { id: "3", actor: "Archive", symbol: "storage", label: "File Copy" },
    ],
  },
  {
    type: "event-modeling",
    title: "Event Modeling",
    stages: ["Checkout", "Billing"],
    items: [
      { id: "u1", stage: 0, kind: "ui", label: "Cart Screen" },
      { id: "c1", stage: 0, kind: "command", label: "PayOrder" },
      { id: "e1", stage: 1, kind: "event", label: "OrderPaid" },
      { id: "r1", stage: 1, kind: "read-model", label: "Receipt View" },
    ],
    links: [
      { from: "u1", to: "c1" },
      { from: "c1", to: "e1" },
      { from: "e1", to: "r1" },
    ],
  },
  {
    type: "dependency-graph",
    title: "Dependency Graph Arc",
    mode: "arc",
    nodes: [
      { id: "tokens", label: "tokens" },
      { id: "ui", label: "ui", treatment: "focal" },
      { id: "www", label: "www" },
    ],
    edges: [
      { from: "tokens", to: "ui" },
      { from: "ui", to: "www" },
      { from: "tokens", to: "www" },
    ],
  },
  {
    type: "schedule-network",
    title: "Schedule Network",
    tasks: [
      { id: "A", label: "Spec", duration: 2 },
      { id: "B", label: "Core", duration: 5, dependsOn: ["A"] },
      { id: "C", label: "Docs", duration: 2, dependsOn: ["A"] },
      { id: "D", label: "Ship", duration: 1, dependsOn: ["B", "C"] },
    ],
  },
  {
    type: "sbgn",
    title: "SBGN",
    nodes: [
      { id: "glc", label: "Glucose", kind: "simple-chemical", compartment: "Cytosol" },
      { id: "p1", label: "Hexokinase", kind: "process", compartment: "Cytosol" },
      { id: "g6p", label: "G6P", kind: "simple-chemical", compartment: "Cytosol" },
    ],
    arcs: [
      { from: "glc", to: "p1", role: "consumption" },
      { from: "p1", to: "g6p", role: "production" },
    ],
  },

  // 18-25 Hierarchy & Modeling
  {
    type: "tree",
    title: "Tree Decomposition",
    root: {
      id: "r",
      label: "Platform",
      codeId: "BLK-0",
      children: [
        { id: "c1", label: "Auth", codeId: "BLK-1" },
        { id: "c2", label: "Billing", codeId: "BLK-2", treatment: "focal" },
      ],
    },
  },
  {
    type: "org-chart",
    title: "Org Chart",
    root: {
      id: "ceo",
      name: "Command",
      role: "Orchestrator",
      focal: true,
      reports: [
        { id: "eng", name: "Platform", role: "Core UI" },
        { id: "qa", name: "Quality", role: "Browser CI" },
      ],
    },
  },
  {
    type: "nested",
    title: "Nested Scope",
    root: {
      id: "vpc",
      label: "Production VPC",
      children: [
        { id: "pub", label: "Public Subnet" },
        { id: "priv", label: "Private Subnet", accent: true },
      ],
    },
  },
  {
    type: "layer-stack",
    title: "Layer Stack",
    layers: [
      { id: "l1", label: "Edge WAF", items: ["Rate Limit", "TLS"], residualRisk: "Valid token abuse" },
      { id: "l2", label: "AuthZ Policy", focal: true, items: ["RBAC", "ABAC"], residualRisk: "Logic flaw" },
    ],
  },
  {
    type: "er",
    title: "ER Model",
    entities: [
      { id: "u", name: "User", fields: [{ name: "id", type: "uuid", key: "PK" }] },
      { id: "o", name: "Order", focal: true, fields: [{ name: "id", type: "uuid", key: "PK" }, { name: "user_id", type: "uuid", key: "FK" }] },
    ],
    relations: [{ from: "u", to: "o", cardinality: "1:N", label: "places" }],
  },
  {
    type: "database-schema",
    title: "Database Schema",
    entities: [
      { id: "t1", name: "accounts", fields: [{ name: "id", type: "bigint", key: "PK" }, { name: "email", type: "varchar", key: "UK" }] },
    ],
    relations: [],
  },
  {
    type: "uml-class",
    title: "UML Class",
    entities: [
      { id: "c1", name: "Renderer", stereotype: "<<interface>>", fields: [{ name: "skin", type: "string" }], methods: ["render(): SVG"] },
    ],
    relations: [],
  },
  {
    type: "git-graph",
    title: "Git Graph",
    branches: ["main", "feat/diagrams"],
    commits: [
      { id: "c1", branch: "main", message: "init", tag: "v1.0" },
      { id: "c2", branch: "feat/diagrams", message: "add core", parents: ["c1"] },
      { id: "c3", branch: "main", message: "merge", parents: ["c1", "c2"], focal: true },
    ],
  },

  // 26-32 Matrix & Blueprint
  {
    type: "quadrant",
    title: "Quadrant",
    xAxisLabel: ["Low Effort", "High Effort"],
    yAxisLabel: ["Low Impact", "High Impact"],
    quadrantLabels: ["Quick Wins", "Strategic", "Fill-Ins", "Defer"],
    points: [
      { id: "p1", label: "Design Tokens", x: 25, y: 85, focal: true },
      { id: "p2", label: "Legacy Rewrite", x: 80, y: 70 },
    ],
  },
  {
    type: "wardley-map",
    title: "Wardley Map",
    nodes: [
      { id: "user", label: "User Need", visibility: 92, evolution: 55 },
      { id: "ui", label: "Hulian UI", visibility: 70, evolution: 42, evolveTo: 72, focal: true },
      { id: "cloud", label: "Compute", visibility: 18, evolution: 88 },
    ],
    links: [
      { from: "user", to: "ui" },
      { from: "ui", to: "cloud" },
    ],
  },
  {
    type: "user-journey",
    title: "User Journey",
    persona: "Developer",
    stages: [
      { id: "1", stage: "Discover", action: "Browse docs", sentiment: 1 },
      { id: "2", stage: "Install", action: "pnpm add", sentiment: 2 },
      { id: "3", stage: "Debug", action: "Config CSS", sentiment: -1, painPoint: "Missing source" },
    ],
  },
  {
    type: "service-blueprint",
    title: "Service Blueprint",
    columns: [
      { id: "c1", stage: "Sign Up", customer: "Submit Form", frontstage: "Auth UI", backstage: "Provision Tenant", support: "SMTP Mailer" },
      { id: "c2", stage: "Activate", customer: "Click Link", frontstage: "Dashboard", backstage: "Verify Token", support: "Audit Log" },
    ],
  },
  {
    type: "story-map",
    title: "Story Map",
    releaseNames: ["MVP", "R2"],
    backbone: [
      { id: "b1", activity: "Authoring", releases: [["Render SVG"], ["Motion Step"]] },
      { id: "b2", activity: "Export", releases: [["SVG Download"], ["PNG 2x"]] },
    ],
  },
  {
    type: "dp-security-matrix",
    title: "DP Security Matrix",
    roles: ["Admin", "Analyst", "Guest"],
    components: ["Raw", "Gold", "BI"],
    matrix: [
      ["ADMIN", "ADMIN", "ADMIN"],
      ["DENY", "READ", "WRITE"],
      ["DENY", "NONE", "READ"],
    ],
  },
  {
    type: "requirement-traceability",
    title: "Requirement Traceability",
    requirements: [
      { id: "REQ-1", label: "Dark mode 0-flash" },
      { id: "REQ-2", label: "Offline fonts" },
    ],
    designs: [{ id: "DES-1", label: "OKLCH CSS vars" }],
    tests: [{ id: "TST-1", label: "Theme toggle spec" }],
    reqToDesign: [{ from: "REQ-1", to: "DES-1" }],
    designToTest: [{ from: "DES-1", to: "TST-1" }],
  },

  // 33-46 Analytical & Geometric
  {
    type: "bar",
    title: "Bar Chart",
    data: [
      { label: "Core", value: 42 },
      { label: "Diagrams", value: 54, focal: true },
    ],
  },
  {
    type: "line",
    title: "Line Chart",
    labels: ["Q1", "Q2", "Q3"],
    series: [
      { id: "s1", label: "Adoption", values: [20, 48, 86], focal: true },
      { id: "s2", label: "Legacy", values: [70, 50, 30] },
    ],
  },
  {
    type: "radar",
    title: "Radar Chart",
    axes: ["Speed", "A11y", "DX", "Themes", "Docs"],
    series: [{ id: "h", label: "Hulian", values: [92, 95, 90, 98, 94], focal: true }],
  },
  {
    type: "waterfall",
    title: "Waterfall",
    steps: [
      { label: "Start", delta: 100, kind: "total" },
      { label: "Growth", delta: 45 },
      { label: "Churn", delta: -15 },
      { label: "End", delta: 130, kind: "total" },
    ],
  },
  {
    type: "scatter",
    title: "Scatter Plot",
    variantMode: "bubble",
    points: [
      { id: "1", label: "A", x: 20, y: 40, size: 16 },
      { id: "2", label: "B", x: 75, y: 82, size: 28, focal: true },
    ],
  },
  {
    type: "polar",
    title: "Polar Chart",
    data: [
      { label: "Jan", value: 30 },
      { label: "Apr", value: 85, focal: true },
      { label: "Jul", value: 60 },
      { label: "Oct", value: 45 },
    ],
  },
  {
    type: "unit-grid",
    title: "Unit Grid",
    segments: [
      { label: "Automated", count: 72, focal: true },
      { label: "Manual", count: 28 },
    ],
  },
  {
    type: "venn",
    title: "Venn Diagram",
    sets: [
      { id: "a", label: "Design System" },
      { id: "b", label: "AI Agents", focal: true },
      { id: "c", label: "Diagrams" },
    ],
    intersectionLabel: "Hulian",
  },
  {
    type: "loop",
    title: "Loop Flywheel",
    hubLabel: "Quality",
    hubSublabel: "compounding",
    steps: [
      { id: "1", label: "Design" },
      { id: "2", label: "Build", focal: true },
      { id: "3", label: "Verify" },
      { id: "4", label: "Learn" },
    ],
  },
  {
    type: "fishbone",
    title: "Fishbone",
    effect: "Build Slowdown",
    categories: [
      { id: "c1", label: "Bundler", causes: ["Barrel import", "No split"], focal: true },
      { id: "c2", label: "Types", causes: ["Deep generics"] },
    ],
  },
  {
    type: "packet-structure",
    title: "Packet Structure",
    bitsPerRow: 32,
    fields: [
      { label: "VER", bits: 4 },
      { label: "IHL", bits: 4 },
      { label: "TOS", bits: 8 },
      { label: "TOTAL LEN", bits: 16, focal: true },
      { label: "SOURCE IP", bits: 32 },
    ],
  },
  {
    type: "heatmap",
    title: "Heatmap",
    rows: ["Mon", "Tue"],
    columns: ["AM", "PM", "Eve"],
    values: [
      [12, 48, 22],
      [35, 80, 15],
    ],
  },
  {
    type: "treemap",
    title: "Treemap",
    items: [
      { id: "1", label: "UI", value: 55, focal: true },
      { id: "2", label: "Diagrams", value: 25 },
      { id: "3", label: "Tokens", value: 20 },
    ],
  },
  {
    type: "pyramid",
    title: "Pyramid Funnel",
    variantMode: "funnel",
    stages: [
      { label: "Visit", value: 1000 },
      { label: "Install", value: 420, focal: true },
      { label: "Production", value: 180 },
    ],
  },

  // 47-52 Flow & Time
  {
    type: "sequence",
    title: "Sequence",
    autoNumber: true,
    actors: [
      { id: "c", label: "Client" },
      { id: "s", label: "Server", focal: true },
    ],
    messages: [
      { from: "c", to: "s", label: "POST /orders", kind: "sync", focal: true },
      { from: "s", to: "c", label: "201 Created", kind: "reply" },
    ],
  },
  {
    type: "gantt",
    title: "Gantt",
    ticks: ["W1", "W2", "W3", "W4"],
    todayTick: 2,
    tasks: [
      { id: "1", label: "Core Primitives", start: 0, duration: 2, progress: 100 },
      { id: "2", label: "54 Types", start: 1, duration: 3, progress: 60, focal: true },
    ],
  },
  {
    type: "sankey",
    title: "Sankey",
    nodes: [
      { id: "in", label: "Traffic", column: 0 },
      { id: "web", label: "Web", column: 1, focal: true },
      { id: "api", label: "API", column: 1 },
    ],
    links: [
      { from: "in", to: "web", value: 70 },
      { from: "in", to: "api", value: 30 },
    ],
  },
  {
    type: "kanban",
    title: "Kanban",
    columns: [
      { id: "todo", label: "Todo", wipLimit: 3, cards: [{ id: "1", title: "Spec" }] },
      { id: "wip", label: "In Progress", wipLimit: 1, cards: [{ id: "2", title: "Build", focal: true }, { id: "3", title: "Fix", blocked: true }] },
    ],
  },
  {
    type: "timeline",
    title: "Timeline",
    events: [
      { id: "1", date: "2026-Q1", title: "Tokens v1" },
      { id: "2", date: "2026-Q2", title: "Diagrams 54", focal: true },
    ],
  },
  {
    type: "steps",
    title: "Steps",
    steps: [
      { id: "1", title: "Install", detail: "pnpm add", icon: "terminal" },
      { id: "2", title: "Render", detail: "Pass typed data", icon: "code", focal: true },
    ],
  },

  // 53-54 Axonometric
  {
    type: "exploded-axonometric",
    title: "Exploded Axonometric",
    parts: [
      { id: "base", label: "OKLCH Tokens", detail: "CSS variables" },
      { id: "core", label: "SVG Primitives", detail: "4px grid + routing", focal: true },
      { id: "types", label: "54 Visual Types", detail: "React components" },
    ],
  },
  {
    type: "axonometric-plan",
    title: "Axonometric Plan",
    blocks: [
      { id: "z1", label: "Lobby", x: 0, y: 0, w: 3, d: 3 },
      { id: "z2", label: "Lab Core", x: 4, y: 1, w: 3, d: 3, focal: true },
    ],
  },
];

describe("full 54 visual types & 9 semantic patterns coverage", () => {
  it("registers exactly 54 unique visual types and 9 semantic patterns in catalog", () => {
    expect(DIAGRAM_CATALOG).toHaveLength(54);
    expect(new Set(DIAGRAM_CATALOG.map((c) => c.type)).size).toBe(54);
    expect(SEMANTIC_PATTERN_CATALOG).toHaveLength(9);
    expect(ALL_54_SPECS).toHaveLength(54);
    expect(new Set(ALL_54_SPECS.map((s) => s.type)).size).toBe(54);
  });

  it.each(ALL_54_SPECS)("renders $type cleanly and passes accessible + geometry verification", (spec) => {
    const { container } = render(<Diagram spec={spec} />);
    const svg = container.querySelector("svg") as SVGSVGElement;
    expect(svg).toBeTruthy();

    const report = verifyDiagramSvg(svg);
    expect(report.errors).toEqual([]);
    expect(report.ok).toBe(true);
  });

  it.each(Object.values(DIAGRAM_DEMO_SPECS))(
    "renders showcase demo $type cleanly and passes accessible + geometry verification",
    (spec) => {
      const { container } = render(<Diagram spec={spec} />);
      const svg = container.querySelector("svg") as SVGSVGElement;
      expect(svg).toBeTruthy();

      const report = verifyDiagramSvg(svg);
      expect(report.errors).toEqual([]);
      expect(report.ok).toBe(true);
    },
  );
});
