---
"@hulianui/ui": minor
"@hulianui/mcp": minor
---

feat(diagram,markdown,mcp): 新增 `@hulianui/ui/diagram` 54 种编辑风图示子路径，并打通 `Paper` / `Markdown` / 离线导出生态

- **`@hulianui/ui/diagram`**：内置于 `@hulianui/ui` 独立子路径（无需额外装包），覆盖 54 种视觉类型与 9 种语义行为模式，直连 `@hulianui/tokens` OKLCH 语义色实现暗色零闪烁换肤；内置 4px 网格正交圆角路由、36 个 IT/云线条图标、纯 TS 几何与无障碍校验器 `verifyDiagramSvg`，以及 Mermaid / draw.io / Excalidraw / PlantUML 四种纯 TS 导入器。
- **生态联动与统一导出**：`Diagram` 支持受控 `activeStep`、`highlightNodes` / `highlightEdges` 节点边聚焦，并自动感知 `Paper` 打印态切回干净纸面；复用 `Paper` 的 OKLCH → sRGB 颜色解析底座导出离线兼容 SVG/PNG；`Markdown` 新增 `renderCodeBlock` 钩子，配合 `createMarkdownDiagramRenderer()` 可直接将 `mermaid` / `plantuml` / `drawio` / `excalidraw` / `diagram` 代码块重绘为编辑风图示。
- **`@hulianui/mcp`**：新增只读工具 `list_diagrams`，支持按类型、6 大布局家族、关键词与 9 种语义模式查询 54 种图示的组件名、必填 Props、导入语句与复杂度预算。

<!-- changelog-en:start -->
feat(diagram,markdown,mcp): add `@hulianui/ui/diagram` with all 54 editorial diagram types and integrate with `Paper`, `Markdown`, and `@hulianui/mcp`

- **`@hulianui/ui/diagram`**: ships directly inside `@hulianui/ui` as a dedicated subpath (no extra package to install), covering all 54 visual types and 9 semantic patterns powered by `@hulianui/tokens` OKLCH variables for zero-flash dark mode, with 4px-grid rounded orthogonal routing, 36 IT/cloud SVG icons, `verifyDiagramSvg` geometry & accessibility checks, and pure TypeScript importers for Mermaid, draw.io, Excalidraw, and PlantUML.
- **Ecosystem & shared export**: `Diagram` supports controlled `activeStep`, `highlightNodes` / `highlightEdges` narrative focus, and automatic `Paper` print-mode adaptation; SVG export shares `Paper`'s OKLCH-to-sRGB resolver for offline Word/LaTeX/Inkscape fidelity; `Markdown` adds a `renderCodeBlock` hook paired with `createMarkdownDiagramRenderer()` to redraw `mermaid`, `plantuml`, `drawio`, `excalidraw`, and `diagram` fences in editorial style.
- **`@hulianui/mcp`**: adds the read-only `list_diagrams` tool so AI agents can query all 54 diagram types by type, layout family, keyword, or semantic pattern with exact imports, required props, and complexity budgets.
<!-- changelog-en:end -->
