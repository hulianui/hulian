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

> 54 种编辑风声明式 SVG 图示引擎 · data-display/viz

## 何时用

面向技术文档、架构评审（ADR）、博客文章、论文配图、幻灯片与 AI 结构化生成：通过一份强类型 JSON（或 Mermaid / draw.io / Excalidraw / PlantUML 源文本）渲染出版级编辑风 SVG，自带 4px 网格正交圆角布线、OKLCH 暗色零闪烁换肤、几何防重叠校验与离线兼容 SVG/PNG 导出。

**在瑚琏可视化生态中的分工：**

- **业务后台与实时交互仪表盘**（需要 hover tooltip、钻取、拖拽编排）：用 [Chart](../chart/chart.md)、[Sankey](../sankey/sankey.md)、[Funnel](../funnel/funnel.md)、[Treemap](../treemap/treemap.md)、[Gantt](../gantt/gantt.md)、[Heatmap](../heatmap/heatmap.md)、[SequenceDiagram](../sequence-diagram/sequence-diagram.md) 或 [Flow](../flow/flow.md)。
- **技术文档、论文、PPT、AI 生成的编辑风概念图与结构图**：用本组件 `Diagram`（`@hulianui/ui/diagram`）。
- **动态论文与分步叙事容器**：把 `<Diagram>` 放进 [Paper](../paper/paper.md)（`PaperFigure` + `FigRef`）即可随正文高亮节点并在打印态自动转纸面分图；放进 [SlideDeck](../slide-deck/slide-deck.md) / [StageDraw](../stage-draw/stage-draw.md) 可做演讲分步与实时画笔圈画；放进 [Markdown](../markdown/markdown.md) 可通过 `createMarkdownDiagramRenderer()` 自动重绘 `mermaid` 等代码块。

## 导入

为避免不画图示的消费方打包 54 种布局内核，本模块与 [Formula](../math/math.md) 一样采用独立子路径导出（无需安装额外 npm 包，装好 `@hulianui/ui` 即可直接使用）：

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

同时支持按需细粒度导入：`@hulianui/ui/diagram/importers`、`@hulianui/ui/diagram/export`、`@hulianui/ui/diagram/verify`、`@hulianui/ui/diagram/catalog`。

## 54 种视觉类型与 6 大布局家族

| 布局家族 | 数量 | 覆盖类型 |
|---|---|---|
| 有向图与分区 (`graph-zone`) | 17 | `architecture`、`architecture-delta`、`it-current-state`、`deployment`、`high-level`、`data-flow`、`dp-integration`、`medallion`、`flowchart`、`state-machine`、`swimlane`、`process`、`procedure-chart`、`event-modeling`、`dependency-graph`、`schedule-network`、`sbgn` |
| 层级与建模 (`hierarchy`) | 8 | `tree`、`org-chart`、`nested`、`layer-stack`、`er`、`database-schema`、`uml-class`、`git-graph` |
| 矩阵与蓝图 (`matrix`) | 7 | `quadrant`、`wardley-map`、`user-journey`、`service-blueprint`、`story-map`、`dp-security-matrix`、`requirement-traceability` |
| 统计与几何 (`analytical`) | 14 | `bar`、`line`、`radar`、`waterfall`、`scatter`、`polar`、`unit-grid`、`venn`、`loop`、`fishbone`、`packet-structure`、`heatmap`、`treemap`、`pyramid` |
| 时序与流程 (`flow-time`) | 6 | `sequence`、`gantt`、`sankey`、`kanban`、`timeline`、`steps` |
| 等距轴测 (`axonometric`) | 2 | `exploded-axonometric`、`axonometric-plan` |

## Props

### `DiagramProps`（统一入口 `<Diagram>`）

`<Diagram>` 接受 `{ spec: DiagramSpec }` 包装形态，或直接平铺 `DiagramSpec`（按 `type: DiagramType` 判别联合，继承 `DiagramCommonProps` 及对应类型的节点/边/数据字段）：

| 名称 | 类型 | 默认 | 说明 |
|---|---|---|---|
| spec | `DiagramSpec` | - | 声明式图示规范对象（含 `type` 与对应图示字段）；也可不包 `spec`，直接平铺传入 `DiagramSpec` 属性 |

### 公共 Props（`DiagramCommonProps`）

| 名称 | 类型 | 默认 | 说明 |
|---|---|---|---|
| slug | `string` | 自动生成 | 稳定标识，用于生成唯一的 `<slug>-title` / `<slug>-desc` 无障碍 ID |
| title * | `string` | - | 图示标题，同时写入 SVG `<title>` 无障碍标签 |
| eyebrow | `string` | 按类型自动生成 | 顶部等宽眉标 |
| description | `string` | 自动生成 | 写入 SVG `<desc>` 供读屏与校验 |
| skin | `"editorial" \| "light" \| "dark" \| "terminal"` | `"editorial"` | 默认直连 `@hulianui/tokens` OKLCH 语义色，随暗色主题零闪烁切换 |
| variant | `"clean" \| "dots" \| "sketchy"` | `"clean"` | 画布纸面质感：纯纸面、点阵纸、手绘轻抖动 |
| motion | `"none" \| "reveal" \| "step" \| "loop"` | `"none"` | 步进演示控制，遵守 `prefers-reduced-motion` |
| activeStep | `number \| null` | - | 受控当前步进（0-based，`null` 为全量），用于和 [Paper](../paper/paper.md) / [SlideDeck](../slide-deck/slide-deck.md) 同步 |
| defaultActiveStep | `number \| null` | `null` | 非受控初始步进 |
| onActiveStepChange | `(step: number \| null) => void` | - | 步进切换回调 |
| highlightNodes | `readonly string[]` | - | 聚焦高亮的节点 ID 列表（支持与正文 `<FigRef>` 联动） |
| highlightEdges | `readonly string[]` | - | 聚焦高亮的连线 ID 或 `"from->to"` 列表 |
| dimOthers | `boolean` | `true` | 存在聚焦高亮目标时是否淡化其余非高亮节点/连线 |
| adaptPaperPrint | `boolean` | `true` | 置于 `<Paper>` 内且处于 `print` 打印态时，自动切 `light` 纸面并隐藏交互步进条 |
| sizePreset | `DiagramSizePreset` | `"fit"` | 常用画幅预设（`doc-inline`、`doc-wide`、`slide-16x9`、`print-a4-landscape` 等） |
| semanticPattern | `SemanticPattern` | - | 可选语义行为模式标注（9 种内置模式之一） |
| showHeader | `boolean` | `true` | 嵌入 `PaperFigure` 等自带图注容器时可设为 `false` |
| width | `number` | 自动计算 | 可选固定 viewBox 宽度（自动 4px 对齐） |
| height | `number` | 自动计算 | 可选固定 viewBox 高度（自动 4px 对齐） |
| legend | `DiagramLegendItem[]` | - | 底部横向图例 |
| callouts | `DiagramCalloutItem[]` | - | 编辑风斜体批注（建议最多 2 条） |
| summaryCards | `DiagramSummaryCard[]` | - | 底部非等宽摘要卡片 |
| actions | `ReactNode` | - | 顶栏额外操作槽（如自定义导出按钮） |
| className | `string` | - | 外层容器自定义类名 |
| style | `CSSProperties` | - | 外层容器行内样式 |

## 示例

```tsx
import { Diagram, ArchitectureDiagram } from "@hulianui/ui/diagram";

// 1. 统一入口：传入强类型 DiagramSpec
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

// 2. 具名组件：直接传递平铺 Props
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

## 生态联动

### 1. 与 Paper 联动
将 `<Diagram>` 或任意具名图示放进 `<PaperFigure>` 中，利用 `highlightNodes` / `activeStep` 响应正文 `<FigRef>` 的点击；当 `<Paper>` 切换到 `print` 打印态时，`Diagram` 会自动感知 `PaperContext`，将 `editorial` 皮肤切为干净的 `light` 纸面并隐藏步进工具栏。

### 2. 与 Markdown 联动
`createMarkdownDiagramRenderer(options?)` 返回一个可直接传给 `<Markdown renderCodeBlock={...} />` 的渲染器：
- 自动识别 `mermaid`、`plantuml` / `puml`、`drawio`、`excalidraw`、`diagram`（JSON `DiagramSpec`）围栏代码块并重绘为编辑风图示；
- 其余语言或解析失败时优雅回落到默认 [CodeBlock](../code-block/code-block.md)。

### 3. 统一离线 SVG / PNG 导出
`exportDiagramToSvgString(svg)` 底层复用 [Paper](../paper/paper.md) 的 OKLCH → sRGB 颜色解析底座，把 `var(--color-*)` 与 `oklch()` / `oklab()` 统一转为 `#rrggbb` 与透明度属性，确保导出的 SVG 在 Word、Inkscape、LaTeX 与浏览器中离线打开不掉色。
