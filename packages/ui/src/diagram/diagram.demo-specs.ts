import type { DiagramSpec } from "./diagrams/diagram";
import type { DiagramType } from "./types";

/**
 * 覆盖全部 54 种视觉类型的活示例数据（中英文双语站共享纯英文技术标签，确保英文构建零中文泄漏）。
 */
export const DIAGRAM_DEMO_SPECS: Record<DiagramType, DiagramSpec> = {
  architecture: {
    type: "architecture",
    title: "Edge SSR & Content Architecture",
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
    legend: [
      { label: "Focal / origin", tone: "focal", shape: "box" },
      { label: "Backend / bundle", tone: "backend", shape: "box" },
      { label: "Store", tone: "store", shape: "box" },
      { label: "External", tone: "external", shape: "box" },
      { label: "HTTP request", tone: "link", shape: "line" },
      { label: "Primary flow", tone: "accent", shape: "line" },
      { label: "Return / async", tone: "default", shape: "line", dashed: true },
    ],
  },
  "architecture-delta": {
    type: "architecture-delta",
    title: "Sync to Async Queue Migration",
    before: {
      nodes: [
        { id: "api", label: "Checkout API" },
        { id: "db", label: "Primary DB" },
      ],
      edges: [{ from: "api", to: "db", label: "DIRECT SQL" }],
    },
    after: {
      nodes: [
        { id: "api", label: "Checkout API" },
        { id: "q", label: "Event Queue", treatment: "focal" },
        { id: "db", label: "Writer Pool" },
      ],
      edges: [
        { from: "api", to: "q", label: "PUBLISH", tone: "accent" },
        { from: "q", to: "db", label: "BATCH" },
      ],
    },
    changes: [
      { kind: "added", subject: "Event Queue", detail: "Absorbs flash-sale write spikes" },
      { kind: "modified", subject: "Checkout API", detail: "Returns 202 Accepted immediately" },
    ],
  },
  "it-current-state": {
    type: "it-current-state",
    title: "Legacy IT Landscape",
    departments: [
      { id: "sales", label: "Sales Ops" },
      { id: "fin", label: "Finance" },
    ],
    systems: [
      { id: "crm", label: "CRM Portal", sublabel: "saas", zone: "sales" },
      { id: "sheet", label: "Manual CSV", zone: "sales", treatment: "warning" },
      { id: "erp", label: "ERP Ledger", sublabel: "on-prem", zone: "fin", treatment: "focal" },
    ],
    links: [
      { from: "crm", to: "sheet", label: "EXPORT" },
      { from: "sheet", to: "erp", label: "NIGHTLY", dashed: true },
    ],
  },
  deployment: {
    type: "deployment",
    title: "Kubernetes Multi-Zone Deployment",
    zones: [{ id: "k8s", label: "Cluster us-east-1", accent: true }],
    nodes: [
      { id: "cdn", label: "Global CDN", sublabel: "anycast", icon: "cloud" },
      { id: "ing", label: "Ingress Envoy", sublabel: "tls:443", zone: "k8s", icon: "gateway" },
      { id: "web", label: "Web Pods x4", sublabel: "node:3000", zone: "k8s", treatment: "focal", icon: "kubernetes" },
    ],
    edges: [
      { from: "cdn", to: "ing", label: "HTTPS", tone: "link" },
      { from: "ing", to: "web", label: "HTTP/2", tone: "accent" },
    ],
  },
  "high-level": {
    type: "high-level",
    title: "End-to-End Platform Stack",
    tiers: [
      { id: "client", label: "Clients" },
      { id: "platform", label: "Core Cluster", accent: true },
    ],
    components: [
      { id: "web", label: "Web App", zone: "client", icon: "laptop" },
      { id: "api", label: "Graph Gateway", zone: "platform", treatment: "focal", icon: "api" },
      { id: "store", label: "Object Store", zone: "platform", treatment: "store", icon: "bucket" },
    ],
    connections: [
      { from: "web", to: "api", label: "JSON", tone: "link" },
      { from: "api", to: "store", label: "S3 PUT" },
    ],
  },
  "data-flow": {
    type: "data-flow",
    title: "Fan-In Review Queue Bottleneck",
    nodes: [
      { id: "p1", label: "Webhooks", sublabel: "5/min", tag: "SRC" },
      { id: "p2", label: "Batch Jobs", sublabel: "3/min", tag: "SRC" },
      { id: "q", label: "Queue (4/5)", sublabel: "cap: 3/min", tag: "BOTTLENECK", treatment: "focal", icon: "queue" },
      { id: "ok", label: "Processed", tag: "ADMIT", treatment: "success" },
      { id: "dlq", label: "Deferred DLQ", tag: "BACKPRESSURE", treatment: "danger" },
    ],
    flows: [
      { from: "p1", to: "q", label: "INGRESS" },
      { from: "p2", to: "q", label: "INGRESS" },
      { from: "q", to: "ok", label: "3/MIN", tone: "accent" },
      { from: "q", to: "dlq", label: "OVERFLOW", tone: "danger", dashed: true },
    ],
  },
  "dp-integration": {
    type: "dp-integration",
    title: "Data Platform Integration",
    sources: [
      { id: "pg", label: "OLTP Postgres", icon: "database" },
      { id: "evt", label: "Kafka Events", icon: "queue" },
    ],
    core: [{ id: "lake", label: "Iceberg Lakehouse", icon: "server" }],
    consumers: [
      { id: "bi", label: "BI Dashboards", icon: "analytics" },
      { id: "ml", label: "Feature Store", icon: "cpu" },
    ],
    edges: [
      { from: "pg", to: "lake", label: "CDC" },
      { from: "evt", to: "lake", label: "STREAM", tone: "link" },
      { from: "lake", to: "bi", label: "SQL" },
      { from: "lake", to: "ml", label: "PARQUET", tone: "accent" },
    ],
  },
  medallion: {
    type: "medallion",
    title: "Medallion Lakehouse Tiers",
    tiers: [
      { id: "bronze", label: "Bronze · Raw", policy: "append-only", tables: [{ id: "b1", label: "raw_clicks" }] },
      { id: "silver", label: "Silver · Conformed", policy: "deduped", tables: [{ id: "s1", label: "clean_sessions" }] },
      { id: "gold", label: "Gold · Curated", policy: "sla 99.9%", tables: [{ id: "g1", label: "daily_kpis", focal: true }] },
    ],
    edges: [
      { from: "b1", to: "s1", label: "VALIDATE" },
      { from: "s1", to: "g1", label: "AGGREGATE", tone: "accent" },
    ],
  },
  flowchart: {
    type: "flowchart",
    title: "When to Write a Reusable Skill",
    direction: "TB",
    nodes: [
      { id: "start", label: "New workflow", kind: "start" },
      { id: "manual", label: "Do it manually once", kind: "process" },
      { id: "repeat", label: "Repeat >3 times?", kind: "decision" },
      { id: "oneoff", label: "One-off", sublabel: "keep manual", kind: "end", treatment: "default" },
      { id: "skill", label: "Write a skill", sublabel: "reusable + assets", kind: "end", treatment: "focal" },
    ],
    edges: [
      { from: "start", to: "manual" },
      { from: "manual", to: "repeat" },
      { from: "repeat", to: "oneoff", label: "NO" },
      { from: "repeat", to: "skill", label: "YES", tone: "accent" },
    ],
    legend: [
      { label: "Start / end (oval)", tone: "default", shape: "box" },
      { label: "Step (rectangle)", tone: "backend", shape: "box" },
      { label: "Happy path", tone: "accent", shape: "line" },
      { label: "Branch", tone: "default", shape: "line" },
    ],
  },
  "state-machine": {
    type: "state-machine",
    title: "Article Publication Lifecycle",
    states: [
      { id: "draft", label: "Draft", sublabel: "unpublished", kind: "initial" },
      { id: "review", label: "In Review", sublabel: "awaiting approval", kind: "normal" },
      { id: "published", label: "Published", sublabel: "live on site", kind: "focal" },
      { id: "archived", label: "Archived", sublabel: "noindex · hidden", kind: "terminal" },
    ],
    transitions: [
      { from: "draft", to: "review", event: "SUBMIT" },
      { from: "review", to: "draft", event: "REJECT", dashed: true },
      { from: "review", to: "published", event: "APPROVE", focal: true },
      { from: "published", to: "archived", event: "EXPIRE" },
    ],
  },
  swimlane: {
    type: "swimlane",
    title: "Cross-Functional Incident Handoff",
    lanes: [
      { id: "support", label: "Support", role: "Tier 1" },
      { id: "sre", label: "SRE On-Call", role: "Tier 2" },
    ],
    steps: [
      { id: "t1", lane: "support", col: 0, label: "Triage Alert" },
      { id: "t2", lane: "sre", col: 1, label: "Mitigate Root", focal: true },
      { id: "t3", lane: "support", col: 2, label: "Notify Users" },
    ],
    handoffs: [
      { from: "t1", to: "t2", label: "ESCALATE", tone: "accent" },
      { from: "t2", to: "t3", label: "RESOLVED" },
    ],
  },
  process: {
    type: "process",
    title: "Release Stage Framework",
    stages: [
      { id: "s1", label: "RFC", actor: "Tech Lead", slots: { Input: "Problem brief", Governance: "Design review", Output: "Approved ADR" } },
      { id: "s2", label: "Build", actor: "Feature Team", focal: true, slots: { Input: "Approved ADR", Governance: "CI + Guard", Output: "Canary build" } },
      { id: "s3", label: "Ship", actor: "Release Eng", slots: { Input: "Canary build", Governance: "Error budget", Output: "GA rollout" } },
    ],
  },
  "procedure-chart": {
    type: "procedure-chart",
    title: "Vendor Onboarding Procedure",
    steps: [
      { id: "1", actor: "Requester", symbol: "operation", label: "Submit intake dossier", detail: "Form V-101" },
      { id: "2", actor: "Procurement", symbol: "transport", label: "Route to Security team", detail: "Ticket handoff" },
      { id: "3", actor: "SecOps", symbol: "inspection", label: "SOC2 & DPA audit", detail: "Mandatory gate" },
      { id: "4", actor: "Legal", symbol: "delay", label: "Await counter-signature", detail: "Avg 3 business days" },
      { id: "5", actor: "Finance", symbol: "storage", label: "Archive signed MSA", detail: "ERP Vendor Vault" },
    ],
  },
  "event-modeling": {
    type: "event-modeling",
    title: "Checkout Event Modeling",
    stages: ["Submit Cart", "Charge Card", "Confirm"],
    items: [
      { id: "u1", stage: 0, kind: "ui", label: "Checkout Form" },
      { id: "c1", stage: 0, kind: "command", label: "PlaceOrder" },
      { id: "e1", stage: 1, kind: "event", label: "OrderPlaced" },
      { id: "r1", stage: 2, kind: "read-model", label: "Order History" },
    ],
    links: [
      { from: "u1", to: "c1" },
      { from: "c1", to: "e1", tone: "accent" },
      { from: "e1", to: "r1" },
    ],
  },
  "dependency-graph": {
    type: "dependency-graph",
    title: "Workspace Package Arc Graph",
    mode: "arc",
    nodes: [
      { id: "tokens", label: "@hulianui/tokens" },
      { id: "guard", label: "@hulianui/guard" },
      { id: "ui", label: "@hulianui/ui", treatment: "focal" },
      { id: "diagrams", label: "@hulianui/ui/diagram" },
      { id: "www", label: "apps/www" },
    ],
    edges: [
      { from: "tokens", to: "ui" },
      { from: "tokens", to: "diagrams" },
      { from: "ui", to: "www" },
      { from: "diagrams", to: "www", tone: "accent" },
    ],
  },
  "schedule-network": {
    type: "schedule-network",
    title: "Launch Critical Path Network",
    tasks: [
      { id: "A", label: "Token Audit", duration: 2 },
      { id: "B", label: "Core Engine", duration: 5, dependsOn: ["A"] },
      { id: "C", label: "Doc Copy", duration: 3, dependsOn: ["A"] },
      { id: "D", label: "Release QA", duration: 2, dependsOn: ["B", "C"] },
    ],
  },
  sbgn: {
    type: "sbgn",
    title: "Glycolysis Step 1 (SBGN)",
    nodes: [
      { id: "glc", label: "Glucose", kind: "simple-chemical", compartment: "Cytosol" },
      { id: "hk", label: "Hexokinase", kind: "process", compartment: "Cytosol" },
      { id: "g6p", label: "Glucose-6-P", kind: "simple-chemical", compartment: "Cytosol" },
    ],
    arcs: [
      { from: "glc", to: "hk", role: "consumption" },
      { from: "hk", to: "g6p", role: "production" },
    ],
  },
  tree: {
    type: "tree",
    title: "Traceable Block Decomposition",
    root: {
      id: "r",
      label: "Design System",
      codeId: "SYS-0",
      children: [
        { id: "t", label: "Tokens", sublabel: "OKLCH vars", codeId: "BLK-1" },
        { id: "u", label: "UI Primitives", sublabel: "Base UI", codeId: "BLK-2" },
        { id: "d", label: "Diagrams", sublabel: "54 SVG types", codeId: "BLK-3", treatment: "focal" },
      ],
    },
  },
  "org-chart": {
    type: "org-chart",
    title: "Agent Orchestration Org Chart",
    root: {
      id: "coord",
      name: "Coordinator",
      role: "Routing & Gate",
      team: "CORE",
      focal: true,
      reports: [
        { id: "arch", name: "Architect", role: "Spec & Review", team: "ENG" },
        { id: "impl", name: "Builder", role: "TSX & Tests", team: "ENG" },
        { id: "qa", name: "Verifier", role: "Browser A11y", team: "QA" },
      ],
    },
  },
  nested: {
    type: "nested",
    title: "Runtime Isolation Scopes",
    root: {
      id: "vpc",
      label: "Production Cloud Account",
      sublabel: "account:9012",
      children: [
        { id: "dmz", label: "Edge DMZ", sublabel: "public" },
        {
          id: "priv",
          label: "Private Workload VPC",
          accent: true,
          children: [
            { id: "app", label: "App Subnet" },
            { id: "db", label: "Data Subnet" },
          ],
        },
      ],
    },
  },
  "layer-stack": {
    type: "layer-stack",
    title: "Compensating Security Layers",
    layers: [
      { id: "l1", label: "Edge WAF", sublabel: "CDN boundary", items: ["TLS 1.3", "Rate Limit"], residualRisk: "Valid creds" },
      { id: "l2", label: "API AuthZ", sublabel: "Gateway", focal: true, items: ["JWT Verify", "RBAC"], residualRisk: "Tenant leak" },
      { id: "l3", label: "DB Row-Level Security", sublabel: "Postgres RLS", items: ["Tenant Scope", "Audit"], residualRisk: "Key theft" },
    ],
  },
  er: {
    type: "er",
    title: "SaaS Billing ER Model",
    entities: [
      { id: "org", name: "Organization", fields: [{ name: "id", type: "uuid", key: "PK" }, { name: "slug", type: "text", key: "UK" }] },
      { id: "sub", name: "Subscription", focal: true, fields: [{ name: "id", type: "uuid", key: "PK" }, { name: "org_id", type: "uuid", key: "FK" }, { name: "plan", type: "enum" }] },
    ],
    relations: [{ from: "org", to: "sub", cardinality: "1:N", label: "owns" }],
  },
  "database-schema": {
    type: "database-schema",
    title: "Physical Orders Schema",
    entities: [
      {
        id: "orders",
        name: "orders",
        stereotype: "table",
        focal: true,
        fields: [
          { name: "id", type: "bigint", key: "PK" },
          { name: "customer_id", type: "bigint", key: "FK" },
          { name: "total_cents", type: "integer" },
        ],
      },
      {
        id: "items",
        name: "order_items",
        stereotype: "table",
        fields: [
          { name: "id", type: "bigint", key: "PK" },
          { name: "order_id", type: "bigint", key: "FK" },
          { name: "sku", type: "varchar(64)", key: "IDX" },
        ],
      },
    ],
    relations: [{ from: "orders", to: "items", cardinality: "1:N" }],
  },
  "uml-class": {
    type: "uml-class",
    title: "Diagram Renderer UML Class",
    entities: [
      {
        id: "base",
        name: "DiagramKernel",
        stereotype: "<<abstract>>",
        fields: [{ name: "tokens", type: "ThemeTokens" }],
        methods: ["layout(): Bounds", "render(): SVG"],
      },
      {
        id: "graph",
        name: "GraphZoneKernel",
        focal: true,
        fields: [{ name: "direction", type: "LR | TB" }],
        methods: ["routeOrthogonal()"],
      },
    ],
    relations: [{ from: "graph", to: "base", label: "extends", dashed: true }],
  },
  "git-graph": {
    type: "git-graph",
    title: "Release & Hotfix Branch Model",
    branches: ["main", "feat/diagrams", "hotfix/a11y"],
    commits: [
      { id: "c1", branch: "main", message: "v0.87", tag: "v0.87" },
      { id: "c2", branch: "feat/diagrams", message: "core svg", parents: ["c1"] },
      { id: "c3", branch: "hotfix/a11y", message: "fix aria", parents: ["c1"] },
      { id: "c4", branch: "main", message: "merge fix", parents: ["c1", "c3"] },
      { id: "c5", branch: "main", message: "release", parents: ["c4", "c2"], tag: "v0.88", focal: true },
    ],
  },
  quadrant: {
    type: "quadrant",
    title: "Engineering Roadmap Quadrant",
    xAxisLabel: ["Low Effort", "High Effort"],
    yAxisLabel: ["Low Impact", "High Impact"],
    quadrantLabels: ["Quick Wins", "Strategic Bets", "Fill-Ins", "Reconsider"],
    points: [
      { id: "1", label: "OKLCH Tokens", x: 24, y: 84, focal: true },
      { id: "2", label: "54 Diagrams", x: 68, y: 88, focal: true },
      { id: "3", label: "Legacy IE Shim", x: 78, y: 22 },
      { id: "4", label: "CLI Template", x: 30, y: 36 },
    ],
  },
  "wardley-map": {
    type: "wardley-map",
    title: "UI Platform Wardley Map",
    nodes: [
      { id: "u", label: "Product Teams", visibility: 92, evolution: 52 },
      { id: "d", label: "Editorial Diagrams", visibility: 72, evolution: 32, evolveTo: 68, focal: true },
      { id: "t", label: "Design Tokens", visibility: 46, evolution: 74 },
      { id: "b", label: "Browser SVG", visibility: 16, evolution: 92 },
    ],
    links: [
      { from: "u", to: "d" },
      { from: "d", to: "t" },
      { from: "t", to: "b" },
    ],
  },
  "user-journey": {
    type: "user-journey",
    title: "Developer Onboarding Journey",
    persona: "Frontend Engineer",
    stages: [
      { id: "1", stage: "Discover", action: "Browse 54 types", sentiment: 1 },
      { id: "2", stage: "Install", action: "pnpm add package", sentiment: 2 },
      { id: "3", stage: "Import", action: "Paste Mermaid", sentiment: 2 },
      { id: "4", stage: "Theme", action: "Sync dark mode", sentiment: 1 },
    ],
  },
  "service-blueprint": {
    type: "service-blueprint",
    title: "Diagram Export Service Blueprint",
    columns: [
      { id: "1", stage: "Author", customer: "Pass typed props", frontstage: "React SVG", backstage: "4px Auto Layout", support: "OKLCH Tokens" },
      { id: "2", stage: "Verify", customer: "Run vitest", frontstage: "Pass/Fail report", backstage: "Geometry Checker", support: "CI Pipeline" },
      { id: "3", stage: "Export", customer: "Click Export", frontstage: "SVG / PNG file", backstage: "CSS Var Resolver", support: "Canvas API" },
    ],
  },
  "story-map": {
    type: "story-map",
    title: "Diagram Package Story Map",
    releaseNames: ["MVP v0.1", "v0.2 Scale"],
    backbone: [
      { id: "b1", activity: "Render", releases: [["54 Visual Types", "OKLCH Themes"], ["Interactive Zoom"]] },
      { id: "b2", activity: "Import", releases: [["Mermaid & draw.io"], ["Live Sync Editor"]] },
      { id: "b3", activity: "Verify", releases: [["Geometry Guard"], ["Visual Diff CI"]] },
    ],
  },
  "dp-security-matrix": {
    type: "dp-security-matrix",
    title: "Data Platform RBAC Matrix",
    roles: ["Platform Admin", "Data Engineer", "BI Analyst", "External Guest"],
    components: ["Bronze Raw", "Silver Clean", "Gold Mart", "BI Portal"],
    matrix: [
      ["ADMIN", "ADMIN", "ADMIN", "ADMIN"],
      ["WRITE", "WRITE", "READ", "READ"],
      ["DENY", "READ", "READ", "WRITE"],
      ["DENY", "DENY", "NONE", "READ"],
    ],
  },
  "requirement-traceability": {
    type: "requirement-traceability",
    title: "Compliance Traceability Matrix",
    requirements: [
      { id: "REQ-01", label: "Zero-flash dark mode" },
      { id: "REQ-02", label: "Accessible SVG contract" },
      { id: "REQ-03", label: "Offline PDF export" },
    ],
    designs: [
      { id: "DES-01", label: "OKLCH CSS vars" },
      { id: "DES-02", label: "DiagramFrame a11y" },
    ],
    tests: [
      { id: "TST-01", label: "Theme token test" },
      { id: "TST-02", label: "verifyDiagramSvg CI" },
    ],
    reqToDesign: [
      { from: "REQ-01", to: "DES-01" },
      { from: "REQ-02", to: "DES-02" },
    ],
    designToTest: [
      { from: "DES-01", to: "TST-01" },
      { from: "DES-02", to: "TST-02" },
    ],
  },
  bar: {
    type: "bar",
    title: "Diagram Kernel Distribution",
    data: [
      { label: "Graph & Zone", value: 17, focal: true },
      { label: "Analytical", value: 14 },
      { label: "Hierarchy", value: 8 },
      { label: "Matrix", value: 7 },
      { label: "Flow & Time", value: 6 },
      { label: "Axonometric", value: 2 },
    ],
  },
  line: {
    type: "line",
    title: "Quarterly Adoption Velocity",
    labels: ["Q1", "Q2", "Q3", "Q4"],
    series: [
      { id: "h", label: "Hulian Diagrams", values: [18, 42, 74, 96], focal: true },
      { id: "m", label: "Static Images", values: [68, 52, 34, 15] },
    ],
  },
  radar: {
    type: "radar",
    title: "Library Capability Radar",
    axes: ["A11y", "Type Safety", "Theming", "Zero Deps", "Coverage"],
    series: [
      { id: "h", label: "Hulian", values: [96, 98, 95, 100, 94], focal: true },
      { id: "b", label: "Baseline", values: [60, 72, 55, 45, 70] },
    ],
  },
  waterfall: {
    type: "waterfall",
    title: "Bundle Size Bridge (KB)",
    unit: "KB",
    steps: [
      { label: "Legacy", delta: 420, kind: "total" },
      { label: "Drop D3", delta: -180 },
      { label: "Drop Dagre", delta: -110 },
      { label: "SVG Core", delta: 38 },
      { label: "Net Size", delta: 168, kind: "total" },
    ],
  },
  scatter: {
    type: "scatter",
    title: "Complexity vs Readability",
    variantMode: "bubble",
    xLabel: "Node Count",
    yLabel: "Clarity Score",
    points: [
      { id: "1", label: "4 nodes", x: 4, y: 95, size: 18, focal: true },
      { id: "2", label: "7 nodes", x: 7, y: 88, size: 22 },
      { id: "3", label: "14 nodes", x: 14, y: 54, size: 26 },
      { id: "4", label: "22 nodes", x: 22, y: 31, size: 30 },
    ],
  },
  polar: {
    type: "polar",
    title: "Monthly Incident Distribution",
    data: [
      { label: "Jan", value: 24 },
      { label: "Mar", value: 42 },
      { label: "May", value: 78, focal: true },
      { label: "Jul", value: 52 },
      { label: "Sep", value: 36 },
      { label: "Nov", value: 64 },
    ],
  },
  "unit-grid": {
    type: "unit-grid",
    title: "Automated Geometry Verification Coverage",
    segments: [
      { label: "Verified by CI", count: 84, focal: true },
      { label: "Manual Review", count: 16 },
    ],
  },
  venn: {
    type: "venn",
    title: "Editorial Diagram Intersection",
    sets: [
      { id: "a", label: "React Typed API" },
      { id: "b", label: "OKLCH Theme", focal: true },
      { id: "c", label: "Geometry Guard" },
    ],
    intersectionLabel: "@hulianui/ui/diagram",
  },
  loop: {
    type: "loop",
    title: "Design System Flywheel",
    hubLabel: "Component Quality",
    hubSublabel: "compounding",
    steps: [
      { id: "1", label: "Typed Props" },
      { id: "2", label: "Dogfood Demos", focal: true },
      { id: "3", label: "CI Geometry Guard" },
      { id: "4", label: "AI MCP Discovery" },
    ],
  },
  fishbone: {
    type: "fishbone",
    title: "Diagram Clutter Root-Cause",
    effect: "Unreadable Schematic",
    categories: [
      { id: "1", label: "Layout", causes: ["Diagonal lines", "No 4px grid"], focal: true },
      { id: "2", label: "Color", causes: ["Too many accents", "Low contrast"] },
      { id: "3", label: "Scope", causes: [">12 nodes", "Mixed concerns"] },
      { id: "4", label: "Labels", causes: ["No mask rect", "Vertical text"] },
    ],
  },
  "packet-structure": {
    type: "packet-structure",
    title: "IPv4 Header Bit Layout",
    bitsPerRow: 32,
    fields: [
      { label: "VER", bits: 4 },
      { label: "IHL", bits: 4 },
      { label: "DSCP", bits: 8 },
      { label: "TOTAL LENGTH", bits: 16, focal: true },
      { label: "IDENTIFICATION", bits: 16 },
      { label: "FLAGS", bits: 3 },
      { label: "FRAG OFFSET", bits: 13 },
      { label: "SOURCE ADDRESS", bits: 32 },
    ],
  },
  heatmap: {
    type: "heatmap",
    title: "Deployment Frequency Heatmap",
    rows: ["Core API", "Web App", "Worker"],
    columns: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    values: [
      [12, 28, 34, 22, 10],
      [18, 42, 50, 38, 16],
      [6, 14, 19, 12, 5],
    ],
  },
  treemap: {
    type: "treemap",
    title: "Storage Footprint Treemap",
    items: [
      { id: "1", label: "Analytics Parquet", value: 48, focal: true },
      { id: "2", label: "Audit Logs", value: 24 },
      { id: "3", label: "Media Assets", value: 18 },
      { id: "4", label: "Indexes", value: 10 },
    ],
  },
  pyramid: {
    type: "pyramid",
    title: "Activation Conversion Funnel",
    variantMode: "funnel",
    stages: [
      { label: "Docs Visits", value: 12000, note: "100%" },
      { label: "Package Install", value: 4800, note: "40%", focal: true },
      { label: "First Diagram", value: 2900, note: "24%" },
      { label: "Prod Deploy", value: 1450, note: "12%" },
    ],
  },
  sequence: {
    type: "sequence",
    title: "OAuth2 Token Exchange",
    autoNumber: true,
    actors: [
      { id: "u", label: "Browser", sublabel: "client" },
      { id: "a", label: "Auth Server", sublabel: "oidc", focal: true },
      { id: "r", label: "Resource API", sublabel: "https" },
    ],
    messages: [
      { from: "u", to: "a", label: "POST /token", kind: "sync", focal: true },
      { from: "a", to: "u", label: "access_token", kind: "reply" },
      { from: "u", to: "r", label: "GET /orders", kind: "async" },
      { from: "r", to: "u", label: "200 OK", kind: "reply" },
    ],
  },
  gantt: {
    type: "gantt",
    title: "Q2 Delivery Schedule",
    ticks: ["W1", "W2", "W3", "W4", "W5", "W6"],
    todayTick: 3,
    tasks: [
      { id: "1", label: "Core Primitives", start: 0, duration: 2, progress: 100 },
      { id: "2", label: "54 Visual Kernels", start: 1, duration: 3, progress: 100, focal: true },
      { id: "3", label: "TS Importers", start: 3, duration: 2, progress: 85 },
      { id: "4", label: "Docs & MCP", start: 4, duration: 2, progress: 60 },
    ],
  },
  sankey: {
    type: "sankey",
    title: "Request Traffic Routing",
    nodes: [
      { id: "all", label: "Total Edge", column: 0 },
      { id: "cache", label: "CDN Hit", column: 1 },
      { id: "origin", label: "Origin API", column: 1, focal: true },
      { id: "ok", label: "2xx Success", column: 2 },
      { id: "err", label: "4xx/5xx", column: 2 },
    ],
    links: [
      { from: "all", to: "cache", value: 62 },
      { from: "all", to: "origin", value: 38 },
      { from: "origin", to: "ok", value: 35 },
      { from: "origin", to: "err", value: 3 },
    ],
  },
  kanban: {
    type: "kanban",
    title: "Sprint Flow & WIP Limits",
    columns: [
      { id: "todo", label: "Backlog", wipLimit: 4, cards: [{ id: "1", title: "Export PNG 2x", owner: "Core" }] },
      {
        id: "wip",
        label: "In Progress",
        wipLimit: 1,
        cards: [
          { id: "2", title: "54 Diagram Gallery", owner: "Docs", focal: true },
          { id: "3", title: "Legacy Migration", blocked: true },
        ],
      },
      { id: "done", label: "Done", cards: [{ id: "4", title: "Geometry Guard", owner: "CI" }] },
    ],
  },
  timeline: {
    type: "timeline",
    title: "Hulian Architecture Milestones",
    events: [
      { id: "1", date: "2026-Q1", title: "OKLCH Tokens", detail: "Zero-flash dark" },
      { id: "2", date: "2026-Q2", title: "414 UI Kit", detail: "Base UI + TW4" },
      { id: "3", date: "2026-Q3", title: "MCP Server", detail: "AI-first props" },
      { id: "4", date: "2026-Q4", title: "54 Diagrams", detail: "Full SVG engine", focal: true },
    ],
  },
  steps: {
    type: "steps",
    title: "Three-Step Adoption Flow",
    steps: [
      { id: "1", title: "Install", detail: "pnpm add @hulianui/ui @hulianui/tokens", icon: "terminal" },
      { id: "2", title: "Compose", detail: "Typed props or importDiagram()", icon: "code", focal: true },
      { id: "3", title: "Ship", detail: "Auto dark mode + SVG export", icon: "check" },
    ],
  },
  "exploded-axonometric": {
    type: "exploded-axonometric",
    title: "Hulian Diagram Engine Stack",
    parts: [
      { id: "p1", label: "OKLCH Token Layer", detail: "semantic.css variables" },
      { id: "p2", label: "4px Geometry & Routing", detail: "Orthogonal elbows + fan ports" },
      { id: "p3", label: "54 Visual Components", detail: "Tree-shakable React SVG", focal: true },
      { id: "p4", label: "Importers & Guard", detail: "Mermaid / draw.io / CI check" },
    ],
  },
  "axonometric-plan": {
    type: "axonometric-plan",
    title: "Smart Warehouse Spatial Plan",
    blocks: [
      { id: "in", label: "Inbound Dock", x: 0, y: 0, w: 3, d: 2, height: 22 },
      { id: "pick", label: "Auto Sortation", x: 3.5, y: 0.5, w: 3.5, d: 3, height: 36, focal: true },
      { id: "pack", label: "Cold Storage", x: 0, y: 3, w: 3, d: 2.5, height: 28 },
      { id: "out", label: "Dispatch Bay", x: 4, y: 4, w: 3, d: 1.8, height: 20 },
    ],
  },
};

export const IMPORTER_PRESETS = {
  mermaid: `flowchart LR
  subgraph Core[Core Services]
    Client[Web App] -->|HTTPS| GW[API Gateway]
    GW -->|gRPC| Order[Order Engine]
    Order -->|SQL| DB[(Orders Postgres)]
  end`,
  drawio: `<mxfile>
  <diagram name="Architecture">
    <mxGraphModel>
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        <mxCell id="z1" value="Production VPC" style="swimlane;" vertex="1" parent="1"/>
        <mxCell id="n1" value="Edge Ingress" vertex="1" parent="z1"/>
        <mxCell id="n2" value="Billing Service" vertex="1" parent="z1"/>
        <mxCell id="n3" value="Ledger DB" vertex="1" parent="z1"/>
        <mxCell id="e1" value="TLS" edge="1" source="n1" target="n2" parent="1"/>
        <mxCell id="e2" value="COMMIT" edge="1" source="n2" target="n3" parent="1"/>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`,
  excalidraw: JSON.stringify(
    {
      type: "excalidraw",
      elements: [
        { id: "b1", type: "rectangle" },
        { id: "t1", type: "text", containerId: "b1", text: "Prompt Input" },
        { id: "b2", type: "diamond" },
        { id: "t2", type: "text", containerId: "b2", text: "Schema Gate" },
        { id: "b3", type: "rectangle" },
        { id: "t3", type: "text", containerId: "b3", text: "Editorial SVG" },
        { id: "a1", type: "arrow", startBinding: { elementId: "b1" }, endBinding: { elementId: "b2" } },
        { id: "a2", type: "arrow", startBinding: { elementId: "b2" }, endBinding: { elementId: "b3" } },
      ],
    },
    null,
    2,
  ),
  plantuml: `@startuml
participant "Web Client" as Web
participant "Gateway" as GW
participant "Auth Service" as Auth
Web -> GW : POST /login
GW -> Auth : Verify Credentials
Auth --> GW : Signed JWT
GW --> Web : 200 OK
@enduml`,
} as const;
