---
"@hulianui/ui": patch
---

fix(ui): 修复 `Table`（含组合原语）在 `layout="fixed"` 下的列溢出与相邻列重叠问题

- **Table 表头**：`layout="fixed"` 下对所有 `<th>` 补齐 `overflow-hidden`，并对非内建列的文本表头默认启用 `min-w-0 max-w-full truncate`（真实溢出时悬停自动补原生 `title` 展示完整列名），修复表头宽于列宽（尤其配合 `cellAlign="center"` 和排序图标）时向两侧溢出、与相邻列表头重叠的问题。
- **Table 单元格**：`layout="fixed"` 下对 `<td>`（含骨架行与独立筛选行）补齐 `overflow-hidden`，未显式声明 `whitespace` 且非 `ellipsis` 时默认加 `break-words`，避免连续长串或不可换行元素冲破列宽盖住邻列。
- **TableRoot 组合原语**：将 `layout` 下发至 `TableSkinContext`，`layout="fixed"` 时 `TableHead` / `TableCell` 同步启用上述防溢出兜底。

<!-- changelog-en:start -->
fix(ui): prevent adjacent column overlap in `Table` and table primitives under `layout="fixed"`

- **Table headers**: apply `overflow-hidden` to `<th>` and truncate overflowing text headers (`min-w-0 max-w-full truncate` with a dynamic hover `title` only when clipped) under `layout="fixed"`, preventing narrow centered sortable headers from overflowing into neighboring columns.
- **Table cells**: apply `overflow-hidden` to `<td>` (including skeleton and filter rows) under `layout="fixed"`, and default unconfigured non-ellipsis cells to `break-words` so unbroken strings and wide inline content stay within column bounds.
- **TableRoot primitives**: propagate `layout` through `TableSkinContext` so `TableHead` and `TableCell` apply matching overflow protection when `layout="fixed"`.
<!-- changelog-en:end -->
