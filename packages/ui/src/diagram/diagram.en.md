---
slug: diagram
name: Diagram
category: data-display
group: viz
tags: []
exports: [Diagram, DIAGRAM_CATALOG, SEMANTIC_PATTERN_CATALOG, SIZE_PRESETS, ceil4, chooseSides, computeConnectorLabelPlacement, computeFanOffsets, getPortPoint, layoutLayeredNodes, pointsToRoundedOrthogonalPath, polylineHitsAnyObstacle, routeOrthogonalPoints, segmentIntersectsRect, snap4, DARK_TOKENS, EDITORIAL_TOKENS, LIGHT_TOKENS, TERMINAL_TOKENS, containsWideScript, estimateTextWidth, isWideCodePoint, resolveConnectorColor, resolveNodeTreatment, resolveTokens, seriesColor, truncateLabel, DIAGRAM_ICON_PATHS, DiagramIcon, DiagramCallout, DiagramConnectorEdge, DiagramFrame, DiagramLegend, DiagramNodeBox, DiagramZoneBox, downloadBlob, exportDiagramToPngBlob, exportDiagramToSvgString, serializeSvg, verifyDiagramSvg, GraphZoneKernel, computeGraphZoneLayout, computeSafeNodeWidth, ArchitectureDeltaDiagram, ArchitectureDiagram, DataFlowDiagram, DependencyGraphDiagram, DeploymentDiagram, DpIntegrationDiagram, EventModelingDiagram, FlowchartDiagram, HighLevelDiagram, ItCurrentStateDiagram, MedallionDiagram, ProcedureChartDiagram, ProcessDiagram, SbgnDiagram, ScheduleNetworkDiagram, StateMachineDiagram, SwimlaneDiagram, DatabaseSchemaDiagram, DiagramTree, ErDiagram, GitGraphDiagram, LayerStackDiagram, NestedDiagram, OrgChartDiagram, UmlClassDiagram, DpSecurityMatrixDiagram, QuadrantDiagram, RequirementTraceabilityDiagram, ServiceBlueprintDiagram, StoryMapDiagram, UserJourneyDiagram, WardleyMapDiagram, BarDiagram, FishboneDiagram, HeatmapDiagram, LineDiagram, LoopDiagram, PacketStructureDiagram, PolarDiagram, PyramidDiagram, RadarDiagram, ScatterDiagram, TreemapDiagram, UnitGridDiagram, VennDiagram, WaterfallDiagram, GanttDiagram, KanbanDiagram, SankeyDiagram, SequenceDiagram, StepsDiagram, TimelineDiagram, AxonometricPlanDiagram, ExplodedAxonometricDiagram, buildBudgetAndHubs, detectImportFormat, importDiagram, parseDrawio, parseExcalidraw, parseMermaid, parsePlantUml, MarkdownDiagramBlock, createMarkdownDiagramRenderer]
status: enriched
---

# Diagram

> 54 editorial declarative SVG diagram types · data-display/viz

## When to use

Built for technical documentation, architecture decision records (ADRs), blogs, papers, slides, and structured AI generation. Pass a typed JSON spec (or Mermaid / draw.io / Excalidraw / PlantUML source) to render publication-grade editorial SVG with 4px-grid rounded orthogonal routing, OKLCH zero-flash theme adaptation, geometry verification, and offline-safe SVG/PNG export.

**How it fits into the Hulian visualization ecosystem:**

- **Interactive dashboards & business apps** (hover tooltips, drill-down, drag-and-drop editing): use [Chart](../chart/chart.md), [Sankey](../sankey/sankey.md), [Funnel](../funnel/funnel.md), [Treemap](../treemap/treemap.md), [Gantt](../gantt/gantt.md), [Heatmap](../heatmap/heatmap.md), [SequenceDiagram](../sequence-diagram/sequence-diagram.md), or [Flow](../flow/flow.md).
- **Editorial concept & architecture diagrams for docs, papers, slides, and AI output**: use `Diagram` (`@hulianui/ui/diagram`).
- **Dynamic narrative & presentation stages**: place `<Diagram>` inside [Paper](../paper/paper.md) (`PaperFigure` + `FigRef`) to highlight nodes from prose and adapt cleanly to print; pair with [SlideDeck](../slide-deck/slide-deck.md) / [StageDraw](../stage-draw/stage-draw.md) for stepped walkthroughs with live ink annotations; or wire `createMarkdownDiagramRenderer()` into [Markdown](../markdown/markdown.md) to redraw fenced `mermaid` blocks automatically.

## Import

Like [Formula](../math/math.md), `Diagram` lives on its own subpath so consumers who do not render diagrams pay zero bundle cost—and no extra npm package installation is required beyond `@hulianui/ui`:

```ts
import {
  Diagram,
  ArchitectureDiagram,
  DIAGRAM_CATALOG,
  SEMANTIC_PATTERN_CATALOG,
  createMarkdownDiagramRenderer,
  importDiagram,
  exportDiagramToSvgString,
  verifyDiagramSvg,
} from "@hulianui/ui/diagram";
```

Fine-grained subpaths are also available: `@hulianui/ui/diagram/importers`, `@hulianui/ui/diagram/export`, `@hulianui/ui/diagram/verify`, and `@hulianui/ui/diagram/catalog`.

## 54 visual types across 6 layout families

| Layout family | Count | Visual types |
|---|---|---|
| Graph & Zone (`graph-zone`) | 17 | `architecture`, `architecture-delta`, `it-current-state`, `deployment`, `high-level`, `data-flow`, `dp-integration`, `medallion`, `flowchart`, `state-machine`, `swimlane`, `process`, `procedure-chart`, `event-modeling`, `dependency-graph`, `schedule-network`, `sbgn` |
| Hierarchy & Schema (`hierarchy`) | 8 | `tree`, `org-chart`, `nested`, `layer-stack`, `er`, `database-schema`, `uml-class`, `git-graph` |
| Matrix & Blueprint (`matrix`) | 7 | `quadrant`, `wardley-map`, `user-journey`, `service-blueprint`, `story-map`, `dp-security-matrix`, `requirement-traceability` |
| Analytical & Geometric (`analytical`) | 14 | `bar`, `line`, `radar`, `waterfall`, `scatter`, `polar`, `unit-grid`, `venn`, `loop`, `fishbone`, `packet-structure`, `heatmap`, `treemap`, `pyramid` |
| Flow & Time (`flow-time`) | 6 | `sequence`, `gantt`, `sankey`, `kanban`, `timeline`, `steps` |
| Axonometric (`axonometric`) | 2 | `exploded-axonometric`, `axonometric-plan` |

## Props

### `DiagramProps` (Unified `<Diagram>` entry)

`<Diagram>` accepts either `{ spec: DiagramSpec }` or a flat `DiagramSpec` discriminated union (keyed by `type: DiagramType`, extending `DiagramCommonProps` plus the fields of that diagram type):

| Name | Type | Default | Description |
|---|---|---|---|
| spec | `DiagramSpec` | - | Declarative diagram specification object (containing `type` and type-specific fields); alternatively pass `DiagramSpec` props directly |

### Common props (`DiagramCommonProps`)

| Name | Type | Default | Description |
|---|---|---|---|
| slug | `string` | Auto-generated | Stable identifier used for unique `<slug>-title` and `<slug>-desc` accessibility IDs |
| title * | `string` | - | Diagram title shown in header and written into SVG `<title>` |
| eyebrow | `string` | Derived from type | Monospace eyebrow label above the title |
| description | `string` | Auto-generated | Written into SVG `<desc>` for screen readers and verification |
| skin | `"editorial" \| "light" \| "dark" \| "terminal"` | `"editorial"` | Defaults to `@hulianui/tokens` OKLCH semantic tokens with zero-flash dark mode |
| variant | `"clean" \| "dots" \| "sketchy"` | `"clean"` | Paper surface treatment: clean paper, dot grid, or subtle hand-drawn filter |
| motion | `"none" \| "reveal" \| "step" \| "loop"` | `"none"` | Optional step walkthrough controls, respecting `prefers-reduced-motion` |
| activeStep | `number \| null` | - | Controlled 0-based step index (`null` shows all), for syncing with [Paper](../paper/paper.md) or [SlideDeck](../slide-deck/slide-deck.md) |
| defaultActiveStep | `number \| null` | `null` | Uncontrolled initial step index |
| onActiveStepChange | `(step: number \| null) => void` | - | Callback when the active step changes |
| highlightNodes | `readonly string[]` | - | Node IDs to emphasize (ideal for `<FigRef>` narrative focus) |
| highlightEdges | `readonly string[]` | - | Edge IDs or `"from->to"` keys to emphasize |
| dimOthers | `boolean` | `true` | Dim non-highlighted elements when focus arrays are provided |
| adaptPaperPrint | `boolean` | `true` | Automatically switches `editorial` to `light` paper and hides step controls when inside `<Paper mode="print">` |
| sizePreset | `DiagramSizePreset` | `"fit"` | Canvas aspect presets (`doc-inline`, `doc-wide`, `slide-16x9`, `print-a4-landscape`, etc.) |
| semanticPattern | `SemanticPattern` | - | Optional semantic behavior pattern annotation (one of 9 built-in patterns) |
| showHeader | `boolean` | `true` | Set to `false` when nested inside a captioned container like `PaperFigure` |
| width | `number` | Auto-computed | Optional fixed viewBox width (snapped to 4px grid) |
| height | `number` | Auto-computed | Optional fixed viewBox height (snapped to 4px grid) |
| legend | `DiagramLegendItem[]` | - | Bottom horizontal legend items |
| callouts | `DiagramCalloutItem[]` | - | Editorial italic callout annotations (up to 2 recommended) |
| summaryCards | `DiagramSummaryCard[]` | - | Bottom asymmetric summary cards |
| actions | `ReactNode` | - | Optional header action slot (e.g., custom export button) |
| className | `string` | - | Custom class name for the outer wrapper |
| style | `CSSProperties` | - | Inline styles for the outer wrapper |

## Examples

```tsx
import { Diagram, ArchitectureDiagram } from "@hulianui/ui/diagram";

// 1. Unified entry with a typed DiagramSpec
<Diagram
  spec={{
    type: "architecture",
    title: "Payment Core Topology",
    skin: "editorial",
    variant: "dots",
    nodes: [
      { id: "gw", label: "API Gateway", tag: "EDGE", icon: "gateway" },
      { id: "ledger", label: "Ledger Core", tag: "CORE", treatment: "focal", icon: "database" },
    ],
    edges: [{ from: "gw", to: "ledger", label: "COMMIT", tone: "accent" }],
  }}
/>

// 2. Named diagram component with flat props
<ArchitectureDiagram
  title="Transaction Pipeline"
  highlightNodes={["auth"]}
  nodes={[
    { id: "gw", label: "API Gateway", tag: "EDGE" },
    { id: "auth", label: "Policy Guard", tag: "SEC", treatment: "security" },
    { id: "ledger", label: "Ledger Store", tag: "STORE", treatment: "focal" },
  ]}
  edges={[
    { from: "gw", to: "auth", label: "VERIFY" },
    { from: "auth", to: "ledger", label: "COMMIT", tone: "accent" },
  ]}
/>
```

## Ecosystem integrations

### 1. With Paper
Place `<Diagram>` inside `<PaperFigure>` and drive `highlightNodes` or `activeStep` from prose `<FigRef>` clicks. When `<Paper>` switches to `print` mode, `Diagram` reads `PaperContext` automatically, adapts to light paper, and hides interactive step buttons.

### 2. With Markdown
Pass `createMarkdownDiagramRenderer(options?)` to `<Markdown renderCodeBlock={...} />`:
- Automatically renders `mermaid`, `plantuml` / `puml`, `drawio`, `excalidraw`, and `diagram` (JSON `DiagramSpec`) fenced blocks in Hulian editorial style.
- Gracefully falls back to the default [CodeBlock](../code-block/code-block.md) for all other languages or invalid input.

### 3. Shared offline SVG / PNG export
`exportDiagramToSvgString(svg)` shares the OKLCH-to-sRGB color resolver from [Paper](../paper/paper.md), turning `var(--color-*)` and `oklch()` / `oklab()` values into standalone `#rrggbb` + opacity attributes so exported SVGs open reliably offline in Word, Inkscape, and LaTeX.
