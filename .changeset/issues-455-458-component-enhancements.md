---
"@hulianui/ui": minor
---

feat(ui): 增强 `NumberField`、`Snippet`、`Coupon` 与 `ProTable` 的中后台场景能力（#455 #456 #457 #458）

- **NumberField**（#455）：暴露 `placeholder?: string` 并透传至内部输入框，支持三态数字字段的留空提示。
- **ProTable / SearchForm**（#456）：
  - `ProTable` 新增 `filterChips?: boolean | ProTableFilterChipsConfig`，内置 `FilterChipGroup` 已选筛选回显栏，自动映射 `search.fields` 标签与选项，支持单项移除（`×`）与「清除全部」并同步更新查询区与列表。
  - `ProTableActions` 补充 `getFilters()`、`setFilters()`、`removeFilter(name)` 与 `resetFilters()` 命令式能力。
  - `SearchForm` 补充 `onCollapsedChange?: (collapsed: boolean) => void`。
- **Snippet**（#457）：新增 `size?: "sm" | "md"`、`variant?: "outline" | "plain"` 与 `onCopy?: (text: string) => void`，并在非 HTTPS 环境自动降级为离屏 `textarea` + `document.execCommand("copy")`（仅在真正写入成功后切换已复制态与触发回调）。
- **Coupon**（#458）：新增 `kind="custom"`（配合 `face` / `faceLabel` / `faceSubLabel`）支持非面额类权益券，新增 `showAction?: boolean` 与 `readOnly?: boolean` 支持后台配置只读预览态。

<!-- changelog-en:start -->
feat(ui): enhance `NumberField`, `Snippet`, `Coupon`, and `ProTable` for admin workflows (#455 #456 #457 #458)

- **NumberField** (#455): expose `placeholder?: string` and forward it to the inner input for empty tri-state numeric fields.
- **ProTable / SearchForm** (#456):
  - add `filterChips?: boolean | ProTableFilterChipsConfig` to `ProTable` for a built-in `FilterChipGroup` summary bar with single-chip removal and clear-all reset synced with `SearchForm`.
  - add `getFilters()`, `setFilters()`, `removeFilter(name)`, and `resetFilters()` imperative methods to `ProTableActions`.
  - add `onCollapsedChange?: (collapsed: boolean) => void` to `SearchForm`.
- **Snippet** (#457): add `size?: "sm" | "md"`, `variant?: "outline" | "plain"`, `onCopy?: (text: string) => void`, and an off-screen `textarea` + `document.execCommand("copy")` fallback for non-HTTPS environments, only showing copied feedback and firing `onCopy` when copying succeeds.
- **Coupon** (#458): add `kind="custom"` (`face`, `faceLabel`, `faceSubLabel`) for non-denomination privilege vouchers, plus `showAction?: boolean` and `readOnly?: boolean` for read-only preview cards.
<!-- changelog-en:end -->
