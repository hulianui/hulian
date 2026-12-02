---
"@hulianui/ui": minor
---

feat(toast,chart): 修复 `Toast` 长串溢出并补齐 `BarChart` 与 `PieChart` 数据标签及样式控制（#472 #473 #474）

- **Toast**（#472）：为 `Toast.Title` 与 `Toast.Description` 默认补充 `[overflow-wrap:anywhere]`，在保持正常中英文断词的同时防止长 URL、Token 或无空格字符串冲出卡片右边界。
- **BarChart**（#473）：新增 `showGrid`（默认 `true`）、`showValueAxis`（默认 `true`，关闭时仍保留 `yAxisDomain` 比例尺）、`showDataLabels` / `dataLabelFormatter`（通过 `<LabelList />` 在柱顶/柱尾展示数值标签，堆叠柱图准确传递单段原值）与 `barRadius`（传 `0` 渲染直角柱体）。
- **PieChart**（#474）：新增 `showLabels`（`false | true | "inside" | "outside"`）、`labelFormatter`（默认 `${Math.round(percent * 100)}%`）与 `labelLine`（默认 `true`，`"inside"` 模式下自动隐藏牵引线），支持在扇区内部直接展示加粗白色百分比标签或在外侧展示带牵引线标签。

<!-- changelog-en:start -->
feat(toast,chart): fix long-token overflow in `Toast` and add data label and layout controls to `BarChart` and `PieChart` (#472 #473 #474)

- **Toast** (#472): apply `[overflow-wrap:anywhere]` to `Toast.Title` and `Toast.Description` by default so unbroken URLs, IDs, or long tokens wrap inside the toast card instead of overflowing its right edge.
- **BarChart** (#473): add `showGrid` (default `true`), `showValueAxis` (default `true`, hiding ticks while preserving `yAxisDomain` and scale), `showDataLabels` / `dataLabelFormatter` (rendering Recharts `<LabelList />` at bar tops or horizontal bar ends with per-segment raw values even when stacked), and `barRadius` (pass `0` for square bar corners).
- **PieChart** (#474): add `showLabels` (`false | true | "inside" | "outside"`), `labelFormatter` (default `${Math.round(percent * 100)}%`), and `labelLine` (default `true`, disabled in `"inside"` mode) to render bold white in-slice percentage labels or outside labels with optional leader lines.
<!-- changelog-en:end -->
