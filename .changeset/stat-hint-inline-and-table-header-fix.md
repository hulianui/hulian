---
"@hulianui/ui": minor
---

feat(ui): `Stat` 支持 `hintPlacement="inline"`，并修复 `Table` 多级表头 fixed 布局列宽被截断及表头 `headerTooltip` 交互体验

- **Stat**：新增 `hintPlacement?: "below" | "inline"`（默认 `"below"`），可将注脚（`hint`）与数值、inline 趋势同行基线对齐展示，紧凑排布一排 KPI 卡。
- **Table**：
  - 修复 `layout="fixed"` 搭配多级表头时，分组表头 `<th colSpan>` 错误取 `column.getSize()`（默认 150px）且缺少 `<colgroup>`，导致子列声明的 `size` 失效、表头文字被压扁截断的问题。
  - 优化 `meta.headerTooltip` 表头说明体验：触发按钮补充 `cursor-help`、`delay={100}` 与 `closeOnClick={false}`，弹层补充 `max-w-xs break-words whitespace-normal` 防止长说明单行撑宽。

<!-- changelog-en:start -->
feat(ui): add `hintPlacement="inline"` to `Stat`, fix `Table` grouped fixed-layout column widths, and polish `headerTooltip` interaction

- **Stat**: add `hintPlacement?: "below" | "inline"` (default `"below"`) to render `hint` inline beside the value and inline delta on the same baseline for compact KPI cards.
- **Table**:
  - fix grouped headers under `layout="fixed"` where `<th colSpan>` used `column.getSize()` (default 150px) without a `<colgroup>`, causing leaf column widths to collapse and header labels to truncate.
  - improve `meta.headerTooltip` interaction with `cursor-help`, `delay={100}`, `closeOnClick={false}`, and `max-w-xs break-words whitespace-normal` wrapping on the tooltip popup.
<!-- changelog-en:end -->
