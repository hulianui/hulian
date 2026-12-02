---
"@hulianui/diagrams": minor
"@hulianui/mcp": minor
---

feat(diagrams,mcp): 新增 `@hulianui/diagrams` 全量 54 种编辑风图示组件包，并接入 `@hulianui/mcp` 的 `list_diagrams` 工具

- **`@hulianui/diagrams`**：全量覆盖 54 种视觉类型与 9 种语义行为模式，直连 `@hulianui/tokens` OKLCH 语义色实现暗色零闪烁换肤，内置 4px 网格正交圆角路由（智能 L 型单拐、扇出端口、双向边避让）、36 个 IT/云线条图标、浏览器端 SVG/PNG 导出、纯 TS 几何与无障碍校验器 `verifyDiagramSvg`，以及 Mermaid / draw.io / Excalidraw / PlantUML 四种纯 TS 导入器。
- **`@hulianui/mcp`**：新增只读工具 `list_diagrams`，支持按类型、6 大布局家族、关键词与 9 种语义模式查询 54 种图示的组件名、必填 Props、导入语句与复杂度预算。

<!-- changelog-en:start -->
feat(diagrams,mcp): add `@hulianui/diagrams` with all 54 editorial diagram types and expose `list_diagrams` in `@hulianui/mcp`

- **`@hulianui/diagrams`**: ships all 54 visual types and 9 semantic patterns powered by `@hulianui/tokens` OKLCH variables for zero-flash dark mode, featuring 4px-grid rounded orthogonal routing (single-bend L-elbows, fanned ports, bidirectional offsets, overlap-free label placement), 36 IT/cloud SVG icons, client-side SVG/PNG export, `verifyDiagramSvg` geometry & accessibility assertions, and pure TypeScript importers for Mermaid, draw.io, Excalidraw, and PlantUML.
- **`@hulianui/mcp`**: adds the read-only `list_diagrams` tool so AI agents can query all 54 diagram types by type, layout family, keyword, or semantic pattern with exact imports, required props, and complexity budgets.
<!-- changelog-en:end -->
