import { t, type Dictionary } from "intlayer";

const diagramsContent: Dictionary = {
  key: "diagrams",
  content: {
    metadataTitle: t({
      "zh-CN": "图示引擎 · 54 种编辑风图表 — 瑚琏 Hulian",
      en: "Diagrams · 54 Editorial Visual Types — Hulian UI",
    }),
    packageBadge: t({
      "zh-CN": "@hulianui/diagrams · 零运行时依赖",
      en: "@hulianui/diagrams · Zero Runtime Deps",
    }),
    title: t({
      "zh-CN": "54 种编辑风图示组件",
      en: "54 Editorial Diagram Components",
    }),
    description: t({
      "zh-CN":
        "数据驱动的 React + SVG 图示包，完整覆盖 54 种视觉类型、9 种语义模式、OKLCH 暗色零闪烁换肤、正交折线路由与 Mermaid / draw.io / Excalidraw / PlantUML 纯 TS 导入器。",
      en: "Data-driven React + SVG diagram package covering all 54 visual types, 9 semantic patterns, OKLCH zero-flash theme adaptation, orthogonal routing, and pure TS importers for Mermaid, draw.io, Excalidraw, and PlantUML.",
    }),
    metaCount: t({ "zh-CN": "54 种视觉类型", en: "54 visual types" }),
    metaPatterns: t({ "zh-CN": "9 种语义模式", en: "9 semantic patterns" }),
    metaImporters: t({ "zh-CN": "4 种纯 TS 导入器", en: "4 pure TS importers" }),
    searchPlaceholder: t({
      "zh-CN": "搜索 54 种图示类型或用途…",
      en: "Search 54 diagram types or use cases...",
    }),
    clearFilters: t({ "zh-CN": "清除筛选", en: "Clear filters" }),
    emptyTitle: t({ "zh-CN": "没有匹配的图示类型", en: "No matching diagram types" }),
    emptyDescription: t({
      "zh-CN": "试试换个关键词，或切回全部布局家族。",
      en: "Try another keyword or switch back to all layout families.",
    }),
    skinLabel: t({ "zh-CN": "皮肤", en: "Skin" }),
    variantLabel: t({ "zh-CN": "画布", en: "Surface" }),
    exportSvg: t({ "zh-CN": "导出 SVG", en: "Export SVG" }),
    tabPreview: t({ "zh-CN": "实时预览", en: "Live Preview" }),
    tabUsage: t({ "zh-CN": "组件用法", en: "Usage Code" }),
    tabPatterns: t({ "zh-CN": "9 种语义模式", en: "9 Semantic Patterns" }),
    tabImporter: t({ "zh-CN": "多格式导入器", en: "Importers" }),
    sidebarTitle: t({ "zh-CN": "54 种图示目录", en: "54 Diagram Types" }),
    sidebarDescription: t({
      "zh-CN": "按 6 大布局家族浏览并切换右侧实时预览",
      en: "Browse 6 layout families and preview live on the right",
    }),
    allFamily: t({ "zh-CN": "全部 (54)", en: "All (54)" }),
    families: {
      "graph-zone": t({ "zh-CN": "有向图与分区 (17)", en: "Graph & Zone (17)" }),
      hierarchy: t({ "zh-CN": "层级与建模 (8)", en: "Hierarchy & Schema (8)" }),
      matrix: t({ "zh-CN": "矩阵与蓝图 (7)", en: "Matrix & Blueprint (7)" }),
      analytical: t({ "zh-CN": "统计与几何 (14)", en: "Analytical & Geometric (14)" }),
      "flow-time": t({ "zh-CN": "时序与流程 (6)", en: "Flow & Time (6)" }),
      axonometric: t({ "zh-CN": "等距轴测 (2)", en: "Axonometric (2)" }),
    },
    budgetPrefix: t({ "zh-CN": "推荐预算 ≤", en: "Budget <=" }),
    nodesUnit: t({ "zh-CN": "节点", en: "nodes" }),
    patternsHeading: t({
      "zh-CN": "9 种语义行为模式",
      en: "9 Semantic Patterns",
    }),
    patternsDesc: t({
      "zh-CN": "当系统行为、队列瓶颈、信任边界或残余风险是核心表达时，先按语义模式路由，再落到对应视觉布局。",
      en: "When behavior, queueing bottlenecks, trust boundaries, or residual risk carry the meaning, select the semantic pattern first and map to its nearest visual grammar.",
    }),
    importerHeading: t({
      "zh-CN": "纯 TS 多格式导入演练场",
      en: "Pure TS Multi-Format Importer Playground",
    }),
    importerDesc: t({
      "zh-CN": "直接在浏览器端把 Mermaid / draw.io XML / Excalidraw JSON / PlantUML 抽取为结构化 DiagramSpec 并以瑚琏编辑风重绘。",
      en: "Parse Mermaid, draw.io XML, Excalidraw JSON, or PlantUML directly in the browser into a typed DiagramSpec and redraw in Hulian editorial style.",
    }),
    detectedLabel: t({ "zh-CN": "识别结果", en: "Detected" }),
    parseErrorTitle: t({ "zh-CN": "解析失败", en: "Parse failed" }),
    parseError: t({
      "zh-CN": "请检查输入的 Mermaid / draw.io / Excalidraw / PlantUML 语法。",
      en: "Please verify the input Mermaid / draw.io / Excalidraw / PlantUML syntax.",
    }),
  },
};

export default diagramsContent;
