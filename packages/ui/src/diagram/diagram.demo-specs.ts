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
      label: "Before",
      sublabel: "Synchronous dispatch · v1",
      nodes: [
        { id: "web", label: "Storefront", sublabel: "web:v1" },
        { id: "api", label: "Orders API", sublabel: "/orders · v1" },
        { id: "legacy", label: "Legacy Dispatcher", sublabel: "dispatcher:v1" },
        { id: "db", label: "Orders Database", sublabel: "PostgreSQL" },
      ],
      edges: [
        { from: "web", to: "api", label: "HTTPS" },
        { from: "api", to: "legacy", label: "SYNC CALL" },
        { from: "legacy", to: "db", label: "SQL" },
      ],
    },
    after: {
      label: "After",
      sublabel: "Queued fulfilment · v2",
      nodes: [
        { id: "web", label: "Storefront", sublabel: "web:v1" },
        { id: "api", label: "Orders API", sublabel: "/orders · v2" },
        { id: "queue", label: "Order Queue", sublabel: "durable · at-least-once" },
        { id: "db", label: "Orders Database", sublabel: "PostgreSQL" },
      ],
      edges: [
        { from: "web", to: "api", label: "HTTPS" },
        { from: "api", to: "queue", label: "PUBLISH", tone: "accent" },
        { from: "queue", to: "db", label: "BATCH SQL" },
      ],
    },
    changes: [
      { kind: "modified", subject: "api", detail: "Orders API v1 → v2 (returns 202)" },
      { kind: "removed", subject: "legacy", detail: "Retire synchronous legacy dispatcher" },
      { kind: "added", subject: "queue", detail: "Introduce durable order queue" },
      { kind: "rewired", subject: "api → queue", detail: "Orders API: dispatcher → queue" },
    ],
  },
  "it-current-state": {
    type: "it-current-state",
    title: "Legacy IT Landscape",
    departments: [
      { id: "collection", label: "Collection" },
      { id: "processing", label: "Processing" },
      { id: "dissemination", label: "Dissemination" },
    ],
    systems: [
      { id: "pos", label: "Point-of-Sale Exports", sublabel: "nightly · CSV", zone: "collection", layer: 0, order: 0, icon: "file" },
      { id: "ecom", label: "Online Store Export", sublabel: "orders · flat file", zone: "collection", layer: 0, order: 1, icon: "file" },
      { id: "supplier", label: "Supplier Price Lists", sublabel: "external · XLSX", zone: "collection", layer: 0, order: 2, treatment: "optional", icon: "file" },
      { id: "drive", label: "Shared Drive", sublabel: "no version control", zone: "processing", layer: 1, order: 0, treatment: "focal", icon: "file" },
      { id: "sheets", label: "Spreadsheet Handoffs", sublabel: "macros · manual reconcile", zone: "processing", layer: 1, order: 1, icon: "desktop" },
      { id: "rdbms", label: "On-prem RDBMS", sublabel: "inventory · finance", zone: "processing", layer: 1, order: 2, treatment: "store", icon: "database" },
      { id: "portal", label: "Reporting Portal", sublabel: "manual refresh", zone: "dissemination", layer: 2, order: 0, treatment: "focal", icon: "desktop" },
      { id: "email", label: "Email Report Packs", sublabel: "weekly · PDF", zone: "dissemination", layer: 2, order: 1, icon: "mail" },
      { id: "mgr", label: "Regional Managers", sublabel: "12 store regions", zone: "dissemination", layer: 2, order: 2, treatment: "optional", icon: "users" },
    ],
    links: [
      { from: "pos", to: "drive", label: "CSV", tone: "link" },
      { from: "ecom", to: "drive", label: "EXPORT", tone: "link" },
      { from: "supplier", to: "drive", label: "XLSX", tone: "link", dashed: true },
      { from: "drive", to: "sheets", label: "COPY", tone: "accent", dashed: true },
      { from: "sheets", to: "rdbms", label: "LOAD" },
      { from: "sheets", to: "portal", label: "XLSX", tone: "accent" },
      { from: "portal", to: "email", label: "PDF", tone: "link" },
      { from: "email", to: "mgr", label: "EMAIL", tone: "link", dashed: true },
    ],
    legend: [
      { label: "Data flow", tone: "link", shape: "line" },
      { label: "Pain-point", tone: "accent", shape: "line" },
      { label: "External", tone: "default", shape: "box", dashed: true },
      { label: "Bottleneck", tone: "focal", shape: "box" },
      { label: "Store", tone: "store", shape: "box" },
    ],
  },
  deployment: {
    type: "deployment",
    title: "Kubernetes Multi-Zone Deployment",
    zones: [
      { id: "edge", label: "Edge" },
      { id: "k8s", label: "Prod / us-east-1", accent: true },
      { id: "data", label: "Data" },
    ],
    nodes: [
      { id: "cdn", label: "Cloudflare", sublabel: "edge-cache · v1.2", tag: "CDN", zone: "edge", layer: 0, order: 0, treatment: "external", icon: "cloud" },
      { id: "ing", label: "nginx-ingress", sublabel: "tls:443 · v1.11", tag: "POD", zone: "k8s", layer: 1, order: 0, icon: "gateway" },
      { id: "app", label: "checkout-api", sublabel: "x3 · sidecar-otel", tag: "APP", zone: "k8s", layer: 1, order: 1, treatment: "focal", icon: "kubernetes" },
      { id: "db1", label: "rds-primary", sublabel: "postgres · 16.2", tag: "MANAGED", zone: "data", layer: 2, order: 0, treatment: "store", icon: "database" },
      { id: "db2", label: "rds-standby", sublabel: "postgres · 16.2", tag: "REPLICA", zone: "data", layer: 2, order: 1, treatment: "store", icon: "database" },
    ],
    edges: [
      { from: "cdn", to: "ing", label: "HTTPS:443", tone: "link" },
      { from: "ing", to: "app", label: "HTTP:8080", tone: "accent" },
      { from: "app", to: "db1", label: "TLS:5432", tone: "link" },
      { from: "db1", to: "db2", label: "WAL STREAM", dashed: true },
    ],
    legend: [
      { label: "Focal / primary", tone: "focal", shape: "box" },
      { label: "Infra pod", tone: "backend", shape: "box" },
      { label: "Store / standby", tone: "store", shape: "box" },
      { label: "Cross-zone", tone: "link", shape: "line" },
      { label: "Replication", tone: "default", shape: "line", dashed: true },
    ],
  },
  "high-level": {
    type: "high-level",
    title: "End-to-End Platform Stack",
    tiers: [
      { id: "sources", label: "Data Sources" },
      { id: "ingest", label: "Ingestion" },
      { id: "storage", label: "Storage & Query", accent: true },
      { id: "viz", label: "Visualization" },
    ],
    components: [
      { id: "web", label: "Web & App Events", sublabel: "JSON · telemetry", tag: "EXT", zone: "sources", layer: 0, order: 0, treatment: "external", icon: "laptop" },
      { id: "db", label: "OLTP Databases", sublabel: "CDC · SQL", tag: "EXT", zone: "sources", layer: 0, order: 1, treatment: "external", icon: "database" },
      { id: "nifi", label: "Apache NiFi", sublabel: "collect · enrich", tag: "INGEST", zone: "ingest", layer: 1, order: 0, icon: "queue" },
      { id: "trino", label: "Trino Engine", sublabel: "SQL virtualization", tag: "QUERY", zone: "storage", layer: 2, order: 0, icon: "cpu" },
      { id: "s3", label: "MinIO / S3", sublabel: "Iceberg lakehouse", tag: "STORE", zone: "storage", layer: 2, order: 1, treatment: "focal", icon: "bucket" },
      { id: "dbt", label: "Data Modeling", sublabel: "dbt · Python", tag: "MODEL", zone: "viz", layer: 3, order: 0, icon: "code" },
      { id: "dash", label: "BI Dashboards", sublabel: "Superset · reports", tag: "VIZ", zone: "viz", layer: 3, order: 1, icon: "analytics" },
    ],
    connections: [
      { from: "web", to: "nifi", label: "HTTPS", tone: "link" },
      { from: "db", to: "nifi", label: "CDC", tone: "link" },
      { from: "nifi", to: "s3", label: "PARQUET", tone: "accent" },
      { from: "trino", to: "s3", label: "READ", dashed: true },
      { from: "s3", to: "dbt", label: "TRANSFORM" },
      { from: "dbt", to: "dash", label: "PUBLISH", tone: "accent" },
    ],
    legend: [
      { label: "External source", tone: "external", shape: "box" },
      { label: "Focal lakehouse", tone: "focal", shape: "box" },
      { label: "Primary data path", tone: "accent", shape: "line" },
      { label: "Query / async", tone: "default", shape: "line", dashed: true },
    ],
  },
  "data-flow": {
    type: "data-flow",
    title: "Pipeline Data Flow & Backpressure",
    zones: [
      { id: "ingest", label: "01 Ingest" },
      { id: "transform", label: "02 Transform", accent: true },
      { id: "publish", label: "03 Publish" },
    ],
    nodes: [
      { id: "p1", label: "Capture Events", sublabel: "webhooks · 5/min", tag: "ENG", zone: "ingest", layer: 0, order: 0, icon: "webhook" },
      { id: "p2", label: "Land Records", sublabel: "batch · 3/min", tag: "ENG", zone: "ingest", layer: 0, order: 1, icon: "bucket" },
      { id: "q", label: "Clean & Model", sublabel: "cap 3/min · dbt", tag: "BOTTLENECK", zone: "transform", layer: 1, order: 0, treatment: "focal", icon: "queue" },
      { id: "metrics", label: "Curate Metrics", sublabel: "Trino SQL", tag: "SCI", zone: "transform", layer: 1, order: 1, icon: "cpu" },
      { id: "ok", label: "Publish Dashboard", sublabel: "BI workspace", tag: "ANL", zone: "publish", layer: 2, order: 0, treatment: "success", icon: "analytics" },
      { id: "dlq", label: "Deferred DLQ", sublabel: "backpressure", tag: "DLQ", zone: "publish", layer: 2, order: 1, treatment: "danger", icon: "alert" },
    ],
    flows: [
      { from: "p1", to: "q", label: "STREAM", tone: "link" },
      { from: "p2", to: "q", label: "BATCH" },
      { from: "q", to: "metrics", label: "CLEAN TABLE", tone: "accent" },
      { from: "metrics", to: "ok", label: "PUBLISH", tone: "accent" },
      { from: "q", to: "dlq", label: "OVERFLOW", tone: "danger", dashed: true },
    ],
    legend: [
      { label: "Standard handoff", tone: "default", shape: "line" },
      { label: "Focal path", tone: "accent", shape: "line" },
      { label: "Backpressure", tone: "danger", shape: "line", dashed: true },
      { label: "Published output", tone: "success", shape: "box" },
    ],
  },
  "dp-integration": {
    type: "dp-integration",
    title: "Data Platform Integration",
    sources: [
      { id: "crm", label: "CRM Sync", sublabel: "Salesforce · hourly", icon: "cloud" },
      { id: "pg", label: "POS Exports", sublabel: "OLTP Postgres", icon: "database" },
      { id: "evt", label: "Event Stream", sublabel: "Kafka · real-time", icon: "queue" },
    ],
    core: [
      { id: "orch", label: "Orchestrator", sublabel: "Airflow · Dagster", icon: "queue", treatment: "backend" },
      { id: "lake", label: "Object Storage", sublabel: "Iceberg Lakehouse", icon: "bucket", treatment: "focal" },
      { id: "qry", label: "Query Engine", sublabel: "Trino · federated SQL", icon: "server", treatment: "backend" },
    ],
    consumers: [
      { id: "bi", label: "BI Dashboards", sublabel: "Superset · Looker", icon: "analytics" },
      { id: "nb", label: "Notebooks", sublabel: "Python · ML lab", icon: "code" },
      { id: "api", label: "Partner API", sublabel: "scoped data products", icon: "api" },
    ],
    edges: [
      { from: "crm", to: "orch", label: "API" },
      { from: "pg", to: "lake", label: "CDC", tone: "link" },
      { from: "evt", to: "lake", label: "STREAM", tone: "accent" },
      { from: "orch", to: "lake", label: "TRIGGER", dashed: true },
      { from: "lake", to: "qry", label: "ICEBERG" },
      { from: "qry", to: "bi", label: "JDBC" },
      { from: "lake", to: "nb", label: "PARQUET", tone: "accent" },
      { from: "qry", to: "api", label: "REST", tone: "link" },
    ],
    legend: [
      { label: "Source / Consumer", tone: "default", shape: "box" },
      { label: "Focal Lakehouse", tone: "focal", shape: "box" },
      { label: "Batch / SQL", tone: "default", shape: "line" },
      { label: "Streaming / Parquet", tone: "accent", shape: "line" },
    ],
  },
  medallion: {
    type: "medallion",
    title: "Medallion Lakehouse Tiers",
    tiers: [
      {
        id: "bronze",
        label: "Raw",
        policy: "append-only",
        tables: [
          { id: "b1", label: "raw_clicks", sublabel: "JSON · NiFi" },
          { id: "b2", label: "raw_orders", sublabel: "Parquet · CDC" },
        ],
      },
      {
        id: "silver",
        label: "Staging",
        policy: "deduped",
        tables: [
          { id: "s1", label: "clean_sessions", sublabel: "Iceberg · masked" },
          { id: "s2", label: "conformed_orders", sublabel: "Iceberg · typed" },
        ],
      },
      {
        id: "gold",
        label: "Aggregated",
        policy: "sla 99.9%",
        tables: [
          { id: "g1", label: "daily_kpis", sublabel: "analytics mart", focal: true },
          { id: "g2", label: "cohort_ltv", sublabel: "BI · ML features" },
        ],
      },
      {
        id: "archive",
        label: "Archive",
        policy: "7yr cold",
        tables: [{ id: "a1", label: "cold_snapshots", sublabel: "S3 Glacier" }],
      },
    ],
    edges: [
      { from: "b1", to: "s1", label: "MASK + CLEAN" },
      { from: "b2", to: "s2", label: "DEDUPE" },
      { from: "s1", to: "g1", label: "AGGREGATE", tone: "accent" },
      { from: "s2", to: "g2", label: "JOIN" },
      { from: "g1", to: "a1", label: "LIFECYCLE", dashed: true },
    ],
    legend: [
      { label: "Raw store", tone: "store", shape: "box" },
      { label: "Conformed table", tone: "backend", shape: "box" },
      { label: "Focal gold mart", tone: "focal", shape: "box" },
      { label: "Critical aggregate", tone: "accent", shape: "line" },
      { label: "Retention lifecycle", tone: "default", shape: "line", dashed: true },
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
      { id: "reusable", label: "Across projects?", kind: "decision" },
      { id: "note", label: "Project note", sublabel: "project-scoped", kind: "end", treatment: "default" },
      { id: "skill", label: "Write a skill", sublabel: "reusable + assets", kind: "end", treatment: "focal" },
    ],
    edges: [
      { from: "start", to: "manual" },
      { from: "manual", to: "repeat" },
      { from: "repeat", to: "oneoff", label: "NO" },
      { from: "repeat", to: "reusable", label: "YES", tone: "accent" },
      { from: "reusable", to: "note", label: "NO" },
      { from: "reusable", to: "skill", label: "YES", tone: "accent" },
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
      { from: "review", to: "draft", event: "REJECT · REVISE", dashed: true },
      { from: "review", to: "published", event: "APPROVE", focal: true },
      { from: "published", to: "archived", event: "EXPIRE" },
    ],
    legend: [
      { label: "Initial / terminal", tone: "default", shape: "dot" },
      { label: "Active state", tone: "focal", shape: "box" },
      { label: "Approval path", tone: "accent", shape: "line" },
      { label: "Revision guard", tone: "default", shape: "line", dashed: true },
    ],
  },
  swimlane: {
    type: "swimlane",
    title: "Editorial Publishing Handoffs",
    lanes: [
      { id: "author", label: "Author", role: "Content" },
      { id: "reviewer", label: "Reviewer", role: "Fact-check" },
      { id: "editor", label: "Editor", role: "Style & Sign-off" },
      { id: "cicd", label: "CI / CD", role: "Release" },
    ],
    steps: [
      { id: "s1", lane: "author", col: 0, label: "Draft MDX", sublabel: "src/content/..." },
      { id: "s2", lane: "author", col: 1, label: "Open PR", sublabel: "gh pr create" },
      { id: "s3", lane: "reviewer", col: 1, label: "Review Content", sublabel: "fact check · voice" },
      { id: "s4", lane: "editor", col: 1, label: "Polish Copy", sublabel: "style · line edits" },
      { id: "s5", lane: "editor", col: 2, label: "Approve Merge", sublabel: "squash · main" },
      { id: "s6", lane: "cicd", col: 2, label: "Build & Deploy", sublabel: "Cloudflare Pages", focal: true },
    ],
    handoffs: [
      { from: "s1", to: "s2" },
      { from: "s2", to: "s3", label: "HANDOFF" },
      { from: "s3", to: "s4", label: "REVISE", dashed: true },
      { from: "s4", to: "s5" },
      { from: "s5", to: "s6", label: "DEPLOY", tone: "accent" },
    ],
    legend: [
      { label: "Step", tone: "default", shape: "box" },
      { label: "Focal outcome", tone: "focal", shape: "box" },
      { label: "Revision loop", tone: "default", shape: "line", dashed: true },
      { label: "Critical handoff", tone: "accent", shape: "line" },
    ],
  },
  process: {
    type: "process",
    title: "Release Stage Framework",
    stages: [
      { id: "s1", label: "RFC", actor: "Tech Lead", slots: { Input: "Problem brief", Governance: "Design review", Output: "Approved ADR", Gate: "Peer sign-off" } },
      { id: "s2", label: "Build", actor: "Feature Team", focal: true, slots: { Input: "Approved ADR", Governance: "CI + Geometry Guard", Output: "Canary build", Gate: "100% tests pass" } },
      { id: "s3", label: "Verify", actor: "QA / Security", slots: { Input: "Canary build", Governance: "A11y + Load audit", Output: "Release candidate", Gate: "Zero P0/P1" } },
      { id: "s4", label: "Ship", actor: "Release Eng", slots: { Input: "Release candidate", Governance: "Error budget check", Output: "GA rollout", Gate: "SLO green" } },
    ],
  },
  "procedure-chart": {
    type: "procedure-chart",
    title: "Vendor Onboarding Procedure",
    steps: [
      { id: "1", actor: "Requester", symbol: "operation", label: "Submit intake dossier", detail: "Form V-101 · scope & budget" },
      { id: "2", actor: "Procurement", symbol: "transport", label: "Route to Security team", detail: "Ticket handoff · SLA 24h" },
      { id: "3", actor: "SecOps", symbol: "inspection", label: "SOC2 & DPA audit", detail: "Mandatory compliance gate" },
      { id: "4", actor: "Legal", symbol: "delay", label: "Await counter-signature", detail: "Avg 3 business days" },
      { id: "5", actor: "Finance", symbol: "storage", label: "Archive signed MSA", detail: "ERP Vendor Vault · 7yr" },
    ],
    legend: [
      { label: "Operation (○)", tone: "default", shape: "dot" },
      { label: "Transport (→)", tone: "link", shape: "line" },
      { label: "Inspection (□)", tone: "focal", shape: "box" },
      { label: "Delay (D) / Storage (▽)", tone: "default", shape: "box" },
    ],
  },
  "event-modeling": {
    type: "event-modeling",
    title: "Review Workflow Event Modeling",
    stages: ["01 Submit", "02 Publish", "03 Close"],
    items: [
      { id: "u1", stage: 0, kind: "ui", label: "Submission Form" },
      { id: "c1", stage: 0, kind: "command", label: "SubmitFinding", sublabel: "CMD-01" },
      { id: "e1", stage: 0, kind: "event", label: "FindingSubmitted", sublabel: "EVT-01" },
      { id: "r1", stage: 0, kind: "read-model", label: "Open Findings", sublabel: "VIEW-01" },
      { id: "c2", stage: 1, kind: "command", label: "PublishReview", sublabel: "CMD-02" },
      { id: "e2", stage: 1, kind: "event", label: "ReviewPublished", sublabel: "EVT-02" },
      { id: "r2", stage: 1, kind: "read-model", label: "Published Reviews", sublabel: "VIEW-02" },
      { id: "c3", stage: 2, kind: "command", label: "CloseCase", sublabel: "CMD-03" },
      { id: "e3", stage: 2, kind: "event", label: "CaseClosed", sublabel: "EVT-03" },
      { id: "r3", stage: 2, kind: "read-model", label: "Closed Cases", sublabel: "VIEW-03" },
    ],
    links: [
      { from: "u1", to: "c1" },
      { from: "c1", to: "e1", tone: "accent" },
      { from: "e1", to: "r1" },
      { from: "e1", to: "c2", dashed: true },
      { from: "c2", to: "e2", tone: "accent" },
      { from: "e2", to: "r2" },
      { from: "e2", to: "c3", dashed: true },
      { from: "c3", to: "e3", tone: "accent" },
      { from: "e3", to: "r3" },
    ],
  },
  "dependency-graph": {
    type: "dependency-graph",
    title: "Workspace Package Dependencies",
    mode: "arc",
    nodes: [
      { id: "tokens", label: "@hulianui/tokens", sublabel: "0 in · 3 out" },
      { id: "utils", label: "@hulianui/utils", sublabel: "1 in · 2 out" },
      { id: "guard", label: "@hulianui/guard", sublabel: "1 in · 1 out" },
      { id: "ui", label: "@hulianui/ui", sublabel: "2 in · 2 out", treatment: "focal" },
      { id: "diagram", label: "ui/diagram", sublabel: "2 in · 1 out" },
      { id: "www", label: "apps/www", sublabel: "3 in · 0 out" },
    ],
    edges: [
      { from: "tokens", to: "utils" },
      { from: "tokens", to: "ui" },
      { from: "tokens", to: "diagram" },
      { from: "utils", to: "ui" },
      { from: "guard", to: "www" },
      { from: "ui", to: "diagram", tone: "accent" },
      { from: "ui", to: "www" },
      { from: "diagram", to: "www", tone: "accent" },
    ],
    legend: [
      { label: "Standard dependency", tone: "link", shape: "line" },
      { label: "Focal / critical edge", tone: "accent", shape: "line" },
      { label: "Core hub package", tone: "focal", shape: "dot" },
    ],
  },
  "schedule-network": {
    type: "schedule-network",
    title: "Launch Critical Path Network",
    tasks: [
      { id: "A", label: "A: Scope", duration: 2 },
      { id: "B", label: "B: Build Core", duration: 4, dependsOn: ["A"] },
      { id: "C", label: "C: Prepare Docs", duration: 2, dependsOn: ["A"] },
      { id: "D", label: "D: Integrate", duration: 2, dependsOn: ["B", "C"] },
      { id: "E", label: "E: Release", duration: 1, dependsOn: ["D"] },
    ],
    legend: [
      { label: "Critical path (Float = 0)", tone: "focal", shape: "box" },
      { label: "Non-critical (with float)", tone: "default", shape: "box" },
      { label: "Critical dependency", tone: "accent", shape: "line" },
    ],
  },
  sbgn: {
    type: "sbgn",
    title: "Glycolysis Pathway (SBGN)",
    nodes: [
      { id: "glc", label: "Glucose", kind: "simple-chemical", compartment: "Cytosol" },
      { id: "atp", label: "ATP", kind: "simple-chemical", compartment: "Cytosol" },
      { id: "hk", label: "Hexokinase", kind: "process", compartment: "Cytosol" },
      { id: "g6p", label: "Glucose-6-P", kind: "simple-chemical", compartment: "Cytosol" },
      { id: "pfk", label: "PFK-1", kind: "process", compartment: "Cytosol" },
      { id: "fbp", label: "Fructose-1,6-BP", kind: "simple-chemical", compartment: "Cytosol" },
    ],
    arcs: [
      { from: "glc", to: "hk", role: "consumption" },
      { from: "atp", to: "hk", role: "catalysis" },
      { from: "hk", to: "g6p", role: "production" },
      { from: "g6p", to: "pfk", role: "consumption" },
      { from: "pfk", to: "fbp", role: "production" },
    ],
    legend: [
      { label: "Simple chemical", tone: "default", shape: "box" },
      { label: "Process node", tone: "focal", shape: "box" },
      { label: "Consumption / Production", tone: "default", shape: "line" },
      { label: "Catalysis", tone: "link", shape: "line", dashed: true },
    ],
  },
  tree: {
    type: "tree",
    title: "Traceable Block Decomposition",
    root: {
      id: "r",
      label: "Design System",
      sublabel: "root · monorepo",
      codeId: "ROOT",
      treatment: "focal",
      children: [
        {
          id: "t",
          label: "Design Tokens",
          sublabel: "OKLCH · typography",
          codeId: "CAT-1",
          children: [
            { id: "t1", label: "Color Scales", sublabel: "light · dark" },
            { id: "t2", label: "Motion Curves", sublabel: "spring · ease" },
          ],
        },
        {
          id: "u",
          label: "UI Primitives",
          sublabel: "Base UI · Tailwind",
          codeId: "CAT-2",
          children: [
            { id: "u1", label: "Form Controls", sublabel: "input · select" },
            { id: "u2", label: "Data Display", sublabel: "table · tree" },
          ],
        },
        {
          id: "d",
          label: "Editorial Diagrams",
          sublabel: "54 SVG types",
          codeId: "CAT-3",
          children: [
            { id: "d1", label: "Auto Router", sublabel: "4px orthogonal" },
            { id: "d2", label: "Importers", sublabel: "mermaid · drawio" },
          ],
        },
      ],
    },
    legend: [
      { label: "Root · focal", tone: "focal", shape: "box" },
      { label: "Category branch", tone: "backend", shape: "box" },
      { label: "Leaf module", tone: "default", shape: "box" },
    ],
  },
  "org-chart": {
    type: "org-chart",
    title: "Agent Orchestration Org Chart",
    root: {
      id: "coord",
      name: "Athena",
      role: "Front-door Coordinator",
      team: "CORE",
      focal: true,
      reports: [
        {
          id: "arch",
          name: "Growth Pod",
          role: "SEO · Analytics",
          team: "POD",
          reports: [
            { id: "s1", name: "Media Buyer", role: "Google · Meta", team: "SPEC" },
            { id: "s2", name: "Analyst", role: "Funnels · Cohort", team: "SPEC" },
          ],
        },
        {
          id: "impl",
          name: "Engineering Pod",
          role: "TSX · Geometry",
          team: "POD",
          reports: [
            { id: "s3", name: "Architect", role: "Spec · Review", team: "SPEC" },
            { id: "s4", name: "Builder", role: "Components · CI", team: "SPEC" },
          ],
        },
        {
          id: "qa",
          name: "Quality Pod",
          role: "Browser · A11y",
          team: "POD",
          reports: [
            { id: "s5", name: "Verifier", role: "Playwright Diff", team: "SPEC" },
            { id: "s6", name: "Doc Steward", role: "Bilingual i18n", team: "SPEC" },
          ],
        },
      ],
    },
    legend: [
      { label: "Front door", tone: "focal", shape: "box" },
      { label: "Pod / owner", tone: "backend", shape: "box" },
      { label: "Specialist agent", tone: "default", shape: "box" },
    ],
  },
  nested: {
    type: "nested",
    title: "Runtime Isolation & Scope Inheritance",
    root: {
      id: "org",
      label: "Organization Root",
      sublabel: "global policies",
      children: [
        { id: "dmz", label: "Edge DMZ", sublabel: "WAF · CDN public" },
        {
          id: "vpc",
          label: "Production Cloud VPC",
          sublabel: "account:9012 · private",
          children: [
            { id: "obs", label: "Observability", sublabel: "logs · traces" },
            {
              id: "app",
              label: "Core Workload Namespace",
              sublabel: "inherits every policy above",
              accent: true,
              children: [
                { id: "api", label: "API Pods", sublabel: "mTLS" },
                { id: "db", label: "Ledger DB", sublabel: "RLS" },
              ],
            },
          ],
        },
      ],
    },
  },
  "layer-stack": {
    type: "layer-stack",
    title: "AI Agent Stack & Compensating Controls",
    layers: [
      { id: "l5", label: "UI Surface", sublabel: "chat · editor · canvas", items: ["Streaming UI", "Diff Review"], residualRisk: "Prompt spoof" },
      { id: "l4", label: "Agent Harness", sublabel: "tools · memory · loop", focal: true, items: ["Tool Sandbox", "RBAC Gate", "Audit Log"], residualRisk: "Tool misuse" },
      { id: "l3", label: "Prompt Layer", sublabel: "system · few-shot · caching", items: ["System Rules", "Context Budget"], residualRisk: "Injection" },
      { id: "l2", label: "SDK / Client", sublabel: "auth · retries · streaming", items: ["TLS 1.3", "Rate Limit"], residualRisk: "Token leak" },
      { id: "l1", label: "Model Weights", sublabel: "opus · sonnet · haiku", items: ["Inference", "Safety Eval"], residualRisk: "Hallucination" },
    ],
  },
  er: {
    type: "er",
    title: "Editorial Publishing ER Model",
    entities: [
      {
        id: "author",
        name: "Author",
        stereotype: "entity",
        fields: [
          { name: "id", type: "uuid", key: "PK" },
          { name: "handle", type: "text", key: "UK" },
          { name: "name", type: "text" },
          { name: "bio", type: "text" },
        ],
      },
      {
        id: "article",
        name: "Article",
        stereotype: "aggregate root",
        focal: true,
        fields: [
          { name: "id", type: "uuid", key: "PK" },
          { name: "title", type: "text" },
          { name: "slug", type: "text", key: "UK" },
          { name: "author_id", type: "uuid", key: "FK" },
          { name: "status", type: "enum" },
          { name: "published_at", type: "timestamp" },
        ],
      },
      {
        id: "tag",
        name: "Tag",
        stereotype: "entity",
        fields: [
          { name: "id", type: "uuid", key: "PK" },
          { name: "slug", type: "text", key: "UK" },
          { name: "name", type: "text" },
        ],
      },
      {
        id: "article_tag",
        name: "ArticleTag",
        stereotype: "join table",
        fields: [
          { name: "article_id", type: "uuid", key: "FK" },
          { name: "tag_id", type: "uuid", key: "FK" },
        ],
      },
    ],
    relations: [
      { from: "author", to: "article", cardinality: "1:N", label: "writes" },
      { from: "article", to: "article_tag", cardinality: "1:N", label: "tagged" },
      { from: "tag", to: "article_tag", cardinality: "1:N" },
    ],
    legend: [
      { label: "Aggregate root", tone: "focal", shape: "box" },
      { label: "Entity / join table", tone: "default", shape: "box" },
      { label: "Relationship (1:N)", tone: "default", shape: "line" },
    ],
  },
  "database-schema": {
    type: "database-schema",
    title: "Physical Orders Schema",
    entities: [
      {
        id: "customers",
        name: "public.customers",
        stereotype: "table",
        fields: [
          { name: "id", type: "uuid", key: "PK" },
          { name: "email", type: "text", key: "UK" },
          { name: "created_at", type: "timestamptz" },
        ],
      },
      {
        id: "orders",
        name: "public.orders",
        stereotype: "table",
        focal: true,
        fields: [
          { name: "id", type: "uuid", key: "PK" },
          { name: "customer_id", type: "uuid", key: "FK" },
          { name: "status", type: "text", key: "IDX" },
          { name: "total_cents", type: "integer" },
          { name: "placed_at", type: "timestamptz" },
        ],
      },
      {
        id: "items",
        name: "public.order_items",
        stereotype: "table",
        fields: [
          { name: "id", type: "uuid", key: "PK" },
          { name: "order_id", type: "uuid", key: "FK" },
          { name: "product_id", type: "uuid", key: "FK" },
          { name: "qty", type: "integer" },
          { name: "unit_price", type: "numeric(12,2)" },
        ],
      },
      {
        id: "products",
        name: "public.products",
        stereotype: "table",
        fields: [
          { name: "id", type: "uuid", key: "PK" },
          { name: "sku", type: "varchar(64)", key: "UK" },
          { name: "price", type: "numeric(12,2)" },
        ],
      },
    ],
    relations: [
      { from: "customers", to: "orders", cardinality: "1:N", label: "RESTRICT" },
      { from: "orders", to: "items", cardinality: "1:N", label: "CASCADE" },
      { from: "products", to: "items", cardinality: "1:N" },
    ],
  },
  "uml-class": {
    type: "uml-class",
    title: "Payment Domain UML Class",
    entities: [
      {
        id: "svc",
        name: "PaymentService",
        fields: [{ name: "- gateway", type: "PaymentMethod" }],
        methods: ["+ charge(order): Receipt"],
      },
      {
        id: "iface",
        name: "PaymentMethod",
        stereotype: "<<interface>>",
        focal: true,
        fields: [{ name: "+ currency", type: "ISO4217" }],
        methods: ["+ authorize(amount): Auth", "+ capture(id): void"],
      },
      {
        id: "card",
        name: "CardPayment",
        fields: [
          { name: "- last4", type: "string" },
          { name: "- expMonth", type: "number" },
        ],
        methods: ["+ authorize(amount): Auth"],
      },
      {
        id: "bank",
        name: "BankTransfer",
        fields: [
          { name: "- iban", type: "string" },
          { name: "- routing", type: "string" },
        ],
        methods: ["+ authorize(amount): Auth"],
      },
    ],
    relations: [
      { from: "svc", to: "iface", label: "uses" },
      { from: "card", to: "iface", label: "implements", dashed: true },
      { from: "bank", to: "iface", label: "implements", dashed: true },
    ],
  },
  "git-graph": {
    type: "git-graph",
    title: "Release & Hotfix Branch Model",
    branches: ["main", "release/1.0", "feat/diagrams", "hotfix/a11y"],
    commits: [
      { id: "c1", branch: "main", message: "v1.0.0", tag: "v1.0" },
      { id: "c2", branch: "feat/diagrams", message: "core svg", parents: ["c1"] },
      { id: "c3", branch: "release/1.0", message: "cut branch", parents: ["c1"] },
      { id: "c4", branch: "hotfix/a11y", message: "fix aria", parents: ["c3"] },
      { id: "c5", branch: "release/1.0", message: "patch", parents: ["c3", "c4"], tag: "v1.0.1" },
      { id: "c6", branch: "main", message: "backport", parents: ["c1", "c5"] },
      { id: "c7", branch: "main", message: "release", parents: ["c6", "c2"], tag: "v1.1", focal: true },
    ],
    legend: [
      { label: "Commit", tone: "default", shape: "dot" },
      { label: "Release tag", tone: "focal", shape: "dot" },
      { label: "Branch / merge", tone: "default", shape: "line" },
    ],
  },
  quadrant: {
    type: "quadrant",
    title: "Engineering Roadmap Quadrant",
    xAxisLabel: ["Low Effort", "High Effort"],
    yAxisLabel: ["Low Impact", "High Impact"],
    quadrantLabels: ["Do First", "Major Projects", "Quick Wins", "Avoid"],
    points: [
      { id: "1", label: "Schematic skill v4", x: 18, y: 84, focal: true },
      { id: "2", label: "Update changelog", x: 30, y: 66 },
      { id: "3", label: "Design v4 refresh", x: 64, y: 86 },
      { id: "4", label: "New publication", x: 78, y: 70 },
      { id: "5", label: "Fix footer link", x: 24, y: 40 },
      { id: "6", label: "Update OG tags", x: 34, y: 20 },
      { id: "7", label: "Port to Nuxt", x: 66, y: 38 },
      { id: "8", label: "Rewrite build pipeline", x: 72, y: 18 },
    ],
    legend: [
      { label: "Start tomorrow (focal)", tone: "focal", shape: "dot" },
      { label: "Candidate project", tone: "default", shape: "dot" },
    ],
  },
  "wardley-map": {
    type: "wardley-map",
    title: "AI Platform Wardley Map",
    nodes: [
      { id: "flow", label: "Answer in flow of work", visibility: 92, evolution: 42 },
      { id: "chat", label: "Chat UI", visibility: 84, evolution: 62 },
      { id: "eval", label: "Eval harness", visibility: 72, evolution: 14 },
      { id: "agent", label: "Agent orchestration", visibility: 72, evolution: 38, evolveTo: 56, focal: true },
      { id: "vec", label: "Vector store", visibility: 56, evolution: 58 },
      { id: "llm", label: "LLM API", visibility: 46, evolution: 68 },
      { id: "gpu", label: "GPU compute", visibility: 32, evolution: 82 },
      { id: "s3", label: "Object storage", visibility: 18, evolution: 88 },
    ],
    links: [
      { from: "flow", to: "chat" },
      { from: "flow", to: "agent" },
      { from: "chat", to: "agent" },
      { from: "eval", to: "agent" },
      { from: "agent", to: "vec" },
      { from: "agent", to: "llm" },
      { from: "vec", to: "s3" },
      { from: "llm", to: "gpu" },
      { from: "gpu", to: "s3" },
    ],
    legend: [
      { label: "Component", tone: "default", shape: "dot" },
      { label: "Dependency", tone: "default", shape: "line" },
      { label: "Evolving capability", tone: "accent", shape: "line", dashed: true },
    ],
  },
  "user-journey": {
    type: "user-journey",
    title: "SaaS Activation User Journey",
    persona: "Team Lead",
    stages: [
      { id: "1", stage: "Sign up", action: "Create workspace", sentiment: 1 },
      { id: "2", stage: "First run", action: "Import first dataset", sentiment: 0 },
      { id: "3", stage: "Invite team", action: "Add 3 teammates", sentiment: 2 },
      { id: "4", stage: "Hit the limit", action: "Export blocked mid-report", sentiment: -2, painPoint: "No warning at 80%" },
      { id: "5", stage: "Upgrade", action: "Pick annual plan", sentiment: 1 },
    ],
    legend: [
      { label: "Sentiment curve", tone: "link", shape: "line" },
      { label: "Pain-point trough", tone: "danger", shape: "dot" },
    ],
  },
  "service-blueprint": {
    type: "service-blueprint",
    title: "SaaS Upgrade Service Blueprint",
    columns: [
      { id: "1", stage: "Sign up", customer: "Create account", frontstage: "Welcome screen", backstage: "CRM write", support: "Email service" },
      { id: "2", stage: "Activate", customer: "Use product", frontstage: "In-app nudge", backstage: "Usage meter", support: "Analytics" },
      { id: "3", stage: "Hit limit", customer: "Read limit banner", frontstage: "Pay modal", backstage: "Quota guard", support: "Card processor", focal: true },
      { id: "4", stage: "Upgrade", customer: "Enter card", frontstage: "Checkout", backstage: "Tax calc", support: "Ledger" },
      { id: "5", stage: "First invoice", customer: "Read bill", frontstage: "Receipt", backstage: "PDF generator", support: "GL sync" },
    ],
  },
  "story-map": {
    type: "story-map",
    title: "Analytics Workspace Story Map",
    releaseNames: ["MVP v1.0", "Release 2", "Later"],
    backbone: [
      { id: "b1", activity: "Find the data", releases: [["Keyword search", "Recent tables"], ["Saved filters"], ["Natural-language query"]] },
      { id: "b2", activity: "Build report", releases: [["Table + one chart"], ["Multi-tab layouts"], ["Live SQL blocks"]] },
      { id: "b3", activity: "Share it", releases: [["Public link"], ["Scheduled email"], ["Slack digest"]] },
      { id: "b4", activity: "Trust it", releases: [["Last-updated stamp"], ["Row-level perms"], ["Anomaly alerting"]] },
    ],
  },
  "dp-security-matrix": {
    type: "dp-security-matrix",
    title: "Data Platform RBAC Matrix",
    roles: ["Data Engineer", "Data Scientist", "BI Analyst", "Admin", "External Partner"],
    components: ["Object Storage", "Query Engine", "Notebooks", "BI Tool", "Orchestrator"],
    matrix: [
      ["WRITE", "READ", "NONE", "ADMIN", "NONE"],
      ["WRITE", "READ", "READ", "ADMIN", "READ"],
      ["WRITE", "WRITE", "NONE", "ADMIN", "NONE"],
      ["WRITE", "READ", "WRITE", "ADMIN", "READ"],
      ["WRITE", "READ", "NONE", "ADMIN", "DENY"],
    ],
  },
  "requirement-traceability": {
    type: "requirement-traceability",
    title: "Compliance Traceability Matrix",
    requirements: [
      { id: "REQ-01", label: "Retain decision source" },
      { id: "REQ-02", label: "Show missing evidence" },
      { id: "REQ-03", label: "Export trace IDs" },
    ],
    designs: [
      { id: "DES-01", label: "Decision record" },
      { id: "DES-02", label: "Coverage report" },
      { id: "DES-03", label: "Trace export" },
    ],
    tests: [
      { id: "TST-01", label: "Source link check" },
      { id: "TST-02", label: "Gap display check" },
    ],
    reqToDesign: [
      { from: "REQ-01", to: "DES-01" },
      { from: "REQ-02", to: "DES-02" },
      { from: "REQ-03", to: "DES-03" },
    ],
    designToTest: [
      { from: "DES-01", to: "TST-01" },
      { from: "DES-02", to: "TST-02" },
    ],
  },
  bar: {
    type: "bar",
    title: "Sprint Velocity Across 8 Sprints",
    data: [
      { label: "S1", value: 72 },
      { label: "S2", value: 88 },
      { label: "S3", value: 96 },
      { label: "S4", value: 78 },
      { label: "S5", value: 112, focal: true },
      { label: "S6", value: 102 },
      { label: "S7", value: 86 },
      { label: "S8", value: 94 },
    ],
    legend: [
      { label: "Sprint 5 · record high", tone: "focal", shape: "box" },
      { label: "Other sprints", tone: "default", shape: "box" },
    ],
  },
  line: {
    type: "line",
    title: "Weekly Organic vs Channel Traffic",
    labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    series: [
      { id: "org", label: "Organic · focal", values: [120, 148, 162, 185, 178, 204, 222, 238], focal: true },
      { id: "dir", label: "Direct", values: [92, 98, 105, 108, 114, 118, 122, 126] },
      { id: "ref", label: "Referral", values: [48, 54, 60, 58, 66, 72, 78, 84] },
    ],
    legend: [
      { label: "Organic (focal)", tone: "focal", shape: "line" },
      { label: "Direct / Referral", tone: "default", shape: "line" },
    ],
  },
  radar: {
    type: "radar",
    title: "Object Store Evaluation Radar",
    axes: ["Small-File I/O", "Large Reads", "Throughput", "Simplicity", "Iceberg Fit"],
    series: [
      { id: "minio", label: "MinIO · focal", values: [94, 88, 92, 96, 95], focal: true },
      { id: "s3", label: "Amazon S3", values: [76, 95, 86, 82, 92] },
      { id: "ceph", label: "Ceph", values: [68, 84, 78, 54, 74] },
    ],
  },
  waterfall: {
    type: "waterfall",
    title: "FY26 Infrastructure Cost Bridge ($K)",
    unit: "K",
    steps: [
      { label: "FY25 Base", delta: 248, kind: "total" },
      { label: "Headcount", delta: 64 },
      { label: "Reserved Inst.", delta: -28 },
      { label: "ML Workloads", delta: 22 },
      { label: "Storage Tiering", delta: -52 },
      { label: "FY26 Plan", delta: 254, kind: "total" },
    ],
    legend: [
      { label: "Start / end total", tone: "default", shape: "box" },
      { label: "Cost added", tone: "success", shape: "box" },
      { label: "Cost saved", tone: "focal", shape: "box" },
    ],
  },
  scatter: {
    type: "scatter",
    title: "Deploy Frequency vs Lead Time",
    variantMode: "bubble",
    xLabel: "Deploys per Week",
    yLabel: "Lead Time (Hours)",
    points: [
      { id: "1", label: "Legacy", x: 3, y: 21, size: 16 },
      { id: "2", x: 5, y: 18, size: 14 },
      { id: "3", x: 7, y: 15, size: 16 },
      { id: "4", x: 9, y: 11, size: 18 },
      { id: "5", x: 11, y: 9, size: 15 },
      { id: "6", x: 13, y: 7, size: 18 },
      { id: "7", x: 15, y: 5, size: 16 },
      { id: "8", label: "Platform · focal", x: 18, y: 3, size: 22, focal: true },
      { id: "9", x: 20, y: 2, size: 16 },
    ],
    legend: [
      { label: "Platform team · best performer", tone: "focal", shape: "dot" },
      { label: "Engineering teams", tone: "default", shape: "dot" },
    ],
  },
  polar: {
    type: "polar",
    title: "Daily Workload Profile (% of Peak)",
    data: [
      { label: "00–03", value: 22 },
      { label: "03–06", value: 18 },
      { label: "06–09", value: 44 },
      { label: "09–12", value: 76 },
      { label: "12–15", value: 100, focal: true },
      { label: "15–18", value: 82 },
      { label: "18–21", value: 58 },
      { label: "21–24", value: 34 },
    ],
  },
  "unit-grid": {
    type: "unit-grid",
    title: "Release Gate Checklist Coverage (64%)",
    segments: [
      { label: "Completed Checks", count: 64, focal: true },
      { label: "Manual Sign-off", count: 14 },
      { label: "Remaining", count: 22 },
    ],
  },
  venn: {
    type: "venn",
    title: "Product Sweet Spot Intersection",
    sets: [
      { id: "a", label: "Desirable" },
      { id: "b", label: "Viable", focal: true },
      { id: "c", label: "Feasible" },
    ],
    intersectionLabel: "Shippable",
  },
  loop: {
    type: "loop",
    title: "Compounding Knowledge Flywheel",
    hubLabel: "Shared Memory",
    hubSublabel: "one vault · every loop",
    steps: [
      { id: "1", label: "Capture", sublabel: "signals · notes" },
      { id: "2", label: "Research", sublabel: "evidence · context" },
      { id: "3", label: "Decide", sublabel: "focal · tradeoffs", focal: true },
      { id: "4", label: "Act", sublabel: "ship changes" },
      { id: "5", label: "Measure", sublabel: "outcomes · telemetry" },
      { id: "6", label: "Learn", sublabel: "update playbook" },
    ],
  },
  fishbone: {
    type: "fishbone",
    title: "Checkout p99 Latency Root-Cause",
    effect: "Checkout p99 4x Spike",
    categories: [
      { id: "1", label: "People", causes: ["On-call handoff gap", "Missing runbook", "Manual rollback"] },
      { id: "2", label: "Observability", causes: ["No p99 alert", "Unindexed spans", "Log sampling 1%"] },
      { id: "3", label: "Runtime", causes: ["GC pauses", "Pool exhausted", "Retry storm"] },
      { id: "4", label: "Data", causes: ["Missing index", "Table lock", "Cold cache"], focal: true },
      { id: "5", label: "Deploy", causes: ["Config drift", "Canary skipped", "Bad feature flag"] },
      { id: "6", label: "Network", causes: ["Cross-AZ hop", "TLS handshake", "DNS TTL"] },
    ],
    legend: [
      { label: "Category rib", tone: "default", shape: "box" },
      { label: "Primary root cause", tone: "focal", shape: "box" },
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
      { label: "TTL", bits: 8 },
      { label: "PROTO", bits: 8 },
      { label: "HEADER CHECKSUM", bits: 16 },
      { label: "SOURCE ADDRESS", bits: 32 },
    ],
  },
  heatmap: {
    type: "heatmap",
    title: "CI Failure Rate by Service & Sprint (%)",
    rows: ["auth", "payments", "api-gateway", "billing", "notifications"],
    columns: ["S1", "S2", "S3", "S4", "S5", "S6"],
    values: [
      [4, 2, 3, 2, 3, 2],
      [2, 4, 6, 47, 5, 3],
      [3, 3, 4, 2, 1, 2],
      [5, 7, 6, 5, 4, 3],
      [1, 2, 2, 1, 2, 1],
    ],
  },
  treemap: {
    type: "treemap",
    title: "Storage Footprint Breakdown (TB)",
    items: [
      { id: "1", label: "Analytics Parquet", value: 48, focal: true },
      { id: "2", label: "Audit Logs", value: 24 },
      { id: "3", label: "Media Assets", value: 18 },
      { id: "4", label: "Search Indexes", value: 10 },
      { id: "5", label: "Backups", value: 8 },
      { id: "6", label: "Temp Cache", value: 4 },
    ],
  },
  pyramid: {
    type: "pyramid",
    title: "Content Authority Pyramid",
    variantMode: "pyramid",
    stages: [
      { label: "Flagship Book", value: 1, note: "every 3–5 yrs", focal: true },
      { label: "Long-form Guides", value: 4, note: "~4 / yr" },
      { label: "Technical Essays", value: 48, note: "~48 / yr" },
      { label: "Short Notes & Posts", value: 240, note: "~240 / yr" },
    ],
    legend: [
      { label: "Apex · highest leverage", tone: "focal", shape: "box" },
      { label: "Supporting cadence layers", tone: "default", shape: "box" },
    ],
  },
  sequence: {
    type: "sequence",
    title: "Edge SSR Request Sequence",
    autoNumber: true,
    actors: [
      { id: "u", label: "Reader", sublabel: "Browser" },
      { id: "e", label: "Cloudflare", sublabel: "Pages · cache" },
      { id: "o", label: "Astro Origin", sublabel: "SSR + MDX", focal: true },
      { id: "a", label: "Analytics", sublabel: "Beacon · async" },
    ],
    messages: [
      { from: "u", to: "e", label: "GET /articles/slug", kind: "sync" },
      { from: "e", to: "o", label: "CACHE MISS · ORIGIN", kind: "sync", focal: true },
      { from: "o", to: "o", label: "RENDER MDX", kind: "sync" },
      { from: "o", to: "e", label: "200 · HTML + MAX-AGE", kind: "reply" },
      { from: "e", to: "u", label: "200 · EDGE-CACHED", kind: "reply", focal: true },
      { from: "u", to: "a", label: "PAGEVIEW BEACON", kind: "async" },
    ],
    legend: [
      { label: "Focal actor", tone: "focal", shape: "box" },
      { label: "Primary flow", tone: "accent", shape: "line" },
      { label: "Async beacon", tone: "link", shape: "line" },
      { label: "Return reply", tone: "default", shape: "line", dashed: true },
    ],
  },
  gantt: {
    type: "gantt",
    title: "Q2 Product Launch Schedule",
    ticks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    todayTick: 4,
    tasks: [
      { id: "1", label: "Market Research", group: "Discovery", start: 0, duration: 2, progress: 100 },
      { id: "2", label: "User Interviews", group: "Discovery", start: 1, duration: 2, progress: 100 },
      { id: "3", label: "Wireframes", group: "Design", start: 2, duration: 2, progress: 100 },
      { id: "4", label: "Design Review Gate", group: "Design", start: 4, duration: 1, progress: 100, focal: true },
      { id: "5", label: "Core Development", group: "Launch", start: 4, duration: 3, progress: 65 },
      { id: "6", label: "Beta Testing & GA", group: "Launch", start: 6, duration: 2, progress: 20 },
    ],
    legend: [
      { label: "Critical gate (focal)", tone: "focal", shape: "box" },
      { label: "Scheduled task", tone: "default", shape: "box" },
    ],
  },
  sankey: {
    type: "sankey",
    title: "Monthly CI Compute Allocation (min)",
    nodes: [
      { id: "all", label: "CI Minutes", column: 0 },
      { id: "unit", label: "Unit Tests", column: 1 },
      { id: "e2e", label: "E2E Suite", column: 1, focal: true },
      { id: "build", label: "Prod Build", column: 1 },
      { id: "lint", label: "Lint & Types", column: 1 },
      { id: "flaked", label: "Flaked", column: 2, focal: true },
      { id: "passed", label: "Passed", column: 2 },
      { id: "failed", label: "Failed", column: 2 },
    ],
    links: [
      { from: "all", to: "unit", value: 420 },
      { from: "all", to: "e2e", value: 440 },
      { from: "all", to: "build", value: 240 },
      { from: "all", to: "lint", value: 100 },
      { from: "unit", to: "passed", value: 390 },
      { from: "unit", to: "failed", value: 30 },
      { from: "e2e", to: "flaked", value: 160 },
      { from: "e2e", to: "passed", value: 230 },
      { from: "e2e", to: "failed", value: 50 },
      { from: "build", to: "passed", value: 220 },
      { from: "build", to: "failed", value: 20 },
      { from: "lint", to: "passed", value: 100 },
    ],
  },
  kanban: {
    type: "kanban",
    title: "Sprint Flow & WIP Limits",
    columns: [
      {
        id: "todo",
        label: "Backlog",
        wipLimit: 5,
        cards: [
          { id: "AVA-281", title: "API rate limiting", owner: "AVA-281 · 3pt" },
          { id: "AVA-285", title: "Terraform cleanup", owner: "AVA-285 · 2pt" },
          { id: "AVA-289", title: "Onboarding docs", owner: "AVA-289 · 1pt" },
        ],
      },
      {
        id: "wip",
        label: "In Progress",
        wipLimit: 2,
        cards: [
          { id: "AVA-176", title: "Postgres 16 upgrade", owner: "AVA-176 · focal", focal: true },
          { id: "AVA-142", title: "K8s node migration", owner: "AVA-142 · 5pt" },
          { id: "AVA-168", title: "Auth token rotation", blocked: true },
        ],
      },
      {
        id: "review",
        label: "Review",
        wipLimit: 3,
        cards: [
          { id: "AVA-190", title: "Feature flag cleanup", owner: "AVA-190 · 2pt" },
          { id: "AVA-194", title: "Vendor SSO sync", owner: "AVA-194 · 3pt" },
        ],
      },
      {
        id: "done",
        label: "Done",
        cards: [
          { id: "AVA-121", title: "Log retention policy", owner: "AVA-121 · done" },
          { id: "AVA-130", title: "CI cache warmup", owner: "AVA-130 · done" },
        ],
      },
    ],
    legend: [
      { label: "Focal item", tone: "focal", shape: "box" },
      { label: "Blocked / over WIP", tone: "danger", shape: "box" },
      { label: "Standard card", tone: "default", shape: "box" },
    ],
  },
  timeline: {
    type: "timeline",
    title: "Design System Architecture Milestones",
    events: [
      { id: "1", date: "2025-Q1", title: "First Release", detail: "OKLCH tokens" },
      { id: "2", date: "2025-Q2", title: "Design v1", detail: "Base UI primitives" },
      { id: "3", date: "2025-Q4", title: "Design v2", detail: "Typography + dark" },
      { id: "4", date: "2026-Q1", title: "Design v3", detail: "Complexity budget", focal: true },
      { id: "5", date: "2026-Q3", title: "54 Diagrams", detail: "Full SVG engine" },
    ],
    legend: [
      { label: "Milestone", tone: "default", shape: "dot" },
      { label: "Major inflection", tone: "focal", shape: "dot" },
    ],
  },
  steps: {
    type: "steps",
    title: "Five-Step Editorial Design Method",
    steps: [
      { id: "1", title: "Frame", detail: "Define audience & core question", icon: "search" },
      { id: "2", title: "Research", detail: "Gather ground-truth metrics", icon: "file" },
      { id: "3", title: "Synthesize", detail: "Pick the 1 focal point", icon: "cpu", focal: true },
      { id: "4", title: "Verify", detail: "Run 4px geometry guard", icon: "shield" },
      { id: "5", title: "Ship", detail: "Export dark-safe SVG", icon: "check" },
    ],
  },
  "exploded-axonometric": {
    type: "exploded-axonometric",
    title: "Hulian Diagram Engine Stack",
    parts: [
      { id: "p1", label: "Data & Tokens Layer", detail: "OKLCH semantic.css variables" },
      { id: "p2", label: "4px Geometry & Routing", detail: "Orthogonal elbows + fan ports" },
      { id: "p3", label: "Logic & 54 Kernels", detail: "Tree-shakable React SVG", focal: true },
      { id: "p4", label: "Interface & Importers", detail: "Mermaid / draw.io / MCP" },
    ],
  },
  "axonometric-plan": {
    type: "axonometric-plan",
    title: "Studio Floor Spatial Plan",
    blocks: [
      { id: "lobby", label: "Lobby", x: 0, y: 0, w: 2.5, d: 2, height: 22 },
      { id: "open", label: "Open Office", x: 2.8, y: 0, w: 4, d: 2.6, height: 26 },
      { id: "booth", label: "Phone Booth", x: 0, y: 2.3, w: 2.5, d: 1.6, height: 24 },
      { id: "meet", label: "Meeting Room", x: 3.4, y: 3, w: 3.4, d: 2.4, height: 34, focal: true },
      { id: "kitchen", label: "Kitchen & Bar", x: 0, y: 4.2, w: 3, d: 1.8, height: 20 },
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
