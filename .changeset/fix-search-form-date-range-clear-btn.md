---
"@hulianui/ui": patch
---

fix(search-form,date-range-picker): 修复 `SearchForm` 中 `DateRangePicker` 清除按钮被撑满整行错位到左边界的问题

- **SearchForm**：将 `date-range` 与 `datetime-range` 容器上的 `[&>button]:w-full [&>button]:min-w-0` 收窄为 `[&>[role=combobox]]:w-full [&>[role=combobox]]:min-w-0`，避免同时命中右侧绝对定位的清除按钮（导致 `×` 图标撑宽偏移到左边框并遮挡整个触发器）。
- **DateRangePicker**：为触发器补充 `flex-1`，外层传 `w-full` 时触发器自然铺满且不影响绝对定位的清除按钮。

<!-- changelog-en:start -->
fix(search-form,date-range-picker): prevent `DateRangePicker` clear button from stretching full width in `SearchForm`

- **SearchForm**: narrow `[&>button]:w-full [&>button]:min-w-0` on `date-range` and `datetime-range` wrappers to `[&>[role=combobox]]:w-full [&>[role=combobox]]:min-w-0` so the absolutely positioned clear button is not stretched to 100% width and shifted onto the left border.
- **DateRangePicker**: add `flex-1` to the combobox trigger so `className="w-full"` fills the wrapper naturally without affecting the clear button.
<!-- changelog-en:end -->
