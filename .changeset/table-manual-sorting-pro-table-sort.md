---
"@hulianui/ui": minor
---

feat(ui): `Table` 支持 `manualSorting` 且 `ProTable` 托管模式默认服务端排序并切排序回第 1 页

- **Table**：新增 `manualSorting` prop（默认 `false`），传 `true` 时保留表头排序图标、点击交互与 `onSortingChange`，但跳过 TanStack 客户端 `getSortedRowModel()` 二次重排，严格按传入 `data` 的原始顺序渲染，避免服务端按数据库排序规则返回当前页后被前端再次打乱。
- **ProTable**：托管模式（传 `request`）默认向内部 `Table` 传 `manualSorting={true}`（支持消费方显式传 `manualSorting={false}` 覆写）；切换表头排序时同步将 `page` 模式页码重置回第 1 页，与 `filters`/`params`/`cursor` 保持一致。

<!-- changelog-en:start -->
feat(ui): add `manualSorting` to `Table` and default `ProTable` managed mode to server-side sorting with page reset

- **Table**: add `manualSorting` prop (default `false`) to keep sortable headers, indicators, and `onSortingChange` while skipping client-side `getSortedRowModel()` re-sorting, preserving the exact row order returned by the server.
- **ProTable**: default `manualSorting` to `true` in managed (`request`) mode (still overridable via `manualSorting={false}`), and reset `page` pagination back to page one whenever sorting changes, matching filter, `params`, and `cursor` resets.
<!-- changelog-en:end -->
