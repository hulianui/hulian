---
"@hulianui/ui": minor
---

feat(ui): 补齐 12 项中后台消费侧高频缺口（#413–#424）

- **Audio**（#419）：新增轻量、吃主题 token 的 `<Audio />` 音频播放器组件，支持 `size="sm" | "md"` 适配表格行内紧凑播放与表单试听，含播放/暂停、进度拖动、时长展示（含 `defaultDuration`）与静音切换。
- **Upload**（#420）：新增 `variant="picture-card"` 图片墙形态，内置方格缩略图平铺、末尾虚线触发卡（达 `limit` 自动隐藏）、左上角角标（`file.badge` / `renderBadge`）、预览（默认唤起 `ImageViewer`，支持 `onPreview` 接管）、删除与拖拽调序。
- **Image**（#418）：新增 `preview?: boolean | ImagePreviewConfig` 内置大图预览，默认关闭零开销，开启后提供键盘可达的触发按钮并直接唤起 `ImageViewer`。
- **Calendar / DatePicker / DateRangePicker**（#422）：新增周粒度 `picker="week"` 与 `weekStartsOn`，支持整周高亮与 `YYYY-Www` 双向解析，导出 `getWeekRange` / `parseISOWeek` / `toISOWeek`。
- **DateRangePicker / DateTimeRangePicker / SearchForm**（#414）：`DateRangePicker` 新增 `showTime` / `withSeconds` / `minuteStep` / `secondStep` 并导出 `<DateTimeRangePicker />`；`SearchForm` 的 `type: "datetime-range"` 统一接入该组件替代原生 `datetime-local`。
- **Table**（#416 / #417）：`ColumnMeta` 新增 `headerTooltip` 与 `headerExtra`，渲染在排序 `<button>` 外部的同级位置，消除 `<button>` 嵌套且不误触排序；树形表格新增 `getRowHasChildren` 与 `onLoadChildren` 异步懒加载及行级 loading 态。
- **RowActions / SearchForm**（#413 / #421）：补齐稳定 `data-slot` 与 `itemClassName` / `labelClassName` / `actionsClassName` 样式定制出口；`RowActionItem` 新增 `badge` 与 `badgeTone`，露出态与溢出菜单均不破坏 `label` 纯字符串契约。
- **Funnel**（#415）：新增 `shape="trapezoid"`、`scale="uniform"`、`minSize` 与 `conversionBase="previous" | "first"`，`renderStage` 自动继承前景色并在上下文透出 `fgClassName` / `tone` / `displayRatio`。
- **Chart**（#423）：`BarChart` 与 `ComposedChart` 新增 `getBarColor`，支持逐柱按数据/阈值走 `resolveTone` 着色。
- **ScoreRing**（#424）：新增 `decimals`、`suffix` 与 `formatValue`，默认保持 `Math.round(value)` 零破坏性变更。

<!-- changelog-en:start -->
feat(ui): close 12 admin-dashboard consumer gaps (#413–#424)

- **Audio** (#419): new lightweight, theme-tokenized `<Audio />` player with `size="sm" | "md"` for compact inline table playback and form previews, supporting play/pause, seek bar, duration display (`defaultDuration`), and mute.
- **Upload** (#420): new `variant="picture-card"` thumbnail wall with a trailing dashed trigger card (auto-hidden at `limit`), corner badges (`file.badge` / `renderBadge`), built-in `ImageViewer` preview (overridable via `onPreview`), removal, and drag reordering.
- **Image** (#418): new `preview?: boolean | ImagePreviewConfig` built-in click-to-preview (zero overhead when off) with keyboard-accessible trigger launching `ImageViewer`.
- **Calendar / DatePicker / DateRangePicker** (#422): new `picker="week"` and `weekStartsOn` with full-week highlighting and `YYYY-Www` values, plus exported `getWeekRange`, `parseISOWeek`, and `toISOWeek` helpers.
- **DateRangePicker / DateTimeRangePicker / SearchForm** (#414): added `showTime`, `withSeconds`, `minuteStep`, and `secondStep` to `DateRangePicker`, exported `<DateTimeRangePicker />`, and upgraded `SearchForm` `datetime-range` fields from native `datetime-local`.
- **Table** (#416 / #417): added `ColumnMeta.headerTooltip` and `headerExtra` rendered as siblings outside the sort `<button>` (preventing nested `<button>` errors and accidental sort toggles), plus lazy tree loading via `getRowHasChildren` and `onLoadChildren` with row-level loading state.
- **RowActions / SearchForm** (#413 / #421): added stable `data-slot` hooks plus `itemClassName` / `labelClassName` / `actionsClassName`; added `RowActionItem.badge` and `badgeTone` for both visible buttons and overflow menu items without breaking the plain-string `label` contract.
- **Funnel** (#415): added `shape="trapezoid"`, `scale="uniform"`, `minSize`, and `conversionBase="previous" | "first"`; `renderStage` now inherits the tone foreground color and receives `fgClassName`, `tone`, and `displayRatio` in context.
- **Chart** (#423): added `getBarColor` to `BarChart` and `ComposedChart` for per-bar coloring via recharts `<Cell />` and `resolveTone`.
- **ScoreRing** (#424): added `decimals`, `suffix`, and `formatValue` while keeping `Math.round(value)` as the default.
<!-- changelog-en:end -->
