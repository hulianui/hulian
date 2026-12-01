---
"@hulianui/ui": minor
---

feat(ui): 补齐在线演示与视觉编辑器 7 项能力与新组件（#426–#432）

- **DesignCanvas**（#426 / #427）：新增多选受控/非受控 API（`selectedElements` / `onSelectionChange` / `multiSelect` / `marquee` 空白区拖框多选、Shift/⌘ 加选、批量拖拽与批量删除 `onItemsDelete`）、元素旋转角度 `rotation` 与顶部旋转手柄（Shift 15° 步进）、`zIndex` 与 `groupId`、智能对齐参考线（`smartGuides`）、对齐/等距分布纯函数与 `apiRef` 命令；新增固定画板模式 `artboard`（外框/背景/标签/溢出裁切与半透明透显、`fitView` 优先适配画板）及动态世界坐标标尺 `rulers`。
- **FitScreen**（#428）：新增 `interactive`（设为 `false` 自动附加 `inert` + `pointer-events-none` + `select-none` 适配缩略图静态预览）、`onScaleChange` 缩放系数回调、`forwardRef` 转发、`background` 及受控/命令式浏览器 Fullscreen API 封装（`fullscreen` / `onFullscreenChange` / `apiRef`）。
- **SlideDeck**（#429）：新增全屏幻灯片放映器组件 `<SlideDeck />`（含 `<SlideFragment />` 与 `useSlideStep`），内部复用 `FitScreen` 等比缩放，支持 5 种页间转场（尊重 `prefers-reduced-motion`）、页内分步揭示、网格总览快速跳页（`G`）、键盘/滚轮/触控翻页、自动隐藏悬浮控制条与 `BroadcastChannel` 跨窗同步。
- **PresenterView**（#430）：新增双屏演讲者视图组件 `<PresenterView />`，内置当前页与下一页/下一步实时预览、可调字号演讲备注、当前时钟与正计时/倒计时器、快捷翻页跳页及 `BroadcastChannel` 与 `SlideDeck` 双向同步。
- **StageDraw**（#431）：新增演示期透明画笔批注与拖尾激光笔覆盖层 `<StageDraw />`，原生 Pointer Events + SVG，支持 `none`（完全穿透）/ `pen` / `highlighter` / `laser`（自动消散尾迹）/ `eraser`，归一化 0~1 坐标受控笔迹与撤销/重做/清屏。
- **LayerTree**（#432）：新增设计画布图层面板 `<LayerTree />`，支持嵌套编组折叠、拖拽调整叠放顺序与跨层入组/出组（带插入指示线）、内置 9 类元素图标、显隐/锁定快捷切换、双击/F2 行内重命名及单选/多选/悬停联动。

<!-- changelog-en:start -->
feat(ui): close 7 presentation and visual-editor gaps with 4 new components (#426–#432)

- **DesignCanvas** (#426 / #427): added multi-select (`selectedElements`, `onSelectionChange`, `multiSelect`, empty-space `marquee` drag selection, Shift/Cmd toggle, batch drag and `onItemsDelete`), item `rotation` with top rotation handle (Shift 15° snap), `zIndex` and `groupId`, Smart Guides (`smartGuides`), alignment/distribution helpers and `apiRef` methods, plus fixed `artboard` mode (frame, background, label, overflow clip/veil, `fitView` priority) and dynamic world-coordinate `rulers`.
- **FitScreen** (#428): added `interactive` (`false` applies `inert`, `pointer-events-none`, and `select-none` for static slide thumbnails), `onScaleChange`, `forwardRef`, `background`, and controlled/imperative browser Fullscreen API support (`fullscreen`, `onFullscreenChange`, `apiRef`).
- **SlideDeck** (#429): new fullscreen presentation player `<SlideDeck />` (with `<SlideFragment />` and `useSlideStep`) built on `FitScreen`, featuring 5 reduced-motion-safe transitions, incremental fragment reveals, overview thumbnail grid (`G`), keyboard/wheel/swipe navigation, auto-hiding floating controls, and `BroadcastChannel` multi-window sync.
- **PresenterView** (#430): new dual-screen presenter console `<PresenterView />` with live current-slide and next-slide/step previews, resizable speaker notes, wall clock and elapsed/countdown timer, jump controls, keyboard shortcuts, and bidirectional `BroadcastChannel` sync with `SlideDeck`.
- **StageDraw** (#431): new lightweight transparent annotation and fading laser-pointer overlay `<StageDraw />` using native Pointer Events + SVG, supporting `none` (full pass-through), `pen`, `highlighter`, `laser` (auto-decaying trail), and `eraser`, with normalized 0–1 controlled strokes and undo/redo/clear.
- **LayerTree** (#432): new visual-editor layer panel `<LayerTree />` with nested group collapse/expand, drag-and-drop z-order and group reparenting with insertion indicators, built-in type icons, hover visibility/lock toggles, inline double-click/F2 rename, and multi-select/hover synchronization.
<!-- changelog-en:end -->
