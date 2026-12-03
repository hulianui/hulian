---
"@hulianui/ui": patch
---

fix(menu): 修复 `usePopupContinuity` 组合选择器导致菜单悬浮高亮锁死在首项的问题

- **Menu / Motion**：修复 `usePopupContinuity` 拼接 `${itemSelector}[data-highlighted]` 时，逗号分隔选择器（`[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]`）仅将 `[data-highlighted]` 附加到最后一段，从而无条件命中首个 `[role="menuitem"]`、导致 `Menu` / `RowActions` 溢出菜单悬浮高亮锁死在第一项的缺陷；改为筛选 `[data-highlighted]` 元素并用 `matches(itemSelector)` 校验，同时在面板展开缩放期间折回未缩放坐标系。

<!-- changelog-en:start -->
fix(menu): prevent sliding hover highlight from locking onto the first item in `Menu`

- **Menu / Motion**: fix `usePopupContinuity` building `${itemSelector}[data-highlighted]` against comma-separated selectors (`[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]`), which only attached `[data-highlighted]` to the last selector and unconditionally matched the first menu item in `Menu` and `RowActions` overflow menus. Query `[data-highlighted]` elements and check `matches(itemSelector)` instead, and normalize coordinates against the popup's opening scale transform.
<!-- changelog-en:end -->
