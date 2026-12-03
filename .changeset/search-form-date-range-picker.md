---
"@hulianui/ui": patch
---

feat(search-form): 将 `SearchForm` 的 `date-range` 字段统一切换为 `DateRangePicker` 组件

- **SearchForm**：`type: "date-range"` 不再渲染两个原生 `<input type="date">`，改为复用瑚琏 `DateRangePicker`（与 `datetime-range` 保持一致），支持双月历面板、快捷预设与一键清空，值形状仍保持 `["YYYY-MM-DD", "YYYY-MM-DD"]`（未选为 `["", ""]`）。

<!-- changelog-en:start -->
feat(search-form): render `date-range` fields with `DateRangePicker` in `SearchForm`

- **SearchForm**: switch `type: "date-range"` from two native `<input type="date">` inputs to Hulian's `DateRangePicker` (consistent with `datetime-range`), providing the dual-calendar panel, quick presets, and clear action while preserving the `["YYYY-MM-DD", "YYYY-MM-DD"]` tuple value shape (`["", ""]` when cleared).
<!-- changelog-en:end -->
