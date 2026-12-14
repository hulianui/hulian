# @hulianui/ui

## 0.95.0

### Minor Changes

- 支持通过 `ConfigProvider.proTable` 统一托管全站 `ProTable` 行高密度与按表列显隐持久化，新增 `onDensityChange` 与 `persistenceKey` 属性，并在「列展示」浮层增加一键「重置」按钮。 <!-- parity-id: hulianui-ui-0.95.0-1 -->

## 0.94.1

### Patch Changes

- 全量核对并修复 414 个组件的文档与 Showcase 用法（覆盖 214 个组件），同步更新约定库，并修复 7 处组件源码 bug（`CodeDiff` 分栏模式 `annotations` gutter 标记、`FlickeringGrid` / `Iridescence` 解析 `var(--*)` 主题色、`StarBorder` 多态元素属性类型、`Plasma` `color={null}` 彩虹回落、`Prism` `timeScale={0}` 冻结、`TiltedCard` 空字幕节点）。 <!-- parity-id: hulianui-ui-0.94.1-1 -->

## 0.94.0

### Minor Changes

- 4db3f70: feat(conversation-list,chat-message,prompt-input): IM 客服工作台场景增强

  - 新增 `ConversationList` 组件（#488）：支持头像、在线状态点、未读计数（99+）、最后消息预览、时间戳、来源标签、内置搜索栏及头部/底部插槽
  - 增强 `ChatMessage`（#489）：新增 `variant="card"` 富卡片/图片无气泡模式与 `status="failed"` + `onRetry` 重试回调
  - 增强 `PromptInput`（#490）：新增 `onBlur`、`maxLength` 与 `header` 快捷栏插槽

- ad62a89: feat(input,textarea,number-field): 表单输入增强（清空、字数统计与小数精度）

  - `Input`：新增 `clearable` 一键清空、`onClear` 回调与 `showCount` 字数统计（#491）
  - `Textarea`：新增 `showCount` 字数统计（不传时保持原 DOM 结构零包裹，#491）
  - `NumberField`：新增 `precision` 小数精度控制与 `onValueChange` 归一化（#492）

- aa9c0cf: feat(modal,markdown-editor): 新增命令式 `modal.prompt()` 与 MarkdownEditor 图片上传/分栏/全屏

  - `Modal`：新增命令式 `modal.prompt()` 单字段输入确认弹窗，支持 `multiline`、`required`、`maxLength`、`validate` 与 `onConfirm` 异步 loading（#493）
  - `MarkdownEditor`：新增 `onUploadImage` 图片上传（工具栏、粘贴、拖入）、`mode`（`wysiwyg` / `split` / `source`）分栏实时预览与 `allowFullscreen` 全屏编辑（#494）

## 0.93.5

### Patch Changes

- 9128679: fix(diagram): 修复 SequenceDiagram 箭头穿入激活条、长文案底框盖白激活条及 StepsDiagram 中文折行溢出（#487）

  - **SequenceDiagram**：按当前行 `y` 判断源/目标参与者是否处于激活区间，对激活端沿方向水平缩进至激活条外缘（含呼吸缝），自调用消息同样从激活条外侧出发并返回，消除箭头刺入激活条内部的问题。
  - **SequenceDiagram**：按相邻列与跨列跨度均摊的 `estimateTextWidth` 动态计算列宽（上限 320px），并对超长文案支持最多 2 行按视觉宽度自动折行与动态行距，同时在偶数跨度中点落于中间激活条时自动避让，避免标签白色底框覆盖左右激活条。
  - **StepsDiagram**：将 `wrapDetail` 从按 JS `.length` 字符数切分改为基于 `estimateTextWidth` 的视觉宽度折行，修复中英文混排说明贴近或溢出卡片右边界的问题。

## 0.93.4

### Patch Changes

- a59d842: fix(select,motion): 修复 Select 首次展开高亮宽度不一致、chips 删除钮重叠及列表展开先后错位

  - `usePopupContinuity` 改为基于 `offsetParent` 布局坐标并结合 `ResizeObserver` 监听面板与高亮项尺寸，在 `--anchor-width` 异步落位后实时同步高亮块宽高（同一高亮项尺寸重排时直接吸附，不触发横向拉伸动画）。
  - `SelectItem` 将滑动高亮透明透出规则收窄为 `not-data-[selected]`，避免在 CSS 生成顺序上覆盖已选项 `data-[selected]:data-[highlighted]:bg-primary/20`。
  - `SelectTrigger` 在 `display="chips"` + `removable` 下为视觉胶囊预留右侧删除槽位并与交互层共享布局，修复 `×` 按钮与文字重叠及逐项偏移。
  - 列表展开交错入场同步覆盖 11–24 项尾部条目、分组标题与首次挂出的滑动高亮块，按展开方向匹配轻移位移，消除底部元素抢先于顶部显现的错位。

## 0.93.3

### Patch Changes

- c890e7d: fix(motion): 修复弹层条目交错淡入期间禁用项被临时拉亮、展开结束后才骤然置灰的问题

  - **Motion / Menu / Select / Navbar**：`usePopupContinuity` 与 `NavbarMenu` 的条目交错淡入结束帧不再硬编码 `opacity: 1`，改为省略 `opacity` 由 WAAPI 隐式取元素底层计算值（如 `MenuItem` / `SelectItem` 的 `data-[disabled]:opacity-[var(--hl-opacity-disabled,0.5)]`）。修复 `RowActions` 溢出菜单等弹层展开时禁用项先渐显到 100% 不透明度、动画结束才瞬间置灰的闪烁问题。

## 0.93.2

### Patch Changes

- 0c49039: fix(video): 隔离 Vidstack 基础样式，不再污染全站 `<iframe>` 与 `<video>` 的 Tailwind 尺寸类

  - 上游 `@vidstack/react/player/styles/base.css` 含有未分层、未限定作用域的 `:where(video:not([width]):not([height]), iframe:not([width]):not([height])) { width: 100%; aspect-ratio: 16/9 }`，在 Tailwind v4 下会压过所有 `@layer utilities` 的 `w-*` / `aspect-*` 工具类。
  - 改为仅保留限定在 `[data-media-player]` / `[data-media-provider]` / `.vds-*` 作用域内的规则，并在支持 Cascade Layers 的浏览器中包入 `@layer base` 按需注入。

## 0.93.1

### Patch Changes

- 621d336: fix(ui): 修复组件在 CSS `transform: scale` 祖先容器下的双重缩放与错位问题

  - **FitScreen / SlideDeck / ASCIIText / PixelCard**：优先读取未变换的布局尺寸 `clientWidth` / `clientHeight`（jsdom 无布局时回退 `getBoundingClientRect()`），避免在缩放画布或缩略图预览里被二次缩小。
  - **GooeyNav / TrueFocus / AnimatedBeam**：换算子元素相对坐标与尺寸时扣除祖先缩放系数，修复指示药丸、焦点框与连接光束在缩放容器内的偏移。

## 0.93.0

### Minor Changes

- 0d20225: feat(pro-table,search-form,card,tokens): 补齐全局留白与悬浮层级主题定制能力（#484）

  - **ProTable**：根节点补齐 `data-slot="pro-table"`，外层内边距与块间距令牌化为 `--hl-pro-table-pad` / `--hl-pro-table-gap`（默认 `1rem`），支持在 `:root` 统一抬升列表页留白；内嵌 `SearchForm` 默认切为 `variant="embedded"` 消除双重阴影。
  - **SearchForm**：新增 `variant`（`"card" | "embedded"`，默认 `"card"`）并在根节点暴露 `data-variant`；`embedded` 档提供无阴影、同心内圆角与 `bg-subtle` 浅底，适配 `ProTable` / `Card` 内嵌场景。
  - **Card**：根节点补齐 `data-slot="card"` 与 `data-variant`（含 `render` 模式）；`size="md"` 默认间距改为回落读取全局 `--hl-card-px` / `--hl-card-py` / `--hl-card-header-py` / `--hl-card-footer-py`，可在 `:root` 一处统一覆写。
  - **@hulianui/tokens**：正式导出柔和轻盈阴影预设 `@hulianui/tokens/shadows-soft.css`（兼容暗色默认与双向主题孤岛），并在 `preset-core.css` 同步补齐 `Card` 与 `ProTable` 容器间距 safelist。

## 0.92.0

### Minor Changes

- 7938df1: feat(tokens,ui): 晨雾蓝+亮果蓝新主色、全局默认暗色主题、AccentScope 变色防闪白及多项组件增强

  - **@hulianui/tokens**：主色与中性灰切换为晨雾蓝 + 亮果蓝（默认色相 `256`），全阶梯落在 sRGB 色域内；全局默认主题调整为暗色，同时保留双向主题孤岛覆盖能力。
  - **Theme / AccentScope**：`ThemeProvider` 与 `AnimatedThemeToggler` 默认主题切为 `"dark"`，`AccentScope` 品牌色相更新为 `256`。
  - **Brand / Segmented**：在 `AccentScope` 色相过渡期间改用非继承的 `background-color` / `bg-clip-text` 着色并去掉嵌套颜色过渡，修复 Chromium 下 Logo 与语言切换器变色首帧闪白的问题。
  - **新组件与布局能力**：新增 `SettingsLayout`（含 `SettingsPanel` / `SettingSection` / `SettingRow`）、`FormSection` 与 `AuthLayout`。
  - **组件增强**：`DialogContent` / `ModalForm` 新增 `size`（`sm | md | lg | xl`）宽度档位；`Table` 纯树形模式支持内联展开、`treeLine` 与 `treeColumnId`；`TabsPanel` 新增 `focusable` 属性；优化 `Command` / `RouteTabs` / `RowActions` / `SearchForm` 细节样式。

## 0.91.3

### Patch Changes

- 4a03307: fix(search-form,date-range-picker): 修复 `SearchForm` 中 `DateRangePicker` 清除按钮被撑满整行错位到左边界的问题

  - **SearchForm**：将 `date-range` 与 `datetime-range` 容器上的 `[&>button]:w-full [&>button]:min-w-0` 收窄为 `[&>[role=combobox]]:w-full [&>[role=combobox]]:min-w-0`，避免同时命中右侧绝对定位的清除按钮（导致 `×` 图标撑宽偏移到左边框并遮挡整个触发器）。
  - **DateRangePicker**：为触发器补充 `flex-1`，外层传 `w-full` 时触发器自然铺满且不影响绝对定位的清除按钮。

## 0.91.2

### Patch Changes

- 7d75cc6: feat(search-form): 将 `SearchForm` 的 `date-range` 字段统一切换为 `DateRangePicker` 组件

  - **SearchForm**：`type: "date-range"` 不再渲染两个原生 `<input type="date">`，改为复用瑚琏 `DateRangePicker`（与 `datetime-range` 保持一致），支持双月历面板、快捷预设与一键清空，值形状仍保持 `["YYYY-MM-DD", "YYYY-MM-DD"]`（未选为 `["", ""]`）。

## 0.91.1

### Patch Changes

- 996b0c6: fix(menu): 修复 `usePopupContinuity` 组合选择器导致菜单悬浮高亮锁死在首项的问题

  - **Menu / Motion**：修复 `usePopupContinuity` 拼接 `${itemSelector}[data-highlighted]` 时，逗号分隔选择器（`[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]`）仅将 `[data-highlighted]` 附加到最后一段，从而无条件命中首个 `[role="menuitem"]`、导致 `Menu` / `RowActions` 溢出菜单悬浮高亮锁死在第一项的缺陷；改为筛选 `[data-highlighted]` 元素并用 `matches(itemSelector)` 校验，同时在面板展开缩放期间折回未缩放坐标系。

## 0.91.0

### Minor Changes

- 76e673c: feat(toast,chart): 修复 `Toast` 长串溢出并补齐 `BarChart` 与 `PieChart` 数据标签及样式控制（#472 #473 #474）

  - **Toast**（#472）：为 `Toast.Title` 与 `Toast.Description` 默认补充 `[overflow-wrap:anywhere]`，在保持正常中英文断词的同时防止长 URL、Token 或无空格字符串冲出卡片右边界。
  - **BarChart**（#473）：新增 `showGrid`（默认 `true`）、`showValueAxis`（默认 `true`，关闭时仍保留 `yAxisDomain` 比例尺）、`showDataLabels` / `dataLabelFormatter`（通过 `<LabelList />` 在柱顶/柱尾展示数值标签，堆叠柱图准确传递单段原值）与 `barRadius`（传 `0` 渲染直角柱体）。
  - **PieChart**（#474）：新增 `showLabels`（`false | true | "inside" | "outside"`）、`labelFormatter`（默认 `${Math.round(percent * 100)}%`）与 `labelLine`（默认 `true`，`"inside"` 模式下自动隐藏牵引线），支持在扇区内部直接展示加粗白色百分比标签或在外侧展示带牵引线标签。

## 0.90.0

### Minor Changes

- 29d9c66: feat(ui,diagram): 升级导航、弹层、图集与对话框的连续过渡动效，并优化 54 种图示连线与画布对齐

  - **连续过渡动效**：在 `motion` 工具中新增 FLIP 胶囊位移（`animatePillFlip` / `animatePanelEnter`）、弹层连续展开（`usePopupContinuity`）与抽屉手势拖拽关闭（`useSheetDragDismiss`），覆盖 `Tabs`、`Segmented`、`RouteTabs`、`TabBar`、`Navbar`、`NavigationMenu`、`Menu`、`Select`、`Popover`、`DatePicker`、`Dialog`、`Drawer`、`ActionSheet`、`Accordion`、`Collapsible` 与 `ImageViewer`；`Command` 新增可选 `triggerRef` prop，支持从触发器位置平滑展开。
  - **图示画布与连线校准**：提升 `@hulianui/ui/diagram` 点阵画布对比度，增强 `computeConnectorLabelPlacement` 的连线避让与端口对齐能力，并校准全部 54 种图示演示规格与几何测试。
  - **浏览器回归测试**：新增 `Tabs` 与 `Navbar` 浏览器回归用例，保障过渡动效与交互状态一致。

## 0.89.0

### Minor Changes

- 25dfa73: feat(diagram,markdown,mcp): 新增 `@hulianui/ui/diagram` 54 种编辑风图示子路径，并打通 `Paper` / `Markdown` / 离线导出生态

  - **`@hulianui/ui/diagram`**：内置于 `@hulianui/ui` 独立子路径（无需额外装包），覆盖 54 种视觉类型与 9 种语义行为模式，直连 `@hulianui/tokens` OKLCH 语义色实现暗色零闪烁换肤；内置 4px 网格正交圆角路由、36 个 IT/云线条图标、纯 TS 几何与无障碍校验器 `verifyDiagramSvg`，以及 Mermaid / draw.io / Excalidraw / PlantUML 四种纯 TS 导入器。
  - **生态联动与统一导出**：`Diagram` 支持受控 `activeStep`、`highlightNodes` / `highlightEdges` 节点边聚焦，并自动感知 `Paper` 打印态切回干净纸面；复用 `Paper` 的 OKLCH → sRGB 颜色解析底座导出离线兼容 SVG/PNG；`Markdown` 新增 `renderCodeBlock` 钩子，配合 `createMarkdownDiagramRenderer()` 可直接将 `mermaid` / `plantuml` / `drawio` / `excalidraw` / `diagram` 代码块重绘为编辑风图示。
  - **`@hulianui/mcp`**：新增只读工具 `list_diagrams`，支持按类型、6 大布局家族、关键词与 9 种语义模式查询 54 种图示的组件名、必填 Props、导入语句与复杂度预算。

## 0.88.0

### Minor Changes

- e3c5ce6: feat(ui): `Table` 支持 `manualSorting` 且 `ProTable` 托管模式默认服务端排序并切排序回第 1 页

  - **Table**：新增 `manualSorting` prop（默认 `false`），传 `true` 时保留表头排序图标、点击交互与 `onSortingChange`，但跳过 TanStack 客户端 `getSortedRowModel()` 二次重排，严格按传入 `data` 的原始顺序渲染，避免服务端按数据库排序规则返回当前页后被前端再次打乱。
  - **ProTable**：托管模式（传 `request`）默认向内部 `Table` 传 `manualSorting={true}`（支持消费方显式传 `manualSorting={false}` 覆写）；切换表头排序时同步将 `page` 模式页码重置回第 1 页，与 `filters`/`params`/`cursor` 保持一致。

## 0.87.2

### Patch Changes

- ec73572: fix(ui): 修复 `Table`（含组合原语）在 `layout="fixed"` 下的列溢出与相邻列重叠问题

  - **Table 表头**：`layout="fixed"` 下对所有 `<th>` 补齐 `overflow-hidden`，并对非内建列的文本表头默认启用 `min-w-0 max-w-full truncate`（真实溢出时悬停自动补原生 `title` 展示完整列名），修复表头宽于列宽（尤其配合 `cellAlign="center"` 和排序图标）时向两侧溢出、与相邻列表头重叠的问题。
  - **Table 单元格**：`layout="fixed"` 下对 `<td>`（含骨架行与独立筛选行）补齐 `overflow-hidden`，未显式声明 `whitespace` 且非 `ellipsis` 时默认加 `break-words`，避免连续长串或不可换行元素冲破列宽盖住邻列。
  - **TableRoot 组合原语**：将 `layout` 下发至 `TableSkinContext`，`layout="fixed"` 时 `TableHead` / `TableCell` 同步启用上述防溢出兜底。

## 0.87.1

### Patch Changes

- c2f155f: fix(ui): 修复 `Statistic` 动效色继承与 `Tag` / `Chip` 在 `flex-col` 下的拉伸问题

  - **Statistic**：`animate` 启用 `<NumberTicker />` 时补充 `text-inherit`，避免默认 `text-foreground` 盖掉 `valueStyle.color`（深色卡片上数值变黑）。
  - **Tag / Chip**：基础样式补充 `w-fit`，防止在 `flex-col`（默认 `items-stretch`）容器中被横向拉满整行，同时保持 `items-center` 居中与 `className="w-full"` 覆盖能力。

## 0.87.0

### Minor Changes

- 82ae69c: feat(ui): 增强 `NumberField`、`Snippet`、`Coupon` 与 `ProTable` 的中后台场景能力（#455 #456 #457 #458）

  - **NumberField**（#455）：暴露 `placeholder?: string` 并透传至内部输入框，支持三态数字字段的留空提示。
  - **ProTable / SearchForm**（#456）：
    - `ProTable` 新增 `filterChips?: boolean | ProTableFilterChipsConfig`，内置 `FilterChipGroup` 已选筛选回显栏，自动映射 `search.fields` 标签与选项，支持单项移除（`×`）与「清除全部」并同步更新查询区与列表。
    - `ProTableActions` 补充 `getFilters()`、`setFilters()`、`removeFilter(name)` 与 `resetFilters()` 命令式能力。
    - `SearchForm` 补充 `onCollapsedChange?: (collapsed: boolean) => void`。
  - **Snippet**（#457）：新增 `size?: "sm" | "md"`、`variant?: "outline" | "plain"` 与 `onCopy?: (text: string) => void`，并在非 HTTPS 环境自动降级为离屏 `textarea` + `document.execCommand("copy")`（仅在真正写入成功后切换已复制态与触发回调）。
  - **Coupon**（#458）：新增 `kind="custom"`（配合 `face` / `faceLabel` / `faceSubLabel`）支持非面额类权益券，新增 `showAction?: boolean` 与 `readOnly?: boolean` 支持后台配置只读预览态。

## 0.86.0

### Minor Changes

- e0f4253: feat(ui): `Stat` 支持 `hintPlacement="inline"`，并修复 `Table` 多级表头 fixed 布局列宽被截断及表头 `headerTooltip` 交互体验

  - **Stat**：新增 `hintPlacement?: "below" | "inline"`（默认 `"below"`），可将注脚（`hint`）与数值、inline 趋势同行基线对齐展示，紧凑排布一排 KPI 卡。
  - **Table**：
    - 修复 `layout="fixed"` 搭配多级表头时，分组表头 `<th colSpan>` 错误取 `column.getSize()`（默认 150px）且缺少 `<colgroup>`，导致子列声明的 `size` 失效、表头文字被压扁截断的问题。
    - 优化 `meta.headerTooltip` 表头说明体验：触发按钮补充 `cursor-help`、`delay={100}` 与 `closeOnClick={false}`，弹层补充 `max-w-xs break-words whitespace-normal` 防止长说明单行撑宽。

## 0.85.1

### Patch Changes

- fb2185c: fix(ui,tokens): 修复 ModelViewer、TargetCursor、StickerPeel、StarBorder、OrbitImages、GhostCursor、GridScan、LightRays、PillNav 与 ScoreRing 的交互及渲染问题，并同步优化官网与业务 Demo 展示

  - **ModelViewer**：修正纵向拖拽与松手惯性符号（`-dy`），使上下旋转与指针移动方向一致。
  - **TargetCursor**：统一在 rAF 内驱动位移、缩放、自转与目标包裹（消除 CSS 独立 `rotate` 与 `transform` 叠乘导致的绕原点公转及悬停歪斜），四角改用显式双边描边还原 L 形准星，移除亮色主题下会致隐身的 `mix-blend-mode: difference`。
  - **StickerPeel**：将 `drop-shadow` 移至 `clip-path` 外层并外扩裁剪边距，高光层改用白光加图像 `mask-image` 消除外部灰块与刀切阴影；同步修正背面卷边初始 `top` 公式，消除悬停起始过渡穿模。
  - **StarBorder & tokens**：调整 `@keyframes hulian-star-border` 与光带几何渐变（`w-[200%] right-[-100%]` + `translate(0% → -50%)`），使上下流星光带全程明亮穿梭。
  - **OrbitImages**：默认 `radiusX` 从 `700` 调整为 `560`，左右留出安全边距防止轨道子项被外层容器裁切。
  - **GhostCursor**：消除 `premultipliedAlpha: false` 下的 `alpha²` 平方暗化，并以胶囊线段串联采样点提升烟雾拖尾清晰度与连续性（保持 4 采样点与 0.4 渲染缩放预算）。
  - **GridScan / LightRays**：将 `useGlCanvas` 画布容器拆为独立的 `absolute inset-0 z-0` 底层，防止传入 `h-full` `children` 将 `<canvas>` 顶出可视区，并修复 `GridScan` 视差指针监听目标。
  - **ScoreRing**：未显式传 `thickness` 时随 `size` 等比缩放环宽，并按净内径与行数自适应环心字号，修复小尺寸下内容撞环问题。
  - **PillNav**：调整 `aria-label` 属性顺序支持外部覆盖，并在文档侧栏顶部换用 `PillNav`。

## 0.85.0

### Minor Changes

- 4e0d683: feat(ui): ImageViewer 与 Image.preview 新增预览大图内悬停放大镜 `lens` 能力

  - **ImageViewer**：新增可选 `lens?: boolean | ImageViewerLensConfig`（支持 `zoom` / `size` / `defaultEnabled`），开启后在顶部工具栏提供放大镜开关按钮并支持 `L` 键切换；1x 加载完成态下悬停大图呈现圆形局部放大镜，滚轮放大至 >1x 时自动让位给拖拽平移，零破坏性变更。
  - **Image**：`ImagePreviewConfig` 同步新增 `lens` 并透传至内置 `ImageViewer`。

## 0.84.0

### Minor Changes

- 1ea1195: feat(ui): 手机外壳与 PreviewSandbox 新增系统状态栏与安全区避让；修复 LightRays 等 WebGL 背景组件 `var(--…)` 颜色解析变黑问题（#444 / #447）

  - **IPhone / Android / PreviewSandbox**（#447）：`IPhone` 与 `Android` 新增 `statusBar`、`statusBarTime`、`statusBarTone`（`"auto" | "light" | "dark"`，基于局部 `data-theme` 切换主题令牌）与 `homeIndicator`，开启后在屏幕顶部渲染标准系统状态栏（时间 / 信号 / Wi-Fi / 电量）并将内容区自动推至安全区下方，彻底避免灵动岛/打孔摄像头遮挡原型顶栏；`PreviewSandbox` 同步支持透传上述属性并从视口高度精确扣除系统栏安全区，保持内屏与视口 1:1 对齐零白边。
  - **LightRays 及同类 WebGL 背景组件**（#444）：抽取共享颜色解析工具 `lib/css-color`，在送入离屏 2D canvas 前先基于已挂载元素调用 `getComputedStyle(host).getPropertyValue(...)` 递归展开 `var(--…)` 及其 fallback，并增加哨兵校验防止未定义变量或非法色值静默退化为纯黑 `[0, 0, 0]`；同步修复 `LightRays`、`Beams`、`SoftAurora`、`Lightning`、`Silk`、`Plasma` 等 27 个 WebGL/Canvas 组件。

## 0.83.0

### Minor Changes

- 71044b8: feat(ui): 改进 PreviewSandbox 1:1 机身基线与外框缩放语义，PieChart 开放环形几何与描边参数（#441 / #442）

  - **PreviewSandbox**（#441）：开启 `showDeviceFrame` 且未显式传 `frameWidth` 时，移动端/平板/手表外框默认机身宽度改取 1:1 逻辑屏宽 + 双侧边框（如 `iphone: 410`、`android: 428`、`tablet: 862`，横屏同步翻转），容器空间不足时仍由 `frameScale` 自动等比缩小；套用设备或桌面外框时，数值型 `scale` 统一作用于整机 `frameScale`，保持内屏 `contentScale` 按 `"fit"` 严丝合缝铺满不留白边。
  - **PieChart**（#442）：新增可选几何与描边属性 `innerRadius`、`outerRadius`、`startAngle`、`endAngle`、`paddingAngle` 与 `strokeWidth`（默认值完全向后兼容，传 `strokeWidth={0}` 时同步取消描边白缝），支持 12 点钟顺时针起画（`startAngle={90} endAngle={-270}`）及按 PPT `holeSize` 定制无白缝细环进度图；`RadialChartProps` 与 `PieChartProps` 解耦为继承关系。

## 0.82.0

### Minor Changes

- cbddf7e: feat(ui): 补齐原型预览、设备横竖屏、轻克制胶囊 Tab 与密码门禁 6 项能力（#434–#439）

  - **Tabs / Segmented**（#434）：`TabsList` 新增 `shape="pill"`（全圆胶囊轨道与滑块）、`indicator="dot"`（选中文字保持 `text-foreground font-semibold` 高对比，前置 6px `tone` 强调圆点）及 `variant="pill"`（无凹槽透明画布 + 悬浮纯白圆角块，原生支持 `orientation="vertical"` 竖排窄侧栏分类导航）；`Segmented` 同步新增 `indicator="dot"` 与 `equalWidth={false}`（按内容自适应宽）。
  - **PreviewSandbox**（#435 / #436 / #437 / #439）：新增外部/托管 URL `src` 模式及 `allow` / `referrerPolicy` / `apiRef`（提供命令式 `reload()`）；新增 `desktopFrame="safari" | "chrome" | "window" | "none"` 及 `frameUrl` / `frameTitle` / `frameHeaderExtra`，支持桌面与自由视口联动库内浏览器/窗口外壳并统一参与 `frameScale` 自适应缩放；新增 `orientation="portrait" | "landscape"` 翻转对应机型视口并透传至设备外壳；新增无设备框模式下的 `elevated` 悬浮圆角阴影与 `stageClassName`。
  - **IPhone / Android / Tablet**（#437）：由真源 `lib/device-metrics` 统一推导横竖屏机身几何，新增 `orientation="portrait" | "landscape"`，横屏自动交换内屏逻辑尺寸并将灵动岛、打孔摄像头与前置摄像头同步定位到左侧居中，保持内屏比例恒等无白边。
  - **LoginForm / Input**（#438）：`LoginForm` 新增 `mode="password-only"` / `showUsername={false}`（隐藏账号框并跳过 `username` 必填校验）、`submitLabel` 覆写提交文案与默认密码显隐切换 `passwordToggle`；`Input` 新增 `passwordToggle` 属性，在 `type="password"` 时提供带无障碍国际化 `aria-label` 的明文切换按钮。

## 0.81.0

### Minor Changes

- 73c4da4: feat(ui): 补齐在线演示与视觉编辑器 7 项能力与新组件（#426–#432）

  - **DesignCanvas**（#426 / #427）：新增多选受控/非受控 API（`selectedElements` / `onSelectionChange` / `multiSelect` / `marquee` 空白区拖框多选、Shift/⌘ 加选、批量拖拽与批量删除 `onItemsDelete`）、元素旋转角度 `rotation` 与顶部旋转手柄（Shift 15° 步进）、`zIndex` 与 `groupId`、智能对齐参考线（`smartGuides`）、对齐/等距分布纯函数与 `apiRef` 命令；新增固定画板模式 `artboard`（外框/背景/标签/溢出裁切与半透明透显、`fitView` 优先适配画板）及动态世界坐标标尺 `rulers`。
  - **FitScreen**（#428）：新增 `interactive`（设为 `false` 自动附加 `inert` + `pointer-events-none` + `select-none` 适配缩略图静态预览）、`onScaleChange` 缩放系数回调、`forwardRef` 转发、`background` 及受控/命令式浏览器 Fullscreen API 封装（`fullscreen` / `onFullscreenChange` / `apiRef`）。
  - **SlideDeck**（#429）：新增全屏幻灯片放映器组件 `<SlideDeck />`（含 `<SlideFragment />` 与 `useSlideStep`），内部复用 `FitScreen` 等比缩放，支持 5 种页间转场（尊重 `prefers-reduced-motion`）、页内分步揭示、网格总览快速跳页（`G`）、键盘/滚轮/触控翻页、自动隐藏悬浮控制条与 `BroadcastChannel` 跨窗同步。
  - **PresenterView**（#430）：新增双屏演讲者视图组件 `<PresenterView />`，内置当前页与下一页/下一步实时预览、可调字号演讲备注、当前时钟与正计时/倒计时器、快捷翻页跳页及 `BroadcastChannel` 与 `SlideDeck` 双向同步。
  - **StageDraw**（#431）：新增演示期透明画笔批注与拖尾激光笔覆盖层 `<StageDraw />`，原生 Pointer Events + SVG，支持 `none`（完全穿透）/ `pen` / `highlighter` / `laser`（自动消散尾迹）/ `eraser`，归一化 0~1 坐标受控笔迹与撤销/重做/清屏。
  - **LayerTree**（#432）：新增设计画布图层面板 `<LayerTree />`，支持嵌套编组折叠、拖拽调整叠放顺序与跨层入组/出组（带插入指示线）、内置 9 类元素图标、显隐/锁定快捷切换、双击/F2 行内重命名及单选/多选/悬停联动。

## 0.80.0

### Minor Changes

- 6078bc9: feat(ui): 补齐 12 项中后台消费侧高频缺口（#413–#424）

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

## 0.79.0

### Minor Changes

- c73f49f: feat(paper): 图播放器补齐播放能力，控件与演示界面都能收起来。

  - **ProcessFigure**：新增 `autoPlay` —— 图进视口自己开播，滚出视口暂停、滚回来续播；读者按过暂停，或从正文引用 / 卡片上的定位按钮改了状态，就由读者接管，不再自动恢复；`prefers-reduced-motion: reduce` 下不自动播。新增 `loop`：播到最后一步回到第一步继续（默认仍是播完停下）。新增 `speeds` / `defaultSpeed`：倍速档位，控件上显示为 `1×` 这种按钮，点一下换下一档，`interval` 仍是原速基准。步骤控件因此多了循环开关与倍速按钮。
  - **PaperFigure**：新增 `hideCaption` / `hideDescription`，不渲染图注或图注第二行的状态说明（图号照常递增，后面的图不跳号）；新增 `collapsibleControls` / `defaultControlsCollapsed`，控件行可收起 —— 收起后不占一行（图下不再有按钮带），只剩图角上一个悬停 / 键盘聚焦才现的「显示控件」（触屏常显）；播放器不卸载，收起状态下自动播放照常走。
  - **PaperPresenter**：新增 `hideChrome`，放映时可以只留幻灯片画面；顶栏的「隐藏界面」把标题、页码、退出与翻页条一并收走，画面右上角的「显示界面」随时唤回。

### Patch Changes

- c73f49f: fix(code-block): 标题栏有自己的底色，与代码区分开。

  有 `lang` 时标题栏（左侧语言名、右侧复制等操作）此前与代码区同色（`--hl-cb-bg`），短块上几乎看不出哪一条是外壳、哪一条是内容 —— 整块只剩一片灰。现在标题栏吃 `--hl-cb-head-bg`：亮色下比代码区再深一档，暗色下比代码区更亮一档（亮暗的「沉」本来方向相反），两态都能一眼分出标题栏。代码区底色不变。需要在局部换底（如在深色 hero 上放代码块）时，`--hl-cb-bg` 与 `--hl-cb-head-bg` 可以分别覆盖，不会只改一半。

## 0.78.0

### Minor Changes

- afb8c51: Paper 新增章节三件套：`PaperSection`（CSS 计数器自动层级编号 1 / 2.1，服务端渲染与打印都有号）、`SecRef`（正文引用「第 2.1 节」/ "Section 2.1"，点击滚动并描边）、`PaperOutline`（从章节注册表生成目录，内部复用 Anchor 滚动高亮）。`Paper` 的 `labels` 新增 `section`。

  `FigureStep` 新增 `until`：从某一步起被取代、不再画出（「全部」状态与导出 SVG 里也隐藏），用来画会移动的分支指针、被替换的旧节点。

  `FigRef` 不写文字时，若 `state` 是该图的打印分图之一，自动写成「图 1(b)」/ "Figure 1(b)"，分图字母与打印版一致。

  `usePaperNavigate()`：命令式跳到图 / 公式 / 章节，与 `FigRef` / `SecRef` / `EqRef` 共用同一套「滚进视野 + 描边」逻辑。`Button` 这类本身就是交互元素的触发器用它在 `onClick` 里跳转，不必再 `render={<FigRef/>}` 嵌套引用、继承链接下划线。

## 0.77.0

### Minor Changes

- 659f0c0: feat: 文档站首页与顶栏改为全部由组件构成，此前写在站点本地的视觉补丁回流成组件能力。新增 5 个组件、3 个子件导出，补齐 14 个组件的 prop；所有新 prop 的默认值都不改变存量渲染（ColorSwatchPicker 选中外环一处除外，见下）。

  - **新组件**：`AccentScope`（局部换主色色相，配 tokens 的 `[data-accent-scope]`）· `IconTile`（功能 / 通知文字左边的图标方块，三尺寸 × 三变体 × 六语义色 + 分类色）· `SectionHeader`（eyebrow + 分节大标题 + 主色强调半句 + 导语）· `WindowFrame`（三色点标题栏的应用窗口外框）· `FadeMask`（把内容向一边或从中心向四周淡出到透明）。
  - **新子件**：`CommandTrigger`（搜索框样子的命令面板入口，`shape="pill"`、`collapseBelow` 窄屏收成图标钮）· `NavbarMenu`（窄屏折叠菜单，与 `NavbarMenuToggle` 同一个 `breakpoint`）· `SnippetGroup`（多条命令堆叠在同一张卡里，`overlay` 放 BorderBeam 等装饰层）。
  - **Tabs**：`TabsList variant="card"`（带描述的卡片 tab，竖排纵向堆叠）；`Tabs autoPlay={ms}` 自动轮播，选中 tab 底部进度条走满即换，悬停 / 聚焦 / 不在视口时暂停，减弱动效时不启用，访客选过一次即停。
  - **Card**：`variant="primary"`（主色渐变底，自动挂 `data-surface="inverse"`，卡内组件自动反色）、`interactive`、`render`（整卡渲染成链接）。
  - **Navbar**：`size="sm"`、`variant="page"`；`NavbarItem variant="soft"`（选中铺主色浅底，链接整块可点）；`NavbarMenuToggle breakpoint`。
  - **Brand**：`variant="bare"`（无徽章底）、`maskSrc`（单色 logo 按形状着色，跟随主题色 / AccentScope）。
  - **Segmented**：`shape="pill"`；段可给 `render`（如 `<a href>`），整组按链接组处理（`role="group"` + `aria-current="page"`）。
  - **Tag**：`shape="pill"`、`render`（可点标签）。**Link**：`tone="muted"`、`arrow`。**Heading**：`size="display"`。
  - **AnimatedThemeToggler**：`variant="ghost"`、`size="sm"`（与 Button `iconSm` 同高）。
  - **Progress**：`tone="inverse"`（彩色卡上的白条）。**Avatar**：`tone="brand"`、`ring`。**Snippet**：`muted` 次要行。**Spotlight**：`blend="transparent"`、`size` 两值为椭圆。
  - **ColorSwatchPicker**：`shape="circle"`。选中外环由 `ring-offset` 改为 `outline-offset`：间隙从「画出来的页面底色」变成透明，放在卡片上不再露出一圈与卡面不同的底色（页面底上视觉不变）。

## 0.76.0

### Minor Changes

- 1fa6ab0: feat(code-block / markdown / code / kbd / prose / snippet / code-diff / segmented / curved-loop / table): 代码展示美学与长内容体验，外加一批视觉缺陷修复。

  - **CodeBlock**：有 `lang` 时渲染标题栏（左侧语言名、右侧操作区），不再靠 `pt-8` 让位浮字；无 `lang` 时操作区悬浮在右上角，悬停 / 键盘聚焦时出现（触屏常显），复制按钮不再压住首行。代码区换成比 surface 沉半档的底色，行号列同色、线条减淡。新增 `defaultWrap`（长行初始换行）；内容真有一行放不下时操作区出现「自动换行」开关。新增 `maxLines`：超出即折叠，底部渐隐 +「展开全部 N 行」，收起时把块顶拉回视口。
  - **Markdown**：新增 `codeBlock`，把 `maxLines` / `defaultWrap` / `lineNumbers` 等透传给每个围栏代码块。
  - **Code / Prose 行内代码**：去掉 `whitespace-nowrap`，超长路径 / URL 不再撑破窄容器；折行时每截各自带圆角内距。加 `shadow-xs` 轻浮起。
  - **Prose 折叠块**：`<summary>` 的原生实心三角换成线性 chevron，展开时旋转朝下。
  - **Kbd / KbdGroup**：新增 `tone="primary"`（品牌浅底 + 品牌边），替代文档站首页的 className 覆盖。
  - **Snippet / CodeBlock**：复制等图标按钮 hover 改为品牌色高亮。
  - **CodeDiff**：文件头从灰带改为 surface 亮底 + 文件图标 + 加粗文件名 + 彩色统计药丸。
  - **Segmented**：段内放 Tag 等富内容时不再贴边 —— 等宽改由 grid 实现，各段宽度取最宽那段。
  - **CurvedLoop**：viewBox 按曲线与字形实测现算，向上弯（`curveAmount` 负值）时顶部不再被裁；组件高度因此等于文字真实占用高度（默认参数下比以前高）。
  - **Table**：外壳自带 `bg-surface`，冻结列与吸顶表头同源，不再借容器背景。

- 1fa6ab0: feat(tabs / segmented)!: `TabsList` 与 `Segmented` 的 `tone` 默认值由 `neutral` 改为 `brand` —— 选中文字默认吃品牌色（solid 即「白药丸 + 品牌蓝字」），underline 下划线同色。**视觉变更**：不传 `tone` 的存量 tab 条与分段控件选中色会从前景色变成品牌色；要旧观感显式传 `tone="neutral"`（与改动前逐字相同）。

## 0.75.1

### Patch Changes

- cea4c5c: fix(code-block): `lang` 为 `text` / `txt` / `plain` / `plaintext` 时按纯文本输出，不再着色。此前这几种语言落进「其它语言按 JS 家族近似」的兜底，文本里的 URL 从 `//` 起被当成行注释整段斜体，撇号与引号之间的内容也会被当成字符串着色。Markdown 里 ` ```text ` 围栏同样受益。

- 235ece4: fix(markdown): 链接文字内部解析行内标记。CommonMark 允许 `` [`代码`](url) `` 与 `[**粗**](url)`，此前链接文字按纯文本原样输出，反引号和星号会被当字面字符显示出来；现在与粗体、斜体一样递归解析。

## 0.75.0

### Minor Changes

- 3a72195: feat(stat): 新增 `deltaPlacement`，`"inline"` 时趋势（`delta` + `deltaLabel`）排在数值同一行右侧、图表独占卡底。默认 `"below"` 与此前一致（数值下方、图表之后）。带 `chart` 的 KPI 卡推荐 `"inline"`：读数 → 涨跌 → 走势一路向下，不用隔着一张图去找涨跌修饰的那个数。

### Patch Changes

- 3a72195: fix(animated-list): 入场改为子项露出一点就触发（`viewport.amount: "some"`）。此前要 40% 进入视口，放在被 `overflow` 裁掉一部分的容器里（横向出血的展示墙、溢出裁切的卡片）时可见部分永远凑不够，整列一直空白。

- 3a72195: fix(cascader): 搜索无结果时的「无匹配项」改为 `role="none"`。此前它是不带角色的 `<li>`，在 `role="listbox"` 里带着隐式 listitem 角色，axe 按 critical 级 aria-required-children 报错，屏幕阅读器会把它读成列表框里一个不可选的怪成员。

- 3a72195: style(segmented): 只有选中段用 `font-medium`，未选中段改为常规字重，选中态多一道字重信号。各段等宽（`flex-1`），切换时字重变化不挤动布局；Tabs 的段按内容定宽，未跟着改。

- 3a72195: fix(snippet): 宽度不再超出父容器。不带空格的长串（URL、token）装不下时在任意位置折行（`overflow-wrap: anywhere`），带空格的命令仍按词换行；此前它不折行，会把 Snippet 连同父级一起撑出视口。

- 3a72195: fix(color-swatch-picker): 选中对勾改为纯白描边加一圈很淡的深色描影。此前用 `mix-blend-difference` 取反相，颜色是底色的补色——蓝底出橙勾、绿底出粉勾，选中态看着像出错。

## 0.74.1

### Patch Changes

- 224952c: fix(paper): `PaperPresenter` 的演示层沿用 `Paper` 所处的主题岛。演示层经 Portal 挂在 `body` 下，原先继承不到外层的 `data-theme`：`Paper` 放在暗色岛里，演示却跟着全局主题走。现在打开时取 `Paper` 最近的带 `data-theme` 的祖先（含 `Paper` 自己）标到演示层上，演示中切换主题也跟着变；主题在 `<html>` 上时不额外标注。

- 224952c: feat(tokens): 新增衬线字体变量 `--hl-font-serif`，经主张层映射给 `--font-serif`，`font-serif` 工具类改由它驱动。默认值与 Tailwind 的衬线栈逐字一致，不设它的项目渲染不变；汉字经末尾的 `serif` 通用族落到系统宋体。`Paper` 的正文字体栈改为 `var(--paper-font, "STIX Two Text", "Times New Roman", var(--hl-font-serif, serif))`：西文仍先用 STIX Two Text / Times New Roman，中文与兜底回落到 `--hl-font-serif`，因此设它就能一并换掉论文里的中文衬线；`--paper-font` 照旧整个替换。

## 0.74.0

### Minor Changes

- 5e58089: Paper 的公式自动编号：`PaperEquation` 在 `Paper` 里不传 `number` 时和图号一样用 CSS 计数器自动编号，服务端渲染与打印都有号；传值是手写覆盖、不占号（同 LaTeX `\tag`），`null` / `false` 不编号；在 `Paper` 外不传仍不编号。新增 `EqRef`（主入口，不依赖 KaTeX）：正文显示「公式 (1)」/ "Eq. (1)"，按文档顺序取号并与计数器一致，手写覆盖的号原样显示；点击滚到公式并描边，没有 JS 时是普通锚点，打印形态下去掉链接色。`PaperContentLabels` 与 locale 新增可选 `equation`。

- bbebd58: Paper 新增公式与图联动。`@hulianui/ui/math` 导出 `PaperEquation`：LaTeX 里用 `\term{name}{…}` 标出可交互的项，`terms` 配置点击后驱动哪张图（切到预设，或由当前状态算新状态）；悬停 / 聚焦项时，图里用主入口新增的 `usePaperTerm(name)` 绑定的控件一起高亮，反之亦然。项上叠透明的真按钮，键盘与读屏可达；`\term` 展开成 KaTeX 的 `\htmlData`，trust 只放行这一种，`\href` 等照旧拒绝。KaTeX 不进主入口。

- bbebd58: Paper 新增 `usePaperExport()`：`exportFigureSvg(id, stateKey, options?)` 把某张图的某个预设导出成独立的 SVG 文本，供投稿插进 Word 或转 PDF 进 LaTeX。导出在屏幕外用图的同一个「状态 → 画面」函数重画，逐个元素把计算样式写成 SVG 表现属性，`oklch()` / `oklab()` 等颜色换成十六进制，透明度并进 `fill-opacity` / `stroke-opacity`，去掉 class 与 data 属性，不再依赖页面 CSS；默认按亮色主题导出（`theme: "current"` 按当前主题），动画与过渡不进文件，正文里的图不受影响。可选 `background` 底色与 `width` 输出宽度。画面不是单独一个 `<svg>` 时 reject 并说明原因。

- bbebd58: Paper 新增标题区与参考文献。`PaperHeader` 排题目（上粗下细两条线）、作者与单位、说明行和摘要；`Bibliography` 按 `entries` 顺序编号，`Cite` 按 id 取号，多条引用排序去重、连续三条及以上压成 `[1–3]`，点击滚到条目并描边，打印形态下去掉链接色。「摘要」「参考文献」标题跟随 `Paper` 的 `labels`（新增可选的 `abstract`、`references`）。

- bbebd58: Paper 新增 `PaperPresenter` 答辩演示：全屏把论文里每张图的预设按文档顺序串成幻灯片，←/→、空格、PageUp/PageDown 翻页，Esc 退出且焦点回到触发按钮。演示层复用图的「状态 → 画面」函数重画，不搬动正文里的图，也不改它的状态；图的控件在演示里照常可用。`PaperFigure` / `ProcessFigure` 新增 `presentStates` 选定演示哪些预设。

- 5e58089: Paper 新增 `FigureRaster`：图里的热力图、注意力矩阵等栅格放在图的 `<svg>` 里，`draw(ctx, { width, height, color })` 在离屏 canvas 上画、编码成 PNG 写进 `<image href>`。栅格与矢量部分共用 `viewBox` 坐标，打印分图各画一份，演示层按舞台缩放，`exportFigureSvg` 原样内嵌（补 `xlink:href`，得到一份混合 SVG）。`color()` 按栅格所在位置的主题解析 token 颜色，页面明暗切换时重画，导出总是亮色；`pixelated` 按整数倍最近邻放大编码，Word / PDF 里也保持锐利方块。服务端渲染输出无 `href` 的占位 `<image>`。画面是裸 canvas 时导出的报错信息改为指向 `FigureRaster`。

- c03b065: feat(paper): 新增 Paper 动态论文插图（首片）。`Paper` 管呈现形态（阅读 / 打印）和图的注册表，`labels` 让论文内容的语言（图注前缀、自动引用）独立于界面语言；浏览器打印前自动切到打印形态、打印完切回；图号用 CSS 计数器，服务端渲染和打印都有号。`PaperFigure` 的状态是任意值加一组有名字的预设，`children` 是「状态 → 画面」的函数；打印形态下主图画 `printState`，`printSubfigures` 展开成 (a)(b)… 分图，控件不渲染。`ProcessFigure` 是一步步讲的图，图里用 `FigureStep` 标出每一部分属于哪一步：当前步不透明、讲过的半透明、没讲到的很淡但不隐藏；自带上一步 / 下一步、逐步按钮、「全部」和自动播放。`FigRef` 是正文引用，点击把图切到对应预设、滚进视野并描边，没有 JS 时退化成锚点。tokens 新增 `hulian-paper-flow` 关键帧，给当前一步的流动虚线用。

## 0.73.3

### Patch Changes

- 9d99cb6: Markdown：粗体 / 斜体内部的行内标记现在会正常解析。此前 `` **带 `代码` 的粗体** ``、`**[链接](url) 加粗**` 会把内层标记连同反引号、`*` 一起当字面文本吐出来 —— 那段字现在真的渲染成 `<code>` / `<strong>` 内的 `<a>`，嵌套也不再打乱同一行后续标记的位置。

- 63118ca: Marquee：无缝循环用的复制份在 `aria-hidden` 之外补 `inert`。副本里一旦有链接或按钮（例如首页技术底座跑马灯），它们对读屏隐藏却仍能用 Tab 聚焦 —— axe 判 `aria-hidden-focus`（serious）。`inert` 一并封掉焦点与指针，视觉完全不变。

## 0.73.2

### Patch Changes

- 839f83e: fix(ime): CodeEditor、ColorPicker 色值输入框、ScopeMatrix 新增输入框在输入法合成中（拼音候选未上屏）按 Enter 不再触发换行 / 提交；PromptInput 原有的 `isComposing` 判断补上 Safari 的 `keyCode === 229` 兜底（WebKit 先派发 compositionend，确认键到达时 `isComposing` 已为 false）。表单示例的密码框补 `autocomplete="new-password"`、邮箱补 `autocomplete="username"`。

## 0.73.1

### Patch Changes

- f599efa: fix(pro-table): 密度切换按钮的图标随当前档位变化（宽松 rows-2 / 标准 rows-3 / 紧凑 rows-4）。此前图标恒为 rows-3，点击后行高变了按钮却不变，看起来像没生效。

## 0.73.0

### Minor Changes

- 1393aed: feat(tokens): 补齐颜色之外的结构令牌，修正亮色 hover 对比度，并把控件圆角与容器圆角分开。**有视觉变化**，升级后请过一遍自己的页面。

  **悬停对比度（修复）**：亮色下五个语义色的 `--color-*-hover` 此前取的是更亮的一档，实心按钮悬停时白字对比从 5.8–7.0 掉到 3.5–4.05，全部够不到 AA 4.5。现在两个主题都朝更深走一步（亮色 700 → 新增的 800 档），悬停时白字对比为 8.1–9.4。新增原语 `--brand-800` / `--danger-800` / `--success-800` / `--warning-800` / `--info-800`。

  **结构令牌（新增）**：`--hl-radius-control`、`--hl-control-h-xs/sm/md/lg`、`--hl-duration-fast/base/slow`、`--hl-opacity-disabled`、`--hl-text-2xs/3xs`、`--hl-z-overlay`，默认值见 `packages/tokens/README.md`。组件里对应的字面量（`h-10`、`duration-300`、`disabled:opacity-50`、`text-[11px]`、`z-50`）全部改成带回退的任意值，例如 `h-[var(--hl-control-h-md,2.5rem)]`；回退值等于默认值，所以 `@hulianui/ui` 配旧版 tokens 时渲染不变。用 `className` 覆盖的写法（`h-auto`、`rounded-full`、`z-10`）照常生效。

  **控件圆角 8px**：按钮、输入框、选择器触发器、分段轨道、Tab、图标按钮、侧栏菜单项从 `--radius`（10px）改为 `--hl-radius-control`（默认 `--radius` 的 0.8 倍）；Segmented / Tabs 的滑块随之减到 4px 保持同心。容器（Card / Dialog / Popover）不变。想保持旧观感：`:root { --hl-radius-control: var(--radius); }`。

  **中性色**：灰阶色相从 286° 并到品牌轴 258°；亮端梯子改为等步长（`--gray-50` 0.985 → 0.98，`--gray-100` 0.967 → 0.96），卡片与页底的亮度比从 1.04 升到 1.06，hover 底与静息底从 1.10 升到 1.12。

  **其它**：`--radius` 从亮色主题块挪到 `:root`，嵌套的亮色岛不再把消费方改过的圆角重置回默认值。7 处 `disabled:opacity-40` 统一到 `--hl-opacity-disabled`（0.5）。Select 多选标签此前用了未定义的 `bg-surface-raised`（没有底色），改为 `bg-surface-hover`。`ShimmerButton` 的 `borderRadius` 默认值改为 `var(--hl-radius-control, var(--radius))`。

  写了 `.fixed.z-50` 这类选择器去找瑚琏浮层的测试需要改：类名现在是 `z-[var(--hl-z-overlay,50)]`。

## 0.72.0

### Minor Changes

- c49e3dd: feat(org-classroom): 新增 OrgClassroom 组织工位平面。一人一张单人桌，同一行的桌子拼成长条，按部门分区；座位是 Blender 预渲染的等距精灵图，拆成阴影、颜色组遮罩和白模光照三层，遮罩填主题色、光照用 multiply 叠上，所以人跟 `--color-foreground`、桌面跟 `--color-surface`、围巾跟分区 `accent`，深色模式不用重新出图；图片以 WebP data URI 打进源码，零运行时依赖、不需要 WebGL。点击按像素判断：点到桌椅人身上选中座位，点到透明处落到分区地板并聚焦分区，前后重叠的座位不会互相抢点击。座位是真按钮，Tab 按排列顺序走，聚焦和选中都有描边光晕，Enter 打开人员卡；人员卡里改状态，关闭按钮或 Esc 关闭并把焦点还给座位。排布按组件自身宽度切换，场景缩小后人名气泡收成状态圆点。`Zone.facing` 设定每个分区的人面朝平面图哪边，`view` / `onViewChange` 加指南针旁的两颗按钮旋转观察视角，`northDeg` 让指南针指向真北；指南针画成地面上的圆的投影，和地板同一个透视。默认状态文案锁定为「在岗 / 忙碌 / 会议中 / 休假 / 面试中」。这一版没有拖拽换座、平移缩放、KPI 栏和面试间。

## 0.71.0

### Minor Changes

- 9327f21: feat(sequence-diagram): SequenceDiagram 补齐注释、无效输入处理、空态、配色与动效。`messages` 里可以放 `{ type: "note", over }` 注释，和消息同轴按数组顺序排列，`over` 一个 id 贴生命线、两个 id 横跨两线，读屏念「注释（甲 与 乙 之间）：」。重复的参与者 id 不再多画一条空生命线，重复的消息 id 只画第一条，引用不存在参与者的项不画；三种情况开发期各告警一次，新增纯函数 `validateSequence` / `analyzeSequence` 拿到明细。没有可画的消息时显示「暂无消息」。配色走语义令牌、只作第二通道：同步 `primary`、异步 `info`、返回 `muted`，注释 `warning-subtle`，列头 `primary` 顶边。动效只在挂载时播一次：行按顺序淡入、箭头线从发送方伸向接收方；`activeId` 变化时高亮平滑过渡，并把当前一步横向滚进图里；减弱动效时全部关闭。图横向溢出时才进 Tab 顺序，焦点环可见，方向键可滚。`ref` 落到根 `<figure>`。类型变化：`SequenceRow` 现在是 `SequenceMessageRow | SequenceNoteRow` 联合，读 `row.message` 前先判 `row.type === "message"`。`@hulianui/tokens` 新增关键帧 `hulian-sequence-in` / `hulian-sequence-draw`；tokens 未升级时这两个动画不生效、元素直接显示终态。

## 0.70.0

### Minor Changes

- 05bd2f6: feat(sequence-diagram): 新增 SequenceDiagram 时序图（只读首片）。参与者从左到右、消息自上而下；`kind` 分同步调用（实线实心箭头）、异步消息（开口箭头）和返回（虚线），`from === to` 画成自调用回环，文案借用右边一列不至于几个字就折行。`autoNumber` 加序号，`activeId` 高亮当前一步并标 `aria-current="step"`。消息层和生命线层共用同一套网格列，箭头端点不靠测量 DOM。列宽不够时整张图在自己的区域里横向滚动，页面不溢出。读屏按有序列表逐条念「甲 发给 乙（同步调用）：文案」，箭头在 `aria-hidden` 装饰层里，前缀跟随 `ConfigProvider` 语言。这一片没有标注、分组框、激活条，也不能点选消息。

## 0.69.1

### Patch Changes

- 7bf3302: fix(novel-reader): 菜单收起时正文被纸色层盖住，整页空白。纸色层是 `absolute`，收起菜单时正文视口只有 `h-full`、不是定位元素，按 CSS 绘制顺序纸画在了正文上面；DOM 里文字都在，屏幕上什么也看不见。菜单展开时视口改成 `absolute`，所以只有默认状态出问题。视口在收起时也改为 `relative`，补了一条真实浏览器的命中测试。

## 0.69.0

### Minor Changes

- 2f349ef: feat(flow): 连线可以带一段可选文案 `FlowEdge.label`。不传，或去掉空白后为空，画布、点击、删除和读屏结果与现在一样。有文案时，标签放在它自己这条贝塞尔离开中点的外侧，并用短引线连回曲线上的那个点，给两端连接桩、两端节点和选中后的删除钮让位；长文案最多按 10rem 换行，不截断。交叉或贴得很近的连线不会互相避让，标签仍可能叠在一起。连线路径仍画在 `aria-hidden` 的 SVG 里，标签名挂在这层外面的分组上，辅助技术读得到这段文字。这一步只补名称，没有键盘逐条选中、删除或焦点恢复。尚未发版，文档站生产环境还没有这项。

- 815d5df: feat(novel-reader): 三处收口，都是「做阅读产品时才暴露」的缺口。

  **`defaultChromeOpen`**：沉浸阅读默认收起顶栏/底栏（点正文中间三档唤出），但做阅读站落地页时，第一眼看到的是**一页没有返回、没有目录、没有设置的白纸**——用户不知道能点什么。新增这个 prop，默认 `false` 与旧行为完全一致；阅读产品首页传 `true`，首屏就带着顶栏（返回、书目、目录、设置）落下。

  **纸色是真的纸**：此前 `day` 与 `default` 渲染完全一样（都是 `bg-bg`），`eye` 只是 `bg-success/12` 的一层绿膜，`night` 是纯 `bg-surface` —— 四档名不副实。现在全部从语义色混出来：`day` 偏暖（`warning` 6%）、`eye` 偏青（`success` 11%）、`night` 暗底混 5% 暖色、`oled` 才接近纯黑。换主题时纸色跟着走，不会出现「暗色页面里夹一张雪白纸」。

  **纸铺满视口，不铺在 `<article>` 上**：正文只有几百字时，画在 article 上的纸会在最后一行齐刷刷截断——半页米色、半页白，像渲染坏了。纸色与 `data-theme` 一并挂到滚动视口上（视口是满高的），「菜单跟页面 token、纸色只包住正文」这条约束仍然成立。连带把连读模式的内容层定为 `min-h-full`，正文容器才撑得住整屏。

- f7ed85e: 新增 NovelReader 与 NovelEditor。阅读进度只记章节和字符偏移；翻页（滚动 / 覆盖 / 仿真）、字号、行距、栏宽和纸色收在同一套底部设置里，菜单默认不占位。章首放上一章、章末放下一章，都在正文流里；第一章和最后一章不放用不到的那一枚。不靠整页常驻顶底栏。

- 815d5df: feat(novel): 正文的字族、字号和行距可以真正落到字上。

  **`NovelReader.articleClassName`**：字号和行距本来就写在正文 `<article>` 上，字族之前换不了。阅读站要把正文换成宋体，用这个 prop，不要在外面写 `[&_article]` 去改组件内部。

  **`Markdown.inheritTypography`**：内部 Prose 钉死了 `text-base` 和 `leading-7`，阅读器里改字号、行距时正文不动。打开后这两项跟外层走。文档页默认关闭，表现不变。

  **`NovelEditor.previewClassName`**：预览区可以铺成和阅读器同一张纸、同一副字。编辑栏仍是工具，不把整屏写成后台。

- 815d5df: feat(tag): 新增 `color` 分类色轴。`tone` 是六档语义色，回答「它现在是什么状态」；但「它属于哪一类」——渠道、业务线、文件类型、标签体系——常有十几二十种，语义色接不住，硬映射只会让「成功」和「渠道 A」共用一个绿，读的人再从颜色反推含义就会错。`color` 走 `resolveTone`（与 `Dot.color` / `Brand.color` / `ChartSeries.color` 同一条路径），语义色名（`chart-1..6` / `primary` …）、任意 CSS 颜色、`var(--color-*)` 都收；soft / outline / solid 三档都从这一个色派生（12% 混合底 / 描边 / 实底），自动吃明暗主题，不必为每个色再准备亮暗两套值。与 `tone` 同时传时 `color` 优先，`tone` 保持语义不变。文档站同时补上此前示例与 Playground 都漏掉的 `info` 档——六档语义色在页面上一直只展示了五档，看起来像「只有 5 种配色」。

## 0.68.0

### Minor Changes

- 8b8e941: fix(tree-select): 浮层此前只钉了宽度下限（`min-w-[var(--anchor-width)]`），没有上限，于是宽度是 shrink-to-fit——等于**整棵树里最长的那个 label**。三件事叠在一起：行上的 `truncate` 在容器无上限时根本不限制固有宽度；折叠着的子树仍在 DOM 里（高度被压成 0，`overflow:hidden` 的容器 max-content 仍由内容决定）；浮层没有 `max-w`。结果是一个从没被展开过的长节点名就能把浮层撑得比视口还宽，被 Positioner 推到贴左边缘，与触发器完全对不上（消费方实测：203 字的节点名 → 1536px 浮层，视口 1280px）。现在上限钉在 `min(32rem, var(--available-width))`：只钉「不超出视口」还不够，288px 的触发器配那个节点名仍有 1270px、照样盖住半个页面，32rem 让浮层留在触发器的量级上；宽字段不会被压窄，CSS 里 min-width 恒赢过 max-width。同一份浮层配方还在 `Select` 与 `Combobox` 上（同样只有下限、项上同样有 `truncate`），一并钉上。另新增 `TreeSelect` 的 `popupClassName`（此前 `className` 只落触发器，浮层连临时兜一下的余地都没有）与 `virtual` 透传（内部 Tree 早有虚拟滚动，从 TreeSelect 没有入口——上万节点的教材目录在收拢式选择器里比在常驻树里更常见）(#359)

## 0.67.0

### Minor Changes

- acc418a: feat(question-editor): 度量行的三个字段（难度 / 分值 / 预估用时）此前恒定渲染，没有出口。而**「一道题值几分」往往不是题的属性，是它在某张卷上的属性**——同一道题期中卷 8 分、单元测 5 分，分值属于「卷 × 题」这条关系。采用这套建模的消费方在录题页会被迫显示一个填了也不该生效的分值框：老师填了要么与产品口径冲突（题库里出现「这道题 3 分」），要么被提交时静默丢掉，两条都比不显示更糟；`estimatedMinutes` 同理。现在收 `hiddenFields`（`"difficulty" | "score" | "estimatedMinutes"` 的数组）：关掉的字段不渲染，那一行的列数跟着实际字段收（关一个收成两列，三个全关整行不渲染），**且编辑器对它一个字都不写**——切题型不再按默认分表换算 `score`，因为不显示却照写就是静默改数据。值本身照旧原样进出 `Question`，`validateQuestion` 也照旧。只有度量行那三个给关：题干 / 选项 / 答案 / 解析是题之为题的部分。此前唯一的绕法是把 `defaultScoreByType` 整表压成 0——那只是不再凭空造分，输入框还在 (#358)

## 0.66.0

### Minor Changes

- 7d92cb4: feat(page-header): `meta` 此前恒定渲染成标题行下面那条 `<ul>`，位置不可选。只有两三个短事实值时（`沪科技版` · `4 章` · `0 题` · `原件 105MB`）那一整行几乎是空的，白白把页头拉高一档；而这些值本来就与 `subTitle` 同字号同色，视觉上就是一串。新增 `metaPlacement`（`"block"` 默认 / `"inline"`）：内联档把这条 `<ul>` 挂进标题群、去掉 `mt-2`，排在 `subTitle` 之后、`tags` 之前（同一串弱化小字不被状态标记劈开），有 `subTitle` 时在它与第一项之间补一个同款分隔符——否则第一处是空格、后面全是中点，看着像漏写；没有 `subTitle` 则不补，标题是另一档字号字重，紧跟一个中点会读成「标题也是一项」。两档语义完全一样：仍是 `ul`/`li`、仍自动跳过空项、分隔符仍是 `aria-hidden` 装饰位。这条是 #240 的延续：那次解决「有没有 meta」，这次解决「放哪」，消费方不必再为了排成一行把版本名和事实值 `join(" · ")` 塞进 `subTitle`——一拼成文本，列表语义、空项跳过、装饰位分隔符就全丢了 (#357)

## 0.65.1

### Patch Changes

- 1b7a63c: fix(pro-table): 受控行选择（传了 `rowSelection` + `onRowSelectionChange`）下 `clearSelection` 是空操作——它写死了清内部 state，而受控模式渲染读的是传进来的那份，于是批量条不消失、行仍是选中态、消费方 state 不变，按钮却在、能点、有 hover 态，和 #202 一样安静。三条出口是同一个函数，此前一起失效：批量条里内置的「清空」、`batchActions` ctx 给的 `clearSelection`、`actionRef.clearSelection()`。现在跟着 `setSelection` 分流（受控走 `onRowSelectionChange`，非受控仍清内部 state）。顺带把 `actionRef` 的实现体改走 ref：句柄此前只在 `managed` 变化时重建，闭包里的 `onReload` / `onRowSelectionChange` 定格在首次渲染那一份，而这两个 prop 写成内联箭头是常态——命令式那条路会调到旧回调，修完分流之后这一点尤其要命 (#356)

## 0.65.0

### Minor Changes

- 3d0b0b5: feat(question-editor): 题图缩略图条此前只有「缩略图 + 删除 + 插入图片」，从自造表单迁过来的消费方丢了三件本来有的能力；现在补齐：每张图底下一对「前移 / 后移」（题图顺序就是它们写在题干末尾的顺序，也就是组卷预览、学生端与 docx 导出里的显示顺序，此前要调序只能删掉重传一遍），点缩略图用 `ImageViewer` 打开看大图（80px 够认出是哪张，认不出几何题图里的字母标注），上传失败那一行留住原来的 `File` 并给出「重试」（此前只能关掉提示重新选文件）。调序照常经 `onChange` 回传整份 `Question`，不另开 `onSortFigures`：顺序本来就是 `stem` 的一部分，编辑器手里既有题干也有 `figureFilter`，多一个口子只会让题图顺序有两个真源；用按钮而不是拖拽，与本编辑器里选项调序同一套交互，键盘与读屏天然可用，也不必为一条缩略图条把 dnd-kit 塞给所有 `@hulianui/ui/math` 消费方。类型 / 大小 / 张数上限仍由消费方在 `onUploadFigure` 里 `throw` (#354)

### Patch Changes

- 3d0b0b5: fix(question-editor): 题干输入框底下那块预览恒是 `<Formula>`，它不认 markdown 图片语法——0.64.0 的 `figureFilter`（#353）把行内公式图划出题图之后，那些引用**按设计**留在题干正文里，于是预览把 `![7x+5<5x+1](import/formula/….png)` 原样印成一串源码；现在题干预览改走库内题干渲染的同一条路（`QuestionCard` / `QuestionAnswer` 共用的那一块），图画出来、`macros` 一并透传，老师在输入框底下看到的就是展示端会渲染出来的东西。没给 `resolveFigure` 时仍退回默认预览（那条路一样解析不出图）；正文里既没公式也没图时预览整块收起——那时它与输入框逐字相同。附带两处：题干附图的 alt 优先用引用自己写的那段（`![7x+5<5x+1](…)` 里方括号里的 LaTeX 比「题目附图 2」有信息），没写才回落到 `figureAlt` 编号；`MathTextarea` 的 `renderPreview` 现在说了算——返回 `null` 表示这段没什么可预览的，不再只看值里有没有 `$` (#355)

## 0.64.1

### Patch Changes

- d4f8895: fix(table): 骨架行标上 `data-loading-row` 并整行 `aria-hidden`，不再与数据行混为一谈。0.64.0 的首屏骨架（#349）在 DOM 里与数据行毫无区别，而消费方的 E2E 普遍拿「`tbody tr` 到了 N 行」当「数据到了」的判活探针，骨架行数又常常正好等于 `pageSize`——探针会在数据到达之前就被满足。库自己的 demo 门禁当场踩中：CRM 客户页的 mock 数据第一次必失败，`pageSize` 恰为 8，8 行骨架让「等 8 行」立刻通过，于是错过了随后才出现的重试按钮，整条链路等在一份空数据上。判活探针现在写 `tbody tr:not([data-loading-row])` 即可。整行 `aria-hidden` 一并解决无障碍那侧（几十行空占位没有信息量），「正在加载」的播报改挂在外壳，不再住在会被藏掉的骨架行里。

## 0.64.0

### Minor Changes

- 9da5356: feat(form-dialog): 此前 ModalForm / DrawerForm 的关闭守门只认 `form.isDirty()`，弹窗里自持 state 的复合控件（区划级联、权限勾选组、标签编辑器）改了照样不问就关；现在可传 `hasExternalChanges` 回调，在真要关的那一刻与 `form.isDirty()` 取或求值，不传则行为不变 (#351)

- 74b83b8: feat(math): 题型收窄此前没导出，每个消费方都得自己照着 QUESTION_TYPES 再写一遍 `raw as QuestionType`；现在 `@hulianui/ui/math` 直接给出 `isKnownQuestionType`（类型谓词，收窄失败那侧仍是 string）与 `asQuestionType`（wire 上的 `string | null | undefined` 转 `QuestionType`，认不出给 `undefined`，正好是 `answerLines` / `answerText` / `QuestionCard` 按答案形状兜底的那一档）(#352)

- 2486651: feat(question-editor): 此前题干里所有 `![](…)` 一律当题图，编辑一轮就被整批搬到题干末尾、alt 一并抹掉，Word 导入线切出的行内公式图（`不等式![7x+5<5x+1](import/formula/….png)的解集为______．`）因此句子读不通、下游要读的那段 LaTeX 也没了；现在加 `figureFilter` 按 key 划出哪些算题图，划出去的引用原样留在题干正文里、位置与 alt 都不动，写回时也不再丢 alt (#353)

- 9a9ff12: feat(stat): 此前 label 与 hint 同为 muted 灰、只差 2px 字号，一眼分不出哪行是卡片标题哪行是注脚，icon 底座又写死中性灰，一排 4 张同构卡没法按颜色定位；现在 label 归 text-foreground（注脚仍是 muted，主次由色阶而非字号硬撑），并新增 `tone`（neutral/brand/info/success/warning/danger，默认 neutral 与此前完全一致）只给 icon 底座上浅底 + 语义色，value 与趋势颜色不动，消费方不必再往 label 里塞 span、也不必自己叠一层同尺寸底座去盖住组件的 (#348)

- 6f63cb8: feat(table): 首次加载时半透明遮罩底下透出「暂无数据」，转圈与空态同时各说各话；现在 Table 新增 `loading` / `loadingRows`，一行都没有时改渲染骨架行并压住空态，ProTable 首轮也随之只出骨架不出遮罩，已有数据的刷新/翻页仍保留原来的遮罩语义 (#349)

### Patch Changes

- fec8de1: fix(alert): 只有 title 没有正文时整条改为垂直居中，icon 去掉首行光学补偿。此前 items-start 让「标题 + 动作按钮」的单行提示左侧整体上浮，看起来没对齐。

- a33f6b4: fix(skeleton): 此前开着系统「减少动态效果」，一屏几十块骨架（TableSkeleton 8×5 就是 40 块）照样永久扫光——shimmer 是 motion 驱动的 backgroundPosition 补间，Tailwind 的 motion-reduce: 类变体够不着；现在 reduce 下退成静态灰块，占位形状照旧，只去掉扫光与那层渐变，三个预设一并静止 (#350)

## 0.63.4

### Patch Changes

- 71e5033: `Chart` 图例与 `Gantt` 的横向滚动条在 Chromium 121+ 一条都不画，与 0.63.3 修的 `Table` 同根（#347）；经典滚动条皮肤收成一份共享。

  0.63.3 只修了 `Table`：`scrollbar-width` / `scrollbar-color` 任一裸写都会让 Chromium 121+ 整体忽略 `::-webkit-scrollbar*`，macOS 上退回 overlay 条、平时一条都看不见。同款裸写还留在 `Chart` 的 `legendScroll` 图例行和 `Gantt` 的时间轴滚动容器里，注释还写着「定义 `::-webkit-scrollbar` 让 Chrome/macOS 强制常显」，实际被上一行的 `scrollbar-width: thin` 抵消。

  皮肤本体（守卫过的标准属性 + 轨道透明 + 滑块圆角 + 两档滑块取色）提到库内一处共享，`Table` 外壳与代理条、`Chart` 图例、`Gantt` 三处改为引用，各自只补厚度。新增源码扫描测试：全库不许再出现裸写的 `scrollbar-width`（`none` 除外）/ `scrollbar-color`，从根上堵第四处。三个组件各加真实 Chromium 用例量滚动条真实高度大于 0（测试环境去掉了 headless 默认的 `--hide-scrollbars`，否则永远量到 0）。

## 0.63.3

### Patch Changes

- f29d165: `Table` 经典滚动条皮肤修复：`scrollbar-width` / `scrollbar-color` 只给不认 `::-webkit-scrollbar` 的引擎。

  0.63.2 里 `scrollbar="always"` 与 `stickyScrollbar` 代理条共用的那份皮肤，把 `::-webkit-scrollbar*` 伪元素规则和标准属性 `scrollbar-width: thin` / `scrollbar-color` 裸写并存。Chromium 121+ 规定这两个标准属性任一非 `auto` 就整体忽略 `::-webkit-scrollbar*`，而 macOS 上 `scrollbar-width: thin` 仍走系统 overlay 条（滚动时才显示），结果是 Chromium/macOS 一条都不画（实测 `offsetHeight - clientHeight === 0`）。

  现在标准属性包进 `@supports not selector(::-webkit-scrollbar)`：认得伪元素的引擎一律走伪元素那套、标准属性保持 `auto`；Firefox 照旧走 `scrollbar-width: thin`。

## 0.63.2

### Patch Changes

- 7cc4645: `Table` 新增 `scrollbar="always"`，外壳恒按真实滚动态打 `data-overflow-left` / `data-overflow-right`。

  macOS 默认是 overlay 滚动条，不滚的时候完全不可见：1440 宽的屏上一张 1800 宽的列表，用户看不出右边还有列。`scrollbar="always"` 给外壳套用与 `stickyScrollbar` 代理条**同一份**经典滚动条皮肤（抽成一处常量两边共用），横向溢出时滚动条一直画着；不溢出时浏览器自然不画、不占高度。默认值 `"auto"` 维持现状。它与 `stickyScrollbar` 正交：一个管外壳自己的真滚动条，一个管表格底边过了折叠线之后的代理条，宽长表两者同开最稳。`stickyHeader="scrollParent"` 下外壳不横向滚动，本项无对象可作用。

  无论取哪档，外壳都会按真实滚动态打 `data-overflow-left` / `data-overflow-right`（对应侧还有被裁掉的内容才有，滚到头就摘掉），命令式改 DOM 不进 state。冻结列的分隔阴影改为只读这个标记：只在那一侧确实还有内容时才出现，滚到底了阴影就收掉，不再常驻。消费方要做自己的溢出提示直接选 `[data-overflow-right]` 即可，不必再量 `scrollWidth`。`stickyHeader="scrollParent"` 下外壳不是滚动容器，量不到也就不打，冻结列退回常驻阴影。

## 0.63.1

### Patch Changes

- aaaa9c4: `DialogContent` 的 `draggable`：把对话框挪开之后，遮罩跟着让开（#346）。

  `draggable`（0.61.0）此前只做完了一半 —— 对话框挪得动，但底下依然什么也看不清：遮罩还是默认的 `bg-black/40 backdrop-blur-sm`，40% 黑加 4px 模糊把整页糊成一片，拖动只是把一块看不清的东西换个地方放。库自己 showcase 里那句「对话框挪开后，底下的页面内容依然可见」在真实页面上并不成立。

  根子不在浓度调没调对，而在两件事互相抵消：默认遮罩表达的语义是「别看后面」，而 `draggable` 存在的唯一理由就是「挪开看后面」。所以让开这件事由组件负责，不再要求每个消费方各自去 `backdropClassName` 里配一遍。

  触发时机是**真的产生了位移**的那一刻 —— 不是按下，也不是开着就变：遮罩被标上 `data-dragged`，浓度降到 10%、模糊撤掉，松手后不撤回，关掉再打开恢复原样（和位置一样不跨开关保留）。没被拖过的可拖对话框层次感一点不变。

  浓度落在 10% 而不是全透明：遮罩仍然吃掉整屏点击（模态就是这个语义），全透会让「看得见却点不到」变成没有任何提示的怪事。要保持原样就用 `backdropClassName` 覆盖同名变体：

  ```tsx
  <DialogContent
    draggable
    backdropClassName="data-[dragged]:bg-black/40 data-[dragged]:backdrop-blur-sm"
  />
  ```

  浮层共用的遮罩过渡（`overlayTransitions.backdrop`）随之多列一项 `background-color`，让浓度变化有 200ms 缓动而不是硬跳；刻意**不含** `backdrop-filter` —— 模糊半径是整屏逐帧重算，而它唯一会变的时刻恰好是拖拽刚开始那一帧，会跟拖动本身抢同一批帧。另外四个用这套过渡的浮层从不在开着的时候改底色，多列一项对它们零影响。

## 0.63.0

### Minor Changes

- 9c466c1: `useForm` 新增 `markPristine()` 与 `setFieldsValue(values, { markPristine: true })`，修掉异步回填的编辑表单 `isDirty()` 恒为真（#345）。

  0.62.0 的「改动过的表单关闭前先确认」对编辑弹窗必然误报：脏基线取的是**首帧**的 `initialValues`，而编辑弹窗的首帧多半只有空壳、详情还在路上，回填一跑完当前值就与空壳全字段不同，从此 `isDirty()` 恒为 `true` —— 用户一个字没改，按 Esc 也会被问「放弃未提交的内容？」。

  现在回填时把那批值一并声明为初始态即可：

  ```tsx
  form.setFieldsValue({ title: d.title, type: String(d.type) }, { markPristine: true });
  ```

  值已经由别的途径进去时（逐字段 `setFieldValue`、控件自填默认值）用 `form.markPristine()`。两者不要拆成两步写，中间隔着一轮渲染，那期间的 `isDirty()` 仍会读到「已改动」。

  顺带修掉 `resetFields` 的闭包陷阱：它此前锁死在首帧的 `initialValues`（`useCallback` 空依赖 + `eslint-disable`），消费方换了初始值再 reset 会回到旧值，于是「把新数据当 `initialValues` 传进来再 reset」这条路也是堵的。现在它读当前的 `initialValues`。刻意**不**给它加「新初始值」参数：那会把值类型放到参数位置，`FormInstance<具体类型>` 从此不能再赋给 `FormInstance<FormValues>`，编排件的 `form?: FormInstance` 会当场拒收所有带具体值类型的实例。

## 0.62.1

### Patch Changes

- d1dbad7: `Select` / `Combobox` 的选项补上选中态样式（#344）。

  打开的面板里此前看不出哪一项是当前值 —— 选项行本身没有任何背景或文字色，只在最右侧有一个 16px 的 ✓。`searchable` 皮肤（走 `Combobox`）下更明显：整个列表一行高亮都没有，选项一多就只能逐行扫那个 ✓。非 `searchable` 的 Select 打开瞬间观感稍好，但那只是 highlight 恰好落在选中项上顺带盖住了问题，键盘一移动、指针一划过别的行，选中项就同样失去全部标记。

  色值直接对齐库内既有的列表选中态（`Tree` / `Listbox` / `Cascader` 都是 `bg-primary/12` + `text-primary`），这两个组件此前是唯二没跟上的。

  选中与 highlight 叠加时另给一档更重的底色，并且**显式写成两个属性的链式选择器**：`[data-selected]` 与 `[data-highlighted]` 特异性相同，同时命中时谁生效取决于 Tailwind 的生成顺序而不是类串里的书写顺序；链式那条特异性 0,3,0，稳定压过两条单态的 0,2,0。于是键盘停在当前值上时，它既比普通 highlight 更重，又不丢「这是已选项」的主色。

## 0.62.0

### Minor Changes

- 9218a3f: `ModalForm` / `DrawerForm` 点遮罩不再关闭，改动过的表单关闭前先确认（#343）。`useForm` 新增 `isDirty()`。

  原来点一下遮罩就把填了一半的表单清空，没有任何确认，消费方也没有旋钮可关。编排件与裸 `Dialog` / `Drawer` 的区别正在于它知道自己装着一张表单：随手点外面关掉的便利，和丢掉八个已填字段的代价完全不成比例。所以这两个编排件的默认值与原语刻意相反 —— `dismissible` 默认 `false`。

  退路仍在，只是加了一道确认：Esc 与右上角关闭键在表单被改动过时先问一句「放弃未提交的内容？」。三种情况不打扰 - 没传 `form`（无从判断脏净）、表单一字未改、提交成功后的那次关闭。确认框由编排件自己渲染（`AlertDialog`），**不要求消费方挂 `ModalProvider`**：命令式 `modal.confirm` 在没挂 Provider 的应用里什么都不显示，而关闭此时已被拦下，那会变成「窗关不掉又没有提示」的死局。

  新增 `dismissible` / `confirmOnClose` / `discardTitle` / `discardDescription` 四个旋钮，`onOpenChange` 补上第二个参数透出 Base UI 的事件详情（`details.reason` 区分点遮罩 / Esc / 关闭键，`details.cancel()` 可自行否决）。原来写 `(open) => …` 的消费方不受影响。

  配套 `useForm` 新增 `isDirty()`：当前值与 `initialValues` 逐字段比**值**（多选是数组、级联是对象，每次 onChange 都是新引用，比引用会让「改了又改回来」也算脏）。离开页面拦截、无改动时置灰提交键同样用得上。

## 0.61.0

### Minor Changes

- 69bbb91: `DialogContent` 新增 `draggable`：按住标题行即可把对话框挪开，看清底下被遮住的内容。`ModalForm` 同步透传。

  把手是标题行（`title` 与 `extra` 所在那一行），行里的按钮照常点击、不起拖；可见 header 由消费方自己画时，给自家元素加 `data-drag-handle` 即接上。位移写在 popup 的内联 `left` / `top`，不碰 `translate` / `transform`：一来消费方用 className 改的初始位置照常生效，二来 `transform` 在 Popup 的过渡列表里，写它会让每一步位移都吃 200ms 缓动。整块不会被拖出视口；每次打开回到初始位置。

- 69bbb91: `ScrollArea` 新增 `viewportClassName`：把类名落到真正滚动的那层视口上（#340）。

  `className` 落在 Root 上，而裁剪发生在内层视口 - 声明 `vertical` 后视口带 `overflow-x: hidden`，于是 `w-full` 的表单控件与视口左右零余量，聚焦时 `ring-2 + ring-offset-2` 向外扩的那 4px 整条被切掉，看到的是**焦点环只剩上下两条线**。给 Root 加内边距救不了，裁的是视口。消费方此前只能给滚动内容自己加 `px-*`，每个用到的人都要重新踩一遍。

  现在传 `viewportClassName="px-1.5"` 即可。不做成默认值：留白该加在滚动容器上还是各列上只有消费方知道，默认给一份会让「内容宽度 = 视口宽度」这个多数场景平白缩窄。

### Patch Changes

- 69bbb91: 修复浮层件的缩放与位移入场从未真正动画过（#341）：过渡列表补上 `translate` / `scale` / `rotate`。

  Tailwind v4 把 `scale-95` 编成独立的 `scale` 属性、`-translate-x-full` 编成独立的 `translate` 属性，而按 CSS Transforms Level 2，`transition-property: transform` **不覆盖**这三个独立变换属性。库里 21 个浮层件手写的 `transition: opacity …, transform …` 因此有一半是空转：Dialog / Modal / AlertDialog / Popover / Select / Menu / ContextMenu / Combobox / Cascader / Tooltip / HoverCard / Popconfirm / NavigationMenu 与四个日期时间件的缩放入场、Drawer 四向滑入、ActionSheet 底部滑入、Toast 的位移，一直是瞬间跳到终态，只有 opacity 在淡。因为淡入还在，观感上只是「弹窗是浮现的、不是弹出来的」，没人报障。

  同时把 22 处手写过渡串收敛成 `overlayTransitions` 四个预设（popup / backdrop / slide / fade），并加一条源码守卫测试拦住新的手写串。遮罩现在只声明它真正会变的 `opacity`，不再跟着列一串空操作。

  `@hulianui/ui/select` 的体积基线从 80KB 抬到 82KB：共享模块本身 684 字节（未压缩），落到 select 的 gzip 上约 0.1KB，把它顶过了原本贴着实测值的那条线。只动这一条，其余入口的基线保持原样。

  配套：变换类时长乘 `--hl-motion-transform-factor`（`@hulianui/tokens` 新增），用户偏好减弱动效时该系数为 0，位移与缩放瞬时到位，淡入淡出保留。这条开关必须由库兜住 - 过渡写在内联 `style` 上，而内联样式压不过媒体查询，消费方自己写 `prefers-reduced-motion` 覆盖不掉。

- 69bbb91: 修复 `ScrollArea` 设 `max-h-*` 时静默裁掉内容而不滚动（#342）。

  视口的 `height: 100%` 要有**确定**的父高度才解析得出来。父层只给 `max-h-*` 时它塌成 auto，视口随内容一路长高、不再是滚动容器，于是 Root 的 `overflow-hidden`（本是给自定义滚动条准备的）退化成纯裁剪：没有滚动条、滚轮无效、键盘也到不了被切掉的部分，而版面看着像「本该如此」，比一开始的溢出更难发现。

  修法是让视口继承同一个上限（`max-h-[inherit]`），它自己就有了确定的封顶，配上内联的 `overflow: scroll` 便真的会滚；对确定高度（`h-*`）的用法是空操作。于是 `ScrollArea` 现在能表达「长则封顶滚动、短则紧凑」——对话框正文、下拉面板最常要的那种语义，此前只能退回普通 `max-h-* overflow-y-auto` 元素。新增「封顶滚动」示例并修正文档里「必须给 `h-*`」的旧说法。

## 0.60.0

### Minor Changes

- 5873b64: `AuthPanel` 新增 `contentAlign?: "start" | "center"`（#338）。

  面板原本是上块贴顶、下块贴底：分屏认证页右半边的表单按示例是 `place-items-center` 垂直居中，高一点的视口里左侧标语在 y≈128、表单从 y≈284 起，中间隔着一大段空白。消费方只能用 `[&>div:first-child]:flex-1` 猜内部 DOM 去撑，那不是契约。`contentAlign="center"` 时面板改为三行 grid `1fr auto 1fr`：brand 仍贴顶、highlights / footer 仍贴底，中部（title / description / children）相对**整块面板**居中——上下两行等分剩余空间，品牌位与底部区高矮不同也不会把中部推偏（`flex-1 + justify-center` 会）。默认 `start`，现有页面 DOM 不变。

- `QuestionCard` 新增 `figureAlt?: (index) => string`：题干附图的 alt 由持有 locale 的上层传入（QuestionEditor 预览已接自己的 `figureAlt`），此前无论语言都落回中文「题目附图 N」，英文站示例页因此残留中文。 <!-- parity-id: question-card-figure-alt -->

### Patch Changes

- 034331f: `Stat` 标题行固定 32px 高，有无 `icon` 都一样（#339）。

  0.58.0 给角标图标加了 `size-8` 的底座之后，有 icon 的卡标题行 32px、没 icon 的只有 20px。同一排 KPI 卡只要一半传 icon、一半不传（常见于「右上角留给叠放的 Sparkline」的那两张），数值行起点就差 12px、卡片高矮不齐。现在标题行 `min-h-8`，「要么全有 icon 要么全没有」这条约束由组件保证，消费方不必记。

- 4e8dccb: `Upload` 落区静止态改为主色淡边 + 淡底，悬停加深、拖入最重，三档递进。

  此前静止态是 `border-border` 虚线 + `bg-surface`：落区多半压在同色卡面上，全部边界只剩 1px 灰虚线，白底上对比度约 1.1:1，消费方实机反馈「边缘很模糊」，且悬停只换背景、与静止几乎无差。现在静止就与卡面差一档，悬停必须与静止不同，拖入态 `bg-primary/10` 也比原来重一档。

- `QuestionAnswer` 难度标记改用 `text-muted-foreground`：此前写的 `text-muted` 自 0.28.0 起是背景色 token，Tailwind 不生成对应文字色规则，标记静默继承正文色。 <!-- parity-id: question-answer-muted-foreground -->

## 0.59.0

### Minor Changes

- 50f5f37: 新增独立子路径 `@hulianui/ui/math-field`：`MathField`（MathLive 驱动的可视化公式输入框，值为不带 `$` 的 LaTeX，满足 `MathFieldLikeProps`，可直接注入 MathTextarea / QuestionEditor 的 `visualEditor` 与 QuestionAnswer 的 `mathField`；服务端与首帧渲染骨架，`mathlive` 在客户端动态加载，没装时显示安装提示而不是抛错；`virtualKeyboard` auto / manual / off、`keyboardLayouts`、`readOnly`、`placeholder`；MathLive 的 CSS 变量钉到本库 token）与 `createCasComparator()`（第 3 档等价判分，返回 `Promise<(a, b) => boolean>`，直接喂 `gradeObjective` 的 `equivalent`；解析失败一律 false）。

  `mathlive`（>=0.110.0）与 `@cortex-js/compute-engine`（>=0.58.0，mathlive 钉死的依赖）作为 **optional peerDependencies** 加入：不装它们的消费方不受影响，主包与 `@hulianui/ui/math` 零 MathLive，`@hulianui/ui/math-field` 的 initial 实测 12.9KB（mathlive 221KB / compute-engine 294KB 走 `import()` 懒加载）。字体由消费方 `import "mathlive/fonts.css"`。

  内置 demo「瀚学」新增题库（QuestionEditor + MathField）与练习（QuestionAnswer + 三档即时判分）两页，并补挂了此前缺失的 ToastProvider；新增 `docs/consuming-math.md`。

- 9f2ed95: `@hulianui/ui/math` 新增题目域的类型与纯函数：`Question` / `QuestionType`（七型枚举 `single / multiple / judge / blank / short_answer / calculation / essay`）/ `QuestionAnswer`，以及 `validateQuestion`、`defaultShape`、`normalizeOptions`、`blankCount`、`splitStemFigures`、`toWireAnswer` / `fromWire`、`answerText`、`gradeObjective`（客观题判分，默认档与消费方服务端逐字同口径，归一与容差 opt-in）。判分与切图各带一份跨语言契约 fixture（`grade.contract.json` / `stem-figures.contract.json`），供 Python 侧对账。

  `QuestionCard`：`kind`（四型）弃用，改用 `type`（七型）；旧值仍映射一个 minor 并在开发期告警。新增 `answer` / `analysis` / `showAnswer`（默认关）展示答案与解析；`options` 改为 `{ key, text }`，旧 `{ label, text }` 仍接受一个 minor。题型标签与答案区文案接入 Locale（新增 `question` 词条）。

- 257102d: `@hulianui/ui/math` 新增 `MathTextarea`：录题用的 LaTeX 输入框。模板插到光标处（选中 `x` 点分式得到 `\frac{x}{}` 且光标在分母）、选区一键包成 `$…$` / `$$…$$`、提交前只查 `$` 未闭合与 `{}` 不配对并报行列、KaTeX 解析错误换算回整串位置、实时预览与展示端同一个 `Formula`。`visualEditor` 可注入满足 `MathFieldLikeProps` 的可视化编辑器（阶段 5 的 MathField），给了才出「可视化输入」页签。文案走 Locale（新增 `mathTextarea` 词条，含内置模板名）。配套纯函数 `applyFormulaTemplate` / `wrapSelectionInMath` / `isInsideMath` / `mathSpans` / `validateFormulaSyntax` / `textPosition` / `katexErrorAt` 一并导出。

  体积：`@hulianui/ui/math` 的 `export *` 上界从 95.6KB 升到 154.4KB（Popover / Tabs / 表单控件进入该入口），基线相应上调到 178KB；库 `sideEffects:false`，只用 `Formula` 的消费方经 tree-shaking 不受影响。

- 8231de3: `@hulianui/ui/math` 新增 `QuestionAnswer`：学生端一道题的作答卡。按题型给对的控件（single → RadioGroup、multiple → CheckboxGroup、judge → 题型自带「正确 / 错误」两项且值为 `"true" | "false"`、blank → 每空一个输入框并标空号，`blankCount` 缺失按题干 `____` 数再不行按 1）；选择题选项缺失明说「暂时没法作答」而不是摆一个空单选组；主观题只读并提示需教师批阅；未知题型按主观题处理并有开发期告警。`canSubmit` 门禁：多空每个空都填了才可交；`onSubmit` 给了才出提交按钮，参数是规范形（填空恒为数组，单空压平交给 `encodeBlanks`）。`result` 有值即锁定并显示正误、`answerText` 渲染的正确答案与解析；`correctHint` / `reason` / `header` 三个插槽；`blankInput="math"` + `mathField` 注入公式键盘（`MathFieldLikeProps` 新增可选 `disabled`）。题干与 QuestionCard 共用新抽出的 `QuestionStemBlock`（`resolveFigure` 切图 + Formula）。消费方原型里三条曾静默让学生「答不了」的 bug（判断题空单选组 / 多空只有一个输入框 / 对象形 options 被滤空）各有回归测试。文案走 Locale（新增 `questionAnswer` 词条）。配套导出 `canSubmit` / `answerKind` / `resolveBlankCount`。

  答案形状类型 `QuestionAnswer` 改名为 `QuestionAnswerValue`（把名字让给组件）。该类型只存在于未发布的 master，不构成破坏性变更。

  体积：`@hulianui/ui/math` 的 `export *` 上界实测 184.5KB（新进入该入口的只有 Radio / RadioGroup / Input），仍在 208KB 基线内；库 `sideEffects:false`，只用 `Formula` / `QuestionCard` 的消费方经 tree-shaking 不受影响。

- 519377c: `@hulianui/ui/math` 新增 `QuestionEditor`：一道数学题的结构化编辑器。七型切换时 options 与 answer 同时重置（有内容先确认，`score` 仍是旧默认分才换新默认分）；题干输入框只见正文，题图以 `![](key)` 块写回题干末尾，`resolveFigure` 解析、`onUploadFigure` 给了才出「插入图片」；选项增删上下移后正确答案跟着内容重映射；填空空数随题干 `____` 变化、不一致时提示并一键对齐、一空可加等价写法；计算 / 解答可切分步给分并显示合计；`validateQuestion` 就地挂 `Field.error`（默认只显示改过的字段，`showAllIssues` 提交时全开）；复核条 `issues` / `onResolveIssue`；`extra` 放消费方私有字段；右侧预览就是 `QuestionCard`。不带提交按钮。文案走 Locale（新增 `questionEditor` 词条，含 `validateQuestion` 机器码文案表）。配套导出 `questionFormulaIssues` / `shapeIsDirty` / `switchType` / `optionCaption` / `stemBody` / `joinStemFigures`。

  `QuestionCard` 新增 `resolveFigure`：题干里的 `![](key)` 先切图再排公式，图渲染在正文之后（编辑器预览与题库列表同一条路径）。

  体积：`@hulianui/ui/math` 的 `export *` 上界从 154.4KB 升到 180.5KB（Field / Segmented / Checkbox / Switch / Rating / NumberField / Alert / AlertDialog / Image 进入该入口），基线相应上调到 208KB；库 `sideEffects:false`，只用 `Formula` / `QuestionCard` 的消费方经 tree-shaking 不受影响。

### Patch Changes

- 381aeda: `Brand` 的徽章支持动图 / 视频 mark：GIF、APNG、动图 WebP 直接当 `img` 传就会动；包一层 `<picture>` 给开了「减弱动效」的用户一张静态回退，以及静音循环的 `<video>`、自绘的 `<canvas>`，现在都按「铺满徽章 + `object-cover`」处理。此前尺寸规则只认直接子级的 `img`，动图一加 `<picture>` 回退就掉出规则、按原图尺寸被裁掉半截。顺带修掉一个被方形素材掩盖的旧缺陷：徽章是 grid 容器，替换元素作为 grid 项时 `height:100%` 不解析，非方形图片此前只按宽度等比缩放、并没有真的被 `object-cover` 裁成方形；现在媒体子元素改走 `absolute inset-0`，任何比例的素材都铺满。

  `AdminLayout` 文档同步说明：品牌区直接放 `Brand`，动图 logo 的尺寸与减弱动效回退在 `Brand` 那边约定，`logo` 槽只负责摆位。

- 26132c0: 修复：`CheckboxGroup` / `RadioGroup` 放进 `Field` 时，组内每个 `Checkbox` / `Radio` 的无障碍名都被 `Field` 标签吞掉（读屏念出 N 个同名项）。现在组内每项由自己的 `label` 命名，`Field` 标签命名整个组，description / error 仍到达每一项（内部用 Base UI `Field.Item`，只在「组内且 Field 内」才包）。不在组内的单个 `Checkbox` 仍由 `Field` 标签命名，行为不变。

## 0.58.0

### Minor Changes

- 9124187: 中后台家族视觉升级：把「层级」从线改成高度，并修掉数字跳位。**这是默认视觉变更，升级后界面当天就会不一样。**

  改动集中在三处 —— 逐屏审计后，中后台真正「素」的就是这三处，其余（Table 表头、Descriptions 键值、NavMenu 分组标题、Skeleton、Empty）本来就已成立，刻意没动：

  - **`Stat`**：升到 `border-hairline + shadow-sm`（库内既定判据：有阴影 → 亮色去 border 改 hairline、暗色留 hairline，同 `Card` 的 `elevated` 档）；数值 24px → 30px 并加 `tracking-tight`；label 加 `font-medium`；角标图标获得中性 `bg-muted` 底座；数值与趋势行加 `tabular-nums`。刻意**不加** hover 抬升 —— Stat 本身不可点，给了就是骗用户这儿能点。
  - **`SearchForm`**：容器从纯 1px 平面对齐到 `border-hairline + shadow-sm`。此前同一个列表页里查询区是平的、下方 `ProTable` 容器带阴影，两块落在不同平面上，中间那道缝一眼可见。
  - **`AdminLayout`**：顶栏从 `border-b border-border` 改为 `border-b border-hairline + shadow-sm`，用高度而不是硬线与内容区分层。侧栏保持 `border-r` 不动 —— 竖直投影会往内容区糊一片灰，那不是分层是脏。

  外加两处等宽数字修复（可读性缺陷，不是审美偏好）：`ProTable` 的「共 N 条」与 `Pagination` 的页码。位数一变，比例字距会让整行左右抽动，`Pagination` 里还会带偏滑块动画的落点。

  **迁移**：想保留旧的纯平面观感，对 `Stat` / `SearchForm` 传 `className="shadow-none border-border"` 即可。`Stat` 的数值大了一档且仍是 `truncate`，窄卡（< 200px）里长数值会更早被截断，请给足宽度或改用 `Statistic`。

### Patch Changes

- 9a2cc41: 修复 `MetaBalls` 的 `color` / `cursorBallColor` 完全不生效，以及 `Sortable` 拖拽时抓手光标持续闪烁。

  `MetaBalls` 之前用 `/rgba?\(...\)/` 正则解析探针元素的计算色值，而本库的 `oklch()` token 经 Lightning CSS 降级后计算值是 `lab(...)` —— 正则永远不匹配，两个颜色 prop **全部**静默落到兜底中性灰，文档站上「自定义配色」那个示例和默认示例渲染出来是同一片灰白球。改成与库内其它 30 余个 WebGL 件一致的离屏 1×1 画布换算（浏览器负责所有色彩空间转换）。顺带两处硬化：探针挂到组件自己的子树里，`var()` 因此吃就近主题岛的值而不是 `:root` 的；写错的字面量与未定义的 `var(--typo)` 现在回兜底色，而不是静默继承祖先文字色把球画成黑的。颜色只活在 shader uniform 里，DOM 查不到，typecheck / guard / 单测全都看不见这个缺陷，补了真实浏览器测试守着。

  `Sortable` 之前把抓握态写成 `active:cursor-grabbing`，即「光标取决于指针此刻压着谁」。拖拽期间指针底下的元素每帧都在换（被拖项的 transform 落后一帧、行间空隙归 `ul`、让位动画中的其他行、消费方行内的 `input`/`button`），`:active` 随之通断，浏览器每个输入事件重算一次光标，表现就是抓手图标持续闪烁。改为拖拽期间用与位置无关的常量：被拖行、其余行、`ul` 与 `document.body` 四处同时钉成 `grabbing`，结束或卸载还原；键盘拖拽不动 body 光标（没有按下的鼠标）。

  同时给 `Sortable` 拖拽中的那一项加上 primary 语义色（主色描边 + 主色淡底 + 手柄主色），此前只有阴影和中性 ring，长列表里认不出被抓起的是哪一行。

## 0.57.1

### Patch Changes

- d311ad3: `Card` 文档补两条坑（#336）：根节点自己不带任何内边距、内容必须放进 `CardBody`（且本库叫
  `CardBody` 不是 shadcn/ui 的 `CardContent`）；以及整卡内边距都塌了时先怀疑消费方漏配
  `@source`，判据是构建产物 CSS 里 `grep card-body-px`。

  组件 md 随 npm 包发布、MCP 的 `get_component_doc` 直读 `node_modules` 里那一份，所以这类
  文档缺口对 agent 消费方就是运行时缺口。

## 0.57.0

### Minor Changes

- 400d29b: 新增 StackItem 弹性尺寸语义、Card 紧凑密度、Text 字族与等宽数字能力，并修复 DotField 覆盖定位；Select 多选新增选中项优先排序和可删除 chips。

  迁移提醒：CardBody 正文现在继承消费方字号。依赖 CardBody 隐式 `text-sm` 的调用方需要在内容层显式声明字号。

### Patch Changes

- 50fe54e: 修复 AnimatedShinyText 在 flex 容器中默认居中并限制为 448px 的布局问题，宽度与对齐重新交由消费方控制。

## 0.56.1

### Patch Changes

- e3905bf: 修正 `ScoreRing` 文档里 `resolveGrade` 的签名，并补齐 `Grade` 的结构说明（#318）。

  「禁忌 / 坑」那节写的是 `resolveGrade(value, max, grades)`，而源码是 `resolveGrade(value, grades)` —— `max` 是 `ScoreRing` 用来画弧长的 prop，不是这个函数的参数。照文档写 `resolveGrade(score, 100, myGrades)` 会把 `100` 当 grades 传进去，在 `[...grades].sort()` 上炸掉。

  `Grade` 的结构此前全文没有说明，props 表只写了类型是 `Grade[]`，示例里也没有一个传了 `grades` 的 —— 报告方因此绕开了这个 prop，改用 `showGrade={false}` 加外挂 `Tag`。现在照 `WorldMap` 的写法在 props 表上方给出 `{ min; label; tone? }`，并写明 `tone` 同时收语义色名与 CSS 颜色值（类型都是 `string`，光看类型猜不出来），示例里补一段自定义评级体系。

  `ScoreScale` 与它共用同一个 `Grade` 和同一个 `resolveGrade`，文档同批补上交叉说明与 `import type { Grade }`。

  组件 md 随包发布、MCP 的 `get_component_doc` 本地模式直读 `node_modules` 里那一份，所以这类文档错误对 agent 消费方就是运行时缺陷，按 patch 发。

## 0.56.0

### Minor Changes

- 1d83645: 新增 `ScoreScale`（线性分档评分尺），`TabsList` / `Segmented` 新增语义档 `tone`，`TimePicker` 补齐 `Field` 无障碍链。

  **`ScoreScale`（#317）** —— 整条量程按等级带着色、游标停在 value 所在位置，表达的是「分数落在哪一档」。这是库里此前缺的一档：`Meter` 画的是填充长度（占了多少 / 完成了多少），用它画 36 分，读者接收到的是「进行中、还差一截」，而评分尺里 36 分左边那截绿色根本不属于这个值、只是量程刻度。等级模型直接复用 `ScoreRing` 的 `Grade` / `resolveGrade` / `DEFAULT_GRADES`，同一份 grades 喂给环和尺画出同一套档。带 `markers` 参照线、`segmentGap`、`showRange`，并且必须有 `aria-valuetext` —— 分档信息只活在颜色里的话，读屏听不到、色觉障碍分不出绿橙红。

  **`tone`（#316）** —— `TabsList` 与 `Segmented` 的选中态可以带语义色了。此前 solid 皮肤下选中与未选中只差一层白药丸加灰度深浅，颜色通道不承载任何信息；而 `underline` 的下划线早已写死品牌色，同一个组件的两个皮肤对色的态度并不一致。取值是 `Button` 那份语义 tone SSOT 的子集（`brand` / `success` / `warning` / `danger` / `neutral`），经 context 下发，不必逐个 tab 传。**默认 `neutral` 逐字保持库既有的渲染**，不传 tone 的存量页面一个像素都不动。

  **`TimePicker`（#315）** —— 0.54.0 给六个浮层控件接上 `Field` a11y 链时，`TimePicker` 漏在名单外。现在触发器同样过 `Field.Control` 并标 `role="combobox"`，props 接口从封闭改为开放（`...rest` 落到触发器上）。**破坏性提示**：测试里按角色取触发器要从 `getByRole("button")` 改成 `getByRole("combobox")`，与 `DatePicker` 那批一致。

## 0.55.1

### Patch Changes

- b35361f: 复制反馈的定时器不再对已卸载组件 setState；带 `"use client"` 的组件文档不再自称 RSC（#310 #307）

  - **复制反馈修两个缺陷**（CodeBlock / IssueReporter / JsonViewer / PasswordGenerator / SecretField / Snippet）。此前六处都是同一句没有 ref 也没有 cleanup 的内联写法：点复制后排一个 `setTimeout` 把「已复制」复位。其一，用户点了复制、1.5 秒内关掉 Dialog 或离开页面，timer 照样在已卸载的组件上 `setState` —— React 19 不再为此打印警告，所以它在浏览器里是静默的。其二，连点两次复制，第一个 timer 会把第二次的「已复制」提前抹掉，反馈只显示半截。现在六处统一走内部的 `useCopiedFlag`：卸载时清定时器，重复点击重新计时。JsonViewer 保留它原本 1200ms 的复位时长，其余仍是 1500ms，行为不变。MessageActions 本来就写对了，一并收编进同一实现。

  - **带 `"use client"` 的组件文档不再自称 RSC**（BeianFooter / CircularGallery / ClickSpark / ContributionGraph / GlassSurface / OrbitImages / SplashCursor / TypingDots）。这八个组件的 md 里有 14 处「RSC 安全」「纯 RSC」这类断言，而它们全都是客户端组件 —— `"use client"` 逐个核过都是必要的（BeianFooter 与 TypingDots 自身零 hooks 零事件，但都要读 Locale context）。组件 md 随包发布，MCP 的 `get_component_doc` 本地模式直读 `node_modules` 里那一份，所以这些话会被 agent 当成「该组件不进 client bundle」的依据。措辞统一成「客户端组件（`"use client"`）」；原本想表达「SSR 期不报错」的地方直说 SSR。ReflectiveCard 与 Citation 确实没有 `"use client"`，它们的说法准确，未改。

## 0.55.0

### Minor Changes

- d659e7f: HeroVideoDialog 支持自托管视频文件，演示素材去外链（#305）

  - 新增 `videoType`（`"auto"`（默认）/ `"embed"` / `"video"`）：`"video"` 时弹层里挂原生 `<video>`（缩略图自动当 poster、带 controls / autoPlay / playsInline），`"embed"` 仍走 iframe；`"auto"` 按 `videoSrc` 扩展名判别（`.mp4` / `.webm` / `.ogv` / `.ogg` / `.mov` / `.m4v` 判为 `"video"`，其余判为 `"embed"`）。既有只传 embed 地址的用法行为不变。HLS（`.m3u8`）刻意不参与自动判别 —— 多数浏览器原生放不动，要放 HLS 请用 Video 播放器组件。
  - showcase 的演示视频从写死的 YouTube embed 换成文档站本地素材（`demoAsset("/demo/sample-video.mp4")`），墙内 / 断网 / 内网打开文档站时弹层不再是空白。

- 4e2692b: Markdown 新增 `headingIds`：开启后给渲染出的标题挂锚点 id，长文可做目录与 `#片段` 深链（#303）。传字符串则同时开启并把它当 id 前缀（`headingIds="doc-"` → `doc-props`），把这批 id 关进自己的命名空间，免与宿主页面已有 id 撞。

  同时导出 `slugifyHeading` / `extractHeadings(src, prefix?)` 两个纯函数：目录项从**同一份源文本**抽，与渲染共用一套 slug 规则（剥行内标记 → 转小写 → 空白折连字符 → 只留 Unicode 字母数字与 `-` `_`，故中文标题原样保留；同名标题追加 `-1` / `-2`；纯符号与空标题回落 `section`），href 与 DOM 里的 id 不会错位。

  `extractHeadings` 每项给 `{ level, text, plainText, id }`，目录标签用 `plainText`（行内标记已剥掉）。

  `headingIds` 默认关闭：id 是全局命名空间，默认生成会让存量调用点凭空多出一批可能与页面已有 id 撞车的锚点。

  `Markdown` 的行内解析支持多反引号围栏（CommonMark 的 code span）：此前只认单反引号，
  于是 `` `x` `` 这种「把反引号本身放进代码里」的写法会被从第一个反引号切开，围栏错位后
  整行剩下的标记跟着错 —— 实测「剥掉行内标记（`` `代码` `` / `**粗**` / `[label](url)`）」
  里的 `**粗**` 渲染成了 <strong>、`[label](url)` 渲染成了真链接。凡是「用 Markdown 讲
  Markdown 语法」的文档都会踩（本库自己的 markdown.md 就踩了，静态导出后被链接门禁判成
  悬空链接才暴露）。围栏内容按 CommonMark 处理首尾空格：两端各有一个且内容不全为空格时
  各去掉一个。

### Patch Changes

- 10df580: 组件文档统一 dash 写法（#304）：清掉英文文档里的全部 em-dash（`—`），中英文档的表格占位与数值区间统一成普通连字符。

  - **英文散文 284 处逐句改写**。英文 em-dash 多是插入语，直接换连字符会读成复合词或把句子劈断，所以按语境挑替代：成对插入语用括号、后半是独立句的拆句号、展开与定义用冒号、其余用逗号并补回连接词。
  - **表格「无默认值」占位改成 `-`**：英文 1336 处、中文 1445 处。此前中英都写 em-dash，现在与 Ant Design 一类文档同款写法。
  - **数值区间的 en-dash（`–`）改成连字符**：中英合计 277 处，如 `0–1` / `h1–h6` / `0.3–3`，全部是区间用法，无其它语义。

  清的是站点风格而不是语法错误 —— `design-taste-frontend` 9.G 把 em-dash 列为 LLM 文风的头号 Tell，零容忍，en-dash 作分隔符同样在禁列。中文散文里的「——」是正确标点，一处未动。

  组件 md 随包发布、MCP `get_component_doc` 直读本地 `node_modules` 里的这份，所以这些文本同时也是发给 AI 消费方的输入，值得读顺。

  `Descriptions.emptyText` 的默认值 `"—"` 保持原样：那是数据展示组件的空值占位符，属 UI 惯例而非文风修辞，文档表格照旧写真实字面量。

- 4b33dce: VoiceRecord 文档补上 `pressAndHold` 的收尾契约：松手、指针移出、以及 iOS 上手势被系统打断派发的 `pointercancel`，三条路径都会走 `onRelease`（#302）。

  行为一直是这样的，只是过去只写在组件源码的注释里。这条对消费方是硬信息——少接一条路径就会卡在录音态下不来，而组件 md 随包发布、MCP `get_component_doc` 直读本地 `node_modules` 里的这份，写不进去等于 AI 消费方看不见。

  同批把文档站 `apps/www/lib/manifest.ts` 的 391 条中文组件描述从实现备忘体改写成一句人话，那部分不发布，故不在本包变更内。

- d8b74a7: showcase 的演示素材路径接上文档站 basePath：新增内部 `lib/demo-asset.ts`，`Avatar` / `AvatarCircles` / `User` / `Image` / `Lens` / `QRCode` / `HeroVideoDialog` / `Video` / `LivePlayer` 九个 showcase 里的 `/demo/*` 改经 `demoAsset()` 取值。此前它们硬写站点绝对路径，而文档站是双语双构建 —— 英文站挂根路径、中文站挂 `/zh`，public 下的素材跟着 basePath 走，于是中文站请求的 `/demo/avatar-1.jpg` 落进了英文站的命名空间。两语言同域部署时它恰好还能取到（英文站占根），但那是巧合：`next dev` 起中文站单站时这些图全 404，中文站若单独部署（桌面壳 / 只发一个语言的镜像）同样全断。示例代码块里的路径保持 `/demo/...` 原样，那是给消费方看的示意值，不该带上本站前缀。

## 0.54.2

### Patch Changes

- 06177c0: `BorderBeam` / `AnimatedBeam` 补 reduced-motion 兜底（#300）：这是库里仅有的两个没做兜底的无限循环动画件，用户开了系统「减少动态效果」后照常永久绕圈/打光；`BorderBeam` 的文档还声称支持而代码没做。漏网原因是机制不统一 —— `Meteors` / `AuroraText` / `ShimmerButton` / `Marquee` 走 CSS 动画 + Tailwind `motion-reduce:` 变体，而这两个是 JS 驱动的补间（`offsetDistance`、渐变 `x1`/`x2`），类变体够不着，按「加个 `motion-reduce:` 类」的思路扫会以为已覆盖。两者降级方式不同：`BorderBeam` 整个不渲染（纯装饰层 `absolute inset-0 pointer-events-none`，不渲染既不影响布局也不丢信息，而让光束停在半途反倒像渲染残留）；`AnimatedBeam` 只去掉流光与渐变、保留底线 path（那条线表达的「A 连到 B」是信息，不随动效一起拿掉）。
- 06177c0: `Prose` / `MarkdownEditor` / `RichTextEditor` 的引用块去掉强制 `italic`：中文字体（PingFang SC、微软雅黑）没有真正的意大利体字形，`font-style: italic` 会让浏览器合成伪斜体，笔画整体倾斜变形、可读性明显下降。引用的语义由左边线 + 弱化文字色表达，倾斜不承担任何语义，删掉不丢信息。`<em>` 的 `italic` 保留 —— 那是作者显式写的强调，属于内容语义，不是容器强加的装饰。

## 0.54.1

### Patch Changes

- 73d4893: `Segmented` 段数变化后重新测量选中滑块（#297）：此前测量只挂在「选中下标变了」和「root 尺寸变了」两个通道上，而 `Field` 竖排（`flex flex-col`，align-items 默认 stretch）会把 root 拉满整列宽 —— 加/删段时 root 宽度恒定、一次都不响，可段本身是 `flex-1` 均分，宽度恰恰随段数变。表现为 2 段加到 3 段后滑块仍是 2 段时的宽度，横跨两段，且点已选中的那一段也不会自愈（要点到别的段才重测）。现在 `ResizeObserver` 一并观察被测量的那颗选中段，段数也进了重测依赖。用 `className="self-start"` 绕过的调用点可以撤掉了。

## 0.54.0

### Minor Changes

- e6b2a73: 浮层型控件接上 Field 的 a11y 链（#293 / #294）：`Cascader` / `RegionCascader` / `TreeSelect` / `DatePicker` / `DateTimePicker` / `DateRangePicker` 的触发器改为 `role="combobox"`，并接入 Base UI 的 Field 控件上下文 —— label 的 `htmlFor`、`aria-labelledby`、`aria-describedby`、`invalid`、`disabled` 这才真正串到触发器上（此前 label 指向一个不存在的 id，读屏念不出字段名）；这六个组件连同 `RemoteSelect` / `CountrySelect` 也把未列出的原生属性透传到那个可聚焦元素，`<Field required>` 注入的 `aria-required` 不再被静默吃掉。`Upload` 的必填改用 sr-only 说明表达（落区是 `role="button"`，`aria-required` 在该 role 上无效）。**测试里按角色取这些触发器要从 `getByRole("button")` 改成 `getByRole("combobox")`。**

### Patch Changes

- e6b2a73: `Field` 的 label 默认按文字宽收窄（#296）：它是带 `htmlFor` 的真 `<label>`，被 flex 拉满整行后，行尾那片看不见的空白照样把点击转发给控件 —— 对 `Select` / `DatePicker` 这类浮层控件表现为「点了下拉框上方的空处，浮层凭空弹开」。需要满宽 label 时传 `labelClassName="w-full"` 顶掉。

## 0.53.0

### Minor Changes

- 068dd0f: Badge 补 `variant`（#295）：通知角标在明暗两个主题下都是红底白字

  **`Badge.variant`（默认 `"signal"`）** —— `signal` 走 `@hulianui/tokens` 0.10.0 新增的信号色（明暗同一个实心色 + 白字），即通知角标的通行样子；`themed` 保留原来的跟随主题口径（`bg-danger text-danger-foreground`），给「角标当行内状态块用」那种场景留出口。`neutral` 两档一致 —— 它是中性计数而不是警示标记。

  改默认值的原因：暗色下原口径必然产出「红底黑字」（`--color-danger` 抬亮到 400 档后，配套前景只能翻近黑，同底白字仅 3.15、达不到 AA），而角标的颜色本身就是语义，Ant Design / MUI 在两个主题下都是红底白字。

  颜色写成 `var(--color-signal-danger, var(--color-danger))` 而不是 `bg-signal-danger` 工具类：tokens 与 ui 是两条独立版本线、消费方分别安装，**装了新 ui 却没升 tokens** 的人会拿到一个 Tailwind 根本没生成的类 —— 角标底色变透明、白字落在白底上直接消失，而且不报错。有兜底则退化成升级前的表现，升 tokens 即自动生效。

## 0.52.0

### Minor Changes

- cf2bbfc: Table / TableRoot 补表级水平对齐 `cellAlign` / `headerAlign`（#292）：对齐是整表口径，逐列写 `meta.align` 表达不了「这张表统一居中」

  - **`Table.cellAlign` / `Table.headerAlign`（#292）** —— 与已有的 `cellVerticalAlign` / `cellWhitespace` 同一档（表级默认 + 列 `meta` 逐列覆盖）。此前水平对齐只有列级一个口子，于是「这张表统一居中」这句话在库里表达不出来：同一个决定要在几十份列定义里各写一遍，漏写的那列就是那条视觉裂缝，改口径还得再犁一遍所有列（实测一份后台的 2359 个列定义里 1192 列居中、1075 列没写，肉眼就是「有的表头居中有的靠左、内容也各走各的」）。优先级为单元格 `meta.align ?? cellAlign`、表头 `meta.headerAlign ?? meta.align ?? headerAlign ?? cellAlign ?? (跨列组名 ? center : left)`：整表居中、金额列 `meta.align: "right"` 反向覆盖（数字按个位对齐才比得出量级）是最常见的形状。`headerAlign` 单独给而不是只跟 `cellAlign`，是因为表头是标签、正文是内容，「表头居中 + 内容靠左」本就是一种排版；显式写了它，跨列组名那条「恒居中」的兜底也让位于消费方。
  - **`TableRoot.cellAlign` / `TableRoot.headerAlign`（#292）** —— 组合原语同步同名同义（照 `cellWhitespace` 的形状经 context 下发给 `TableHead` / `TableCell`），按格 `align` 仍然优先。为此去掉 `TableHead` / `TableCell` 两处 `align = "left"` 的解构默认值——留着它 `align` 恒有值，表级默认永远轮不上。
  - 不写这两个 prop 时**默认行为逐字不变**：`<td>` 不落 `text-*` 类，`<th>` 仍为左、跨列组名仍居中。

## 0.51.0

### Minor Changes

- fd9c623: Table 补单元格级 `cellClassName` 与列筛选控件可换 / 独立筛选行；Upload 根节点自带定位祖先不再撑高整页（#289 / #290 / #291）

  - **`Table.cellClassName`（#289）** —— 逐 (行, 列) 派生类名并落在 `<td>` **本体**上，对标 el-table 的 `cell-class-name`、antd 的 `column.onCell`。`ctx = { row, rowIndex, rows, columnId, columnIndex, value }`，形状与 `cellSpan` 相同；返回 `undefined` 则该格不加，与斑马纹 / 选中态 / 固定列底色**合并**而不是覆盖。此前「按值着色」（同一列不同行不同底色的状态 / 阶段 / 优先级）无处可落：`rowClassName` 是行态、`meta` 那批是列态，而在 `ColumnDef.cell` 里套一层带背景的元素只是把色块画在 `<td>` **里面**，单元格内边距那一圈仍露出 td 自己的斑马 / 固定列底色。
  - **`ColumnMeta.filterRender`（#290）** —— 换掉某一列的筛选控件（枚举列给下拉、日期列给日期控件、数字列给区间），`ctx = { value, setValue, column }`，`setValue(undefined)` 清除该列筛选。不写则维持内置文本框，默认行为逐字不变；写了它就等于该列可筛选，不必再写 `filterable`。
  - **`Table.filterPlacement`（#290）** —— 默认 `"header"` 即历史行为（控件长在表头格里）；`"row"` 把控件挪到表头行**之下**独立的一整行，表头恢复单行高度、排序按钮不再与输入框挤在一格。多级表头下这一行贴在最末级列名之下、与叶子列一一对齐，并跟随固定列的 sticky 几何；没有任何可筛选列时整行不渲染。这一行渲染成 `<thead>` 里的 `<td>` 而非 `<th>`：它装的是控件不是列名，落成表头单元格会被读屏当作第二层列名念。
  - **Upload 根节点恒 `relative`（#291·fix）** —— 隐藏的 file input 是 `sr-only`（`position: absolute` + clip）。祖先链全 `static` 时它的包含块退到初始包含块、`offsetParent` 落到 `<body>`，于是不受中间 `overflow` 容器裁剪，按自己在文档流里的纵坐标参与 `documentElement` 的滚动高度计算 —— 后台「视口定高 + 内容区自己滚」的长表单里表现为整页可滚（内容区滚到底后侧栏跟着上滑）。根节点自带定位祖先把它关回组件内部；消费方在业务侧给上传封装补 `relative` 的兜底可以撤掉。刻意不改成 `display: none`：挂了 `name` 的 input 要走原生表单提交与 `required` 校验，隐藏的必填控件会让浏览器静默拦下提交。

## 0.50.0

### Minor Changes

- 3bf4544: ShimmerButton 补 `foreground`（#288）：文字前景与 `background` 成对，固定品牌渐变在暗色下不再出黑字

  `ShimmerButton` 收 `background`（缺省 `var(--color-primary)`），文字色却写死 `text-primary-foreground`。默认底色下这对是成立的（主色 ↔ 主色前景随主题成对变），可消费方一旦传了**固定**底色（登录页那种不随主题的品牌渐变 `linear-gradient(135deg,#7c3aed,#4f46e5)`），前景仍跟着主题走：暗色下 primary-foreground 是近黑，紫渐变上出黑字。

  - 新增 `foreground?: string`，缺省 `var(--color-primary-foreground)`，落 `--hulian-shimmer-fg`；文字色改读该变量（写成 `[color:var(--hulian-shimmer-fg)]` 而非 inline `style.color`，消费方此前在 `className` 里写 `text-white` 顶着的调用点仍照常生效，可从容迁到 prop）。
  - `shimmerColor` 缺省改为跟随 `foreground`（同一个变量），配对时不必再传第三个值；不传 `foreground` 时值与旧版逐字相同（primary-foreground），显式传 `shimmerColor` 不受影响。

## 0.49.0

### Minor Changes

- 3a4f834: #283–#287 一轮清零：Select loading 不改值 · AnimatedThemeToggler 受控 · Table 原语补 cellWhitespace / 列宽 prop · AdminLayout 侧栏不再横滑

  - **修复（#283）**：受控 `Select`（尤其 `multiple`）浮层开着时把 `loading` 置 `true`，会收到一次 `onValueChange([])`（单选是 `null`）把已选清空。根因是加载态卸掉全部选项后，Base UI Select 的 Positioner 把「已卸载」的选中项当成被移除，主动回调剔除后的值。`loading` 是展示态，现在加载期间这类内部回调被吞掉并 `cancel()`：受控不触发 `onValueChange`，非受控内部值也保留，加载结束后已选项照常显示。注意只覆盖 `loading` 括住的窗口——浮层开着时直接换掉 `items` 且新列表不含已选项，Base UI 仍会回调剔除后的值；远程搜索请让已选项留在 `items` 里，或改用 `searchable`（Combobox 皮肤没有这条剔除逻辑）。
  - **新增（#284）**：`AnimatedThemeToggler` 加受控形态 `theme` + `onThemeChange(next)`。`ThemeProvider` 挂着 `forcedTheme` 时其 `toggle` 按文档「写偏好不改视觉」，非受控的本组件点了动画照播、主题却不切；主题真源不在瑚琏这边（外壳 + iframe 各挂一份 `forcedTheme` Provider）就传受控对，圆形揭示不变，只是「切到哪」由消费方落值。受控时不碰 `useTheme().toggle`、不进自持降级也不告警；`onThemeChange` 在非受控下同样触发。不传维持原行为。
  - **新增（#285）**：组合原语 `TableRoot` 加 `cellWhitespace`（`"nowrap" | "normal" | "pre-wrap"`，经 context 下发），`TableCell` 加 `whitespace` 按格覆盖——与高层 `Table` 的 `cellWhitespace` / `meta.whitespace` 同名同义，类名表两边共用一份（`TABLE_WHITESPACE_CLASS`）。`TableHead` 维持恒 nowrap。此前「表级 nowrap」只能靠 `tableClassName="whitespace-nowrap"` 继承，且要换行的列拿不到按列反向。
  - **新增（#286）**：`TableHead` / `TableCell` 加 `width` / `minWidth` / `maxWidth`（`number | string`，落 inline style，语义同高层 `Table` 的 `size` / `minSize` / `maxSize`）。列宽是数据（来自字段配置、用户可改）时此前只剩 `style={{ width }}` 一条路，而 `@hulianui/guard` 的 no-style-override 会拦下；`w-[${px}px]` 不编译、`<col>` 只在 fixed 下可靠且给不了 `maxWidth`。消费方明写的 `style` 仍透传且优先。
  - **修复（#287）**：`AdminLayout` 侧栏菜单可被触控板左右横扫约 9px。真凶是侧栏容器 232px 而 `NavMenu` 自带 `w-60`（240px）——不是滚动条占位；现在侧栏里的 `NavMenu` 宽度交给容器（`w-full`）。同时 `ScrollArea` 把非声明方向的溢出锁死：`vertical` 视口 `overflow-x: hidden`、`horizontal` 视口 `overflow-y: hidden`（`both` 不锁）。Base UI 给视口的是两轴 `overflow: scroll` 且原生条隐藏，此前内容超宽 1px 也能被横扫、没有任何滚动条提示；放进 `vertical` 区域的内容要自己不超宽，超出的部分现在是被裁而不是可滚。

### Patch Changes

- bb9a113: npm 包页面的 README 组件数同步到 394，并把包 README 纳入计数门禁

  `packages/ui/README.md`（即 npm 上 `@hulianui/ui` 页面显示的那份）自 0.27.0 写下「383 个组件」后再没动过，
  而仓库根 README 早已是 394：`pnpm readme:sync` 与 CI 计数门禁此前只覆盖根目录两份 README，包内这份既不同步也不校验，
  于是出现「GitHub 显示 394、npm 显示 383、CI 全绿」。现在三份 README 走同一份口径与同一条门禁，包 README 滞后会当场红。

## 0.48.0

### Minor Changes

- a795fab: 图表交互修复与轴口子，Dialog 补关闭键（#279 / #281 / #282）

  - **修复（#281）**：笛卡尔图（Area/Bar/Line/Composed）的 `onPointClick` 从不触发 —— recharts 3.x 的 `activeTooltipIndex` 恒为字符串，旧的 `typeof !== "number"` 判据把点击全拦在门外且不报错。现改为安全数值化（`null` / 空串 / Sankey 式 `"children[0]"` 仍被正确挡掉），「tooltip 亮了点下去就一定有回调」的承诺恢复成立。PieChart/RadialChart 走扇区级路径，不受影响。
  - **新增（#282）**：值轴 domain 口子。单轴笛卡尔图加 `yAxisDomain`，`ComposedChart` 加 `leftAxisDomain` / `rightAxisDomain`（与 `leftAxisLabel`/`rightAxisLabel` 对称），形如 `[0, 100]`，任一端可写 `"auto"`。百分比右轴（帕累托累计占比、退货率、达成率）锁 `[0, 100]` 满量程后，越界参考线（如 95 线）不再被 recharts 静默丢弃，「82%」也不会画到顶格读成快满。
  - **新增（#279）**：`DialogContent` 补 `showClose` / `closeLabel`，形状与默认值都与 `DrawerContent`（#63）对齐 —— **默认 `true`**，右上角渲染可见、可聚焦、读屏可达的关闭按钮；开着时标题/`extra` 行自动让出右上角 40px（`pr-10`），长标题不钻到按钮底下。无障碍名接 ConfigProvider locale 新增的 `dialog.close` 段（zh「关闭」/ en "Close"）。全局搜索框这类自带关闭手段的弹层传 `showClose={false}` 即回到旧观感。

## 0.47.0

### Minor Changes

- 新增 `ComposedChart`（双 Y 轴 + 柱线混排），笛卡尔各图种补 `referenceLines` <!-- parity-id: chart-composed-reference-lines -->

  一个类目轴上同时画柱与线、各自吃一条 Y 轴，是 echarts 看板的常规版式：销售额（¥ 十万级）
  配订单数（百级）、新增会员配累计会员、帕累托的柱配累计占比线。库里 Area/Bar/Line 都是
  单轴单图种，迁移时只能上下拆成两块图共用同一份 x 数据 —— 一屏占高翻倍，且两块图的 hover
  不联动（#274）。

  **做成新组件而不是给 `BarChart` 加 `series.type`**：那会得到一个「渲染折线的柱状图」，
  组件名与它画出来的东西对不上，文档也没法写。双量纲本身就该有个名字，echarts 用
  `yAxisIndex`、recharts 用 `ComposedChart`，业界口径一致。

  ```tsx
  <ComposedChart
    data={pareto}
    xKey="sku"
    series={[
      { key: "amount", label: "销售额", type: "bar" },
      { key: "cumulative", label: "累计占比", type: "line", axis: "right" },
    ]}
    referenceLines={[
      { y: 80, label: "80%", axis: "right" },
      { y: 95, label: "95%", axis: "right" },
    ]}
    leftAxisLabel="销售额"
    rightAxisLabel="累计占比"
  />
  ```

  `referenceLines`（对标 echarts 的 `markLine`）同时给到 `AreaChart` / `BarChart` / `LineChart`：
  目标线、均值线、帕累托的 80/95 线。线色缺省取 `--color-muted-foreground` 而不是某个
  `chart-N` —— 它不是一条数据，抢了序列的色相反而会被读成「第 N 条序列」。

  `stacked` 在组合图里只对**同轴同图种**的柱成立：两根轴的量纲不同，把它们相加得到的是
  没有意义的数，所以堆叠分组按轴隔开。

- 图表补数据点点击 `onPointClick`：echarts 看板的点图钻取终于迁得过来 <!-- parity-id: chart-point-click -->

  `chart.on('click', params => 钻取)` 是 echarts 后台看板的标准交互：点趋势图某天开当日明细
  抽屉、点饼图某分类带条件跳列表。库里 Area/Bar/Line/Pie/Radial 都不透出数据点级点击，
  迁移时只能把钻取改成图卡右上角的「查看明细 →」，丢掉「带着点中的那个数据点的条件去钻」
  那半截（#275）。

  ```tsx
  <BarChart
    data={daily}
    series={[{ key: "count" }]}
    xKey="date"
    onPointClick={({ datum }) => openDetail(datum.date)}
  />
  ```

  笛卡尔各图种的命中判据取 recharts 的「当前活跃类目」，**与 tooltip 同源** —— 也就是说
  只要 tooltip 亮了，点下去就一定有回调，不必精确点中 2px 的折线；点在画布空白或坐标轴上
  不触发（回一个「点了但不知道点了什么」的事件，只会逼消费方在钻取里写防御式判空）。
  `seriesKey` 标注为**不保证有值**：笛卡尔图默认整根类目轴共享 tooltip，那时 recharts 并不
  认为某一条序列被单独命中。

  `PieChart` / `RadialChart` 走扇区级 onClick，精确到片，回调形状是 `{ datum, index }` ——
  一片就是一个数据点，不存在序列的概念。

  只透事件不管路由：跳页、开抽屉、带 query 这些钻取语义留在业务侧。

- `Safari` / `Chrome` 拟物壳补 `headerExtra` 槽，内容区接上高度链：不再只服务截图 <!-- parity-id: device-shell-live-content -->

  两件拟物壳此前只按「包截图 / 落地页配图」设计，遇到**活内容**场景（Electron 桌面壳里用
  它包住原生 `WebContentsView`，DOM 里留一块 viewport 量几何喂给主进程 `setBounds`）卡在两处，
  都不是消费侧能绕的（#278）：

  - **顶栏右端的 48px 占位是写死的空 `<div>`**。它的存在理由是让地址胶囊相对红绿灯居中对称，
    完全正确 —— 但那个位置正是浏览器工具入口该住的地方（Safari 本尊右上角放的就是分享/下载）。
    现在开成 `headerExtra` 槽：**不传时该格逐字节保持原样**，传了就让出来，宽度下限仍锁在
    占位宽（内容窄于它对称性完全保持，宽于它该格随内容生长 —— 宁可胶囊偏一点，也不裁掉按钮）。
  - **内容区那层 div 不在高度链上**，消费方既够不着也改不了，`h-full` 的子节点实际高度是 0。
    现在根是列向 flex、内容区 `min-h-0 flex-1`，「壳撑满父容器、内容吃掉顶栏之外的剩余高度」
    只要在根上给高度即可。

  ```tsx
  <div style={{ height: 500 }}>
    <Safari url="zwfw.example.gov.cn" className="h-full" headerExtra={<DownloadButton />}>
      <div ref={viewportRef} className="h-full" />
    </Safari>
  </div>
  ```

  截图场景零改动：auto 高度的列向 flex 容器仍按内容定高。「`min-h-0` 会不会让它塌成 0」是这个
  改法唯一值得担心的地方，已在 Chromium 实测排除（两种写法都是 162px），所以没有为它新增
  `fill` 开关。`Chrome` 同构一并补（占位是 `w-6`）。

- `MenuItem` 补 `render`：导航型菜单项终于能渲染成真 `<a>` / Next `<Link>` <!-- parity-id: menu-item-render -->

  `MenuItemProps` 是封闭接口，唯独缺 `render` —— 同组件的 `MenuTrigger` 有，`Button` /
  `NavMenuItem` / `SidebarMenuButton` 也都有（#273）。这是**纯类型缺口**：`MenuItem` 本来就把
  props 摊给 `BaseMenu.Item`，值一直能到底，挡住的只有 `.d.ts`。

  差别不是写法偏好。退回 `onClick` + `router.push` 会丢掉一整片**只有真 `<a href>` 才有的
  浏览器行为**：中键点击、Cmd/Ctrl+点击开新标签、右键「在新标签页中打开」、悬停时状态栏的
  href 预览。后台系统里「设置里这一项我想另开一个标签对着看」是日常操作，劫持 click 的一方
  得把这些逐条补回来，漏一条用户就发现「这个菜单不能新标签打开」。

  ```tsx
  <MenuItem render={<Link href="/settings/roles" />}>角色管理</MenuItem>
  ```

  `MenuCheckboxItem` / `MenuRadioItem` / `MenuSubTrigger` 不加：它们的语义是「切一个状态」
  「展开下一级」，不是「去一个地方」。

  顺带更正一条记录：#239 说 `BreadcrumbItem` 是「库内唯一接不上 Next Link 的导航件」，
  当时漏了 `MenuItem`，它是第二个。

- `DrawerContent` / `DialogContent` 补无障碍名的逃生口与 `extra` 槽；`DialogContent.title` 由必填改为可选 <!-- parity-id: overlay-accessible-name-extra -->

  铺满型抽屉（`className="p-0 [--hl-overlay-pad:0px]"`）的可见 header 常常是消费方自己画的
  一整行控件（标题 + 徽标 + 若干按钮），而给抽屉命名的唯一途径 `title` 渲染成 `<h2>`：
  `<h2>` 只收 phrasing content，塞一行控件是非法嵌套；更要命的是 `aria-labelledby` 指向整个
  `<h2>`，读屏念出的对话框名字会变成「通知 2 条未读 全部已读」。不用 `title` 也不成立 ——
  Base UI 的 `aria-labelledby` 只来自 `Dialog.Title`，没有它就是 `undefined` 且不回落到任何东西，
  于是一个模态浮层彻底没有名字（#272）。

  三条一起补：

  - **`aria-label` / `aria-labelledby` 透传**到 popup。不传 `title` 时的唯一命名手段，
    铺满型抽屉自此不必再渲一个 `sr-only` 的假标题换名字。
  - **`extra` 槽**（形状同 `CardHeader.extra`）：标题只放标题，按钮/徽标/计数放这里，
    组件负责排成一行并给内置关闭按钮让位。它是标题的**兄弟**而不是子节点，所以不进无障碍名。
  - **`titleClassName`**：`descriptionClassName` 早就有，标题这侧一直缺。

  `DialogContent.title` 同时由必填改为可选。原先的「必填」并不真的保证有名字 —— `title={null}`
  一样过类型检查，渲染出的是个空 `<h2>`、名字是空串。保证换成运行时告警：`title` /
  `aria-label` / `aria-labelledby` **三者全无**时开发期打一条 warn，这比类型上的必填更严。

  ```tsx
  // 标题 + 少量操作：用 extra
  <DrawerContent title="通知" extra={<Button variant="ghost" size="sm">全部已读</Button>} />

  // 铺满型：header 整块自己画，名字走 aria-label
  <DrawerContent aria-label="通知" showClose={false} className="gap-0 p-0 [--hl-overlay-pad:0px]">
    <div className="flex items-center justify-between border-b px-4 py-3">…</div>
  </DrawerContent>
  ```

- `Pagination` 补「每页条数」切换档：`pageSizeOptions` + `onPageSizeChange`（对标 el-pagination 的 `page-sizes`） <!-- parity-id: pagination-page-size-options -->

  原先 `pageSize` 只参与「由 totalItems 算总页数」，既没有 UI 档也没有对应回调，运营常用的
  「先切到 100/页 粗扫一遍再筛」在库里做不出来（#271）。切换器排在「共 N 条」之后、翻页之前，
  与 el-pagination 的默认 layout 一致，迁移过来的页面视觉顺序不变。

  **页码归位由组件负责，不交给每个消费方各猜一套**：给了 `totalItems` 时按新页长重算总页数，
  当前页越界就再补发一次 `onPageChange`，夹到**新的末页**而不是回第 1 页 —— 用户是「粗扫完再细看」，
  把他扔回开头比停在最后一页更远离原位置。只给 `total`（总页数）时算不出新页数，不补发。

  ```tsx
  <Pagination
    page={page}
    totalItems={5151}
    pageSize={pageSize}
    onPageChange={setPage}
    pageSizeOptions={[20, 50, 100]}
    onPageSizeChange={setPageSize}
    showTotal
  />
  ```

  两个 prop 缺一即静默不渲染切换器（只给档等于切了没人收），与 `showTotal` 同一口径。
  切换器与 `ProTable` 底栏那个是同一份实现，外观、文案、无障碍名三处一致。

- `RadarChart` 补逐轴满量程 `axisMax`：量纲差几个数量级的多维对比图不必再靠业务侧预处理 <!-- parity-id: radar-axis-max -->

  销售额（十万级）/ 订单数（百级）/ 客单价（百级）/ 会员数（千级）/ 退货率（0–100）五根轴
  放一张雷达，单一刻度会把量纲小的轴全压成靠近圆心的一个点 —— 图还在，形状对比没了。
  echarts 的 `radar.indicator` 每根轴可配独立 `max`，正是为此（#277）。

  ```tsx
  <RadarChart
    data={dims}
    xKey="dim"
    series={[
      { key: "hubin", label: "湖滨店" },
      { key: "xinjiekou", label: "新街口店" },
    ]}
    axisMax={{ 销售额: 500000, 订单数: 800, 客单价: 600, 会员数: 4000, 退货率: 100 }}
  />
  ```

  **tooltip 仍显示原始值** —— 自己在业务侧先归一再喂进来也能得到同样的形状，但 tooltip 里
  就只剩归一值，运营看到 63.2 得自己换算回 31.6 万。这正是这条缺口里最容易被忽略的那半截。

  某个维度没在 `axisMax` 里给出时退回「该维度在当前数据里的最大值」并在开发期告警：混着归一
  和不归一才是最糟的结果，而且错得不显眼 —— 那根轴会莫名其妙地贴着圆心或顶满外环。
  开启 `axisMax` 后半径轴刻度默认关闭（0–100 的归一刻度没有意义），需要时显式传 `radiusAxis`。

  归一数学抽成纯函数 `normalizeRadarData` 带单测（整除边界、0 条、非法量程、非数字单元格）。

- 新增 `Treemap` 矩形树图：一组扁平数据按 value 占面积铺满，「谁占大头」一眼可见 <!-- parity-id: treemap -->

  50 家门店按会员数、各渠道按销售额这类「占比分布」，此前只能退化成横向条形列表：
  数据一个不少，但「面积即占比」那半截没了 —— 前三名和第四十名的差距要靠读数字才能感到（#276）。

  recharts 的 squarify 布局 + 瑚琏 chart token 皮肤，`onItemClick` 做钻取，`valueFormat`
  同时管格内文字与 tooltip（不必两处各写一套）。

  ```tsx
  <Treemap
    data={stores}
    showValue
    onItemClick={({ datum }) => router.push(`/members?store=${datum.name}`)}
  />
  ```

  **长尾项的名字会不画出来，这是设计不是 bug**：格子大小由数据决定，占比小的那批必然小到
  放不下任何字；放不下还硬画得到的是一片互相压叠的碎字（SVG 的 `text` 不会被 `rect` 裁掉，
  溢出直接盖在邻格上）。取舍规则抽成纯函数 `treemapLabelFit` 带单测，判据是「减去内边距后
  宽高都够不够」。

  单层，不做层级下钻：多层树图的交互（点进去、面包屑返回）是另一个组件的量级，而消费场景里
  的「钻取」实际是「跳到另一个页面」，那由 `onItemClick` 交给业务侧。

## 0.46.0

### Minor Changes

- `Button` 补虚线笔形档 `dashed`：中后台的「这块是空的，等你往里放东西」 <!-- parity-id: button-dashed -->

  五个 variant（solid / soft / outline / ghost / link）全是实线或无线，**没有虚线描边**。而虚线在
  中后台里不是装饰，是一个有固定含义的形状：实线框说的是「这是一个可点的框」，虚线框说的是
  「这里还没有内容」。把补录入口画成实线框，它就从「表格还能往下长」变成了「又一个操作按钮」，
  跟同一行里真正的操作按钮抢注意力（#270）。

  **做成 `outline` / `soft` 上的修饰 prop，而不是第六个 variant** —— 虚线是**笔形**，与 `tone`（色）
  和 `muted`（层级）正交。做成 variant 的话，`outline` 现有的 tone × muted 组合要在新 variant 上
  重抄一遍 `compoundVariants`，而它们的差别只有 `border-style` 一个属性。判据同 `muted`（#211）。

  两档各自对应一种「空位」：

  ```tsx
  {
    /* 无底色：表格行内「还没绑佐证材料」的上传 chip */
  }
  <Button variant="outline" size="xs" dashed>
    上传
  </Button>;

  {
    /* 浅语义底：表尾整行的补录入口，虚线整行铺开 = 表格还能往下长 */
  }
  <Button variant="soft" dashed block>
    + 手动添加单位
  </Button>;
  ```

  - `outline dashed` —— 只换笔形，边色照旧跟着 `tone` 走（`tone="danger"` 仍是红边），业务侧不必
    为每个 tone 各抄一遍边色。
  - `soft dashed` —— soft 本来无边，这一档给它**补**一条同色虚线，得到「浅语义底 + 虚线框 +
    语义文字」的完整空位形状。边色走 `currentColor` 的 40%，六个 tone 共用同一条规则（40% 是
    刻意的：虚线与文字等浓会读成一个实心方框）。

  实机自证时逮到一处：`outline` 的底座是 `border-hairline`，而 hairline 在**亮色下就是
  `transparent`**（那一档靠阴影自带的发丝边分隔）。实线时看不出来，一换成虚线就露馅 —— 虚线全透明、
  只剩底下那条连续的阴影边，画出来还是一条实线。所以 `outline dashed` 这一格额外给一条真的功能性
  边框色（`border-border`），并排在三条 tone 边色**之前**，让 `border-danger` 那几条仍然后来居上。

  落在 `solid` / `ghost` / `link`（以及不写 `variant` 时的默认 `solid`）上一个类都不加，开发期打一条
  `warnOnce` 点名 —— 同 `muted` 的判据，静默无效的 prop 比报错更难查。

## 0.45.0

### Minor Changes

- **破坏性**：`Popconfirm` 改成**拦截**子元素的动作，不再与它合并；`disabled` 变成「跳过确认」而不是「按钮失效」 <!-- parity-id: popconfirm-intercept-child-onclick -->

  此前 trigger 走 `<PopoverTrigger render={children} />`，Base UI 的 `render` 是 **mergeProps** 语义 ——
  同名 handler 依次调用。于是「给已有按钮套一层 Popconfirm 加二次确认」这个最自然的用法，得到的是
  **那个破坏性动作已经跑完 + 确认框才弹出来事后问一句**，此时点「取消」也无济于事（#267）。

  这条的失败方向是最坏的那一侧：安全网静默失效，而且失效得毫无征兆 —— 确认框照常弹出、不报错、
  不告警，只有事后查数据才发现东西已经没了（报告方是在生产里点了一次导出、Word 直接下载下来才发现的）。
  踩中它的又恰恰是最典型的用法：中后台的「删除 / 导出 / 重置」按钮**本来就有 `onClick`**。

  **两处行为变化：**

  - `children` 自带的 `onClick` **被丢弃**，dev 下打一条告警点名。动作一律写在 `onConfirm` 里。
  - `disabled` 从「触发器照常渲染但不唤起浮层」改为「**跳过确认，点了照样执行 `onConfirm`**」。
    否则把动作挪进 `onConfirm` 之后，`disabled` 那一档就成了「按钮彻底失效」——同一个坑换个地方等着。
    要让按钮真的不可点，把 `disabled` 写在子元素上。

  改完之后「同一个按钮，某些条件下才需要问一句」不必再维护两份：

  ```tsx
  <Popconfirm
    title="正文里还有未填写的占位符，仍要导出？"
    disabled={!hasPlaceholders} // 没有占位符时不弹确认，点了直接导出
    onConfirm={exportDocx} // 动作永远住在这里
  >
    <Button variant="outline" loading={exporting}>
      导出 Word
    </Button>
  </Popconfirm>
  ```

  **只改 `Popconfirm` 一个。** `Popover` / `Tooltip` / `Dropdown` 那些「打开浮层」不该吃掉子元素原有
  行为，合并才是对的；Popconfirm 存在的意义就是**拦住**那个动作，替换才自洽。子元素上原本只用来
  `stopPropagation`（整行可点的表格里常见）的 handler 也一并没了，把它挪到 Popconfirm 外面包一层。

- `RichTextEditor` 补高度上限：新增 `maxRows` / `maxHeight`，超过就让正文自己内部滚动 <!-- parity-id: rich-text-editor-max-height -->

  此前只有 `minRows`，**没有任何一档表达高度上限**，于是编辑区高度完全跟着正文长度走。
  后台里「一个字段就是一整篇长文」是常态（隐私条款、用户协议、活动规则、商品详情），
  存量正文是运营几年攒下来的，动辄七八千字——实测一篇 8343 字的正文把内容区撑到 8897px、
  整页 12237px，运营要滚 14.6 屏才够得着底部的「保存」；一页放两块富文本时上面那块一长，
  下面那块直接被推到第 9000px（#264）。

  两个 prop 是同一件事的两种单位，留一个即可：

  ```tsx
  <RichTextEditor minRows={8} maxRows={20} />       // 与 minRows 同一把尺子（1 行 = 1.75rem）
  <RichTextEditor minRows={8} maxHeight={480} />    // 或直接给像素
  <RichTextEditor minRows={8} maxHeight="60vh" />   // 或任意 CSS 长度
  ```

  两个都给以 `maxHeight` 为准（dev 下告警）。`maxRows` 比 `minRows` 小时**什么都不会发生**
  ——CSS 里 `min-height` 压过 `max-height`，内容区仍按 `minRows` 撑开且不滚动，看不出选错了，
  所以那一档也点名。

  **滚动落在正文容器上，工具栏是它的兄弟节点**，于是正文滚到第几千 px 也够得着加粗按钮。
  这一档只能由库来给：消费方在业务侧套 `max-h-[480px] overflow-y-auto` 只能包在**整个外壳**上，
  而工具栏在外壳里面，套完工具栏会跟着正文一起滚出可视区，比不加更糟；要只滚正文就得钻进
  组件内部的 DOM 结构去定位那一层。

  两个都不给时组件的 DOM 与行为**逐字节不变**——存量消费方不会被静默改掉。

- Table 的七件组合原语补 `ref` 类型：`TableRoot` 那层滚动容器终于拿得到把手 <!-- parity-id: table-primitives-ref -->

  `TableRoot` 是组合原语里唯一带 `overflow-x-auto` 的元素，但 `TableRootProps` 继承的是
  `HTMLAttributes<HTMLDivElement>`（不含 `ref`），于是**类型上没有任何办法拿到那层滚动容器**（#265）。
  运行时其实是通的 —— React 19 里函数组件的 `ref` 就是普通 prop，混在 `...rest` 里被 spread 到 div 上 ——
  所以现状是「能用但不敢用」，靠的是一个没写进契约的巧合。这次只补类型，实现一行没动。

  横向滚动状态**只存在于那层 div 上**，消费方一旦要对横滚做点什么就必须有它的引用：自绘底部悬浮
  横滚条（宽表比屏幕高时原生滚动条长在表底、要竖着滚到底才够得着）、`ResizeObserver` 观察容器宽、
  「滚到第 N 列」、两张表联动横滚。既有的绕法一条都不成立：`querySelector` 在一屏多表 / 表里嵌表时
  选不准；从子 `<table>` 往上 `parentElement` 是把库的内部结构写进业务代码（高层 `Table` 的
  `stickyScrollbar` 就确实会多包一层）；在外面再套一个 `div`，那层不是 scrollport、`scrollLeft` 恒为 0。

  ```tsx
  const scroller = useRef<HTMLDivElement>(null)
  <TableRoot ref={scroller}>…</TableRoot>   // scrollLeft / scrollWidth 都在这一层
  ```

  `TableHeader` / `TableBody` / `TableFooter` / `TableRow` / `TableHead` / `TableCell` 一并补齐 ——
  手写结构的表里「滚动到某一行」「量某个格子的宽」同样常见。

  文档另补一条：写薄包装转发原语 props 时，`TableHeadProps` / `TableCellProps` 的 `align` 得跟着
  `Omit` 一次（它们把原生那个更宽的联合换成了 `"left" | "center" | "right"`）。

- `TabsList` 补尺寸档 `size="sm"`：给「跟标题、搜索框同行」的行内切换器 <!-- parity-id: tabs-size-sm -->

  `Tabs` 此前只有一档尺寸，而中后台里 tab 条经常不是页面级导航，是跟标题、搜索框同行的一个切换器 ——
  那一行的既有高度是 28–32px。带一颗计数 `Tag` 的 tab 在原来那档是 **36px、轨道 44px**，塞不进去（#269）。

  尺寸是逐层叠出来的，每一层单看都合理：`TabsTab` 的 `py-1.5`（12px）+ `Tag` 默认 `md`（24px）+
  `TabsList` solid 的 `p-1`（8px）= 44。所以**必须整档一起收**，这也是消费方压不回来的原因：
  `TabsList` 是 `inline-flex items-center`，业务侧写 `className="h-7"` 只会让 tab 居中溢出、
  solid 的药丸上下各探出轨道 4px，比高一点更难看。

  真实浏览器实测（`getBoundingClientRect`，不是算的）：

  |                              | 轨道（solid） | tab    |
  | ---------------------------- | ------------- | ------ |
  | `md`，纯文字                 | 40            | 32     |
  | `md`，文字 + 计数 `Tag`      | 44            | 36     |
  | `sm`，纯文字                 | **28**        | **24** |
  | `sm`，文字 + `Tag size="sm"` | 32            | 28     |

  `size` 放在 `TabsList` 上（与皮肤变体 `variant` 同层），经 context 下发给 `TabsTab`，不必逐个传。
  `md` 是默认值且**逐字保持改动前的类名**，不传 `size` 的调用点 DOM 一模一样。Indicator 那套
  `--active-tab-*` 不用动：药丸盒子跟着 tab 盒子走，两档实测都与激活 tab 逐像素相等、且完全落在轨道内。

  `sm` 里的计数 `Tag` **要自己给 `size="sm"`** —— 组件不会去改子元素显式声明的尺寸，那是从外面穿透
  改内部件，正是本库禁止消费方做的事。

### Patch Changes

- `Tag` 文档新增「三档配色」表：soft 浅底该配什么文字色，终于有了公开说法 <!-- parity-id: tag-surface-recipes -->

  `tag.tsx` 的 `compoundVariants` 里那三行本来就是答案，但它**只在源码里**：`tag.md` 对 `variant`
  的说明只有一句「soft 浅底 / solid 实底 / outline 描边」，没说各档该配什么文字色。消费方要自绘
  一块浅底提示区（不是 Tag、不是 Alert，就是个自己拼的高亮块）时，唯一能查到配方的地方是去读组件源码。

  | 档      | 底                                        | 文字                      |
  | ------- | ----------------------------------------- | ------------------------- |
  | solid   | `bg-warning`                              | `text-warning-foreground` |
  | soft    | `bg-warning-subtle`（或 `bg-warning/12`） | `text-warning`            |
  | outline | `border-warning`                          | `text-warning`            |

  并写明 `-foreground` **只配实心底**：亮色下它就是白，写在浅底上就是白字白底、文字整个看不见，
  而暗色下反而是对的（#268）。token 侧的注释见 `@hulianui/tokens` 同版本条目。

## 0.44.0

### Minor Changes

- 85679f0: `DateRangePicker` 补月份区间与年份区间：新增 `picker="date" | "month" | "year"`

  `DatePicker` 一直有三档粒度，`DateRangePicker` 却只有**天**——「选一段月份」这件事在库里没有对应件，
  只能拿两个 `picker="month"` 的 `DatePicker` 拼（#262）。拼出来比真区间件少三样：没有区间高亮
  （两个独立面板，看不出中间那段是选中的）、用不上 `presets`、两端得自己写 `minDate` / `maxDate`
  互夹，少写一处就能选出「起月晚于止月」。

  新的 `picker` 与 `DatePicker` 的同名 prop 同名同义，对齐关系补齐为：

  | Element Plus        | 瑚琏                             |
  | ------------------- | -------------------------------- |
  | `type="daterange"`  | `DateRangePicker`（默认）        |
  | `type="monthrange"` | `DateRangePicker picker="month"` |
  | —                   | `DateRangePicker picker="year"`  |

  随之变化的三处，都跟着粒度走：

  - **值形状**：`["YYYY-MM-DD", …]` / `["YYYY-MM", …]` / `["YYYY", …]`（与 `DatePicker`、`Calendar`
    同源的定宽文本，字典序即时间序）。`displayFormat` 的默认值同理。
  - **面板**：两个月历 / 两个年份页（各 12 个月）/ 两个 12 年段。年份页刻意是 12 年整段而不是十年段
    ——十年段的首尾补位年会让同一个年份在左右两页各出现一次。
  - **预设与占位**：月档给「本月 / 最近 3 个月 / 最近 6 个月 / 今年」，年档给「今年 / 最近 3 年 /
    最近 5 年」，全部走 locale（新词条在 `dateRangePicker` 下是可选的，自带整份 locale 的消费方不受影响）。

  **`minDate` / `maxDate` / `disabledDate` 恒按 ISO 日期说话**，不随 `picker` 变，判定直接复用
  `Calendar` / `DatePicker` 那份纯逻辑：整段都超界才禁。于是 `maxDate` 写今天就得到「当月可选、
  未来月灰掉」——issue 里那个「运营在右面板点 7 月拿到明年 7 月，后端只校验 `yyyy-MM`、那一列
  统计全 0 还看不出筛错了」的坑，这是它的解法。月/年粒度下 `disabledDate` 每段只按**首日**问一次。

  天粒度的行为与 DOM 不变。

- c6ce7f5: `Table` 支持多级表头（分组列）：组名落 `colSpan`，独立列纵向跨满

  `Table` 一直照 TanStack 的 `getHeaderGroups()` 渲染多行表头，但那圈 `<th>` **从来没落过
  `colSpan`** —— 一个横跨 4 个叶子列的组名只占 1 格，上下两行的格子数对不上，整排歪掉（#261）。
  `isPlaceholder` 分支早就在了，说明多级表头是打算支持的，只差跨度这一步。三道门禁
  （tsc / guard / 构建）一条都不报，控制台也干净，只有肉眼看表头才发现。

  这一版把它补全：

  - **组名横跨它的叶子列**，并且默认**居中**——贴在最左那列的左缘会读成「这是第一列的名字」。
  - **独立列与分组列混排时，独立列纵向跨满**。TanStack 表达跨行的方式是「上层放一个空占位格」，
    照着渲染就是每个独立列头上顶着一格空表头；现在改为在它第一次出现的那行渲染真名并 `rowSpan`
    到底，与 Element Plus / Ant Design 的观感一致。
  - **叶子列的宽度声明生效了**。`size` / `minSize` / `maxSize` 此前只从**顶层** `columns` 采集，
    分组时真正承载数据的是嵌套里的叶子列，于是分组表里每一列的宽度声明全部读不到。

  顺带说明两条边界（已写进文档）：多级表头下**冻结（`meta.sticky`）只作用到叶子列**——offset 按
  叶子列宽度累加，跨列的组名格没有自己的 offset；**排序与筛选也挂在叶子列上**，组列没有取值器。

  单级表头的 DOM **逐字不变**：跨度为 1 时不落 `colSpan` / `rowSpan` 属性。

  > 注：TanStack v8 的 `header.rowSpan` 字段**恒为 0**（它没有实现跨行语义，跨行是用 placeholder
  > 表达的），所以跨行是本组件自己编排的，照抄 `rowSpan={header.rowSpan}` 只会得到死代码。

### Patch Changes

- 85571aa: `Button` 的按压反馈不再叠两次：按下缩 3%，不是 6%

  0.43.0 把 `pressableClass`（含 `active:scale-[0.97]`）放进了 `BUTTON_BASE_CLASS`，但 `<Button>`
  上原有的 motion `whileTap={{ scale: 0.97 }}` 没撤。两条走的是**不同的 CSS 属性**——motion 写内联
  `transform`，而 Tailwind v4 的 `scale-*` 编译成独立的 `scale` 属性——互不覆盖而是**相乘**：
  0.97 × 0.97 = 0.9409，按下去缩约 6%，是意图的两倍（#260）。

  撤掉的是 motion 那半，留 CSS 那半，两个理由：

  - **减弱动效这条偏好一律由库负责。** `pressableClass` 自带 `motion-reduce:active:scale-100`，
    `whileTap` 没有对应守卫，`prefers-reduced-motion: reduce` 下 JS 那半照缩。
  - **`<Button>` 不再拖 motion 运行时**：`m.button` + `LazyMotionProvider(domAnimation)` 从 Button
    的依赖里整块去掉了。这是 `pressableClass` 当初存在的理由——「零 motion 运行时，让按下去有反应
    这件事能铺满全库」。同一把体积尺子实测：button 入口 3 chunk / 418 modules / 38.0KB →
    1 chunk / 13 modules / 11.1KB（gzip·total）。**首屏（initial）几乎不变**（11.2 → 11.1KB），
    因为那份 `domAnimation` 本来就走 `LazyMotion` 懒加载——省下的是首屏之后的那一段。

  `render`（渲染为 `<a>` / `<Link>`）那条路的按压反馈与 `<button>` 分支自此同源：都在底座的
  className 里。文档里「render 模式不套 motion，故无 press 缩放」那句同步改掉——0.43.0 起它已经有了。

  新增一条钉死「同一颗按钮上只有一个缩放来源」的测试。这个 bug 的形态是两处各自都对、合起来才错，
  逐处 review 看不出来。

- 60854de: `CardHeader` / `PageHeader`：`extra` 不再因为标题或描述变长而掉到第二行

  `CardHeader` 结构态的左列此前只有 `min-w-0`。CSS 收集 flex 行时看的是 item 的
  **hypothetical main size**（Flexbox §9.3），`flex-basis: auto` + 无 width 时它取 **max-content**；
  `min-w-0` 只放开「同一行里能收缩到多小」，**降不了 base size**。于是一条够长的 `description`
  就能把 `extra` 整块挤到第二行——哪怕左列完全收缩得起，哪怕调用方已经写了 `truncate` /
  `line-clamp`（那两个管的是溢出怎么显示，不影响 max-content）。

  现象是同一份调用代码、同一个视口，**只因为数据长度不同排成两种版式**：消费方 12 张同形状的卡里
  有 3 张（描述最长的那 3 条）把 12px 的箭头掉到了描述下面，孤零零占一行（#263）。

  左列改成 `flex: 1 1 0`（`grow basis-0`）后，换行判据与内容长度脱钩。

  两个组件的差别是**刻意**的，判据是「这个容器的宽度是不是等于视口宽度」：

  - **`PageHeader`** 保留 `max-sm:basis-auto`。页头总是全宽，「视口窄」就等于「页头窄」，
    那句注释里写的「窄屏 extra 换行到下方」本来就是想要的行为——只是此前它是由内容长度触发的，
    现在还原成它的字面意思。
  - **`CardHeader`** 没有这一档。卡片宽度由布局给（三列网格 515px、侧栏卡 280px），与视口无关：
    900px 的桌面窗口里可能坐着一张窄卡，375px 的手机上卡片反而是全宽的，视口断点两种情况都猜错。
    取舍与 Ant 的 `.ant-card-head-wrapper`、MUI 的 `CardHeader` 一致：`extra` 恒同行，长标题该截断
    就截断。**这也意味着窄卡片里 `extra` 会一直占位**，给标题写 `truncate` 是调用方的事。

  不传任何槽的裸插槽分支逐字不变（那条分支根本不是 flex）。

  新增 `card.browser.test.tsx`：判据是「同一个 header，只改 `description` 的字符数，`extra` 的
  `top` 与 header 高度都不许变」。这条必须在真实浏览器里跑——jsdom 没有布局，
  `getBoundingClientRect()` 恒为 0、flex 也不换行，这个 bug 在那里根本不会发生；类名断言同样拦不住，
  因为 `min-w-0` 一直都在、看着也对，错的是它管不到换行。

- 475d11a: `RowActions` 的动作间距按档给：文字档 4px → 16px

  文字档的按钮是 `variant="link"`，而 link 在 `Button` 的 compoundVariants 里被钉了
  `h-auto px-0`（回归纯文字链接，文字左缘要与表头对齐）——于是两个动作之间的**全部**间隔
  就只剩容器上那个 `gap-1`。4px 在按钮档 / 图标档是够的（那两档按钮自带横向内边距，
  视觉间隔是 gap + 2×padding），在文字档却让一排中文动作粘成一句话：「编辑 下线 删除」
  读起来像四个字的短语，而不是三个可点的东西。而文字档是默认档。

  16px 照着表格行操作的既有惯例定（Element UI ~10px、Ant Design 的分隔线两侧各 8px），
  比 4px 明显松，又不至于让三个动作的列宽失控。

  **按钮档与图标档的渲染逐字不变**——它们本来就不缺间隔，改了反而白吃横向空间。

  消费方注意：文字档的操作列会变宽，每多一个动作多 12px。列宽是手写常数的表要复核一次
  （实测三动作「编辑/下线/删除」内容宽 116px，此前按 12px 间距估的 150px 列宽仍有余量）。

## 0.43.0

### Minor Changes

- caf756a: 按压反馈进 `Button` 底座：全库按钮手感统一

  此前这份反馈只长在**裸 `<button>`** 的那几件上（FAB / Segmented / Toggle / FilterChip / SocialButton / AppLauncher / Legend / AwardBadge），而所有走 `<Button>` 的地方一律没有——同一个页面两种手感，且「哪颗有」取决于它碰巧是哪件组件实现的，消费方无从预期。按压反馈是可点击元素的通用语言，应该归底座。

  现在 `BUTTON_BASE_CLASS` 带 `pressableClass`：按下轻微缩放（0.97），时长与曲线取自动效体系的 fast 档，`prefers-reduced-motion: reduce` 下缩放与过渡一并撤掉（这条偏好一律由库负责，不必在调用处关）。**每一颗 `<Button>` 的观感都会变**——多出按下时的形变，颜色过渡照旧。

  两条边界：

  - 底座里放的是 `pressableClass` 而**不是** `transition-colors`，两者不能并列：tailwind-merge 把 `transition-*` 视作同一冲突组、只保留最后一个，先写的会被整条丢弃。`pressableClass` 自带含颜色项的完整 transition-property 列表，正是为平替它而写。推论写进了文档：**自己在 `className` 里补 `transition-*` 会把按压反馈整条挤掉**，要改过渡请连缩放一起写全。
  - 特效按钮（ShimmerButton / RainbowButton / PulsatingButton / RippleButton）走的是另一套底座，**刻意不含**这份反馈：它们变的是自绘背景，过渡属性各管各的。测试锁了这条边界。

  `RowActions` 上一版自己挂的那份随之撤掉——底座已经有了，重复挂没有意义。

- a3131df: `Combobox` 三条：`ComboboxTrigger` 开内容槽、图 4 范式下不再预填搜索框、创建项文案可单点覆盖

  **`ComboboxTrigger` 收 `children`（#257）。** 此前触发钮的内容写死是「已选 label ?? placeholder」，类型上还显式 `Omit` 掉了 `children`——于是它**无法退化成一枚状态图标**，而那是表格窄单元格里唯一放得下的形态：格子里已经有一个字段在显示这个名字了，触发钮再显示一遍，同一个值出现两遍，看起来像两个字段。`placeholder` 顶不了这件事（只接字符串，且只在未选中时出现，一选中就掉回显示名字），把 `label` 造成图标节点会让弹层列表也变成一排图标。现在传节点即固定内容，传函数即按已选值分叉（`已绑定 / 未绑定` 换两个图标是最常见的形态）；同时补 `showChevron`，口径与 `ComboboxInput` 的同名 prop 一致——一枚图标旁边挂个 chevron 就又占回了宽度，而省宽度正是走这条路的理由。不传 `children` = 原行为。

  **`creatable` 在「触发钮 + 弹层内搜索」范式下不再把搜索框预填成已选 label（#258）。** `creatable` 会注入一个 `defaultInputValue` 用来接管输入串（防第一个字符被 Base UI 的 items 同步抹掉），值取的是选中项的 label。在内联 `ComboboxInput` 下这是对的——输入框自己就是字段；但配 `ComboboxTrigger` 时，被预填的是**弹层里的搜索框**：首次打开时里面已经躺着已选项的全名，用户打的字直接追加在后面，创建项跟着变成拼接串，选下去就落库。而且只有首次会踩（选过一次之后查询被更新，二次打开就空了），是最容易漏测的那一类。现在按范式取值：内联取 label，图 4 范式取空串。

  范式靠扫 `children` 里有没有 `ComboboxTrigger` 认出来——不能让 Trigger 往 context 里注册，因为 `defaultInputValue` 在 Root 挂载那一刻就被消费掉、而子节点是之后才渲染的，注册永远晚一步。Trigger 被消费方自己的包装组件裹起来时认不出，那种情况回落到内联档的行为（即改动前的现状，不是新引入的坑），显式传 `defaultInputValue=""` 即可。

  **`createLabel`（#259）。** 创建项那一行的文案此前只认全局 locale 的 `combobox.create`，同一个应用里两个 `creatable` 想说不同的话，只能嵌一层 `ConfigProvider` 覆盖全局那份（而且覆盖时要把整个 `combobox` 段 spread 一遍才不丢 `clear` / `remove`）。现在挂在 `Combobox` 上单点可覆盖，不传就回落 locale，口径与 `emptyMessage` 一致。

- 533c001: `RainbowButton` / `RippleButton` / `PulsatingButton` 补 `render`：特效按钮的「按钮样式的链接」不再只给一半

  `render`（把按钮样式与内部装饰结构套到 `<a>` / Next `<Link>` 上）此前只有 `ShimmerButton` 与 `InteractiveHoverButton` 给了，另外三个特效件没有。这不是缺个便利 prop，而是同一批件里同一个能力给了一半——消费方选哪个特效，取决于它能不能当链接用，而这件事此前只能靠翻源码知道（#256）。而且判据上说不通：「落地页主 CTA 是个链接」这个理由是为闪光按钮写的，彩虹按钮在同一场景里只多不少。

  三个件的签名、语义与合并规则与既有两处完全一致（本组件的 props/style/className 在前，`render` 元素自带的在后，所以调用方写在 `render` 元素上的东西永远能覆盖默认值），共用 `renderAsElement` 这一份实现。各自的内部结构也一并跟过去：

  - `RainbowButton` 的底部模糊光晕是绝对定位的兄弟层，`relative` 跟着 className 合并过去，光晕不会跑去找别的定位祖先
  - `RippleButton` 的波纹靠 `overflow-hidden` 裁在盒子里，而 `<a>` 默认是 `display: inline`——底座里的 `inline-flex` 与 `overflow-hidden` 在同一条 className 上，一起过去
  - `PulsatingButton` 的脉冲光环是元素自身的 `box-shadow` 关键帧，随样式过去

  顺带把 `RippleButton` 的 `variant` 注释划开了「外观」与「语义」两件事：那段说的「想要链接样式请用 `Button variant="link"`」讲的是**长相**（要不要按钮盒子），而需要 `<a>` 标签语义（中键新开标签页 / 右键复制链接 / 爬虫可见）时用的是 `render`，两者不冲突。

- 533c001: 新增 `FlipText`：悬停逐字 3D 翻面的页面标题

  库里 20 多个字效件按用途只有两类——一次性进场与常驻装饰，缺「摸上去它翻一下」的标题交互（#254）。`FlipText` 补的是这一档：鼠标移入，标题逐字翻面。

  三处与既有字效件不同的取舍都是标题场景逼出来的：

  - **收 `children` 而不是 `text: string`。** 标题几乎总是变量或表达式（`{templateName}` / `{name || "未命名客户"}`），要求先拼成字符串会把这类调用点全部挡在门外。内部递归取纯文本再切分，取不出文字时原样渲染 children（而不是让内容凭空消失）。
  - **`as` 参与类型推导。** 它渲染的是页面主标题，必须自己就是那个 `h1`/`h2`——套一层 `<h1><FlipText/></h1>` 既是多余嵌套，也会让读屏读出两条 heading。`PageHeader` 的 `titleAs` 要接的正是这样的组件。`ref` 也一并补进类型（多态底座用的是 `ComponentPropsWithoutRef`，`ref` 不在里面，此前要 cast 才能用）。
  - **一次性播完，不跟随 hover 状态回退。** 指针中途划走不会把字停在斜面上；播放中重复移入不重开。

  实现上刻意不引 motion：整件事就是一条 transform 关键帧加每字一个 `animation-delay`，纯 CSS 就够，标题件出现在几乎每个页面上，为一次悬停彩蛋把动画运行时拖进首屏路径不划算。

  背面那个字**不进 DOM 文本**，靠伪元素 `content: attr(…)` 渲染——写成真节点的话它就是同一个字的第二份拷贝，`h1` 的 `textContent` 会变成「状状态态」，框选复制与爬虫读到的标题一起被污染。对应的 CSS 规则与四条方向关键帧落在 `@hulianui/tokens` 的 preset 里，所以本件依赖库的 preset CSS（正常接入即可）。

  `prefers-reduced-motion: reduce` 下不翻转，正面常驻——两面渲染的是同一个字，静息态本来就是完整可读的。

- 533c001: 新增 `TextReveal`：一条多色带横扫，把文字从透明揭示成实色

  库里 20 多个字效件按**用途**只有一类：一次性进场（滚入视口触发、播完即静）。缺的是另一类——持续循环、表示「这件事正在进行」的状态文字（「OCR 中」「解析中」「归档中」）。差别不是参数而是用途：进场动画播完就没了，而「进行中」的动画**停下来本身就是错误信号**，用户是靠它还在动来判断后台任务没死（#255）。

  两种用法共用一件：默认 `startOnView` + 不 `repeat` 是进场（扫一轮停在全部揭示的终态）；`repeat startOnView={false}` 是进行中。

  与最接近的 `AnimatedShinyText` 分界清楚：那件是在**已经可见**的文字上加一道单色高光，本件是从透明**揭示**成实色、色带可配。两种语义没有塞进同一个组件。

  三处实现取舍：

  - **减弱动效下不会整串消失。** 文字本身是 `color: transparent`，靠背景渐变透过字形显色，所以「关掉动画」这个直觉做法会让字整串不见。这里动画带 `fill-mode: both`，`prefers-reduced-motion: reduce` 时动画整条不存在，落回静态的 `background-position` = 整串 `textColor`。是结构上排除的，不靠 JS 把扫光位置 set 到终点。
  - **多串轮换的宽度预留不测量。** 所有串叠进同一个网格单元，容器宽度自然等于最宽那串——不克隆 ghost 节点量宽度、不等字体加载完重量，换字体换字号都不会失准。占位串的文字挂在 data 属性上由伪元素渲染，不进 DOM 文本，否则这个标签的 `textContent` 会是所有阶段名连在一起。
  - **不引 motion。** 一条 background-position 关键帧加一个 IntersectionObserver 就够。

  一条要写进调用处的约束：`textColor` **不能传 `currentColor`**——字身是 transparent，`currentColor` 解析出来正是那个 transparent，整串会消失。要跟随容器色请显式传 token。

## 0.42.0

### Minor Changes

- b67e08b: `Descriptions` 补齐后台详情页要用的那几件：键列跨行对齐、按容器降列、密度档、空值占位、值区对齐

  起因是拿它铺后台详情页时发现「能塞任意组件」不是问题（`children` 本来就是 `ReactNode`，图片 / `Tag` / `CopyButton` 直接放），挡路的是布局：

  - **键列跨行对齐（行为修正）**：此前每项各自 flex，键宽由**这一格自己的文字**决定——一张表里「昵称」和「小程序绑定门店」会算出两个宽度，同列上下行的值参差不齐。改成外层按「键列 值列」成对开轨道、每项用 `subgrid` 借用父轨道之后，键宽按列统一（取该列最长的键名），对齐是布局本身的结果，不需要消费方猜宽度值。**这一条会改变现有页面的渲染**——原本参差的地方现在会对齐。
  - **`labelWidth`**：唯一需要手动钉键列的场合是**上下两张表要对齐**（「基本信息」和「执行明细」各自算出来的键宽不一样）。数字按 px。
  - **按容器宽度降列**：`column` 的语义从「就是 N 列」变成「**最多** N 列」，容器 <32rem 降到 1 列、32–48rem 两列、48–64rem 三列。判据是容器不是视口——详情页常被塞进抽屉 / 分栏，视口很宽而这块只有 380px，视口断点在那里是错的判据（同 `ProForm` 的处方）。跨列项在放不下的档位整项退成整行，而不是按 `span` 去占并不存在的轨道（那会让栅格长出隐式列、整张表错位）。
  - **`size`**：`sm` 只收紧格内边距，不动字号——密集表里读得清是前提。
  - **`emptyText`**（默认 `"—"`）：后台数据大量为空，没有这一层时每个调用点都要写 `?? "—"`，漏写的那格会塌成空白，而空白与「这个字段不存在」在详情页里是两件事。空的判据是 `null` / `undefined` / `""` / `false`；数字 `0` 照常渲染（「0 条记录」是事实，不是缺值）。
  - **`align`**：值区放图片 / 头像 / 标签组时决定键跟着顶对齐还是居中。`bordered` 下 `align="baseline"` 做不到（键格要撑满行高，底色才不会只包住文字），开发期点名并按 `start` 处理。

  新增 `descriptions.browser.test.tsx`（真实 chromium）：键列对齐、窄容器降列、`labelWidth` 钉列、跨列项不溢出，四条都是 jsdom 答不了的布局事实——它当场纠正了一处想当然：键宽是**按列**统一，不是全表一个宽度（与 `<table>` 的列宽行为一致）。

  文档新增「键列对齐与响应式」「值区放什么」两节，后者给了单图 / 头像、一组缩略图（配 `ImageViewer`）、状态 `Tag`、值旁挂动作四种范式。

- 90a761c: 新增 `RowActions`：表格行操作区

  此前库里没有这一层，于是每张表都在「操作」列里手搓 `<div className="flex gap-1">` + 一排 ghost 图标按钮。本仓自己的区块与 demo 就是这么写的，毛病每张表各犯一遍：

  - **没有层级**：查看 / 编辑 / 删除长成同一颗按钮，破坏性动作与只读动作一样重
  - **动作一多就堆在一起**：没有「露出几个 + 其余收进菜单」这条线，列宽随动作数飘
  - **同一批琐事每处重写**：图标按钮的无障碍名、禁用原因的提示、破坏性动作的二次确认

  这三件都不是某张表的业务，是行操作这个模式本身的形状。

  ```tsx
  <RowActions
    actions={[
      { key: "view", label: "查看", tone: "brand", render: <Link href={`/orders/${row.id}`} /> },
      { key: "edit", label: "编辑", onSelect: () => openEdit(row) },
      {
        key: "del",
        label: "删除",
        tone: "danger",
        confirm: { title: "确认删除这条记录？" },
        onSelect: remove,
      },
    ]}
  />
  ```

  几处判据写在实现里，值得单独说：

  - **超出 `max` 时露出 `max - 1` 个**，不是 `max` 个：菜单键本身也占一格，露满再加一颗「⋯」，实际控件数就是 `max + 1`，列宽比调用方以为的宽一格。
  - **溢出菜单里，破坏性动作排最后并用分隔线隔开**：菜单是手滑就点中的地方，把删除排在编辑旁边等于鼓励误触。
  - **禁用不用原生 `disabled`**：原生禁用的按钮既不可聚焦、也不派发指针事件，于是「这个按钮为什么是灰的」这条提示永远弹不出来——而那正是最需要它的时候。改用 `aria-disabled` + 点击短路：名字仍可读、提示仍可弹、键盘仍可到达。`disabledReason` 收进菜单时直接写在名字后面（菜单里没有悬浮提示的位置）。
  - **确认框由组件自己持有**，不走命令式 `modal.confirm`：后者要求消费方在根上挂 `<ModalProvider />`，漏挂时是**静默无事发生**——用户点了删除、什么都没弹、动作也没跑，控制台一声不响。行操作是最不该踩这个的地方。自持还顺带保证：同一个动作被折进菜单前后，确认体验完全一致。
  - **导航型动作走 `render`**：用 `onSelect` 做 `router.push` 会丢掉 Cmd+点击开新标签、中键、右键复制链接，而这些是后台用户天天用的。
  - `hidden` 与 `disabled` 是两件事：没权限用 `hidden`（不该让人知道有这个动作），当前状态不允许用 `disabled` + 原因（该让人知道为什么现在不行）。

  三档形态（`variant`）只差「有多明显」，语气色一致：`text` 无边框文字（动作以只读跳转为主的列表，一排边框会把表格切碎）、`button` 描边按钮（动作真的会改数据时，可点性不该靠猜）、`icon` 只有图标（列宽紧张的密集表）。溢出菜单键跟着档位走——按钮档里不会冒出一颗无边框的「⋯」。

  `label` 刻意收成 `string` 而不是 `ReactNode`：它同时要当无障碍名、悬浮提示与菜单 type-ahead 检索词，这三处都只认字符串。

  **异步动作整套内建**：`onSelect` 返回 Promise 时该动作转圈、同行其他动作暂时点不动（一行里同时发两个写操作，服务端看到的顺序基本是随机的）；带 `confirm` 时确认键跟着转圈且**成功才关框**，失败留在原地让用户能重试，执行期间 Esc / 遮罩 / 取消都关不掉（动作还在飞就关掉，用户会以为自己取消了）。reject 时组件只结束 loading、不显示任何错误文案——那是业务语义。

  另外两条：`revealOnHover` 平时隐去、悬浮该行才显现（需父级带 `group/row`；键盘聚焦同样显现，触屏恒显——Tailwind 的 hover 变体自带 `(hover: hover)` 媒体门，不显式恢复的话触屏上这一列等于消失）；全部动作被 `hidden` 筛掉时**什么都不渲染**，而不是留一个带 gap 的空 flex 壳。

  刻意**没做**「窄屏自动少露几个」：操作列的宽度本身由内容决定，再让内容跟着宽度变会绕成循环。列宽紧张时自己传更小的 `max` 或换 `variant="icon"`。

  新增本地化词条 `rowActions`（`more` / `confirm` / `cancel`），跟随 `ConfigProvider`。

## 0.41.0

### Minor Changes

- `CellEditor` 五条缺口一次收口：档位透传 / 草稿出口 / 失败可重试 / 原生属性 / 让出焦点（#248–#252） <!-- parity-id: cell-editor-passthrough-draft-revert-blur -->

  这五条来自同一个消费方的同一张表——13 列的工作记录核对表。单看每条都是「少个 prop」，合起来才看出共同的形状：`CellEditor` 只有一种长相、一条出口、一套属性集，凡是与它预设不同的表都迁不进来。

  - **档位透传（#248）**：`variant` / `size` 现在能传给内层 Input / Textarea，默认 `variant="cell"`（与上一版渲染逐字相同）。此前 `cell` 档写死在组件里，于是 #244 刚补的 `validate` 反而用不上：同一行里其余可编辑列都是有边框的普通输入框，只把其中三列换成 `CellEditor` 就变成有框无框混排，而库自己在 `input.tsx` 为 `xs` 档保留边框的理由（用户正是靠边框判断哪些格子可编辑，#187）在那张表里逐字成立。「要提交前校验」与「格子看得出可编辑」本来就不该绑在同一个开关上。刻意不加 `bordered` 布尔：库里表达「密集表」已经有 `variant="cell"` 与 `size="xs"` 两种口径，再加第三种以后要另做解释。

  - **草稿出口（#249）**：新增 `onDraftChange?: (draft: string) => void`，每次键入广播当前草稿。此前 `onChange` 被 `Omit` 掉、`onInput` 也拿不到受控草稿，于是任何「随打字变化的派生 UI」——已填计数、实时预览、每键落 localStorage——都没有落点，只能整格放弃 `CellEditor`。刻意不放开 `onChange`：同一个组件上两个都像「值变了」的回调，消费方八成会往 `onChange` 里写落库，那就把失焦即提交这条契约绕过去了。

  - **失败可重试（#250）**：`onCommit` 返回的 Promise reject 时，判等基准退回上一版。此前基准在 `await` 之前就推进了，于是保存失败后用户不改动直接再失焦会被判等短路——**连重试都点不动**，而文档给的「消费方自己 catch」在 `value` 来自服务端缓存（SWR / React Query）时没有落点：失败时缓存没动，`value` 原样，消费方手上没有任何能拿来回滚的东西。基准的乐观推进本身保留（pending 期间再失焦一次不该把同一个值重发一遍），只在失败时退回来。另加 `revertOnError?: boolean`（默认 `false`）把草稿也一并退回。回滚有两道门：这次提交仍是最新的那次，且基准还停在它身上——期间外部写进来的新值是更近的真相，不能被一个旧请求的失败盖回去。

  - **原生属性（#251）**：`CellEditorProps` 按 `multiline` 分叉成联合类型，单行档继承 `<input>` 的属性集、多行档继承 `<textarea>` 的，于是 `name` / `type` / `maxLength` / `autoComplete` / `rows` 都通了。此前继承的是 `HTMLAttributes`（不是 `InputHTMLAttributes`），只有全局属性能传，而内层渲染的恰恰是 `<input>` 和 `<textarea>`。`rows` 尤其别扭：`Textarea` 自己有这个 prop，`cell` 档还专门把默认值从 3 改成 1，但「几行起」终究是每格不同的业务事实（核对表里「经营范围」天生比「邮政编码」高一行）。原生 `size`（字符宽度）让位给档位 `size`，同名不同义，两者不可能都留。代价写在类型注释里：`multiline` 必须是字面量，拿 boolean 变量开关多行时 TS 认不出走哪一档。

  - **让出焦点（#252）**：新增 `blurOnCommit` / `blurOnEscape`（默认都是 `false` = 现状，焦点留在格内）。这两条消费方补不了——在 `onKeyDown` 里自己调 `blur()` 会在 `setDraft` flush 之前同步触发提交，闭包里还是旧草稿，**Esc 会变成保存**。实现用一个「最新草稿的镜像 ref」解掉这条时序（提交一律读它而不是闭包值），而不是重造组件注释里明确反对的那个「刚按过 Esc」标志位——那个标志位难在何时清，镜像 ref 没有清除时机。校验被拦下时不让出焦点：错误就在这一格，得让用户接着改。

  新增导出：`CellEditorVariant` / `CellEditorSize` / `CellEditorBaseProps` / `CellEditorSingleProps` / `CellEditorMultilineProps`。

- `PageHeader` 让出标题标签：新增 `titleAs`（#247） <!-- parity-id: page-header-title-as -->

  标题此前写死 `<h1>`，而「这一屏的标题排第几级」是页面的结构信息，不该归页头皮肤：页头未必是本页最高级标题，消费方那几处 hero 当前根本没有 `h1`。更硬的一条是消费方的标题常常是自带动画的组件，它**必须自己就是那个标签**——套进库定的 `h1` 里既是非法 HTML（`h1` 的内容模型是 phrasing content），也会让读屏在一个区域读出两条 heading。

  现在 `titleAs?: ElementType`（默认 `"h1"`，不传时渲染与上一版逐字相同）：

  ```tsx
  <PageHeader titleAs="h2" title={<AnimatedTitle as="span">张三</AnimatedTitle>} />
  ```

  **只让出标签，不让出字号**：换成 `h2` 之后字号仍是 20px/28px。这不是漏做——字号消费方能用落在外层 `<header>` 上的 `className` 后代选择器回贴，标签不能，所以只有标签是必须由库让出来的那个。让字号跟着标签走是 breaking，这次不做。

  顺带补一条文档：`meta` 的「一项」是**数组项**，不是渲染出来的 `<span>`。从 `span + span::before { content: "·" }` 那套老写法迁过来时要逐项核对——老选择器的真实语义是「相邻 `<span>` 之间才插点」，所以那一行里混了按钮 / 图标 / 链接的位置，现网本来就**没有点**；照搬成 `meta={[证件号, <CopyButton/>]}` 会凭空多一个分隔符。这是真实的视觉回归，但不是 `meta` 的 bug（它一视同仁才是对的），只能靠文档点破。

### Patch Changes

- `Textarea` 在 `cell` / `autoResize` 档下对拖拽覆盖开发期点名（#253） <!-- parity-id: textarea-resize-half-override-warning -->

  这两档发出的「不许拖 + 不许溢出」是一条规则里的**两个不同 CSS 属性**，而它们在 tailwind-merge 里分属不同组：消费方传 `resize-y` 只顶得掉管拖拽的那半边，管溢出的那半边原样留下。拿到的是一个拖得动、但往小拖时内容直接被裁且不出滚动条的框——而且**看上去覆盖成功了**。半覆盖比完全无效更难查：完全无效至少现象一致，半覆盖会让人确信自己 override 成功了，然后去别处找原因。

  判据与 `Button` 的 `muted` 那条一致（静默无效的 prop 比报错更难查，所以开发期点名），只是这里更隐蔽——那条是完全无效，这条是一半生效。

  告警说清三件事：这一档的高度由内容决定、管溢出的那一半不会跟着被覆盖、想要可拖的框请改 `variant="default"` 且不要传 `autoResize`。同一档只喊一次（一页几十个单元格），两档各有各的 key——它们的出口不同（一条换档、一条别传那个 prop），共用 key 会让后遇到的那一档静默。

  **不放开 `resize`**：`cell` 与 `autoResize` 同样是「高度由内容决定」，留着拖拽手柄等于给用户一个下一次重测就会被抹掉的操作。消费方自己也同意这条，来提的是「这条约束既不可拆、也不可见」。

## 0.40.0

### Minor Changes

- b00e58d: 三条来自消费方的缺口：`CardHeader` 补标题词汇（#226）、`PageHeader` 补元信息行（#240）、`BreadcrumbItem` 补 `render` 插槽（#239）。三处都是「不传新 prop 时渲染结果与上一版逐字相同」。

  **`CardHeader` 的 title / description / extra（#226）。** `title` / `description` 是本库已有的词汇 —— `DialogContent`、`PageHeader`、`PopoverContent`、`Empty`、`Result`、`AlertDialog`、`Drawer` 都有，`Card` 是唯一一个「有 header 插槽却没有标题词汇」的容器。缺的不是某个样式值，是**「哪一段是标题」这个结构信息**：header 里只有一行文字时 `font-medium` 恰好等于标题样式，一旦是中后台最常见的「图标 + 标题 + 状态标签 + 右侧操作」一行，`font-medium` 就会把 Tag、按钮、计数一起染成标题字重，而标题自己反而没有字号 / 行高 / 层级的表达。消费仓的读数很直接：34 个 header 里 16 个是这种一行，33 处本地 `CardTitle` **全部**自己写了 `className` 覆盖字号 —— 调用点在逐个手补一套本该由组件给的标题层级。

  选了「`CardHeader` 加 props」而不是「导出 `CardTitle` / `CardDescription` 子组件」：两者都能让标题有元素，但只有前者顺带回答了排布问题（标题与副标题怎么叠、右侧操作区怎么对齐、窄屏怎么折），而那正是消费方在每个调用点重复手写的部分；`title` / `description` / `extra` 也与库内其余 7 个组件是同一套词汇，不新增两个导出。三个槽一个都不传时 `CardHeader` 仍是今天的裸插槽（`children` 直接作正文、容器带 `font-medium`）；传了任意一个就切到两列排布，此时 `font-medium` 从容器撤到标题元素上。`children` 保留为逃生口，结构态下排在标题与副标题之后。

  **`PageHeader` 的 meta / metaSeparator（#240）。** 标题下面那行用「·」串起来的事实值（证件号 · 性别 · 3 段社保 · 2 家公司 · 最近参保单位…）此前没有槽：它不是 `subTitle`（那是一句话，不是一串）、不是 `tags`（那是状态标记，这些是事实值）、也不是 `footer`（那在最下面，离标题太远）。消费方自造了 `.identity-meta`，中点用 `span + span::before { content: "·" }` 拼 —— 用伪元素而不是直接写在文本里，绕的正是「某一项为空时不能留下孤零零一个点」。

  现在 `meta?: ReactNode[]`：分隔符由组件插在项与项之间，**空项（`null` / `undefined` / `false` / `""`）先被丢掉**，分隔符只插在留下来的项之间，因此调用点不必先 `filter(Boolean)`，中间某项缺值也不会多出一个分隔符。数字 `0` 是事实值（「0 家公司」），不算空。整行渲染为 `<ul>`/`<li>`、分隔符落独立的 `aria-hidden` 装饰位（照 `Breadcrumb` 的分隔符范式），读屏读到的是列表项而不是被中点粘住的一长串文本。分隔符可换（`metaSeparator`，默认 `"·"`）。

  **`BreadcrumbItem.render`（#239）。** `Breadcrumb` 是库内唯一接不上客户端路由的导航件 —— `NavMenuItem` / `Button` / `Link` / `SidebarMenuButton` 都有 `render`。没有它，消费方只能在 `<nav>` 上做事件委托劫持点击，于是**得自己把「Cmd+点击开新标签」「中键」「Shift 开新窗」这些浏览器原生行为一条条放行**，漏一个用户就发现面包屑不能新标签打开 —— 这类兼容本该由框架的 Link 负责。

  `render` 是真渲染成消费方给的元素（`cloneElement`）而不是委托，所以那些原生行为自动成立。皮肤类名与 `aria-current` 合并进该元素，`label` 作它的子节点；类名顺序同库内其它 `render`（本组件皮肤在前、元素自带的 `className` 在后，后者胜出）。传了 `render` 的项以它为准：即使是当前页也仍渲染为该元素，只是带上 `aria-current="page"` —— 想保留「当前页不可点」就别给末项传 `render`。`href` 由该元素自带，若该项也写了 `href` 则以该项的为准。

- b00e58d: 浮层三件补口子：Drawer 尺寸档、Modal 危险语气、Toast 关闭句柄（#230 #231 #227）

  - **Drawer 加 `size`（#230）**：`sm | md | lg | xl | full`。主轴随 `side` 换手——左右抽屉吃宽度、上下抽屉吃高度，故同一档在两轴上不是同一个值（`md` 即 0.39.0 写死的 24rem / 20rem，不传 `size` 渲染不变）。此前 `top`/`bottom` 高度写死 320px 且 `DrawerContentProps` 里没有任何尺寸字段，要 760px 的业务面板只能整块弃用组件自绘。除 `full` 外都保留 `min(90vw, …)` / `min(90vh, …)` 上限：抽屉是贴边的，宽过视口的那截直接落到屏幕外够不着。附带建议的 `inset`（左右留白 + 圆角）本轮未做，`drawer.md` 里给了 className 写法——它必须连出场位移一起改，否则收起时底部留一道残影。

  - **Modal 加 `danger`（#231）**：确定键走 `tone="danger"`，左侧图标同步转 `text-danger`（与 `Popconfirm` 的 `danger` 同名同义）。此前命令式确认框没有危险语气，`type` 只驱动图标与图标色，确定键写死默认主色档 —— 连 `type="error"` 也救不了，「删除后不可恢复」的确定键和「保存」完全同色。图标**字形**仍由 `type` 决定：字形说「这是一个提问」，颜色说「后果不可逆」。

  - **Toast 加 `toast.close(id)`（#227）**：按 id 关掉某一条，不传 id 关掉全部。`toast()` 一直返回 id，但 manager 是模块级私有单例，此前没有任何出口能消费它，于是「进行中 → 完成后关掉它 → 弹结果」这条链路断在中间，「正在上传…」与「上传成功」会同屏并存最多 5 秒。

  - **Toast 加 `loading` 档（#227）**：标题前渲转圈图标，且 `timeout` 缺省值从 5000 变成 0。它与 `timeout: 0` 不是两套常驻语义，只是同一个 `timeout` 的默认值之差，显式传值依然优先。恒走 `priority: "low"`（polite），即使 `tone="danger"` 也不升 assertive——「进行中」是陪跑不是结果，且会长时间挂着。转圈图标 `aria-hidden`（不在 aria-live 区里再嵌活动区），`prefers-reduced-motion` 下减速到 2.4s 一圈而非停转：它是这个状态唯一的视觉记号，定格就等于状态信息消失。

  - **ToastProvider 加 `position`（#227）**：六档停靠位置，默认 `"top-right"`（与今天逐字一致）。底部三档把队列改成从下往上堆，最新一条永远贴着停靠边；入场滑动方向也跟着停靠边换手。toast 出现在哪个角是产品决策不是库决策。

- b00e58d: `Empty` 补「加载中」档（#245）

  列表区实际要表达四种状态：加载中 / 空 / 筛选无结果 / 出错。库里此前只覆盖后三种（`Empty` 两种、`Result` 一种），于是消费方拿 `Empty` 顶加载中 —— 视觉上只是「转不转圈」的差别，语义上却是反的：读屏把加载中的区域念成「暂无数据」，用户据此认为查完了、没有数据，而请求其实还在飞。

  现在 `Empty` 加 `loading?: boolean`（默认 `false`，不传时渲染与上一版逐字相同）：

  - **图标区换成 spinner**，不再是空箱插画 —— 传了自定义 `icon` 也让位，因为此刻要表达的不是「空成什么样」；`icon={null}` 仍然整个不渲染图标区，那是「我不要图标」的显式表态，与状态无关。
  - **aria 语义按来源分工**：容器打 `aria-busy="true"`（这块正在更新，别当最终内容读），「正在加载」这句话由 spinner 自带的 `role="status"` + 本地化 aria-label 播报。刻意不在容器上再开一个 `role="status"`：两层活动区套在一起会被读两遍，而这里只有一件事要说。
  - **减弱动效**：`prefers-reduced-motion: reduce` 下 spinner 停转、定格成静态双环（DOM 不变）。这是 `Empty` 新引入的动效，按全库口径由引入方负责，不指望消费方去关。
  - `title` / `description` / `children` 在加载中**照常渲染**：它们是当前这一态的文案，不是空态那份的延续。所以别写成 `<Empty loading={loading} title="暂无数据" />` —— 那会一边转圈一边写着「暂无数据」。

  没有新造「四态收口件」：`Empty` + `Result` 已经覆盖到三态，再加一层壳只会让两套写法并存，而消费方选错的成本比现在更高。改由文档承担分工——`empty.md` / `empty.en.md` 新增「列表区四态各用什么」一节，逐态写清用哪个组件、文案与动作该给什么，以及为什么出错态必须走 `Result` 而不是 `Empty`（用 `Empty` 会把一次失败伪装成「本来就没有数据」）。这一段此前完全没有，而没有它时消费方的默认动作就是拿 `Empty` 顶。

- b00e58d: 三条来自消费方的缺口：`PopoverContent` 补锚点出口（#229）、`Combobox` 补自由输入创建新值与列表表头（#235）、`CellEditor` 补提交前校验（#244）。三处都是「不传新 prop 时渲染结果与上一版逐字相同」。

  **`PopoverContent` / `HoverCardContent` 的 anchor（#229）。** 触发点是一个**坐标**而不是一个元素时，`PopoverTrigger` 接不住：DOCX 预览上算出来的标注点、canvas 里的锚、右键位置、地图上的经纬度 —— 它们只有一个矩形，没有可当触发器的 DOM 节点。此前这层能力被包死在内部（`Positioner` 只透出 `side` / `align` / `sideOffset`），于是整块浮层只能自绘：消费仓那份 478 行里真正的业务只有一小半，其余是手算 rect、边界翻转、视口 clamp、`createPortal` 写 `left/top`、自己写点外部与 Esc 关闭 —— 而**焦点管理与 `aria-expanded` 干脆没做**，那正是把浮层交给库的理由。

  `anchor` 原样透给 Base UI 的 `Positioner`（元素 / ref / 返回元素的函数 / 只需实现 `getBoundingClientRect()` 的虚拟元素），有它时触发器可以整个省掉、`open` 自己控。坐标变化时要**换一个新对象**（或用 `() => virtualEl` 的函数形态）：定位按 anchor 的 identity 变化重算，原地改字段浮层不会动。

  `HoverCardContent` 一并开：它包的就是同一个 Base UI `Positioner`，只开一半会让「同样长相的两个浮层，一个能挪锚点一个不能」。区别只有一条 —— 那里触发器仍不可省，因为卡片是 hover 打开的，`anchor` 只改「贴在哪」，不改「谁把它打开」。

  **`Combobox` 的 creatable / onCreate 与 `ComboboxContent` 的 header（#235）。** 发证机构、单位名称这类长尾字段有几百个常见值，做成选项能让绝大多数人少打字；但运营手里就是有一张列表上没有的证书。做成纯选择会逼他们挑一个近似值，那比自由输入更糟。开了 `creatable`，当前输入串在候选里没有完全相同的一项时，列表首位多出一条「使用 “xxx”」；选中它照常走 `onValueChange`（拿到 `{ value, label }` 都是那串，两端空白已去除），同时发一次 `onCreate` 供落库 / 追加进 `items` 用 —— 两者同时发生，不是二选一。判重按去空白 + 忽略大小写，且 `value` 与 `label` 两边都比：只比一边，另一边完全相同时仍会冒出创建项，选下去就是给已有条目造了个重复。

  实现上创建项是**塞进 `items` 里的一条真选项**，而不是浮层里额外画的一行。后者试过，走不通：Base UI 在给了 `items` 时会把列表导航的长度截到过滤结果的条数，多出来的那行键盘永远走不到，还会把最后一条真选项挤出导航范围 —— 一条只能用鼠标点的选项比原来的缺口更糟。走 `items` 这一层进去，过滤、键盘上下键、Enter 选中、下标、`Empty` 的判空全都自动一致，超过 100 项自动虚拟化时也照常工作。代价是 `creatable` 需要 `items`（选项写死在 `children` 里的用法没有可插入的地方，开发期会有告警），以及组件在这一档下接管一份输入串（内部补 `defaultInputValue`，否则「创建项出现导致 `items` identity 变化」会触发上游一条输入同步把刚打的第一个字符抹掉）；由此带来的唯一差异是「用 `value` 从外部改选中项时输入框文字不再跟着变」，需要联动请自己传 `inputValue`。创建项的文案走 locale（`combobox.create`），中英已就位。

  `ComboboxContent` 同时补 `header`：`emptyMessage` 只在零结果时出现，所以「找不到就直接输入」这类**始终**该看见的提示挂不上去 —— 有历史值时它永远不显示。`header` 与既有的 `footer` 对称：一个在列表上、一个在列表下，两个都不参与列表滚动。

  **`CellEditor` 的 validate（#244）。** 失焦即提交这条契约意味着，没有校验层时非法值会先交出去、由消费方回滚 —— 而那一刻光标已经在下一格，用户看到的是「我改的东西自己变回去了」。`validate` 把这一层前移：返回字符串就拦住 `onCommit`，值根本不出去，错误串原地显示。顺序是「判等 → `validate` → `onCommit`」：值没变根本不校验（那是上一次已经放行过的）。

  被拦住时草稿**不回滚**（让用户看着自己写错的那串继续改），判等基准也不推进 —— 所以同一个非法值再次失焦仍然会被拦，改对了才提交。开始输入、按 Esc 回滚、把值改回上一次提交的样子，三条路径都会撤掉那条错误（它们说的都是「屏幕上那条错误已经不是眼下这格的内容了」）。红线复用 `Input` / `Textarea` 的 `cell` 档已有的内嵌下划线（`inset` 阴影，零布局位移），不另起一套错误皮肤；错误串用 `aria-describedby` 挂到控件上。错误行是控件的**兄弟节点**而不是包一层容器 —— 套容器会让「出错那一刻」控件的父节点类型变掉，React 于是卸载重挂输入框，正在编辑的那格会当场失焦，而 Enter 校验失败恰恰是焦点还在的时候。`validate` 返回空串按放行处理：一条看不见的错误却拦着提交，比不校验更糟。

- b00e58d: Table / ProTable 四条消费方缺口（#236 #237 #238 #241）

  - **组合原语出口（#241）**：新增 `TableRoot / TableHeader / TableBody / TableFooter / TableRow / TableHead / TableCell`，与高层 `Table` 并存。给「结构由业务自己写、只想要库皮肤」的表用——一行里嵌两层、整行是编辑器、按数据把一条拆成三行这类结构，写成 `ColumnDef[]` 只是把可读的表格结构翻译进 `cell` 回调。密度档位与分隔线/悬停/选中底色与高层 `Table` 同源，不是另一套皮肤。
  - **常驻整宽行 + 表尾槽（#237）**：`Table` 新增 `renderRowExtra`（每条数据行之后挂 0..N 条附属行，不前插展开器列、不要求展开态）与 `footer`（渲染进 `<tfoot>`，口径同 `EditableTable.summary`，但空表也渲染）。两者的回调都带 `colSpan`（当前可见列数，含自动前插列）——整宽行的 `colSpan` 此前在组件外根本算不准。`renderRowExtra` 与 `cellSpan` 不能同开（同 `renderExpandedRow`）。
  - **表头吸外部滚动容器（#238）**：`stickyHeader` 扩为 `boolean | "self" | "scrollParent"`，新增 `stickyHeaderOffset` 避开固定页头。`"scrollParent"` 下表格自身不产生滚动区、表头吸在页面/内容区上；该档会主动去掉外壳的 `overflow-x-auto`——`overflow-x: auto` 会让另一轴的 `visible` 一并计算成 `auto`，外壳自己就成了 scrollport 并把表头锚死在它身上（实测 Chromium 下表头随页面划走）。
  - **列显隐受控出口 + 锁定列（#236）**：`ProTable` 新增 `columnVisibility` / `onColumnVisibilityChange`（口径同 `rowSelection`：传了就受控，缺省的键视为可见），列偏好可落库、跨设备还原；列上新增 `meta.lockVisible`，锁定列在「列设置」里置灰恒选中，受控值对它写 `false` 也不生效。

  全部为新增能力，一个新 prop 都不传时渲染结果与 0.39.0 逐字相同。

- b00e58d: 三条外观/尺寸档缺口：`Tag` 补 `info` 语气（#232）、`Button` 补 28px 文字档（#228）、`RippleButton` 收 `variant` / `tone`（#233）。三处都是「不传新值时渲染与上一版逐字相同」。

  **`Tag` 的 `info`（#232）。** `info` 这一档 `Alert` 有、`toast` 有、tokens 里的 `--color-info` 也有，唯独 `Tag` 没有。这不是漏了一个颜色，是漏了一个**语义**：`brand` 是主色，说的是「这条和产品/主操作有关」；`info` 走独立的 info 色（与主色差 30° 色相的青蓝），说的是「这是中性事实说明」。两者在 tokens 0.8.0 补齐 `--color-info` 之前确实是同一个颜色，`Alert` 在 #173 让它们分了家，那次统一没有延伸到 `Tag`。

  后果是「当前处于外接浏览器模式」这类行内标签只能二选一：退到 `neutral` 会和一屏灰标签糊在一起读不出来，借 `brand` 则是紫色，在页面里与主 CTA 抢注意力——而它根本不是一个可点的操作。消费方因此一直留着一份自造的 `StatusPill` 不迁。

  `soft` / `solid` / `outline` 三个变体与状态圆点的颜色**同时**补齐，不做「只有 soft 有 info」的半档——半档等于把选型负担原样推回消费方。取值集与顺序现在与 `Alert` 逐字一致（`neutral` / `brand` / `info` / `success` / `warning` / `danger`）。

  **`Button` 的 `size="28"`（#228）。** #222 补完图标档之后，28px 那条行刻度上**只有图标形态**：`icon28` 能用了，紧挨着它的文字按钮却只能继续裸 `<button>`。套 `xs` 会矮 4px，在一行只有两个控件的地方看得一清二楚；套 `sm` 会把整行撑高 4px。这与 #222 描述的症状是同一个，只是换了个方向重演。

  名字是**裸数字**，与 `icon24` / `icon28` 同一条口径：`xs`(24) 与 `sm`(32) 之间的 t-shirt 名早被 `iconXs`(20px) 占满，图标档在这一格已经直接写边长了，而文字档没有 `icon` 前缀，对称的名字就只剩边长本身。造 `xsPlus` / `smMinus` 只会越描越黑。

  三个数值各有判据，不是在 `xs` 与 `sm` 之间随手取中点：高度 `h-7` 的对齐对象与 `icon28` 相同（`Chip` 的 `md`、`Sidebar` 菜单项的 `sm`）；字号跟 `xs` 走（12px）而不是跟同高度的 `Chip` / `Sidebar` 走——那两个一个是胶囊令牌、一个是整行导航项，都不是密集工具栏里的按钮，而密集端的字号带在 `xs` 那段里已经记过是 10~12px，给 14px 会让这批调用点一律补写 `text-xs`，正是「写覆盖类撤销刚加的东西」；内边距 10px 与图文间距 6px 按高度在两档之间插值（24/28/32 → 8/10/12 与 4/6/8）。圆角**不覆盖**，保持 `--radius`：10px 半径落在 28px 上是 0.36，与 `iconSm`(32px) 的 0.31 同组，读不成圆片——所以 `size="28"` 与 `size="icon28"` 并排时高度与半径都齐。它是密集端唯一的等高一对。

  **`RippleButton` 的 `variant` / `tone`（#233）。** 此前只开放 `size` / `rippleColor` / `duration`，底色写死主色实心，「想要涟漪反馈、但外观是描边 / 幽灵 / 危险色」的按钮一个都接不住——消费方 12 处调用无一例外都在从外面注入一整套 `buttonVariants()`，也就删不掉那份依赖。`EFFECT_BUTTON_BASE_CLASS` 那条「特效件自绘背景吃不了 `bg-primary`」的理由对它不成立：它并不自绘背景，涟漪是叠加层。

  取值集是 `Button` 的，各去掉一格：`variant` 没有 `link`（波纹要有盒子，`link` 去掉了高度与横向内边距，波纹落在 `h-auto px-0` 的文字上会裁成一条缝或整片糊住文字），`tone` 没有 `current`（波纹默认色要从 tone 推导，而 `current` 的意思正是「别设色、跟随容器继承」，推不出来——真要跟随容器请显式传 `rippleColor="currentColor"`）。

  配色**另起一张表而不是直接调 `buttonVariants`**，砍掉阴影与颜色 hover 两列：`shadow-sm` 四个特效件一个都没有；而颜色 hover 与本件底座冲突——`EFFECT_BUTTON_BASE_CLASS` 刻意不含 `transition-colors`（特效件变的是背景动画不是颜色），挂 `hover:bg-*` 会是一次无过渡的跳变。本件的交互反馈本来就由波纹与按压位移负责，那正是它存在的理由；要「悬停就有反应」的次要操作请用 `Button`。除这两列外每一格的色号与 `Button` 同名档逐字对齐，`solid` × `brand` 那格因此与 0.39.0 写死的类串完全相同。

  `rippleColor` 保留为覆盖口，默认值改为按档推导：实心档取该 tone 的**前景**色（深底上的浅波纹），描边 / 幽灵 / 浅底档取该 tone 的**本色**——反过来在浅底上用前景色会得到一圈几乎看不见的白。默认档推导出的仍是 `var(--color-primary-foreground)`。

- b00e58d: `Upload` 三条来自消费方的缺口：接上原生表单提交（#234）、失败行补重试入口（#242）、落区补尺寸档（#243）。三条都是「不传新 prop 时渲染结果与上一版逐字相同」。

  **原生 `<form>` + `FormData` 这条路（#234）。** 此前 `Upload` 只把文件回调给 JS：内层 `<input type="file">` 没有 `name`，被 `aria-hidden` + `tabIndex={-1}` 藏起来，`onChange` 里还**无条件**清 `value`。三件事合起来的结果是「原生表单」这条路整条接不住 —— 没有 `name` 的 input 压根不出现在 `FormData` 的 entries 里，`required` 也不会被浏览器校验，而这两件事都不会报错，只是静默不发生。消费仓的读数是 5 个上传弹窗全部卡在这条上，因此自留了一份渲染真实 input 的 `file-upload.tsx`：迁到瑚琏不是「换个组件」，是把 5 个表单改写成 state + 手拼 FormData，并丢掉原生 `required`。

  现在 `name` / `required` / `inputRef` / `resetInputAfterSelect` 四个 prop 一起把这条路补全。**`name` 是这条路的开关**，挂上它同时改三处默认行为（都只在有 name 时发生，因此对既有调用点是零影响）：

  1. 选完不再清 `value` —— 清了 FormData 就永远读到空控件。代价是「同一个文件连选两次不再触发 `onSelect`」，这是原生行为，想要哪一侧由 `resetInputAfterSelect` 显式决定，**二者不可兼得**（这也是为什么它是一个 prop 而不是内部聪明判断）。
  2. 拖入的文件写回 `input.files` —— 原生拖放不会自己进去，消费方自留组件里那段 `DataTransfer` 就是在补这个。顺带把被 `accept` / `maxSize` / `limit` 拒掉的文件从 `input.files` 里剔出去：不剔的话就是「界面说拒了、表单照样提交」。写回依赖 `DataTransfer` 构造器，环境没有（jsdom）就静默跳过，`onSelect` 那条路不受影响。
  3. 达到 `limit` 时 input **不**跟着禁用 —— 禁用控件会被 `FormData` 整个跳过，已选中的文件会在提交时凭空消失。触发器那侧照旧 blocked，选择框仍然点不开。

  `aria-hidden` 也只在有 `name` 时撤掉：挂了 name 它就是这个表单里真实存在、会被提交、会被浏览器校验的控件，对辅助技术藏起来会让 `required` 拦下提交时无从解释；同时按 `label` / `buttonLabel`（非字符串则回落 locale）给它一个无障碍名。`tabIndex={-1}` 保留 —— 落区本身已经是 Tab 停靠点，再多一个指向同一动作的停靠点是退步。

  **失败行的重试入口（#242）。** `useUpload` 从一开始就返回 `retry`，但 `upload.tsx` 全文 0 处引用 —— 能力做好了没接线，用户遇到网络抖动只能「移除该行 → 重新选一遍整个文件」，而网络抖动是最常见的失败原因。现在失败行（`status="error"`）右侧渲染重试按钮，文案走 locale（新增 `upload.retry`）。

  按钮**要传 `onRetry` 才渲染**，与 `onRemove` 同口径，而不是内部直接调 `useUpload.retry`：`<Upload>` 是纯皮肤，它根本不认识传输层（受控用法下压根没有 `useUpload`），而「这个失败该不该给重试入口」也确实是消费方的决定 —— 比如已经换用别的补救路径时不该出现它。接法就是 `onRetry={up.retry}`。

  **落区尺寸档 `size`（#243）。** 此前只有形态没有尺寸，落区高度写死。同一个应用里「页面主入口的大落区」与「弹窗里挤在其它字段之间的小落区」是两档真实需求，迁过来只能在每个调用处写 `className="h-44"` —— 那正是文档反对的「用覆盖去撤销组件刚加的东西」。现在 `size?: "sm" | "md" | "lg"`，与库内其它件同一口径；`md` 的内边距、图标尺寸、文案字号与上一版逐字相同，button 形态三档与 `<Button>` 的同名档等高（`h-8` / `h-10` / `h-12`）。

## 0.39.0

### Minor Changes

- 7d9a8cd: `Sidebar` 补两处：栏底色开一个专用变量 `--hl-sidebar-surface`、新增 `variant="inset"` 形态（#224），以及宽度过渡响应 `prefers-reduced-motion`（#225，一并导出 `usePrefersReducedMotion`）。

  **栏底色（#224）。** 侧栏此前写死 `bg-surface`。消费方（kaneo 侧栏集群，11 个文件）的桥接层里 `surface` 与 `bg` 亮色下同为白，于是**侧栏、页面底、内容浮岛三者同色**，只剩 aside 自带的 1px 边框分界 —— 而 shadcn 血统的应用侧栏几乎都有一档明度差：导航面是「后面一层」，内容是「前面一层」。

  他们解不了这条：迁移规约禁止用 `className` 顶库组件的颜色（顶了色，后续升级的视觉回归无从归因），而改桥接层里的 `--color-surface` 会牵动 Card / Popover / Menu 等所有件。于是只剩「破例顶色」或「接受同色」两条路，两条都不该是库逼出来的选择。

  现在 aside 的底色读 `var(--hl-sidebar-surface, var(--color-surface))`：**不传等于零改动**，要换只需在 `SidebarProvider` 上写一个变量，不碰全局 token 也不顶 className。移动端抽屉里的那份同源。`className` 仍然能顶掉它（twMerge 后来者胜）—— 逃生口不是牢笼。

  **`variant="inset"`（#224）。** 侧栏留 8px 外白、内容区收成圆角描边浮岛、外壳底色露在四周（shadcn 的 inset 形态）。两个实现细节：

  - 浮岛样式挂在 `SidebarInset` 上，靠 `peer-data-[variant=inset]/sidebar:*` 读**前一个兄弟**的形态，不把 `variant` 塞进 context —— 形态是 `<Sidebar>` 的属性，提到 Provider 上就要两处各写一遍还得保持一致。外壳的底色用 `:has()` 选出来，同理。
  - `collapsible="offcanvas"` 收起时那 8px 外白**必须归零**：aside 宽度是 `0px`，border-box 下 padding 仍然占位，不归零就残留 16px 宽的「关不干净」的侧栏。这也正是消费方没法用 `className="p-2"` 自己补这一档的原因。

  **减弱动效（#225）。** 侧栏开合是整页级的容器变形，是 `prefers-reduced-motion: reduce` 下最该关掉的那一类（前庭敏感人群对大面积位移最敏感），而宽度过渡写在**内联 style** 上 —— 优先级高于任何普通 CSS 规则，消费方要关只能写 `!important` 加一个猜库内部 DOM 结构（`wrapper > aside`）的选择器：结构一变就静默失效，而失效的表现是「无障碍偏好不生效」，不会有任何报错。现在组件自己响应，reduce 下**整条 transition 都不写**（不是留一条 `0s`），宽度本身照旧 —— 关的是动效不是功能。

  顺带回答消费方问的「reduced-motion 在瑚琏是库负责还是消费方负责」：**库负责**。库内动效件本来就各自响应这条媒体查询（全库 300+ 处），Sidebar 这处是漏的。口径与新导出的 `usePrefersReducedMotion()` 一起写进了文档站的动效页与 `sidebar.md`：消费方不该为了关掉某个动效去写 `!important`、去猜库的 DOM 结构；哪个组件在 reduce 下仍然位移，按 bug 提 issue。钩子本身是给**自绘动效**（canvas / rAF / 自己写的内联过渡）用的，零依赖、`useSyncExternalStore` 实现，SSR 与首屏恒为 `false`，hydration 后立即纠正。

## 0.38.0

### Minor Changes

- c7aa13f: `Button` 补两处密集端缺口：`outline` 放开 `muted` 层级档（#221），新增 `icon24` / `icon28` 两个图标尺寸档（#222）。

  两条都来自同一个消费仓（gyj-workflow）按 #211 / #204 迁完之后剩下的、迁不动的裸 `<button>`。

  **`outline` 的 muted 档（#221）。** 0.35.0 的说明里写着「`outline` 的 muted 档在结构上说得通，但没有实际需求；等有人提再加」——有人提了。消费方迁完 `ghost` / `link` 后剩下 3 处是「描边保留、文字降级」的形状：一张运行中卡片底部的全宽「中止」（边框是它作为可点区的唯一标识，但它比卡片主信息次要）、以及两态筛选触发器的未激活态与紧挨着的清空键。它们不是 `ghost`（有边框），也不是普通 `outline`（静息文字该是次要灰不是正文黑），旧口径下 `muted` 落上去一个类都不加还要挨一条开发期告警，告警又指路 `ghost muted` —— 那会连边框一起丢掉。

  实现与 `ghost` 那条逐字同构，只降文字：`bg-surface` / `border-hairline` / `hover:bg-surface-hover` 全留，非中性 `tone` 的语义色描边（`border-danger` 等）也留，静息 `text-muted-foreground`、hover 回本 tone 的色。`solid` / `soft` 仍然无效并告警——那两档的底色与前景是成对的，单降前景会做出对比度不合规的组合。

  **`icon24` / `icon28`（#222）。** 图标档此前是 20 / 32 / 40 / 48，文字档是 24 / 32 / 40 / 48：`sm` / `md` / `lg` 三档一一对应，唯独最密的一档对不上——`xs` 是 24px，最近的 `iconXs` 是 20px。于是密集行里的图标钮只要不是恰好 20 或 32，就只能退回裸 `<button>` 手写 `size-6` / `size-7`，或者对 `<Button size="iconSm">` 写 `className="size-7"` 去撤销它刚加的 `size-8` —— 后者正是文档明确反对的那类覆盖。

  两档都不是拍脑袋的刻度，各有库内的对齐对象（判据同 #204 定 `xs`=24 时的「与 `Tag` md 同高」）：24px 对应 `Button` 的 `xs` 文字档、`Tag` 的 `md`、`Chip` 的 `sm`；28px 对应 `Chip` 的 `md`、`Sidebar` 菜单项的 `sm`。

  `iconXs` 保持 20px 一像素不动：它服务的是表格行内的纯图标微操作（树形展开器、拖拽手柄），抬到 24px 会把 `density="compact"` 的行撑高，而不撑高行是它存在的全部理由（#146）。三档并存，各服务各的密度。

  名字用数字而不是 t-shirt 档，是因为 `xs` 与 `sm` 之间的 t-shirt 名早被 `iconXs`(20px) 占了，而那一档的边长不能改（改了会无声地压扁所有靠它的展开器）。与其造 `icon2xs` 这类越描越黑的名字，不如直接写边长——这两档本来就是「钉住某个像素刻度」的插档。

  圆角随边长分组，判据是 10px 的 `--radius` 落上去是否读成圆片（半径/边长趋近 0.5 即圆）：`icon24` 上是 0.42，与 `xs` / `iconXs` 同组降到 4px；`icon28` 上是 0.36，与 `iconSm`(32px) 的 0.31 同组，保持 `--radius` 不覆盖——`Sidebar` 的 28px 菜单项用的也正是 `rounded-[var(--radius)]`。

  两条都是纯新增：不传 `muted` 的 `outline` 与既有的四个图标档渲染结果一个字符都没变。

- c7aa13f: `useForm` 的 `register().value` 不再把 `null` 归一成空串，`Input` / `Textarea` 把 `null` 当空串收住，`NumberField` 对签名外的值按空处理（#220）。

  报告方最初把账记在 `NumberField` 头上（受控 `value={null}` 渲染成 `0`），我们在两个 Base UI 版本上各写探针跑了一遍都没复现——`value={null}`、`5 → null`、叠 `min`/`max`、`defaultValue={null}` 四种走法输出都是空串。追问后对方隔离了变量，根因浮出来在**上一层**：

  ```
  form.values.viaForm:   null   (object)
  register().value:      ""     (string)   ← 这里
  传给 NumberField 的值:  ""
  ```

  `register()` 里写的是 `values[name] ?? ""`。于是同一次渲染里 `form.values[name]` 是 `null`、binding 却给出 `""`，两处口径对不上；消费方在外面补 `?? null` 也兜不住（`??` 只对 `null` / `undefined` 生效，空串直接穿透），控件最终收到签名外的 `""`，被渲染成 `0`。

  **为什么这是个真缺陷而不是用法问题**：拿 binding 驱动受控控件是文档推荐用法，而 `null` 是「显式清空 / 留空」这个**业务值**——与 `0`、`""` 一样是用户选出来的一档，不是「没值」。三态字段（`null` 沿用上级 / `0` 显式为零 / 正整数覆盖）在这条路上必然丢掉 `null` 这一档，而 `null` 与 `0` 恰是两个相反的业务结论。它也不限于数字输入：任何想区分「没填」与「填了空」的字段都会中招。

  三处改动，各自守着不同的一段：

  - **`useForm`（主因）**：`value` 原样反映 `form.values[name]`，只有 `undefined` 仍归一成 `""`——那是「这个字段没有初始值」，把 `undefined` 交给受控控件会被 React 当成非受控，第一次输入就是「非受控 → 受控」的告警。`null` 穿透。
  - **`Input` / `Textarea`**：`value` 类型放开到收 `null`，渲染时折成空串。原生 `<input value={null}>` 会被 React 判成非受控并打告警，而文档推荐的绑法（`value={f.value as string}`）正是把 binding 直接交给这两个组件，所以由组件收口。只映射 `null`，`undefined` 仍是非受控。
  - **`NumberField`（次因）**：`value` 不是 `number` 也不是 `null` 时按空处理，并在开发期 `warnOnce` 点名来源。主因修掉后这条路走不到，但受控值常常来自类型擦除的路径（`register().value` 是 `unknown`、接口回填是 `any`），而落成 `0` 在三态字段里是最坏的结果——`0` 与「留空」在界面上分不出来。`undefined` 不在其列（那是非受控）。

  **升级注意**：如果你的代码依赖了「binding 把 `null` 变成 `""`」（例如直接把 `register().value` 展开到**原生** `<input>` 上），现在会拿到 `null` 并看到 React 的 "value prop should not be null" 告警——自己写 `value={v ?? ""}`，或改用瑚琏的 `Input` / `Textarea`（已收口）。库内唯一用到 `register()` 的 `LoginForm` 两个字段初始值都是字符串，不受影响。

### Patch Changes

- c7aa13f: `ImageViewer` 滚轮缩放修三条：StrictMode 下位移复利、浮层顶部条/缩略图条漏掉 wheel（捏合会缩放宿主页面）、以及「挂载时就是 open」这条路上监听根本没绑（#223）。

  **1. 位移被算两次（正确性）。** 旧实现在 `setScale` 的 updater 内部派发 `setOffset`，而后者依赖前值。React 要求 updater 是纯函数，StrictMode 的 dev 检查正是靠**调用两次 updater** 来发现非纯性——于是第二遍在第一遍的结果上再乘一次 `ratio`：位移不是翻倍，是**复利**，滚三四格图就跑到视口外，只能关掉重开。消费方实测同一格滚轮期望 `translate(-40px, -20px)`、实际拿到 `translate(-96px, -47.5px)`。生产构建不双调用所以线上不显现，但那是运气不是正确性。

  改法是把缩放与平移合成**一个 state**（它们本来就是一起变的：围绕锚点缩放必然同时改 offset），用一个纯 updater 一次算完，双调用等幂。`zoomBy` / 双击 / 拖拽平移里的嵌套 `setOffset` 一并收掉。

  **2. 顶部条与缩略图条上的 wheel 没人管。** 监听只挂在中间的舞台上，而浮层是 `flex-col`：顶部条（约 60px）与多图时的缩略图条都在舞台之外。在这两条上触控板捏合（`ctrlKey` + wheel）不被 `preventDefault`，浏览器就按原生行为缩放**整个宿主页面**——侧栏、表格、顶栏一起变大位移，用户看到的是「连不是图片的地方也被放大飞了」，很容易误判成组件把 transform 加错了元素。这条 dev 和生产都有。

  监听改挂整个浮层（`fixed inset-0` + `aria-modal`，背后页面本来已被 `body.overflow=hidden` 锁住）。**唯一的例外是缩略图条**：它自己是 `overflow-x-auto` 要横向滚，所以那里普通滚轮放行、只吃掉捏合——整层无差别 `preventDefault` 会把它的滚动一起吃掉，那是修一个 bug 造一个。指针落在舞台外时缩放锚点退回舞台中心：拿一个舞台外的点当不动点会把图直接甩出可视区。

  **3. 「挂载时就是 open」时监听根本没绑（写测试时连带发现）。** 滚轮与焦点两个 effect 的依赖都只有 `[open]`，而首帧 `mounted=false` 时组件 `return null`、两个 ref 都还是 `null`，effect 只在 ref 为空时跑了一次；随后 `mounted` 翻真触发的重渲染不会让它重跑。于是 `{show && <ImageViewer open … />}` 这种写法下滚轮缩放与「焦点移入浮层」双双静默失效——只有先挂载再把 `open` 从 `false` 翻成 `true` 才碰巧正常，所以一直没人发现。两个 effect 的依赖补上 `mounted`。

## 0.37.0

### Minor Changes

- Button 五条：默认 `type="button"`、`buttonVariants` 出口收敛、`tone="current"`、base 补 `shrink-0`、ghost 上的 `tone="brand"` 开发期点名（#215 #216 #217 #218 #219） <!-- parity-id: button-gaps-and-defaults -->

  一位消费方按 #211 迁移时逐条实测报上来的一批，全部在 0.36.0 源码上复核成立。

  **1. 默认 `type` 从原生的 `submit` 改成 `button`（#219）—— 唯一有行为变化的一条。**

  `Form` / `FormDialog` 内部渲染的是真的 `<form>`，于是表单里任何一个**辅助**按钮（「查看模板配置」「设为封面」「+ 添加一项」）点下去都会走完整条提交链路：校验 → `onFinish` → 请求发出 → 抽屉关闭。失败得很安静——不抛错、不打 console，类型检查与构建全绿，现象只是「点了个查看按钮，抽屉怎么关了」，等发现时数据已经写回去了。消费方实测一张表单 33 个按钮里 7 个是 submit，全部来自消费方代码。

  库内自测覆盖不到这条：瑚琏自家组件内部（`SelectTrigger`、清除按钮、`RichTextEditor` 工具栏那 17 个）本来就都写了 `type="button"`，只有消费方自己写的 `<Button>` 会中招。

  shadcn/ui、Ant Design、MUI 都在这一层抹平这个 HTML 历史包袱，理由相同：按钮出现在表单里是常态，而其中绝大多数不是提交按钮。**升级须知**：依赖「不写 type 即提交」的地方要补 `type="submit"`。库内所有提交按钮（`ProForm` / `LoginForm` / `FormDialog` / `SearchForm`）本来就显式写了，故库内零影响。`render` 成 `<a>` 时不注入 `type`（那是 button 专有属性）。

  **2. `buttonVariants()` 出口过一遍 tailwind-merge（#217）。**

  `cva` 只做字符串拼接、不做冲突消解，所以返回的类串里同一个 CSS 属性会有多条并存（base 的 `text-foreground` 与 compound 的 `text-danger`）。`<Button>` 内部一直有 `cn()` 兜着，但 `buttonVariants` 作为公共出口没有——而文档明示的「只要按钮样式不要 `<button>` 语义就用它」正是这条路。两条规则都进 DOM 时，谁生效由**样式表顺序**决定，不由 cva 顺序决定：消费方实测 16 个常用组合里 6 个渲染成错的颜色，其中 3 个是 danger 按钮丢掉红色（`ghost` / `outline` / `link` + `danger`），用户看不出那是破坏性操作。0.35.0 新增的 `link` + `muted` 一上线就在这个名单里——#211 的验收走的是 `<Button>`，所以没暴露。

  对 `<Button>` 侧是幂等的（twMerge 跑两遍结果相同），消费方零改动。新测试钉住「任一 `variant × tone × muted` 组合的出口串里 `text-*` 至多一条」。

  库内早就知道这件事，只是当成了测试要绕开的怪癖：`button.test.tsx` 里留着一句「直接读 `buttonVariants()` 会假红」。

  **3. 新增 `tone="current"`：不设色、跟随容器继承（#215）。**

  彩色卡片 / 彩色行里的图标按钮要跟着容器变色，而 `ghost` / `outline` 都在静息态写死了 `text-foreground`。五个语义档给的都是**绝对色**，接不住继承；`muted` 同样是绝对色，方向还相反。消费方实测 122 个渲染实例迁进来后从卡片色被统一拉回正文黑，绕法只有在 122 处各写一遍 `className="text-inherit"`。词沿用 `Spinner` 已有的 `tone="current"`，不另造概念。

  只对 `ghost` / `outline` 有效，落在别处开发期点名（同 `muted`）。**`soft` 上必须显式补回默认档的配色**：`soft` 的颜色全在 `compoundVariants` 里、base 是空串，不补的话 `current` 落上去不是「无效」而是「丢掉底色」，渲染出一个透明底的 soft 按钮——比静默无效更糟。

  **4. base 补 `shrink-0`（#216）。**

  按钮作为 flex 子项时 `flex-shrink` 默认是 1，空间不够的行里会被压到**比声明尺寸更窄**（消费方实测 24px → 18.2px）。`whitespace-nowrap` 只保证文字不折行、不保证盒子不被压缩，两者一起作用的结果是内容溢出按钮的可视边界。纯防御，不改变任何现有渲染尺寸，与 `block`（`w-full`）也不冲突——「铺满但不被压」正是想要的。特效按钮（`ShimmerButton` 等）共用这段 base，一并受益。

  **5. `ghost` 上显式写 `tone="brand"` 时开发期点名（#218）—— 没有按 issue 建议补 compoundVariants。**

  `ghost` + `brand` 与不写 tone 渲染结果逐字相同，于是显式写 `tone="brand"` 的人拿到的是中性色。但补 `{ variant: "ghost", tone: "brand" }` 这一格是**堵死的**：`tone` 的默认值就是 brand，cva 拿到的是应用默认值之后的值，分不出「显式写了」和「没写」。补静息色会把本仓 207 处默认 `ghost` 一起刷成主色；补 `hover` 会把 `ghost muted` 的悬停从正文黑换成主色——而那正是 #211 收编进来、消费方 18 处手写的形状（改的时候当场撞红了钉着它的测试）。

  区分只能在组件层做：props 里没传 `tone` 时它是 `undefined`，只有显式写了才等于 `"brand"`。所以改为开发期告警，指路 `variant="link"`（默认就是主色）。207 处不写 `tone` 的 `ghost` 一条告警都不会看到。判据是 #211 自己立的那条：静默无效的 prop 比报错更难查。

### Patch Changes

- `NumberField` 的 `defaultValue` 放开到 `number | null`，并把「null=空」两个方向都写进文档与测试（#220） <!-- parity-id: number-field-default-value-null -->

  **#220 报的现象（受控 `value={null}` 渲染成 `0`）没有复现。** 在 `@base-ui/react` 1.6.0 与 1.7.0 上各跑一遍探针，`value={null}`、`5 → null`、`min={0}`（issue 怀疑过 min 夹取）三种情形下输入框都是空串，`onValueChange` 也没有被误触发出 `0`。`number-field.tsx` 从 0.33.1 到现在逐字未变，所以消费方那一版与实测版本行为一致。issue 里已请对方补充完整可复现代码与 `@base-ui/react` 版本。

  顺着这条查出来一个**确实存在**的缺口：`value?: number | null` 而 `defaultValue?: number`。底层一直支持「初始就是空」，只是类型把口封死了——于是「留空 = 沿用默认 / 继承上级」这类三态字段（`null` / `0` / 正整数）在非受控写法下表达不出 `null` 这一档，而受控写法里它是合法的。两侧口径本就该一致。

  归一用 `?? undefined` 而不是 `|| undefined`：`defaultValue={0}` 必须留住 `0`。「显式为零」与「留空 = 沿用默认」是两个相反的业务结论，塌成同一个就把这个字段毁了——那正是 #220 担心的那一格。

  文档此前只承诺了回调方向（「清空时回调拿到 `null`」），现在把渲染方向一并写明，并补了四条测试钉住它：受控 `null`、数字切 `null`、`min={0}` 不夹取、非受控 `defaultValue={null}`。

## 0.36.0

### Minor Changes

- 新增 `FilterChip` / `FilterChipGroup`：已应用筛选条件胶囊（#214） <!-- parity-id: filter-chip-applied-filters -->

  **为什么**：库有筛选的输入侧（`SearchForm` 收参数 → `onSearch`，通常挂在 `ProTable` 的查询区），却没有回显侧 —— 「当前生效了哪些条件、点一下撤掉哪一条」这一行没人管，中后台列表页拼到一半就断了。消费方（kaneo 看板工具条）为此手搓了一个四段结构的 `div`，逐字贴在 issue 里。

  **为什么不是给 Chip 加能力**：`Chip` 是**单段**令牌 —— pill 圆角 + 一段 `children` + 前后缀 + `onClose`，语义是「一个可被移除的标签实体」。筛选条件是**结构化**的：主语 / 操作符 / 值是三个独立的段，各有字重与色阶，段间有竖线，整段还能点开重开筛选菜单。把这些塞进 Chip 要新增 `subject` / `operator` / 分隔线 / 段级样式一整套与现有 props 正交的字段，而 `Chip` 在本仓有 190 处调用点 —— 任何默认观感变动的爆炸半径都在那里。硬塞成 `startContent="状态" children="属于以下任一项 · 已选 2 项"` 则丢掉分栏，视觉上退化成一句长文字。`Tag` 更轻（连关闭按钮都没有），同理顶不上。故新建一件，`Chip` / `Tag` 一行未动。

  **三个设计判断**：

  - `operator` 可省。很多条件只有主语 + 值（「负责人：张三」），省略时胶囊少一栏而不是留空栏 —— 两段一条竖线、三段两条，两个方向都有测试钉死。
  - **点 × 不触发 `onClick` 靠结构而不是 `stopPropagation`**。移除按钮是本体按钮的**兄弟**节点而非后代，冒泡路径上根本没有本体，消费方不必记得写 `stopPropagation`；顺带避免了 `button` 套 `button` 的非法嵌套（issue 里担心的那个坑，由库兜住）。
  - 值收 `ReactNode` 而非 `string`。真实回显里值是「几个头像/状态图标负重叠 + 一句『已选 N 项』」，收字符串等于逼消费方回到手搓。

  **locale**：新增 `filterChip` 词条（移除按钮名带主语「移除筛选条件：状态」/「Remove filter: Status」、无主语兜底、「清除全部」、分组名「已应用的筛选条件」），字段是**可选**的 —— 旧的自定义 locale 没有这一项时保留内置中文默认值，有测试覆盖。带主语是必须的：一行五个胶囊若都叫「移除」，对读屏就是五个同名按钮。

  **没做什么**：

  - 没有 `tone` / `variant`。筛选条件是静息态控件（同搜索框、选择器触发器），不是状态标记；要按语气上色说明要表达的是状态，那是 `Tag`。
  - `FilterChipGroup` 不下发 `size`。它只负责换行排布、行尾「清除全部」和 `role="group"` 名，不做隐式样式继承 —— 一个装了 context 却只传一个字段的容器，收益不抵理解成本。
  - 本体没有开放 `render` 之类的自定义元素口子。要把它当 `Menu` 的触发器请在外层组合；这次只按 issue 的 `onClick` 语义落地，不预支不确定的抽象。
  - 没有内置「值超长省略」。截断策略（截头/截尾/tooltip）与业务强相关，交给消费方的 `value` 节点自己决定。

- Menu 补齐级联子菜单：新增 `MenuSub` / `MenuSubTrigger` / `MenuSubContent`（#212） <!-- parity-id: menu-cascading-submenu -->

  **为什么**：`ContextMenu` 早就有 Sub 三件，`Menu` 没有，于是「右键菜单能开二级、点击式下拉不能」。两者底层是同一套 Base UI 原语（实测 `@base-ui/react@1.6.0` 的 `Menu` 部件里 `SubmenuRoot` / `SubmenuTrigger` 都在），所以这是遗漏而不是设计取舍。缺口卡住的是很常见的形态：一个「筛选」按钮 → 一级列维度 → 每个维度的选项收在二级面板里；选项总数几十个时拍平到一级面板不可用。

  **为什么不是让消费方自己拼**：库外用 Base UI 原语 + 公开导出的 `menuItemVariants` 拼这段确实能跑，但 chevron、右侧展开方位、以及展开时父项保持高亮（指针移进子面板后就不再 hover 父项，不补这条那一级会失去底色）这三样要各自记住。其中 chevron 是「这项还有下一级」在视觉上唯一的线索，`aria-haspopup` / `aria-expanded` 则是它在读屏里唯一的线索 —— 靠每个消费方记得补，是把无声的可访问性缺陷外包出去。

  **顺带做的**：`MenuContent` 的面板皮肤抽成文件内共用常量，子面板复用同一份。#212 的成因正是同一套东西在两处各自维护后漂开，子面板再抄一份字面量等于把同一个坑挪进 `menu.tsx`。抽常量是纯重构：新增测试逐字钉死 `MenuContent` 渲染出的那串 class，既有消费方拿到的结果不变。同理把 `ContextMenuSubTriggerProps` / `ContextMenuSubContentProps` 改成 Menu 侧同名类型的别名（与该文件里勾选 / 单选三件已有的做法一致），两边只能一起改。

  **没做什么**：

  - `MenuSubTrigger` 没有 `closeOnClick` —— 它的点击语义是「展开下一级」而不是「执行动作」，关掉整个菜单反而是 bug。这是刻意的差集，不是漏抄 `MenuItemProps`。
  - `MenuSubContent` 不开放 `side` / `align` / `sideOffset`。级联菜单的方位是这个形态的定义之一（父项右侧展开、顶边对齐），越界部分由 Base UI 自动翻边；要另一种方位说明要的不是子菜单，是另开一个 `Menu`。
  - 没有改 `Menu` 任何既有导出的行为、签名或渲染结果。

- `RichTextEditor` 的图片上传接到粘贴与拖拽上，并把 `data:` / `blob:` / `file:` 挡在正文之外（#213）。 <!-- parity-id: rte-paste-drop-image-upload -->

  组件本来就有完整的上传能力（`<input type="file" accept="image/*">` + `onUploadImage`），但**只接在工具栏按钮上**：截图后 `Cmd+V`、或把图片从 Finder 拖进编辑器，此前什么都不会发生 —— 哪怕消费方已经传了 `onUploadImage`。而这两条恰恰是运营真正会用的路径，专门去点工具栏按钮反倒是少数。

  现在三条入口都走同一个 `onUploadImage`：

  | 入口                                | 传了 `onUploadImage`      | 没传                       |
  | ----------------------------------- | ------------------------- | -------------------------- |
  | 工具栏按钮                          | 文件选择器 → 上传 → 插入  | 退回「填 URL」（不变）     |
  | 粘贴截图                            | 上传 → 插入               | 忽略 + 开发期告警          |
  | 拖入图片文件                        | 上传 → 插到落点           | 忽略 + 开发期告警          |
  | 粘贴 Word / 网页正文（内联 base64） | 逐张转存成 URL 再整段插入 | base64 被丢弃 + 开发期告警 |

  **最后一行是两条 bug 里的第一条。** 文档写死了「图片**永远不内联 base64**……就是为了不让一篇正文膨胀几 MB 把数据库字段撑爆」，而粘贴路径此前不成立：净化器的 URL 拦截是**黑名单**（`javascript` / `vbscript` / `data:text/html`），`data:image/*` 不在其中，从 Word / Excel 粘正文会把 base64 原样写进字段 —— 正是那句承诺想防的场景。

  Word 那条路和「粘贴截图」是**两条不同的路**：Word 复制的正文里图片是内联在 HTML 里的 base64，剪贴板里没有对应的文件条目，`DataTransfer.files` 取不到，只能从 `text/html` 里把 `data:` 捞出来、`fetch` 还原成 `File` 再转存（这一步纯本地、不出网）。所以组件分开处理这两种来源。

  **第二条 bug：`blob:` 与 `file:` 也会被原样留下。** blob URL 只在当前页面生命周期内有效、`file:` 只在那台机器上有效，存进数据库下次打开就是碎图 —— 而且字段大小看不出异常，比 base64 更难查。

  修法是把 URL 拦截从黑名单改成**协议白名单**（`http` / `https` / `mailto` / `tel` / 相对路径 / 协议相对 / 锚点），与本模块其余三张表（标签 / 属性 / CSS 属性）口径一致 —— 黑名单挡不住明天新增的协议。判协议前先剥掉控制字符与空白，因为浏览器解析 URL 时本就会剥，`java\nscript:` 与 `javascript:` 对它是同一个东西，不剥就等于留了一条绕过通道（有测试）。

  `<a href>` 被拒只删属性、留下文字（链接没了字还在，与此前一致）；`<img src>` 被拒则整个元素删掉 —— 没有 src 的 `<img>` 是个空壳，留着只会在正文里留一个看不见的洞。

  几个取舍：

  - **没传 `onUploadImage` 时粘贴图片文件返回 `false` 而不是吞掉。** 剪贴板里可能同时有 `text/html`（比如从网页复制图片），让 HTML 那条路继续跑，至少远程图还能进来。三种「没传」的情形都在开发期打一条 `warnOnce`，别让消费方到生产才发现。
  - **上传抛错时该图不插入，组件不弹任何 UI。** 提示归消费方 —— 只有它知道该说什么（配额满？格式不支持？重试？）。多张一起传时单张失败不打断其余的。
  - **拖放插到落点而不是原光标处**，拖放的语义就是「放在我指的地方」。
  - **`toolbar` 裁掉 `image` 档时不劫持粘贴/拖拽。** 那时图片节点不在 schema 里、`setImage` 命令根本不存在，不先挡住的话是「文件传上去了、图却插不进来」—— 白占一次消费方的对象存储，用户还看不到任何反馈，比什么都不做更糟。
  - `editorProps` 的 handler 在 `useEditor` 初始化时就被捕获、闭包不跟着 props 更新，所以 `onUploadImage` 与粘贴管线都用 ref 兜住最新值，免得消费方换了上传实现之后粘贴还在调旧的那个。

  **没做**：附件（非图片文件）能力。那是新能力不是本次的 bug，形状要单独定（#213 第 4 项已注明）。

  测试提示：jsdom 没有布局，ProseMirror 的 `posAtCoords` 拿不到位置会提前 `return`、走不到 `handleDrop` —— 拖放那条用例必须先把 `caretRangeFromPoint` / `elementFromPoint` 造出来，否则测的是 jsdom 不是组件。

## 0.35.0

### Minor Changes

- `Button` 新增 `muted` 层级档：`ghost` / `link` 的静息色降一档到次要灰，hover 回到本 `tone` 的色（#211）。 <!-- parity-id: button-muted-emphasis -->

  ```tsx
  <Button variant="ghost" size="xs" muted>显示日志</Button>
  <Button variant="link" muted>清空</Button>
  <Button variant="link" tone="danger" muted>删除</Button>   {/* 静息灰，hover 才变红 */}
  ```

  `ghost` / `link` 此前能到的最弱色就是正文黑（`tone="neutral"` 也是），而日常界面里绝大多数**次要**文字链接与图标按钮的静息色恰恰是次要灰。消费方因此有 18 处只能继续裸 `<button>` 手写 `text-muted-foreground hover:text-foreground`，各写各的必然漂。

  **没有采纳 issue 倾向的方案（把 `ghost` / `link` 的 `neutral` 直接重定义成 muted 静息）—— 实测爆炸半径比预估的大。** 本仓 `variant="ghost"` 有 207 处（`link` 20 处），其中图标档只有 48 处；其余多是表格行与工具栏里的**正常强度**动作（「查看」「重新加载」「运行」）。重定义会把这批一起削弱，然后它们得反向写 `className="text-foreground"` —— 逃生口只是换了一侧，没有消失。所以做成 **opt-in 的布尔 prop**：不传 `muted` 的 `ghost` 仍是正文黑，既有调用一个像素都不动（有测试钉死这条）。

  **也没有做成 `tone` 的第六档。** `tone` 是语义色 SSOT、横跨 29 个组件，而 muted 是**层级**不是色相；塞进 `tone` 会逼 `solid` / `soft` / `outline` 都回答「muted 实心 / 浅底是什么」，而 `bg-muted` 实心看起来就是禁用态 —— 这与 `tone="neutral"` 的 `solid` 特意做成反色（而不是灰底实心）是同一条推理。issue 里对这一点的判断是对的，照它做的。

  规则一句话：**静息色降到 `--color-muted-foreground`，hover 回到该 `tone` 的本色**（`ghost` 另有浅底）。所以 `tone="danger" muted` 是「静息灰、悬停变红」的删除链接，不是把语义色丢了 —— 中后台密集行里这是常见形态。九种 `variant × tone × muted` 组合的实际类串都有测试钉住，包括 tailwind-merge 的覆盖顺序（静息色必须被顶掉、不能两条并存）。

  **只对 `ghost` / `link` 有效**：落在 `solid` / `soft` / `outline` 上一个类都不加，开发期打一条 `warnOnce` 点名 —— 静默无效的 prop 比报错更难查。

  未做：`outline` 的 muted 档（描边保留、文字降级）在结构上说得通，但没有实际需求；等有人提再加。

## 0.34.0

### Minor Changes

- `RichTextEditor` 新增 `backgroundColor` 工具栏档（文字底色取色器），并修掉取色器把 `var(--color-foreground)` 写进正文的问题（#210 后续）。 <!-- parity-id: rich-text-background-color-toolbar -->

  0.33.1 只让存量底色**打开时不丢**，运营在编辑器里仍然标不了新底色。这一档把能力补上，并且刻意**不引入 `Highlight`**：那个扩展渲染的是 `<mark>`，会让同一个字段里长出两种标签 —— 存量是 `<span style>`、新标的是 `<mark>`，消费方前台（`v-html` / 小程序 `rich-text`）得处理两套。按钮走的是与存量同一个 `BackgroundColor` mark，产出形状完全一致（有测试断言 `<mark>` 零出现）。

  **⚠️ 一条行为变化，与 0.33.1 的说明相反。** 新档进了 `DEFAULT_TOOLBAR`（排在 `color` 后面），于是**默认工具栏下存量的 `background-color` 现在会被保留**，而 0.33.1 的说明是「默认关时底色照旧丢」。这不是回退，是规则归位：底色的存亡从此与 `color` / `fontSize` 同一条规则 —— **由 `toolbar` 决定，不由 `legacyHtml` 决定**：

  |                                  | 底色                         |
  | -------------------------------- | ---------------------------- |
  | 默认工具栏                       | 保留                         |
  | `toolbar` 裁掉 `backgroundColor` | 丢                           |
  | 裁掉了、但开着 `legacyHtml`      | 保留（兼容档不吃工具栏裁剪） |

  不想要这个按钮的话传显式 `toolbar` 数组即可，与裁其他档一样。文档里那张「打开 → 不做任何编辑 → 取回」的对照表已按新口径改过。

  **顺带修掉一个同类缺陷：取色器不再提供 `var(--…)` 色。** 文字颜色取色器的首个色块原本是 `var(--color-foreground)`，点它会把 `color: var(--color-foreground)` **写进正文**（实测：喂一段带 `var()` 的 HTML 进去，输出逐字保留）。正文是要存进消费方数据库、再由**别处的前台**渲染的，那边没有瑚琏的 CSS 变量，这条声明解析不出值、静默退回继承色 —— 等于把一个只在编辑器里成立的样式写成了永久内容。「默认色」的真正语义是**不写这条声明**，所以它改走 `unsetColor()`；底色的「无底色」同理走 `unsetBackgroundColor()`。两个取色器都有测试断言色块里不出现 `var(--`。

  对既有消费方的影响：点「默认色」从「把文字色设成 `var(--color-foreground)`」变成「清除文字色」。后者才是这个按钮一直想表达的意思，且清除后渲染结果与原来在编辑器内一致（都是继承色），差别只在**存下来的串里不再多一条无效声明**。

  其他：

  - 新增图标 `Highlighter`（沿用 lucide-react ISC 数据，照既有约定内联进 `_icons`，带 `/* @__PURE__ */`）。
  - locale 加三条词条 `backgroundColor` / `noBackground` / `defaultColor`，中英都补齐。三条都是**可选字段** —— 往既有词条组里加必填字段会让消费方自带的自定义词典当场编译不过。
  - 底色预设取存量正文里实际出现过的那档饱和底色，外加两个浅底；同样只写具体色值，不写 `var(--color-*)`。

## 0.33.1

### Patch Changes

- `RichTextEditor` 的 `legacyHtml.font` 档补上文字底色 `background-color`（#210）。 <!-- parity-id: legacy-html-background-color -->

  接 #208。0.32.0 把 `color` / `font-family` / `font-size` / `max-width` / `text-align` 都保住了，剩 `background-color` 关和开都是 3 → 0 —— 运营拿它做「暗红底白字」那种标记，量比 `<font color>`（102 次）小得多，但性质一样：不是脏标记，丢了就是静默的内容变更。

  **issue 里「`background-color` 属于 `@tiptap/extension-highlight` 的地盘」这个判断不成立** —— `@tiptap/extension-text-style` 自己就导出 `BackgroundColor`（3.x 起，实测 3.30.0 的导出面是 `BackgroundColor / Color / FontFamily / FontSize / LineHeight / TextStyle / TextStyleKit`）。所以这一条是零新依赖的。

  采纳了 issue 的方向 1（跟着 `font` 档走）而不是方向 2（加 `highlight` 工具栏档），两个理由：

  - **`Highlight` 渲染的是 `<mark>`**，会把存量的 `<span style="background-color">` 换成另一种标签。消费方存回库里的正文形状就变了 —— 那是拿一次静默内容变更换掉另一次，不是修复。
  - 存量里 `color` 和 `background-color` 本来就写在同一个 `style` 上（`<span style="color:#fff;background-color:rgb(194,79,74)">`），一个保住一个丢掉解释不通，所以不另开一档。

  行为与既有约定一致：**默认关**，关着时底色照旧丢（有专门一条测试钉死这点，免得这次改动把默认行为带偏）；开着时保住，且输出仍是 `<span style>`，不会出现 `<mark>`（也有测试）。粘贴净化那一侧不用动 —— `background-color` 本来就在内联 style 白名单里，丢失只发生在 schema 那一层。

  **没做**：没有加 `highlight` 工具栏按钮。issue 提到方向 2 的附带好处是「运营在编辑器里也能继续用底色标记」，那是一项新能力、不是本次报告的缺陷（静默丢失）。要的话单独提。

## 0.33.0

### Minor Changes

- `@base-ui/react` 的 peer 下界从 `>=1.0.0` 抬到 `>=1.6.0`，`tailwindcss` 从 `>=4` 抬到 `>=4.1`，并给 peer 下界加一道静态门禁（#209）。 <!-- parity-id: peer-floor-drift -->

  **失效形态与 #207 同类、方向相反。** 那次是我们写范围、被依赖方钉精确值；这次是**我们把 peer 下界写得比自己实际开发的版本低**：`@base-ui/react` 声明 `>=1.0.0`，devDep 却是 `^1.6.0` —— 库里绝大多数组件直接建在 Base UI 上，而我们只对着 1.6.x 开发和测试。锁在 1.4.1 的消费方装得上、不报警、CI 全绿，但 0.30.0 起 `Slider` 的 SSR 首屏会**偶发** hydration mismatch：#200 把无障碍名从 Root 挪到 Thumb（改动本身没问题），在 1.4.1 上让服务端与客户端的 `useId` 序列错开一位，报错落在 `SliderThumb` 根 div 的 `id` 上。消费方二分实测 1.4.1 中、1.7.0 不中。共同点仍是**全新解析碰不到，带着旧锁升级的消费方才会中**。

  **没有照 issue 建议 1 直接实现「peer 下界不得低于 devDep 下界」—— 那条规则太强。** 它会把每一次例行的 devDep 抬版都变成一次面向消费方的收窄，还会误伤真实存在的宽下界：`react` 写 `>=18` 而 devDep 是 `^19.2.8`，但 CI 的 runtime-performance job 里有一条 `pnpm scan:ci -- --react 18 --smoke` 专跑 React 18 这条线。一刀切等于用门禁删掉一条真实支持的版本线。更要紧的是，宽下界一旦开始「喊狼来了」，消费方就会学会无视 unmet peer 警告 —— 那恰好摧毁了这个 issue 想保住的机制。

  真正的缺陷不是「peer 下界 < devDep 下界」，而是**这个数字没人选过**：`>=1.0.0` 写下之后库一路走到 1.6，没有任何人再看它一眼。所以门禁判的是「每一对 `(peer, dev)` 都必须与基线记过的那一对逐字相同」，任一侧变动 —— 包括例行抬 devDep —— 都会红，逼你重新回答一次「这个下界现在还对吗」。**base-ui 那次若有这道门禁，devDep 抬到 `^1.6.0` 的当天就会红**（这条形态冻结在单测里）。基线里每条记录的 `why` 必填、留空即红：机器只能生成 `(peer, dev)` 骨架，理由必须人写 —— 写不出来就说明这个数字确实没人选过。

  按这条口径把现有 6 条 peer 逐条复核过，结论不是一刀切：

  - **`@base-ui/react` → `>=1.6.0`**：跟住实际开发的版本线。Base UI 1.x 仍在快速演进，major 粒度的下界在这里没有约束力。
  - **`tailwindcss`（ui）→ `>=4.1`**：由用到的上游特性定。`Textarea` 的 `cell` 档用了 `field-sizing-content`，这个工具类 **4.1 才有** —— 原来的 `>=4` 是可证伪的过宽声明，4.0 上该类根本不生成，装得上、不报警，只是 textarea 高度静默不跟随内容。取 4.1 而不是跟 devDep 齐平的 4.3.3：4.1 是已证实需要的最低版本，再往上没有任何已知依据，把下界喊高就是喊狼来了。
  - **`tailwindcss`（tokens）保持 `>=4`**：刻意与 ui 不同。tokens 的 CSS 只用 `@import` / `@theme` / `@theme inline` / `@custom-variant`，全是 4.0 就有的语法；4.1 那条要求来自 ui，与本包无关。两个包的下界本就该各自按自己用到的特性定，齐平反而是假约束。
  - **`react` / `react-dom` 保持 `>=18`**：宽下界有 CI 实证（react18-smoke），不收窄。
  - **`motion` 保持 `>=11`**：库只用 `animate` / `AnimatePresence` / `LazyMotion` / `m` / `useAnimate` / `useInView` / `useMotionTemplate` / `useMotionValue` / `useMotionValueEvent` / `useReducedMotion` / `useSpring` 与两个类型，均早于 11 就有，12 专属 API（`motion.create` / `useAnimateMini` / `visualDuration` / `AnimatePresence propagate`）全库零命中。另注：`motion` 的 11.x 线实际从 11.11.12 起（自 framer-motion 改名那一版），`>=11` 等价于「该线起点起」。

  门禁并进已有的 `pnpm deps:family`（`scripts/check-dep-family.mjs`，秒级静态档，只读 `package.json` 与基线，不装依赖、不联网）。顺带钉住 `docs/consuming.md` 里那份抄给消费方的 peer 清单 —— #209 那次它跟着一起过期了（`package.json` 早该是 `>=1.6.0`，文档还写着 `>=1.0.0`），现在有单测逐字比对，漏抄一条非 optional 的 peer 也会红。

  **它管不到什么**：只判「我们声明了什么」，不判「消费方装出来是什么」。真正的 hydration mismatch 需要一把带旧锁的消费方工程才能复现，库仓库里没有这个输入 —— 与 #207 那一档的边界相同。

  定级 minor 而不是 patch：抬 peer 下界收窄了消费方可接受的版本范围，与 #207 同一口径。

  **消费方要做什么**：从 0.29.x 一路升上来的话，请一并刷 `@base-ui/react`（`npm update @base-ui/react` 或 `pnpm update @base-ui/react`，只动 lockfile）。你写的若是 `^1.4.1`，`npm install @hulianui/ui@latest` **不会**动它，锁原样保留 —— 与 #207 里「老成员 specifier 没变、锁被保留」是同一个机制。Tailwind 在 4.0 的同理刷到 4.1+。

## 0.32.0

### Minor Changes

- ba54677: `RichTextEditor` 补一档存量 HTML 兼容：`legacyHtml` prop + 导出纯函数 `normalizeLegacyHtml`（#208）。

  消费方拿生产库里的真实正文跑「打开 → 不做任何编辑 → 取回 HTML」，测出简单正文无损、但运营从微信编辑器粘过来的正文有明显丢失：`<font>` 29→0、`color` 11→0、`face` 25→0、`style` 13→1。本地按同样形态复现，三项确认全丢 —— `<font color="#e4393c" face="微软雅黑" size="3">红色强调</font>` 只剩 `<p>红色强调</p>`，`<img style="max-width:100%">` 的 style 整条没了，`<section style="text-align:center">` 连标签带对齐一起消失。丢的这几样恰好都是运营真正在用的排版（红字、字号、居中、以及微信给每张图带的 `max-width` —— 少了它图片在前台会撑破容器），不是脏标记。80 个待迁页面里有 ~50 个卡在这里。

  定级 minor 而不是 patch：新增了 prop 与导出，且**默认关**，关着时行为与不认识这个 prop 时逐字节一致（有专门一条测试钉死这点）。

  **为什么两个入口都要，而不是只做纯函数。** issue 给了两个候选，纯函数看起来更省表面积，实测下来它救不全：

  - `<font>` → `<span style>` 与块级对齐下推，都是**解析前**的标记翻译，纯函数完全够。
  - 但 `<img>` 上的 `style` 与 `font-family` **必须 schema 参与**：schema 里没有的属性在 ProseMirror 解析那一刻就没了，转成什么形状都白搭。实测把 `<span style="font-family:…">` 直接喂进去，输出里仍然只剩 `color` 与 `font-size`（缺 `FontFamily` 扩展）；`<img style>` 同理（`Image` 节点没有 `style` 属性）。

  所以：`legacyHtml` prop 覆盖三档（含装 `FontFamily`、给 `Image` 加白名单 `style` 属性），`normalizeLegacyHtml(html, { font, align })` 覆盖能纯函数化的那两档，供批量洗库 / 迁移脚本 / 跟别的编辑器共用同一套映射口径。

  几个非显然的取舍：

  - **兼容档不吃 `toolbar` 裁剪。** 开着 `legacyHtml.font` 就无条件装上 `TextStyle` / `Color` / `FontSize` / `FontFamily`，哪怕工具栏里既没有调色也没有字号按钮。schema 决定存量能不能活，按钮决定用户能不能改，这是两件事 —— 不能为了「别丢红字」逼消费方开一个他并不想要的调色按钮。`FontFamily` 更是刻意只进 schema 不进工具栏：装它是为了别把存量的字体丢了，不是为了让运营选字体。
  - **对齐是「下推」不是「保留」。** CSS 里 `text-align` 继承，ProseMirror 里不继承：`<section>` 本身进不了 schema，它一被拆，挂在它身上的居中就跟着没了。所以归一时把对齐推到子块上，只裹行内内容的包裹块直接转成 `<p style="text-align">`。顺带认了 `align="center"` 属性与 `<center>` 标签 —— 同一批存量里它们和 `<font>` 是一起出现的。
  - **只裹一张图的居中包裹层刻意不转。** 图片是块级节点，套一层 `<p>` 只会让 ProseMirror 把它提出去、再留下一个空段落 —— 那是拿一个新 bug 换一个旧 bug。这一条写进了文档：图片居中应该在前台样式里给。
  - **属性值走形状白名单，不是字符串拼接。** `<font color>` 的值来自消费方数据库里的用户可写字段，直接拼进 `style` 等于把整个属性交出去（`color="red;position:fixed;z-index:9999"`）。颜色只认命名色 / `#hex` / `rgb()`，`face` 里带结构字符的一律丢，`size` 只认 `1..7` 与 `+n`/`-n`（按浏览器自己那张表映射到 px）。`<img style>` 同样是白名单三条（`max-width` / `width` / `height`），`position` / `z-index` 进不来。
  - **粘贴净化的删除类规则一条都不松。** `legacyHtml` 开着时粘贴路径变成「先归一后净化」（反过来的话 `color`/`face`/`size` 早被属性白名单删光了，翻译无从谈起），净化那一步只是多放行 `font-family` 与 `max-width` 两条白名单条目，`class` / `on*` / `<style>` / `javascript:` 照删。
  - **中文族名一律加引号。** `font-family: 微软雅黑` 按 CSS 规范合法，实测撑不住：jsdom 的 cssstyle 把整条声明判为非法直接丢掉，`'Arial', 宋体` 这种后备栈还会从非法那一项起被截断。用单引号 —— 双引号序列化成 `&quot;` 之后会变成族名字面量的一部分。

  复现与回归都按 issue 点名的那个陷阱写：读 `.ProseMirror` 的 `innerHTML` 前先剥掉 `<br class="ProseMirror-trailingBreak">`，那是渲染占位、不进 `getHTML`，不剥会把 `<br>` 数量算成翻倍。

## 0.31.0

### Minor Changes

- 405df53: `Button` 补上密集刻度的文字档，并把 `soft` 的文档口径说清楚（#204 · #205）。

  - `Button` 加 `size="xs"`（24px 高 / 12px 字 / 4px 圆角 / 4px 图文间距，#204）。`iconXs` 在 #146 里补上了「密集表格行内的图标按钮」，同一条刻度上的**文字按钮**却一直没有档：消费仓实测「本该能迁」的 195 处裸 `<button>` 里有 134 处落在 20~28px 高、10~12px 字上，`sm`(32px/14px) 对它们是**大一档**而不是最小档，强行用 `sm` 迁要写 6 个覆盖类去撤销 `sm` 自己刚加的高度、内边距、字号和圆角——那种迁移只会被原样退回。尺寸取的是 `Tag` 的 md 档同一组数值（`h-6 px-2 text-xs`），密集区里两者并排上下沿对齐；圆角与 `iconXs` 同为 `rounded-sm`(4px)，这两档常在同一条工具栏里并排。`xs`(24px) 与 `iconXs`(20px) 刻意不等高：把 `iconXs` 抬到 24px 会把 `density="compact"` 的表格行撑高，而不撑高行是它存在的全部理由。特效按钮（`ShimmerButton` 等）**不开**这一档——微光/彩虹/脉冲需要面积才读得出来，且它们的底座刻意不带圆角，`xs` 的 `rounded-sm` 到那边不生效。
  - `Button` 文档修掉一句会把人推向违规写法的话（#205）：「想要『浅色底的成功按钮』用 `tone="success" variant="outline"`」是错的——`outline` 给的是画布同色底 + 语义色描边，底色根本没变浅，照着做的人会发现没效果，然后转头去 `className` 里写 `bg-green-50`，正好掉进同一句话禁止的事。改成指向 0.30.0 已经发布的 `variant="soft"`，并把这一档的既定口径与代价写进文档：底色走库内既有的 `bg-{tone}/12`（hover 20%、`neutral` 用 `bg-foreground/8`），与 `Tag` / `Chip` / `Alert` 的 soft 一致，**刻意不用** `--color-*-subtle` ——换过去 brand 要新造 `--color-primary-subtle` 加四个 `*-subtle-hover`，库里会出现两套 soft 配色；已知代价是半透明底会透出所在容器的背景色。免得下一个消费方再提一次同样的 issue。

- 405df53: 新增 `Sidebar` 复合件：可折叠应用侧栏的外壳 + 状态机（#206）。

  kaneo 迁库时卡在这一层——**11 个文件只能继续依赖仓库内自维护的 761 行 `components/ui/sidebar.tsx`，整批迁移被挂起**。缺口不是"少一个组件"，而是库里这条轴上只有两个端点、没有中间态：`NavMenu` 是菜单**内容**（一棵 `items` 树，不含外壳、不含折叠态、不含移动端形态），`AdminLayout` 是**成品整页**（侧栏 + 顶栏 + 多页签 + 内容区，一个 `menuItems` 就出一套中后台）。中后台外壳最常见的形态恰好在两者之间：要外壳与状态机，但栏内是自己拼的——工作区切换器、搜索框、项目列表、每项右侧的次级菜单、底部用户卡。这些塞不进 `AdminLayout` 被钉死的形态，于是消费方只能整套自己写一遍。`Sidebar` 补的是这个中间态，它**不含**顶栏/面包屑/页签，因此不是第二个 `AdminLayout`；想要数据驱动的菜单就把 `<NavMenu>` 放进 `<SidebarContent>`，两者是嵌套不是竞争。

  几个非显然的取舍：

  - **布局走 in-flow flex 宽度过渡，不是同类实现（shadcn/ui）那套 `fixed` 面板 + 等宽占位 div。** 那套写法的前提是"侧栏永远铺在视口上"，而本库的侧栏必然会被放进非全屏容器——文档站的组件预览框、`Viewport` 设备框、`Resizable` 分栏工作区——`fixed` 在这三处都会逃逸出框贴住视口，且这种失败只在被嵌进去时才出现，作者本地全屏调试永远看不到。in-flow 方案与库内 `LayoutSider` / `AdminLayout` 同构，且不需要任何测量。代价写进了文档：`Sidebar` 与 `SidebarInset` 必须是 `SidebarProvider` 的直接子元素，中间夹一层普通 `div` 会打断 flex 关系。
  - **移动端复用 `Drawer` 而不是另起一套浮层。** 侧栏在窄屏就是抽屉，焦点锁、Esc、遮罩、滑入曲线、`starting/ending-style` 过渡这些 `Drawer` 全都已经解决过一遍；再写一套的唯一产出是第二处会漂的浮层实现。接法是把抽屉的内边距连同 `--hl-overlay-pad` 一起归零（这两个必须同步，否则正文那层负边距补偿会把内容顶出抽屉外），标题与说明一律 `sr-only`——可见标题应该由消费方放进 `SidebarHeader`，但 a11y 要求的名字与说明不能因此缺席。
  - **`Cmd/Ctrl + B` 在输入态让路，四种情形放行**：`event.defaultPrevented`（别人已处理这次按键）、`input`/`textarea`/`select` 内、`contenteditable` 元素本身、以及 **`contenteditable` 的后代**。最后一条是真正的坑：富文本里光标落在 `<strong>` 上时事件的 `target` 是那个 `<strong>` 而不是编辑区，只判自身会漏掉整个编辑器——症状是用户在任务标题里敲 `Cmd+B` 想加粗，侧栏在旁边乱跳。判定抽成导出的纯函数 `isEditableEventTarget` 并单测，而且用鸭子类型而非 `instanceof HTMLElement`：jsdom 至今不实现 `isContentEditable`，只靠它判会让后两条在测试里假绿。持久化**不进库**——只暴露 `open` / `onOpenChange`，库内硬写 cookie 会与 SSR 首屏、多租户、隐私策略同时打架。
  - **`SidebarMenuAction` / `SidebarMenuBadge` 是 `SidebarMenuButton` 的兄弟节点，靠绝对定位覆盖行右侧，不嵌套。** 整行可点的按钮里再嵌一个按钮是无效 HTML，React 在 hydration 期报错，读屏也读不出第二个可操作元素——而这正是自己写侧栏最容易写错的一处，所以用测试钉死（`button button` / `a button` / `button a` 计数为 0，且两者同属一个 `<li>`）。同样被钉死的还有：激活项用 `aria-current="page"` 而不是在 button/link 上无效的 `aria-selected`；`SidebarMenuSkeleton` 的宽度是**确定值**而非 `Math.random()`（随机宽度在服务端与客户端各摇一次，必然 hydration mismatch）；`SidebarRail` 的无障碍名与 `SidebarTrigger` 刻意**不同字**，否则同一个侧栏里出现两个叫「切换侧栏」的按钮，读屏用户在元素列表里无从分辨。

- ab9e396: 修掉 0.30.0 带旧 lockfile 升级时的 5 条 unmet peer：tiptap 全族 specifier 一起抬到 `^3.30.0`，并加一道静态门禁把这条约定机械化（#207）。

  **根因不在版本号高低，在「我们写范围、被依赖方写精确值」这个错位。** tiptap 全家的 `peerDependencies` 钉的是精确版本（`@tiptap/extension-table@3.30.0` 要的是 `@tiptap/core: "3.30.0"`、`@tiptap/pm: "3.30.0"`，不是 `^3.30.0`），所以我们写的 `^3.29.2` 只在**整族在同一次解析里被一起决定**时才成立。全新安装天然满足这个前提，这也正是库自己的 CI 一路绿灯的原因；**带着旧 lockfile 升级的消费方恰恰不满足**：0.30.0 为 `RichTextEditor` 新添了 4 个扩展，而消费方锁里 `@tiptap/core` / `@tiptap/pm` 早已固定在 3.29.2 —— 老成员的 specifier 没变、锁被原样保留，只有 4 个新成员是第一次进锁、按范围取到当时最新的 3.30.0，两边当场对不上。装出来跑的是 `extension@3.30.0 + core@3.29.2`，而 tiptap 把 peer 钉成精确值本身就说明它不担保跨版本的内部 API 兼容。

  **修法刻意不是「把 specifier 改成精确版本」—— 那条路实测更糟，不是理论顾虑。** `@tiptap/starter-kit` 自己的 `dependencies` 用的是 `^3.x`，会把 `core` / `extensions` 拉到家族最新版；一旦我们把扩展钉死在某个精确版本，**全新解析当场就裂**（实测 `pnpm peers check` 报 `unmet peer @tiptap/core: Installed 3.30.0 / Wanted 3.29.2` 一串）。那等于把「带旧锁升级的消费方偶发一次」换成「上游每发一版、所有新消费方立刻复发」，频率高一个量级，而且我们完全被动。改成保持 caret、**在新增家族成员的同一次改动里把全族一起抬高**：老成员的 specifier 一变，消费方锁里对它们的固定就失效，整族在同一次解析里一起前进，回到「同一次解析」这个前提上。已实测两个场景都归零警告（旧锁升级 / 全新解析）。

  配套的门禁 `pnpm deps:family`（`scripts/check-dep-family.mjs`，挂在 CI 的秒级静态门禁那一档）判四条：全族逐字同一个 specifier、下界不许倒退、**新增成员时下界必须严格抬高**、**lockfile 里这一族只能解析出一个版本**。基线 `scripts/dep-family-baseline.json` 记的是**上一次发布时的家族形态**（成员清单 + 全族 specifier），抬版时随 changeset 一起更新；「它对 0.30.0 那份 `package.json` 判红」这件事由单测固化（`scripts/check-dep-family.test.mjs` 里以 0.29.0 形态为基线的那条），所以自证不会随基线前进而失效。全部判据只读 `package.json` / `pnpm-lock.yaml` / 基线，不装依赖、不联网，因此不占 CI 时间。

  **它拦不到的那一半也写清楚了**：库仓库每次都是全新解析、家族天然同版，所以「带旧锁升级」那条裂法在库自己的 CI 里根本照不出来 —— 复现它需要一把几周前建的 lockfile 作为输入，而仓库里没有这个输入。第四条判据补的是另一类：我们自己的依赖树已经不自洽（精确钉版会让锁里同时躺着两族版本，而前三条静态判据全都看不见）。**刻意没有**用 `pnpm install --strict-peer-dependencies` 来覆盖这一层，两条实测理由记在 `ci.yml` 的注释里：锁是最新时 pnpm 整个跳过解析步骤、连 peer 都不判；而强制解析时它会因为一条与本 issue 无关的既有冲突（`apps/www → intlayer → zod-to-ts` 要 `typescript@"^5 || ^6"`，仓库已是 7.x）变成常红。

  对消费方：正常升级不需要做任何事。**已经装成错配状态的旧环境**（从 0.30.0 升上来的那批）跑一次 `pnpm update "@tiptap/*"` 刷锁即可，只动 lockfile —— 不要为了消警告把 `@tiptap/*` 写进自己的 `package.json` 或 `pnpm.overrides`。定为 `minor` 而不是 `patch` 的理由：抬高下界会收窄消费方能接受的 tiptap 版本范围（有意把 tiptap 按在 3.29.x 的项目会被推着走），这不是纯粹的行为修复。

## 0.30.0

### Minor Changes

- 7e878b4: 清空消费方本轮提的 issue（#175–#183 · #185–#188 · #191–#203）与自查的 #181。

  **新增件**

  - `RichTextEditor`：**值进出是 HTML 片段串**的富文本编辑器（#175）。这不是 `MarkdownEditor` 的皮肤变体，是另一种值契约：存量库里躺的就是 HTML、前台 `v-html` / 小程序 `rich-text` 也直接吃 HTML 时，用「存的时候 md→html、读的时候 html→md」绕不过去 —— `html → md` 有损，`<span style="color">`、`<p style="text-align:center">`、`<table>` 在 markdown 里没有对应表达，运营改一个错别字、一次往返就把攒了几年的排版洗掉。内核复用已在依赖里的 TipTap；工具栏可裁（`toolbar`），而**裁剪同时决定哪些标签能活下来**（不给 `"table"` 就不装表格扩展，存量 `<table>` 会在载入时被 schema 丢掉，这条写进了文档）；图片上传交还消费方（`onUploadImage`），永远不内联 base64；粘贴净化洗掉 `class` / `on*` / `<style>` / `javascript:`，内联 `style` 过属性白名单（保住 color / text-align / font-size 这类真排版）。schema 之外的标签用 `extensions` 自己补。

  - `CellEditor`：**逐格常驻编辑**原语（#195）。与 `EditableTable` 不是一个东西的两种皮肤，是两种交互契约 —— 后者是行级的（点编辑 → 改 → 保存整行），本件是逐格的（永远可编辑、失焦/Enter 即提交这一格）。核对/补录场景里用户是「扫一遍、看到不对的就地改一个字」，任何「先点编辑再点保存」的往返都会把它变成体力活。四条行为红线都在实现里而不是留给消费方：**值没变不提交**（否则「点进去看一眼再点走」会把一整屏空提交打到后端）、**Esc 回滚且紧随其后的 blur 不再提交旧值**、自增高走 CSS `field-sizing-content`（几十个格同时 JS 测高会在滚动时掉帧）、`missing` 态用 muted + 斜体让「空」和「填了空格」一眼可分。`onCommit` 返 Promise 时自带 pending 禁用。表格外壳仍交给 `Table`（配 `cellVerticalAlign="top"` + `meta.whitespace`）。

  **新能力**

  - `Table` 加 `cellSpan`：单元格合并，对标 el-table 的 `:span-method`（#176）。被合掉的格子**不再回调**，所以「与上一行同门店就合并」只需在段首返回整段长度。回调拿到的 `rowIndex` 是渲染顺序、`rows` 与之同序 —— 这正是 el-table 里「开了列排序合并就整片错位」那个坑的解法。与 `virtual` / `renderExpandedRow` 不能同开（跨窗口无落点、明细行会被纵向合并跨过），同开时静默不合并 + dev 告警，而不是画出一张错位的表。
  - `Table` 加 `stickyHeader` + `maxHeight`（#192）、`minWidth`（#193）、`cellVerticalAlign` / `cellWhitespace` 与列 `meta.verticalAlign` / `meta.whitespace`（#194）。`minWidth` 落在 `<table>` **本体**：写进 `className` 的 `min-w-*` 钉的是滚动外壳，容器从此收不窄 → 横滚条永不出现 → 超出视口的列被裁掉且**滚不出来**，而宽窗口下自查不到。垂直对齐与换行是**按列**的一对：一旦某列换行，同一行的短单元格垂直居中就会与长单元格首行对不齐。
  - `SearchForm` 字段词表补 `cascader` 与 `region`（#177）。`region` 的内置区划表约 137KB，因此那一档**按需加载** —— 否则每个用到 SearchForm / ProTable 的列表页都要背上它。
  - `Command` 加 `surface`（`solid` / `glass` / `none`）与 `backdropClassName`（#178）：皮肤类与布局类分家。`none` 是「库不画、我来画」，消费方不必再写一串类去压掉 `bg-surface / border-hairline / shadow-xl`，皮肤升级也不会和覆盖打架。
  - `DialogContent` / `DrawerContent` 加 `backdrop`、`backdropClassName`、`scrollable`、`bodyClassName`、`descriptionClassName`（#185 #188 · #179 评论）。非模态要**两处一起改**：Root 的 `modal={false}` 加 Content 的 `backdrop={false}` —— 只改前者时那层 `fixed inset-0` 即使透明也照样吃掉整屏点击。`scrollable={false}` 让正文变成列向 flex 容器，把确定高度传给 children，于是「左清单 + 右预览各自滚动」不必再拍一个 `h-[58vh]` 去凑「max-h 减标题减 footer」。`descriptionClassName="sr-only"` 给出「只给读屏的说明」。
  - `Field` 加 `required` / `requiredMark`，`useForm` 的 `register()` 顺带按 rules 派生 `required`（#180）。必填此前只活在 rules 里，界面上要先提交一次才知道哪些字段必填，于是每个消费方各造一个 `RequiredLabel` —— 而那种自建星号是 `aria-hidden` 的装饰，读屏用户仍然拿不到必填信息，`aria-required` 也够不着内部控件。现在两边一起给。
  - `Input` / `Textarea` / `SelectTrigger` 加 `size="xs"`（28px 高 / 12px 字，#187）。它与 `variant="cell"` 是两回事：cell 是无边框透明底，xs **仍然有边框** —— 密集数据表里用户正是靠边框判断哪些格子可编辑。
  - `Textarea` 转发 ref（#186）。内部量 `scrollHeight` 的 ref 与消费方的 ref 现在并存，不再二选一；此前消费方传 ref 直接 TS2322，「打开对话框自动聚焦」只能整块退回原生 textarea。
  - `Button` 加 `variant="soft"`（#197）：浅语义底 + 语义文字，权重介于 outline 与 solid 之间。次级工具栏上的**状态化触发器**（筛选芯片、视图开关、时间范围）此前无档可用 —— `outline` + `tone="brand"` 的 compoundVariants 没配 brand，渲染结果与未激活态**完全一致**，激活与否分辨不出来；换 `solid` 则一排 h-7 控件里冒出的实心主色块会盖过页面主操作。同一套 soft 语气色在 `Chip` / `Tag` 上早就有，这是把库内不一致补平。注意它不渲染 `aria-pressed`：真开关仍该用 `Toggle`，soft 只管「本身不 toggle、只显示当前已生效」的触发器。
  - `Checkbox` / `Radio` 加 `size="sm"` 与 `labelClassName`（#199）。**勾号/内点跟着 `size` 一起缩**，这才是此前方盒压不下去的原因 —— 勾号独立写死 14px，盒子一改 16px 就被顶满。`labelClassName` 落到文字 `<span>`（`className` 落在方盒，够不到文字）：消费方实测 21 个站点里 0 个能用原来的 `label` prop，全被硬编码的 `text-sm text-foreground` 卡住。文档同时补上两条隐式关联：自己写 `<label>` 包裹**是成立的**（Root 是 `<span role="checkbox">`，看 DOM 会以为关联不上，但 Base UI 在里面留了视觉隐藏的原生 input），而同时再给 `<label htmlFor>` 会**压过**它、点文字彻底失效。
  - `Slider` 加 `thumbAriaLabel`，并把无障碍名下放到手柄（#200）。Root 渲染的是 `role="group"`，真正被 Tab 聚焦、被读屏播报为滑块的是手柄里那个视觉隐藏的 `<input type="range">` —— 名字挂在 Root 上时，焦点落到滑块只播报「滑块，100」，这是从原生 `<input type=range>` + `<label>` 迁过来的一次实打实的 a11y 回退。**单值滑块是转移而不是复制**：组里只有一个控件时组名没有信息增量，两处同名会被读屏念两遍、也让按名字找控件产生歧义（库内两处测试当场撞上）。range 保留组名，两个手柄用 `thumbAriaLabel` 二元组分别命名，否则听起来是两个一模一样的滑块。
  - `HoverCardContent` 继承 div 原生属性（#201）。卡片虽被 portal 出去，合成事件仍沿 **React 树**冒泡回触发器所在的父元素 —— 挂在整块可点的行/卡里时，「点卡片内容顺手触发整行 onClick」的通行挡法就是在卡片根上 `stopPropagation`，而那正是旧签名传不进去的东西。透传的 `onMouseEnter` / `onMouseLeave` 与内部延时计时器是**合并**而非覆盖，否则指针一移入卡片就会把它关掉。
  - `Card` 加 `divided`（#203）：分隔线是皮肤不是结构，`divided={false}` 一处声明让 `CardHeader` / `CardFooter` 一起不画线，并收掉那条线原本撑着的内边距（只关线会剩一道无来由的留白）。这是 #159「底色属于皮肤，跟着变体走」那条原则延伸到分区 —— 此前 `variant="plain"` 的语义是「外皮由页面自己给」，结果分区仍自作主张画一条 `--color-border` 的线。实现走 Card 上的**直接子选择器**而非 context：Card 至今没有 `"use client"`，为一个布尔值把整张卡拖进 client 边界不划算，限定直接子也让卡里套卡时外层取值不传染给内层。

  **修复**

  - `Radio` / `Checkbox` / `Switch` 渲染 `children`（#183）。此前 `<Radio value="1">审核通过</Radio>` 只渲染出一个光秃秃的圆点：children 既没被解构、又被 Root 上显式的子节点盖掉，而类型这一侧是放行的 —— tsc / guard / 控制台全绿，只有肉眼看截图才发现。`Switch` 顺带补 `label`（此前连这个出口都没有）。
  - `DialogContentProps.title` / `description` 由 `string` 放宽为 `ReactNode`（#179）。运行时本来就直接进 `Dialog.Title` 的 children，此前只是类型把口封死，于是「标题左边一个图标」这种最常见的标题形态写不出来，而 `DrawerContentProps.title` 早就是 `ReactNode` —— 同一份 header 在 Drawer 里能写、换 Dialog 就红。
  - 宽表空数据时空态贴**滚动视口**居中，不再贴表宽居中（#191）。`colSpan` 那格的宽度就是表宽，20+ 列的表里居中点落到视口外，用户看到的是「表头在、中间一片空白」，第一反应是渲染挂了。
  - `MenuContent` / `ContextMenu` 补高度上限与纵向滚动（#198）。此前菜单高度就是所有菜单项之和，项数一多直接长出视口，而浮层是 fixed 的 —— 溢出那截**既点不到、页面也滚不出来**，键盘漫游过去焦点还落在不可见区域。口径从「每个消费方自己记得加」改成库内兜底：`max-h-[min(24rem,var(--available-height))]` 在放得下时不产生任何视觉差异，而这类缺陷只在数据长起来之后才暴露（开发时 3 项、上线后 40 项）。Select / Combobox / TreeSelect 早就是这个写法，这两件是漏网的。
  - `ProTable` 托管模式不再吞掉受控的 `rowSelection` / `onRowSelectionChange`（#202）。判据从「是不是托管模式」改成「消费方有没有接管」，与 `sorting` 同一套约定。旧口径的杀伤力在于它**看起来完全正常** —— 页面上勾得动、表头全选框也会变半选，但消费方的 state 恒为 `{}`，直到提交时拿到空数组才暴露，而 tsc / guard / 控制台全都发现不了。受控却漏传 `onRowSelectionChange` 时补一条 dev 告警（那种情况勾不动，和「组件坏了」长得一模一样）。
  - `RelativeTime` **渲染期不再读系统时钟**（#181 同类）。无 `base` 时首帧改渲染绝对时间，挂载后经 layout effect 在浏览器绘制前换成相对串，肉眼看不到跳变。此前 `new Date()` 写在 `useState` 初值里，SSR / 静态导出下那次渲染发生在**构建时刻** —— 产物里写死着「1 分钟前」，页面几个月后被访问时，JS 挂载前的首屏、爬虫、以及关掉 JS 的读者拿到的就是这句陈旧且无法自证的假话。首帧落绝对时间而不是「以 value 自身为基准渲成『刚刚』」，是因为后者是一句会被当真的错话，而绝对时间只依赖 `value`、任何时刻都成立。`<time>` 上的 `suppressHydrationWarning` 保留，但它现在只兜**消费方传入的 `value` 两端不同**，组件自身不再制造差异。

  - `Scheduler` **渲染期不再读系统时钟**，新增 `now` prop（#181）。此前 `dayjs()` 直接写在渲染体里，而 SSR / 静态导出下服务端那次渲染发生在**构建时刻**、客户端首次渲染发生在**访问时刻** —— 两者跨天就算出不同的「今天」，hydration 当场失败（React #418，整棵树被丢弃重渲染）。现在「此刻」推迟到挂载后取，首帧不画今天高亮与当前时刻线；要确定性（截图回归、按服务端业务时钟）就传 `now`。组件 showcase 与 `/demos/scheduler` 一并改成固定种子周 —— 它们要展示的是「周视图长什么样」，不是「今天几号」。**这个缺陷对 CI 几乎隐形**（构建与浏览器门禁在同一次 run 内、相隔几分钟），对用户却几乎必现（拿到的是上次发布的产物）。同时把「渲染期不得读系统时钟」写进全局 conventions。

  **文档**

  - `Table` / `ProTable` / `EditableTable` 各补一条：**`columns` 必须 memo**（#196）。cell 函数经 `flexRender` 被当作**组件类型**渲染，identity 一变整格卸载重挂。展示表只是白烧性能；格子里有输入框时直接坏功能 —— 受控输入框每敲一个字失焦 + 光标跳末尾，挂了 `onBlur` 提交的还会被重挂时的 blur **误提交半截值**。三个症状都不长得像「columns 没 memo」。

## 0.29.0

### Minor Changes

- d6092e6: 清空消费方本轮提的 14 条 issue（#158–#165 · #167–#172 · #174），并让新的 info 语义色真正落到组件上。

  **新增件**

  - `Label`：独立的表单标签原语，`<label>` + `htmlFor` + 原生属性透传。皮肤取自新导出的 `labelClass`，与 `Field` 的标签段**同一份来源** —— 两处各写一份字面量的话，改字号时只会改到一处，而消费方页面里「Field 出的标签」与「手搓的标签」是并存的，分叉当场可见（#161）。
  - `KbdGroup`：组合键容器，统一间距、可配分隔符（默认 `+`，装饰性、不进无障碍树）、外层 `aria-label` 出口。仍不做 `Meta → ⌘` 符号映射 —— 键名该显示成什么取决于消费方的平台探测（#165）。
  - `MenuCheckboxItem` / `MenuRadioGroup` / `MenuRadioItem` 与 `ContextMenu*` 对应三件：**这是补 a11y 语义，不是补 API**。此前只能用 `Item` + 自画勾，视觉一模一样，但 role 退化成 `menuitem`、没有 `aria-checked`，读屏用户听到的是几个平级动作，听不出这是一组互斥选项、也听不出当前选的是哪个（#170）。

  **新能力**

  - `AlertDialogContent` 加 `body` 与 `icon` 槽。`description` 底层渲染成 `<p>`，块级内容塞进去是非法嵌套、当场 hydration mismatch；`body` 渲染在说明之下、动作区之上，不包 `<p>`（#158）。
  - `ComboboxInput` / `ComboboxTrigger` / `ComboboxChips` 透传原生属性，`ComboboxInput` 加 `prefix` 与 `showChevron`。剩余属性落到**内层 input**（`role="combobox"` 在那里）—— 挂在外壳 `<span>` 上的 `aria-label` / `id` / `onBlur` 是无效的（#160）。
  - `Card` 加 `variant="plain"`，`AccordionPanel` / `CollapsiblePanel` / `PopoverContent` 加 `plain`：内容自带外观时，要的不是改皮肤而是**没有皮肤**。`Card` 的 `bg-surface` 同时从 base 挪进各变体，否则 plain 档怎么写都去不掉底色（#159 #162 #172）。
  - `Field` 加 `orientation="horizontal"`：设置页「左标签右控件」的行式版式，a11y 串联、invalid 传导、error 渲染全部保留。错误行用 `col-span-full` 而非写死的 `col-span-2` —— 消费方换成三列模板时，写死的 2 只会盖住前两列（#161）。
  - `Command` 加 `footer` 插槽（对齐 `ComboboxContent.footer` 的既有口径）。命令面板是模态的，页脚里的控件没有别处可放（#171）。
  - `Prose` 补 `details` / `summary` 排版与嵌套区分，新增 `scrollableTables`。宽表那档里 `th` 不换行是**必需项不是修饰**：只给 `overflow-x-auto` 的话列会被压到 min-content（中文一列一字），内容永远不超出滚动容器，于是根本不滚（#168）。
  - `CodeBlock` 加 `lineNumbers`。行号走 `aria-hidden` + `select-none`（否则框选复制会把行号一起带走）、`sticky left-0` 不被横向滚动带走、列宽按总行数位数算（#169）。
  - `tokenizeCode` 支持 Python（`py` / `python` / `python3`）。此前落到 JS 分支不是「不着色」而是**着错色**：`#` 注释不认、`def` 不着色，而 Python 代码里出现的 `var` / `function` 反被误标成关键字 —— 看得到颜色，所以没人会怀疑它错了（#167）。

  **修复**

  - `Accordion` 把 Base UI Root 的泛型透传下去（默认 `string`）。此前经 `ComponentProps` 擦成 `unknown[]`，受控用法必然 TS2322，且 `value` 那条连 cast 都救不回来（#163）。
  - `Command` 默认高亮首个可用项，加 `autoHighlight`（默认 `true`）。**这是行为变更**：此前「打字 → 回车」什么也不会发生，必须先按一次 `↓`，而这在视觉上完全看不出来。高亮同时改为按 value 跨批次找回 —— 消费方没把 `groups` 用 `useMemo` 包稳时（items 来自请求数据时很常见），不再出现「刚点亮就没了、回车时灵时不灵」（#174）。
  - `PopoverContent` 的 `mt-2` 改为跟随标题/说明：两者都没有时它是浮层顶部一条消不掉的 8px 空白，`className="p-0"` 也救不回来。箭头另开 `arrow` 开关，**没有绑进 `plain`** —— 箭头是浮层与触发器的关系指示，不是内容皮肤，绑在一起是错的耦合（#172）。
  - 缺 `ConfigProvider` 时开发期告警一次。回退策略不变（组件必须能脱离 Provider 渲染），只补可发现性：回退掉的多半是 `aria-label`，英文产品能带着一屏中文读屏标签活过一整轮迁移（#164）。

  **观感变更**：`Alert` / `Banner` / `Callout` / `Toast` / `Notification` / `Modal` / `Result` / `EventStream` 的 `info` 语气，以及 `DiffStat` 的 `renamed`，改吃新的 `--color-info`（青蓝），不再借主色。此前借 primary 是因为库里根本没有 info 语义色 —— 而那正是消费方控诉的「提示条稀释品牌色权重」，库自己也在犯（#173）。

## 0.28.0

### Minor Changes

- 随包发预编译 `.d.ts`：消费方 tsc 内存降到八分之一（#156） <!-- parity-id: prebuilt-dts-types-condition -->

  瑚琏是源码分发，`exports` 直指 `src/index.ts`，包里一个 `.d.ts` 都没有。而 `skipLibCheck` 只跳 `.d.ts`、跳不过 `.tsx`，于是消费方**只用十来个组件**也要把 780 个 `.tsx` 全量拖进类型检查。走子路径也救不了——子路径能收窄模块图，但类型检查跟的是**类型引用图**，组件之间 dogfood 得很彻底（`Field` → Base UI、`ProTable` → `Table`/`SearchForm`/`Pagination`），传递依赖很快就接近全库。原报告实测 typecheck 从 90 秒涨到 2 分 40 秒。

  现在 `exports` 的 `types` 条件指向随包发的 `dist/*.d.ts`，`default` 仍是 `src/`。同一个工程引 12 个组件（根 barrel）、TS 7.0 实测：Files 2242 → 1872、**内存 699 MB → 88 MB**、耗时 1.53 s → 0.27 s，而且这个收益**不随组件用量增长**。Tailwind 的 `@source` 扫描、HMR、「能点进源码看实现」一个都不丢，因为打包器读的仍是源码。

  **顺带解除一条已知边界**：`noUncheckedIndexedAccess` 从此进入承诺矩阵。它此前会让库内约 300 处索引访问在消费方编译里报 TS2532/TS18048（#56）——声明文件里没有表达式，也就没有索引访问。同理，库内源码的未使用 import 之类也不再外溢（见下条 #155）。

  声明产物由 `prepack` 生成、`postpack` 清掉，仓库里不留生成物。CI 两侧都盯：`Emit declarations` 步骤保证 emit 不炸，消费方门禁额外断言「类型**确实**解析到了 `dist/*.d.ts`」——TS 在 `types` 目标缺失时会静默回落到源码，编译照样通过，不断言就看不见退回。

- 表单受控件把根节点原生属性透传出去，`InputOTP` 可接 `Controller`（#157） <!-- parity-id: form-control-native-attrs-passthrough -->

  `InputOTPProps` 此前是封闭接口，`field.onBlur` 无处可传。后果不是「少个功能」而是**静默失效**：react-hook-form 的 `touchedFields` 永不更新，`mode: "onBlur"` / `"onTouched"` 的表单点进点出不触发校验，只有提交时才报错——排查起来极难找。

  这一批按一条口径拉平：纯展示件继承根节点 `HTMLAttributes`，**表单受控件在此之上把 `onBlur` 落到根**，「能不能接 `Controller`」当作表单件的验收项。本轮覆盖 21 个：`InputOTP` / `Rating` / `Segmented` / `SecretField` / `Listbox` / `CheckboxGroup` / `Choicebox(Group)` / `ColorSwatchPicker` / `IconPicker` / `EmojiPicker` / `Transfer` / `ScopeMatrix` / `CodeEditor` / `MarkdownEditor` / `Calendar` / `TimeField` / `Checkbox` / `Switch` / `Toggle` / `NumberField` / `ElasticSlider`。

  两条实现口径写在 `docs/consuming.md` 第 7 节：① 同名异义的 prop 会被 `Omit`（`Rating.color` 是星色、`SecretField.onCopy` 回吐密钥原值、`EmojiPicker.onSelect` 回吐 emoji），以组件语义为准；② `rest` 展开在根节点属性**最前面**，组件自身的 `role` / `aria-*` / 键盘处理赢——那些一旦被顶掉，无障碍语义与键盘导航当场失效。

  `InputOTP` 的 `onBlur` 是**整组**语义：槽位之间跳焦不触发（逐格触发的话，`mode: "onBlur"` 会在用户刚输一位时就开始报错）。另新增 `name`，渲染一个持有完整值的隐藏 input，原生 `<form>` 提交拿到的是整串验证码而不是 N 个单字符字段。

  **未拉平的**：`Cascader` / `TreeSelect` / `CountrySelect` / `RegionCascader` / `DatePicker` 族这些 Popover 包壳的选择器——它们的「根」不是一个 DOM 节点，`id` / `data-*` 该落触发器还是浮层要逐件定，机械展开会静默落错位置。

- `Tabs variant="solid"` 与 `Segmented` 的轨道换用新的凹槽令牌，选中项终于分得开（#152） <!-- parity-id: track-token-segmented-contrast -->

  分段控件的轨道此前用 `--color-surface-hover`，与药丸的 `--color-surface` 在浅色档只差 **3.3% 亮度**（对比约 1.06:1），选中态只靠一条 `shadow-sm` 撑着，标签一多就找不到当前项。暗色档更糟：轨道 `gray-800` 比药丸 `gray-900` 还**亮**，等于把凹槽画在了浮起件上面，elevation 方向是反的。

  新增语义令牌 `--color-track`（见 `@hulianui/tokens` 0.7.0）。它的定义是一条**关系**而不是某个灰阶：恒比 `--color-surface` 沉一档，且亮暗两态都保证浮起的药丸更靠近观察者。`Tabs` 的 `solid` 档与 `Segmented` 已接上，消费方无需改任何代码；想整体调深浅只动这一个变量，不会像改 `--color-surface-hover` 那样波及全库 hover 态。

- `Table` 新增 `stickyScrollbar`：宽表在视口底部常驻横向滚动条（#149 附带） <!-- parity-id: table-sticky-horizontal-scrollbar -->

  宽表比视口高时，真正的横向滚动条落在表格底边、被挤到折叠线以下——想横向拖一下得先把整页滚到表底。开启后在表格外壳里挂一条 `position: sticky; bottom: 0` 的代理滚动条，与真容器双向同步。

  只在**需要**时出现：内容确实横向溢出、且表格底边已在视口之下；滚到表底会自动收起，不会上下并排出两条。与冻结列共存（代理条在表格外）。**`virtual` 开启时本项无效**——那种容器是定高的，横向滚动条一直贴在容器底边。关闭时 DOM 与加这个 prop 之前逐字节一致。

  滚动条外观是**显式画**出来的（`::-webkit-scrollbar` + `scrollbar-width`），不是听凭系统：macOS 默认是 overlay 滚动条，平时完全不可见，那样这条就成了一道空白，与「常驻一条」正好相反。

- `SocialButton` 补 Discord / GitLab，并开出自定义平台的逃生口（#154） <!-- parity-id: social-button-custom-brand-escape-hatch -->

  `provider` 此前是封闭枚举。这类组件最常见的失效方式不是「用一半」而是**整组退回**：一列 4 个登录入口只要有一个不在枚举里，混用就会看出两种形态（内置的自带品牌 logo 与文案，退回 `Button` 的那两个要自己塞 SVG、图标尺寸与间距都对不上），于是索性整组手搓。

  `provider` 现在也接 `SocialBrand` 对象（`icon` / `label` / `brandColor?`），拿到与内置品牌完全一致的皮肤——尺寸、形态、loading、按压、焦点环全共用。不传 `brandColor` 即黑白档，与内置 GitHub/X/Apple 同处方（企业自建 IdP 多半只有单色 logo）。

  枚举只补了 Discord 与 GitLab，因为**补不完也补不了**：simple-icons 已应法务要求下架 Microsoft / LinkedIn / Slack / 飞书等 logo，这些在库里根本无法内置；自建 IdP（Keycloak / Authentik / Okta）更是穷举不完。所以逃生口才是解，补枚举只是锦上添花。

  ⚠️ 组件是 `memo` 的，自定义品牌对象请提到模块作用域——写成 `provider={{ … }}` 内联字面量每次渲染都是新引用，memo 当场失效。

- `Field` 的 Label / Description / Error 三段各开一个 className 出口（#153） <!-- parity-id: field-section-classname-outlets -->

  三段的类名此前是硬编码的。存量页面的字段排版往往整页统一（12px / muted），对不齐就只能整页退回「自己的 `div.row` + `span.label`」，连带丢掉 `Field` 提供的 `aria-describedby` 串联、`invalid` 联动与错误渲染——只因为 label 的字号改不了。

  新增 `labelClassName` / `descriptionClassName` / `errorClassName`，走 `cn`（twMerge），传 `text-xs` 能正确顶掉默认的 `text-sm`。出口只动样式，a11y 关系原样保留。

- 清掉库内未使用的 import，并把这条钉进两侧门禁（#155） <!-- parity-id: unused-imports-and-strict-gates -->

  源码分发下，库里一个未使用的 import 就是每个开 `noUnusedLocals` 的消费方编译里的一条 TS6133/TS6196，而 `skipLibCheck` 救不了。原报告点出 `heading.types.ts` / `text.types.ts` 两处，实际全库有 **37 处**——其中 `prose` / `safe-area` / `streaming-text` 三个 `.types.ts` 同样会外溢到消费方，只是报告者没用到那几个组件。

  `noUnusedLocals` / `noUnusedParameters` 已开在 `packages/ui/tsconfig.json`（库内当场就红，这才是防回归本体），消费方门禁的承诺矩阵里也同步加上。顺带清出两处遗留：`Choicebox` 引了 `pressableClass` 却从未使用（它手写的 `active:scale-[0.99]` 是刻意比通用档更轻），`JsonViewer` 的 `isIndex` 一路传到 `JsonNode` 却从不消费。

- `Input` / `Textarea` 新增 `variant="cell"`：表格里的就地编辑器（#149） <!-- parity-id: input-textarea-cell-variant -->

  中后台有一类页面是「长得像表格的表单」——表头是字段名，单元格本身就是输入框。此前往 `Table` 的 `cell` 里塞瑚琏 `Input`，拿到的是带边框外壳 + 固定行高的独立控件，密集表格当场变成一片框；要做成能看的样子得在调用处覆盖一长串 `border-0 bg-transparent p-0 focus-visible:ring-0 …`，而那正是约定里明令禁止的调用处补丁。

  `variant="cell"` 卸掉整身外壳（无边框 / 透明底 / 零内距 / 不占固定行高），`Textarea` 还把高度交给 CSS `field-sizing: content`，`rows` 下限在该档默认为 `1`。焦点态换成**浅底 + 内嵌下划线**而不是焦点环：焦点环有 2px 环 + 2px offset，在无内距的单元格里会溢出去顶到相邻格；内嵌下划线画在盒内，零布局位移。

  两处调用处补丁尤其难自查，所以别再手写：`focus-visible:ring-0` 清不掉 `ring-offset`（残留一圈底色描边），而默认外壳的固定行高是 `h-10` 不是 padding，`p-0` 覆盖不掉。

- 新增 `LineShadowText` / `InteractiveHoverButton`（#151） <!-- parity-id: line-shadow-text-and-interactive-hover-button -->

  两件都是落地页 / 营销面的缺口。`LineShadowText` 给品牌词加一层斜向的**硬边**投影（不是 `text-shadow` 那种模糊），是文字特效族里最克制的一档：默认不动、无 RAF、纯 CSS，打印页与 `prefers-reduced-motion` 环境都能用；投影层是真 DOM 节点 + `aria-hidden` 而不是 `::after` + `content: attr()`，避免读屏把同一个词念两遍。`InteractiveHoverButton` 是悬停展开的主 CTA：静息「小圆点 + 文案」，悬停或**聚焦**时圆点扩成整块底色并换出箭头。

  展开实现与上游不同：上游把一颗 2px 圆点 `scale(100.8)`，那是按某个按钮宽度反推的魔数，按钮再宽就盖不满、边角露出静息底色，且是静默失败。这里用 `clip-path: circle(150% …)`——百分比按参照框对角线解析，任何宽度都必然铺满。

- 44 个组件、125 个「类型里有、文档表格里查不到」的字段补进文档，并做成 CI 门禁（#150 第三条） <!-- parity-id: component-doc-props-coverage-gate -->

  主要形态是 **item 形状的接口**：`BreadcrumbItem` / `NavMenuItem` / `TabBarItem` / `RouteTabItem` / `ChromaGridItem` 这类通过数组 prop 传进去的东西。根组件的 props 表大多写得全，但「数组里每一项长什么样」是系统性缺的——而这恰恰是消费方最需要查的：根组件的 prop 只告诉你 `items: XxxItem[]`，`XxxItem` 里有什么就没了下文。此前这些形状大多写在散文里（`AnchorItem`：`{ href; title; children? }`），读表的人与 `format="json"` 的工具链都拿不到。

  新门禁 `pnpm docs:check:props` 从 TypeScript AST 取 `Props` / `Item` 结尾导出接口的**自有**成员，与 md 里**所有**表格的首列比对，已接进 CI。判据两侧都复用现成真源而不是正则：`extends` 来的属性不要求逐条列出，限定名（`DialogContent.title`）与「一格写两个同源字段」（`startXOffset / startYOffset`）都认。

- `Tag` 继承 `HTMLAttributes<HTMLSpanElement>`；props 文档口径修正（#148 #150 #147） <!-- parity-id: tag-native-attrs-and-props-doc-visibility -->

  `TagProps` 此前是封闭接口，`title` / `id` / `data-*` / `aria-*` 一个都传不了，而同库的 `Button` / `Card` / `Empty` / `Progress` 都是继承原生属性的。状态标签恰恰最需要 `title` 做 hover 全文——表格里显示「Word」、`title` 是完整 MIME。

  **props 查询现在会一并给出插槽字段**（#150）。`Button.render`、`Upload.label/hint`、`Stat.label/value`、`Avatar.fallback` 这类字段住在文档的 `## Slots` 章节而不是 Props 表，于是照 MCP 工作流传 `sections:["props"]` 的人会得出「Button 没有 render」「Stat 没有 label」的结论——而 `Stat` 那两个还是**必填**的。现在 `format="json"` 的 `props` 数组会把插槽一并列出（各带 `kind:"slot"`），独立的 `slots` 数组照旧保留；markdown 路径同样会带上 `## Slots`。反向不搭：单独要 `slots` / `events` 时不会被塞进 props。

  同一批修正：`Segmented` 的 `label` 一直有文档（在 Slots 表里），#147 报的「props 表漏了」实为上述口径问题，md 无需改动；`Avatar` 的 `size` 文档补齐 `xl` / `2xl` 两档（实现一直有五档，文档只写了三档，而值域不全比漏字段更隐蔽——你以为看到了完整选项，根本不会起疑）。

- `Button` 新增 `size="iconXs"`（20px 方形），补上密集表格行内的微型操作档（#146） <!-- parity-id: button-iconxs-and-segmented-doc -->

  此前最小的图标档是 `iconSm`（32px），塞进 `density="compact"` 的表格行会把行高撑起来。而这个 20px 档一直真实存在——`Table` 的树形展开器与拖拽手柄都手写了同一份 `size-5`，既没收编回 `Button`，也没导出给消费方：于是「别写裸 `<button>`」的建议和「库里没有能用的按钮」形成闭环。

  `Table` 的展开器已改用这一档。拖拽手柄**刻意保留手写**：它禁用时要用 `cursor-not-allowed` 表达「这行不能拖」，而 `Button` 基座带 `disabled:pointer-events-none`，没有指针事件就没有光标变化——改过去要写三条 `disabled:` 把基座顶回来，比手写还长。

  注意 `iconXs` **不与任何文字档等高**（另外三档 `iconSm`/`icon`/`iconLg` 分别等于 `sm`/`md`/`lg` 的高度），跟 `sm` 混排会矮 12px。圆角也刻意是 `rounded`(4px) 而不是 `--radius`(10px)——10px 圆角落在 20px 方块上就是个圆片。

  **文档修正**：`SegmentedItem` 的 props 表补上 `label`（#147）。它是必填的 `ReactNode`，示例里每一段都在传，表里却没有，而同表的 `ariaLabel` 说明还在描述这个不存在的 prop。按 props 表建模（含 `format="json"` 的工具链）会得出「`SegmentedItem` 没有 label」这个直接出错的结论。

- **破坏性**：全库 `text-muted` 改名 `text-muted-foreground`，跟随 `@hulianui/tokens` 的语义反转（#142） <!-- parity-id: muted-rename-and-cjs-tooling -->

  `--color-muted` 现在是弱背景（对齐 shadcn/ui），次要文字色叫 `--color-muted-foreground`。组件内部 2059 处已机改，消费方自己写的 `text-muted` 需要同样改名——它已无对应 token，Tailwind 对未定义颜色不报错也不生成规则，会**静默回退成继承色**（次要说明文字渲染成正文同色）。`npx hulian-check` 有一条 error 规则逐条列出位置。`bg-muted` 不用改。

  顺带修正 BubbleMenu：悬停底的兜底值原本取的是次要文字色（深底 + 深字），语义反转后自动变成正确的浅底。

  **修复**：`@hulianui/ui/vitest-preset` 与 `@hulianui/ui/vite` 补上 CJS 入口（#143）

  没有 `"type": "module"` 的项目（`create-next-app` 的默认形态，也就是绝大多数 Next.js 消费方）加载 `vitest.config.ts` / `vite.config.ts` 时走的是 CJS `require`，而这两个入口此前只有 ESM，于是在**配置加载阶段**就报 `"resolved to an ESM file. ESM file cannot be loaded by require"`，一个用例都跑不到。现在实现落在 `.cjs`、`.js` 是其 ESM 包装，两条路都走得通。

  **修复**：注释里的通配类名炸掉消费方 CSS（#141）

  `button-base.ts` 的一句 JSDoc 举例写了 `[border-radius:var(--hulian-*)]`。Tailwind v4 的扫描器只做文本候选提取、不区分代码与注释，把它当真类名生成了 `border-radius: var(--hulian-*)`——`*` 不是合法的自定义属性名，消费方按文档加 `@source` 后整份样式表解析失败，**全站 500**。已改成非类名形态，并加了 CI 门禁防复发。

## 0.27.0

### Minor Changes

- 清空 issue #109–#139：24 条缺陷修复 + 7 项能力补齐。 <!-- parity-id: issues-109-140-sweep -->

  **破坏性行为变更（各一条，均在同一方向上「改回符合直觉的那个」）**

  - `DesignCanvas` 的滚轮语义与系统惯例、与同库 `Flow` 对齐：**两指滑动平移、捏合缩放**。`wheelBehavior` 默认值从 `"zoom"` 改为 `"pan"`，且 `ctrlKey`（浏览器把触控板捏合合成为 Ctrl+wheel）不再参与「反转」——此前捏合会被反转成平移，是语义倒挂而非取舍。`⌘+滚轮` 不再缩放（macOS 上它没有这个语义）。
  - 四个特效按钮（`ShimmerButton` / `RainbowButton` / `PulsatingButton` / `RippleButton`）从「按内容撑高」改为与 `Button` 同刻度的 `size` 三档（32/40/48px），默认 `md`。此前它们在工具栏里与普通 Button 混排会参差。
  - `IPhone` / `Android` / `Tablet` / `Watch` 的机身高度改为由内屏比例 + 边框反推，不再写死 `aspectRatio`（`Tablet` 显式传 `model` 时仍按机型比例）。渲染尺寸会有小幅变化，换来的是内屏比例恒等于视口比例。

  **新增**

  - `Button`：`tone` 补齐 `success` / `warning` / `neutral`（原本只有 `brand` / `danger`），并给 `solid` 补上独立的 hover 档——此前 `danger` 的 hover 写回自身，等于危险按钮没有悬停反馈。新增 `block` 块级铺满。
  - `Dock`：`activeKey` / `onSelect` 受控选中（与 `NavMenu` / `RouteTabs` 同范式），`DockIcon` 新增 `itemKey` / `active` / `label`。选中项落 `aria-current="page"` 与图标下方指示点；接了 `onSelect` 后 `DockIcon` 渲染为真正的 `<button>`，底座升级为 `nav` 地标。
  - `InspectorPanel`：`density="compact"` 紧凑档；分组 `columns` 多列网格（数值字段标签内联进输入框，并成为**拖拽调值**的抓手）；`InspectorNumberField.inlineLabel` 可单列启用。窄栏（<260px）下枚举字段自动从分段控件降级为下拉。
  - `IssueReporter` 的「在 GitHub 上打开」改用 GitHub mark（`_icons` 新增品牌图标组）——平台图标在这类按钮上承载的是目的地识别，不是装饰。
  - 新增内部真源 `lib/device-metrics`：设备内屏分辨率与边框宽度只声明一次，`PreviewSandbox` 的档位清单从中派生，`watch` 随之获得支持。

  **修复**

  - `ElementSelectionOverlay`：`target` 传普通容器时，点击拦截不再扩散到整个宿主页面。此前宿主上任何位置的点击都被吞掉（按钮点不动、tab 切不了），且 `onClear` 会在用户点属性面板时误触发。
  - 全库 `bg-muted` 误用：`--color-muted` 是次要**文字**色，当背景用时亮色发脏、暗色发白。区域底改用新增的 `--color-subtle`，悬停态改 `--color-surface-hover`。涉及 Kanban 列、ScopeMatrix 桶、QueueLane 泳道、InterceptCard 违反点块、Markdown 表格、CodeDiff、Gantt、Scheduler、Combobox / Select 高亮项等。
  - 深色画布上的文字色：`GooeyNav` 非激活项、`ChromaGrid` 卡面文案此前用跟随页面主题的 token，亮色主题下变成「深字压深底」。这两件现在声明为暗色上下文，用固定白色阶；`ChromaGrid` 另加暗色基底与 `@media (hover: none)` 兜底（无指针设备不再永久停在灰度降级态）。
  - `Segmented` 段补 `min-w-0` + `truncate`：此前段不可压缩，装不下时被上游裁掉，**选项存在但不可见也不可点**。
  - `CodeEditor` 根节点补 `w-full`：作为 flex/grid item 时会塌成约 20 字符宽的窄条。
  - `CardNav` 展开后卡片挤在 60px 条里：顶栏与内容区都是 `absolute`，`height:auto` 算出来恒为 0。
  - `StaggeredMenu` 序号压在菜单名上：两个 `em` 偏移基准不同（48px vs 18px），预留 16.8px 装不下 19.8px。改为兄弟节点 + `gap`。
  - `Notification`：操作按钮改左对齐（这是信息卡不是对话框），关闭按钮 `self-start` 不再随卡片高度飘，`aria-label` 接 locale。
  - `AdminLayout` 折叠后 logo 居中，与下方图标轨共用中轴；缺 `logoCollapsed` 时开发期告警。
  - `Button` base 补 `select-none`（全库按钮受益），`GiftFeed` / `Danmaku` 飘动层同理——连点场景下文字会被浏览器识别成双击选词。
  - `DesignCanvas` 抑制文本选择，`input` / `textarea` / `contenteditable` 留逃生口。
  - `ComponentPicker` 网格内边距不足致覆盖式滚动条压在卡片上；卡片标题与 slug 不再平分宽度。
  - `PreviewSandbox` 设备外框内的白边（内屏比例与视口比例对不上）；设备档位文案接 locale。
  - 新增布局高度 token `--hl-layout-header-h`，`Layout.Header` 与 `AdminLayout` 共用。

## 0.26.0

### Minor Changes

- 65c034f: 修 #97：Button 的图标档不再游离于尺寸刻度之外（**视觉 breaking**）

  `icon` 档过去是 `size-9`（36px），而文字档是 `sm` 32 / `md` 40 / `lg` 48 —— 它与**任何**文字档都不等高，所以 ButtonGroup 拆分按钮（`<Button>保存</Button>` + `<Button size="icon">`）连排时必然露出 4px 台阶。`iconSm` 早已对齐 `sm`，只有 `icon` 是孤例，说明 36px 是历史遗留而非设计意图（`page-header.tsx` 甚至用 `size="sm"` + `className="size-9 px-0"` 手贴出这个高度）。

  - `icon` 改为 `size-10`（40px），对齐默认档 `md`
  - 新增 `iconLg`（`size-12`，48px），对齐 `lg`
  - 至此三条刻度一一对应：`iconSm`/`sm` 32、`icon`/`md` 40、`iconLg`/`lg` 48

  **升级影响**：用了 `size="icon"` 的地方会从 36px 变 40px。实测不存在被撑破的容器（库内与文档站的全部调用点都在自适应高度的容器里）。需要保持 36px 的没有等价档位——请按语境改用 `iconSm`(32) 或 `icon`(40)，不要用 `className` 贴回 `size-9`（那正是这次要消灭的补丁）。

  同批对齐的三处 36px 邻居：

  - `AnimatedThemeToggler` 边长 36 → 40（它总与图标按钮并排在导航栏里，独自停在 36 会让整排错位）
  - `PageHeader` 返回按钮：删掉 `size="sm" className="size-9 px-0"` 的手贴补丁，改用 `size="icon"`
  - `Scheduler` 工具栏：前后翻页按钮 `icon` → `iconSm`，与同排的 `size="sm"` 今天按钮和 `Segmented size="sm"` 一起收在 32px 密集档

  新增一条回归测试锁住「图标档边长 == 同名文字档高度」这个不变量，档位再被改歪会当场红。

- ff1f7a7: 修 #99 / #100：两个取色件补上被 InspectorPanel 逼出来的缺口

  **#100 · ColorPicker 补 `onValueCommitted`**

  过去只有 `onValueChange`，而内部取色面板拖动时**每帧**触发，消费方拿不到「松手了」这个时刻，也没法自己补 —— 防抖只能猜延迟，`pointerup` 在组件内部拿不到句柄。

  新增 `onValueCommitted`（命名对齐 Base UI 的 NumberField / Slider），在取色面板拖动结束、文本框 blur 或回车、格式切换时各触发一次。`pointercancel` **不**触发（被系统打断的手势不算一次确定的提交）；点一下没拖仍触发一次（消费方要的是「一次编辑结束」信号）。`onValueChange` 语义不变，两者可同时用，TSDoc 补了「拖动中每帧触发」的说明。

  顺带修了一个只有接上 commit 事件才会暴露的 bug：`commitMode="commit"` 下父级拖动中不回写 props，而受控 `value` 会把色板**钉死拖不动**。改走 `defaultValue` + `key`（外部值变了才重挂）。

  **#99 · ColorSwatchPicker 色块可读标签**

  `colors` 过去是 `string[]` 且原样当 `aria-label`，主题 token 场景下读屏念的是 `var(--color-primary)`。现在 `colors` 接受 `string | { color, label }` 混合数组（纯增量，`string[]` 是子集，现有调用点零改动），并补了 `title` 悬停提示。

- 34644a1: 修 #98：日期时间族 5 个组件补 `size`（**视觉 breaking**）

  `DatePicker` / `TimePicker` / `DateTimePicker` / `DateRangePicker` / `TimeField` 的触发器高度过去全部硬编码 `h-9`(36px)，且**五个都没有 `size` prop** —— 与 `Input`(40px) 并排就是既有错位，而消费方连打补丁的口子都没有，只能往 `className` 里塞 `h-10`（这又违反「组件缺能力回库补组件」的约定）。

  现在五个统一走 cva，刻度与 `Input` 完全一致（`sm` h-8 / `md` h-10 / `lg` h-12，默认 `md`），触发器内的图标尺寸随档位走。**升级后这五个组件的默认高度从 36px 变成 40px** —— 这正是要修的错位，需要 36px 的没有等价档位，请按语境改用 `size="sm"`(32) 或保持 `md`(40)。

  `DateRangePicker` 面板内那处 `h-9` 是月份网格里包住日按钮的格子，与触发器无关，刻意不动。

  与 #97（Button 的 `icon` 档）同源：库里存在一批游离于 32/40/48 刻度之外的 36px。两条一起清完，36px 这个孤立档就从表单层面消失了。

- 4e3547a: 新增 7 个设计工具族组件（#90–#96），补齐「AI 生成 UI」这类产品要的整条工作台

  消费方在做 AI 设计生成产品时一次报了 7 个缺口。这批全部零依赖自研，没有为它们新增任何 npm 依赖。

  - **DesignCanvas**（data-display/collection）视觉设计画布：无限平移缩放、元素选择框、拖拽移动与八向 resize。受控 `items` 托管几何，`children` 作自绘图层。视口数学复用 `Flow` 已有的几何纯函数，不重写。**与 Flow 的分工写进了文档**：Flow 是节点编排画布，DesignCanvas 是自由排列的设计画布。
  - **ElementSelectionOverlay**（feedback/overlay）指向编辑的基础设施：在容器或**同源** iframe 里 hover 高亮 / 点击选中，回吐组件树路径。路径两层（`data-hulian-path` 标记优先，回退到可被 `querySelector` 反查的结构化选择器），并把可靠度作为字段暴露出去。不往目标文档写任何样式。**跨源 iframe 明确报 `cross-origin` 错误而不是假装接上了。**
  - **InspectorPanel**（forms/advanced）属性检查器：字段 schema 驱动，按 `kind` 派生控件，面板本身不认识任何具体属性；内置 layout / color / typography / border / effects 五套预设 schema。spacing 四联链接锁定、主题 token 色板、`MIXED` 混合值占位、`commitMode` 控制回吐时机。
  - **CodeEditor**（forms/advanced）代码编辑器：textarea + 高亮层叠加，复用 `CodeBlock` 的零依赖着色器（CSS 另带一个有状态的扫描器，所以 `a:hover` 不会被当成属性名）。Tab 缩进 / Shift+Tab 反缩进 / Enter 续缩进 / 成对符号自动闭合与包裹 / 退格删对 / `Cmd+/` 切注释，**每一条都经 `execCommand` 落笔，所以原生 undo 栈不断**。**刻意不引 CodeMirror / Monaco**：本库是源码分发，一个依赖会进所有消费方的模块图。折叠、补全、多光标、minimap 明确不做，边界写进文档。
  - **PreviewSandbox**（layout/container）预览沙箱：iframe 隔离渲染与同文档 React 错误边界双模式共用一副壳，错误对象同形状。切设备只改容器盒子，**iframe 节点与文档都不重建**，预览内的状态不丢。默认 `sandbox="allow-scripts"` 且**刻意不给 `allow-same-origin`**（两个一起给等于没有沙箱），因此错误转发走 postMessage；需要读内部 DOM 时显式传导出的同源常量。**不做代码执行引擎**：`code` 的语义是「已经可直接送进 iframe 的 HTML 文档串」。
  - **ComponentPicker**（data-display/collection）组件库浏览器：分类树 + 模糊搜索 + 结果网格 + 详情面板。自研打分器（slug 命中远重于描述命中），**不引 fuse.js**。目录由消费方喂进来，另导出 `parseComponentCatalog` 纯函数把 `llms-full.txt` 解析成条目 —— 组件自己不发网络请求、不假设文件存在。
  - **IssueReporter**（forms/advanced）GitHub issue 草稿器：表单收集 → 模板纯函数拼 Markdown → 回吐结构化草稿 + 生成预填链接。**链接超长自动降级为复制 Markdown**（判据量整条 URL 而不只是 body —— 中文百分号编码后 1 字 = 9 字符，只量 body 会在长标题时判漏）。不调 API、不持 token。

  七个组件的内置文案都接了 `ConfigProvider` 的 locale SSOT，同时保留各自的 `labels` / `text` prop 作为覆盖。

### Patch Changes

- 899ff6d: AI 分发产物补上机器可读的 props 真源，并修掉三处让消费方必须自己写解析器的坑（#102 #103 #104 #105）

  瑚琏把 AI 消费当一等公民，但结构化程度此前停在 markdown：`registry.json` 有 name / description / categories / exports / types，**唯独没有 props**。想做「受约束生成」（让模型只能输出白名单组件与合法 props）的消费方只能去解析文档表格，于是同一批坑每家踩一遍。

  **新产物 `llms-props.json`**（383 个组件 / 3038 条 props）：

  ```jsonc
  {
    "version": "…",
    "typeAliases": { "StackDirection": ["row", "column"], … },   // 143 条字面量联合别名
    "exportIndex": { "IPhone": "iphone", "BarChart": "chart", … }, // 796 个导出名 → 组件
    "components": [{ "slug": "button", "import": "…", "exports": [...],
                     "props": [{ "name": "size", "kind": "enum",
                                 "values": ["sm","md","lg","icon","iconSm","iconLg"],
                                 "valueType": "string", "default": "\"md\"", … }] }]
  }
  ```

  `kind` 覆盖 enum / union / boolean / number / string / node / function / array，`valueType` 区分 `level={1}` 与 `level="1"`，混合联合（`StackDirection | ResponsiveDirection`）也照样给出 `"row"` / `"column"` —— 「还有别的形态能传」不该让两个已知取值一起消失。

  同时修掉的三条：

  - **#102 转义竖线**：类型列的联合分隔符在文档里有三种写法（全角 `｜` 72 篇、半角、GFM 转义 `\|` 404 篇），按 `line.split("|")` 裸切会整行串列，枚举只剩第一个取值、默认值和说明全错。AI 产物（`llms-full.txt` / `d/<slug>.md`）的 Props / Events / Slots 表现在统一重写成 GFM 转义形。**英文产物无法改用全角**（那道门禁不许出现 CJK），所以「统一成 `｜`」这条路走不通 —— 真正的答案是上面那份 JSON，markdown 只保证自己合法且一致。
  - **#103 别名不展开**：类型列写 `StackDirection` 而文档里没有任何地方给出它的取值，AI 只能猜 `direction="horizontal"` 然后**静默不生效**（不报错，只是版式不对，比报错更难查）。现在用编译器 AST 扫 `*.types.ts` 抽出字面量联合，在产物里就地展开成 `"row" | "column" | ResponsiveDirection`。非字面量别名（对象型的 `ResponsiveDirection`）保持原样。
  - **#104 标题 ≠ 导出名**：`# iPhone`（真实导出 `IPhone`）、`# Chart`（真实导出 `AreaChart` / `BarChart` / …）、`# Resizable`（`ResizablePanelGroup` / …）。产物里每个组件标题下补一行以 barrel 为真源的 `**导出**`，消费方不必再去解析 `## 导入` 代码块反查。

  `llms.txt` 里加了一句把受约束生成的消费方直接指向 JSON，别再解析表格。

- 4771326: 修 #89：45 个组件补上 `memo`，avoidable-render 的盲区一次清干净

  `avoidable-render` 是运行时性能门禁里唯一的绝对阈值规则（>0 即 error），但 CI 只扫「本次改动波及的场景」，定时那一支只跑 4 个 React 18 兼容场景 —— 所以**一个组件只要没人碰过，它的违规就永远不会被发现**，等某天顺手改到它（哪怕只是换 showcase 里一张图）CI 才突然红，看起来像是本次改动引入的。

  首次全量扫描（373 runs）一次揪出 **45 个组件**，全部按 `Button` / `Checkbox` / `Chip` 的既有处方修复（`XxxImpl` + `memo(XxxImpl)`，两处 `displayName`），并各配一条 Profiler 回归测试 —— 去掉 `memo` 必须当场红。

  涉及组件：AgentPlan、Alert、Annotation、Avatar、AwardBadge、Breadcrumb、ChatMessage、Citation、CodeBlock（连带 HighlightedCode）、ColorField、CreditCard、DeployStatus、Descriptions、DiffStat、Dossier、Dot、EventStream、FileTree、Funnel、GitCommit、Heatmap、IconPicker、InputOTP、JsonViewer、Kbd、Link、LivePlayer、LiveProductCard、Meter、NumberField、Rating、ScoreRing、SecretField、Skeleton、Slider、SocialButton、Snippet、Stat、Statistic、StatusDot、Steps、Switch、Tag、TimeField、Timeline。

  对外 API 零变化：导出名、类型、compound 子件（`Statistic.Countdown`）与所有具名纯函数导出全部原样。`Funnel` 是泛型组件，用 `memo(FunnelImpl) as unknown as typeof FunnelImpl` 保住泛型签名。

  三条实施中确认的事实，写在这里免得下次重新踩：

  - **CodeBlock 修了两层**。根 `memo` 只挡父级更新；复制按钮的 `copied` state 走自身路径挡不住，每点一次就把整段代码重新分词并重建全部 `<span>`。所以 `HighlightedCode` 也 memo。
  - **FileTree 是 memo 根而不是 memo 行**。行组件收的 `toggle` 是每轮新建的箭头函数、`expandedSet` 在受控/搜索态是每轮新建的 Set，浅比较必然失败 —— memo 行是纯亏；memo 根反而把整棵子树一起跳过。
  - **finding 里的计数不可跨组件比较**。门禁只统计 `event.name === 组件名` 的 fiber，子组件永远不进这条计数；而只有 `controls: []` 的组件其 stress 步骤 id 才叫 `stress:stable-parent-update`，会被一并收进来。所以「42」和「2」不代表严重程度差十倍，只代表该组件有没有可控 prop。

  复验时又清掉 5 条（本批新组件 IssueReporter / InspectorPanel / ComponentPicker，以及首轮未命中的 Empty / Legend）。

  **又两轮全量复跑各逮到一批漏网的**：第一轮 `Brand` / `ScopeMatrix` / `Stepper`，第二轮 `Heading` / `Text` / `GridPattern` —— 六个都压根没上过 `memo`，按同一处方补齐并各配护栏。`Heading` / `Text` 是泛型多态件，沿用 `Funnel` 的 `as unknown as typeof XxxImpl` 断言保住 `as` 多态下的推导。

  它们没在首轮 45 条里出现，是因为**这条规则本身有抖动**。三条实测结论，都写在这里免得下次重新怀疑自己：

  - 同一份代码连跑四次拿到 **3 / 1 / 0 / 1** 条 finding。它统计的是 React 给出的「本次提交里 props/state/hooks 全无变化」的渲染，而这个判定会随调度与负载漂移。
  - 两次全量扫描给出的是**两组几乎不重叠**的组件（第一次 Brand/Kbd/ScopeMatrix/Stepper，第二次 Dossier/GridPattern/Heading/Kbd/Text）—— 每轮只是从池子里随机抽中几个。
  - **对已正确 memo 的组件也会误报**：`Kbd` 与 `Dossier` 都有 `memo`（且护栏测试与负向扫荡都证明它生效），仍被判出 2–3 条。

  配套的事实是：全库 380 个组件里 **306 个本来就没有 `memo`**（只有叶子型、props 全稳定原语的那类才配）。所以「一次全量扫描 0 findings」既不可达也不该当作发版判据；有意义的判据是**逐条看被点名的组件有没有 memo** —— 没有就补（本轮补了 6 个），有就是误报。

  CI 里这条只在定时触发跑全量（PR/push 只扫改动波及场景），所以它不阻断发版；但定时那一支会间歇性变红，需要单独决定是调规则还是调阈值。

  其中 **IssueReporter 与 InspectorPanel 的根因不在组件上**：它们 showcase 的第一个示例往组件传了内联箭头函数（`onSubmit={(draft) => …}` / `onChange={(path, value) => …}`），每轮渲染都是新引用，`memo` 从原理上就 bail 不掉。把回调提到模块级 / 包 `useCallback` 后归零。**任何组件的 showcase 首例只要传内联箭头，这条规则就会报**——它量的是 fixture 的写法，不是组件的质量。

  同时把盲区本身堵上：CI 的定时触发新增一条 `Weekly structural sweep`，跑全量 inventory 而不只是 4 个兼容场景。

  护栏测试统一走 `packages/ui/test/memo-guard.tsx` 的 `expectMemoSkipsSubtree`，判据分两层（#106）：

  1. **结构断言**（不依赖时间）：被测元素的类型必须真是 `memo` 包出来的 —— `memo` 被误删时确定性变红；
  2. **行为断言**：分母不再用 React 的 `baseDuration`（那是 memo bail 之后就不再更新的**冷**挂载估算，比值会随「这条测试在文件里排第几」漂移），改成同一条测试现场测出来的「被迫重渲一次要多久」——给被测元素补一个每轮都变的 `data-memo-probe`，浅比较必然失配。于是 memo 生效时比值实测 0.01–0.19、memo 失效时 ≈1.0，两簇之间隔着约 5 倍，阈值 0.5 上下各留 2 倍以上，不必再为每个组件各自拍系数。

  全库 64 个护栏文件（含原先 6 处各写各的内联判据）现已统一到这一套。全局负向扫荡（把 `React.memo` 换成恒等函数）**64/64 文件、77/77 条断言变红，零假绿**，且失败的全是护栏用例、无误伤。

- 899ff6d: 修设计工具族四个组件的英文缺口与静态导出阻断（#91 #92 #96 的收尾）

  这批问题都是「跑一遍完整门禁才会暴露」的类型，本轮补跑构建与浏览器门禁时一次浮出来：

  **InspectorPanel / IssueReporter 的内置预设没接语言**

  - `inspectorSections()` 返回的五类预设 schema 里，51 条字段标签与枚举选项是硬编码中文（`布局` / `内边距` / `起` / `中` / `末`…）。不传 `sections` 时面板渲染的就是这套预设 —— 英文消费方拿到的是一屏中文标签。
  - `BUILTIN_ISSUE_TEMPLATES` 的三套模板同理：字段标签与 `toMarkdown` 产出的章节标题（`## 问题描述` / `## 环境`）全是中文，而这些字符串会**进到提交给 GitHub 的 issue 正文里**。

  两者的文案都收进 `config/locale.ts` 的 locale SSOT（`inspectorPanel.presets` / `issueReporter.templates`），组件按当前 `ConfigProvider` 语言取用。新增 `buildInspectorSections(text)` 与 `buildIssueTemplates(text)` 两个纯函数供直接调用；`layoutFields` / `colorFields` / `typographyFields` / `borderFields` / `effectsFields` / `BUILTIN_ISSUE_TEMPLATES` 这些既有具名导出保留为中文默认形态，老代码行为不变。`inspectorSections(categories, text?)` 的第二参可选，不传仍是中文。

  英文站上这两页此前一共渲染出 195 处中文残留（`docs:i18n:output` 门禁计数），现在归零。

  **PreviewSandbox 的示例会打断静态导出**

  「同文档模式」示例为了演示错误边界，子组件在渲染期直接 `throw`。文档站是 `output: "export"`，每页都要在构建期预渲染一次，而**错误边界只在客户端接得住** —— 于是整页 `/components/preview-sandbox` 导出失败，构建直接中断。单测与真实浏览器都看不出来，因为那两边都有边界兜着。

  改成点按钮才抛（iframe 模式那条演示同理）：加载时先渲染正常子树，点一下才进错误态。顺带解决第二个问题 —— 自动抛错时 React 仍会把它上报给 window，英文 showcase 的浏览器门禁按 `pageerror` 判失败（一次正常的页面加载不该甩出未捕获错误；Playwright 还会把 iframe 内的错误算到宿主页头上）。

  新增守卫 `src/showcase/ssr-safety.test.tsx`：把全部 380 个 showcase 的 examples/states 过一遍 `renderToStaticMarkup`，任何一处在服务端渲染时抛错都当场红。把「构建十分钟后才发现整页导不出来」提前到秒级。

  **顺带**：`stepper.tsx` 开头重复了两行 `"use client"`，清掉一行。

  **英文目录缺 7 条**：`apps/www/i18n/component-meta.en.ts` 里没有这批新组件（DesignCanvas / ElementSelectionOverlay / InspectorPanel / CodeEditor / PreviewSandbox / ComponentPicker / IssueReporter）的记录，英文站的组件目录与站内搜索都索引不到它们。补齐后英文目录从 371 条回到与中文一致的 378 条。

- 899ff6d: 修 #108：Meter 的数值文案不再把原始 `value` 当百分比

  指示条宽度一直是按 `(value - min) / (max - min)` 算的（对的），但 `showValue` 印出来的文字和 `aria-valuetext` 走的是 Base UI 的默认实现 —— 那是**原始 value 直接拼 `%`**。于是 `max ≠ 100` 时，同一个组件里的条和字互相矛盾：

  ```tsx
  <Meter value={1041} max={1324} label="已挂教材章节" showValue />
  // 条形 78.6%，屏幕上却印着「1,041%」，aria-valuetext="1041%"
  ```

  `max` 存在的意义恰恰是「不是 100 分制」，所以 `showValue` 此前只在 `max === 100` 时是对的。`aria-valuetext` 尤其严重：`MeterProps` 不透传原生属性，可见文字还能靠自己算好塞进 `label` 规避，读屏念的那句消费方**没有任何办法修正**。

  - 文案改由组件统一算：归一化到 0–100 后渲染，与指示条同口径，最多保留一位小数（`1041/1324` → `78.6%`，`50/200` → `25%`）
  - 通过 `getAriaValueText` 让 `aria-valuetext` 用同一句 —— 可见与可听不允许有两套说法
  - `aria-valuenow` / `aria-valuemin` / `aria-valuemax` 仍如实上报原始值，不受影响
  - 越界值只在文案上夹到 0–100%，`aria-valuenow` 照实报（越界该在数据侧解决，组件不替你掩盖）
  - `max === min` 不再产生 `NaN`

  新增 `formatValue`：

  ```tsx
  <Meter
    value={1041}
    max={1324}
    label="已挂教材章节"
    showValue
    formatValue={({ value, max }) => `${value} / ${max} 道题`}
  />
  ```

  返回的字符串同时驱动可见文字与 `aria-valuetext`，两者结构上不可能不一致。`percent` 已归一并夹到 0–100（未取整）一并给到。

  文档补了三条此前只能靠读源码才知道的事实：`label` 是给 `role="meter"` 挂无障碍名的**唯一**途径（自绘标题不会被 `aria-labelledby` 关联上）；Base UI 的 Root 末尾固定塞一个 `role="presentation"` 的视觉隐藏 `<span>x</span>`，按整树 `textContent` 断言时会撞上；越界值的处理口径。showcase 补了 `formatValue` 的例子 —— 顺带说明，原有那条「自定义量程」示例的描述写的就是「数值按区间换算占比」，只是组件当时并没有这么做。

- 899ff6d: 修 #107：可选 prop 收到 `null` 不再抛 TypeError

  JS 的解构默认值只在值为 `undefined` 时生效，`null` 会原样落进函数体。于是 `<Stack direction={null}>` 直接崩在 `directionClass`（`typeof null === "object"`，null 掉进了响应式分支）：

  ```
  TypeError: Cannot read properties of null (reading 'base')
  ```

  这不是「调用方别传 null」就能算了的事。瑚琏把 AI 消费当一等公民，**任何由 LLM 产出结构再动态渲染的消费方都会遇到模型把「不设这个 prop」写成 `"direction": null`** —— 那是 JSON 里最自然的写法。报告者的 DSL 生成平台就是这么整棵子树被 ErrorBoundary 吃掉的。

  全库扫了同一个缺陷类，19 个组件的 22 个 prop 全部补上回落：

  - **响应式 / 对象形态**：`Stack.direction`、`Grid.cols`、`Tree.virtual` —— 这三个是 `typeof x === "object"` 分支判断的直接受害者
  - **数组形态**：WorldMap(`dots`/`points`)、BeianFooter(`icp`)、FlyingPosters(`items`)、ScrollVelocity(`texts`)、BounceCards(`images`)、Folder(`items`)、Cascader(`defaultValue`)、Listbox(`defaultSelectedKeys`/`disabledKeys`)、Transfer(`defaultTargetKeys`)、Scheduler(`resources`)、InfiniteMenu(`items`)、FallingText(`highlightWords`)、VoiceRecord(`levels`)、StaggeredMenu(`items`/`socialItems`)、GridMotion(`items`)、ScopeMatrix(`suggestions`)、Tree(三个 `defaultXxxKeys`)

  每个都配了一条回归测试：传 `null` 不抛错，且与「完全不传这个 prop」表现一致。用改动前的代码跑这批测试，会精确复现 issue 里那条 `Cannot read properties of null (reading 'base')`。

  **本轮的边界**：只消灭崩溃。布尔与字符串默认值（`selectable = true`、`variant = "solid"` 这类，全库 430+ 处）收到 `null` 时仍然退化成 falsy 值而不是回落默认值 —— 那不会崩，只是行为与「不传」不同。要不要连这批一起归一是另一个量级的决策，没有夹带在这次里。消费方若从 LLM 输出直接构造 props，稳妥做法仍是在校验层丢弃值为 `null` 的键。

## 0.25.2

### Patch Changes

- `Chip` 在父级稳定更新时不再重算子树。 <!-- parity-id: memo-chip -->

  Chip 常成组出现（筛选条、标签列表、令牌输入），一个列表页十几个是常态。它此前是普通函数组件，父级每渲染一次，整排 Chip 就跟着重算一遍 cva 配方与 `cn` 合并 —— 而这类调用点传的几乎全是原语 props（`tone` / `variant` / 文本 children），引用从没变过，React 却无法自己 bailout。

  现在 `Chip` 与 `Button` / `Checkbox` 同处方，包一层 `memo`。运行时性能门禁（Hulian Scan）在 `chip/basic` 场景实测 `avoidable-render` 5 → 0；`chip.test.tsx` 新增一条 Profiler 回归测试锁住语义（去掉 memo 即红）。

## 0.25.1

### Patch Changes

- 6fdcfe1: 组件与 showcase 里的外链素材图全部换成程序化生成的 data-URI SVG，并补上门禁。

  `DecayCard` 的 `image` **默认 prop** 曾是 `https://picsum.photos/...` —— 消费方 `<DecayCard />` 什么都不传就会打一次外网请求，断网 / 内网 / 被墙即碎图。同类外链还散落在 ImageViewer / InfiniteMenu / FlowingMenu / Upload / Table / Chip 的 showcase 里，共 13 处。demos 那边早有「资源全本地化，零外链」的铁律并由 `demos:coverage` 强制，但那条门禁管不到 `packages/ui`；CircularGallery 当初单独修过，没人扫同域。

  新增 `lib/demo-image.ts` 的 `demoImage(seed, w, h)`：确定性哈希 → 渐变 SVG data-URI，零网络请求，SSR 与 hydration 取到同一张图。新增 `scripts/no-remote-assets.test.mjs` 守住，命中已知图床即失败 —— 它上线当场又逮出两处 `pravatar.cc` 头像。

  另修 `ImageViewer` 的示例：此前 render 返回的是一个 `<span>` 假按钮加 `open={false}` 的查看器，**点不开、图一张也看不到**，而 code 展示的却是可交互写法（违反 `code` 与 `render` 一一对应）。现在接上文件里本来就写好、却从没被用上的 `Demo` 组件。

- 6fdcfe1: `ScrollReveal` 落在内部滚动容器里不再失效。

  `useScroll({ target })` 默认监听 window 滚动，组件一旦被放进内部滚动区（文档站的 `<main class="overflow-auto">`、画廊预览框、抽屉、弹层），容器滚动不触发 window scroll，进度**永远停在 0** —— 而 0 进度正是「`baseOpacity` + 模糊」的初始态，整段文字近乎隐形，比不动更糟。文档站本身就是这种布局，等于所有看文档的人看到的都是失效状态。

  现在自动探测最近的可滚动祖先，也可用新增的 `scrollContainerRef` 显式指定；既无可滚祖先、页面也不可滚时降级为 in-view 入场，保证文字总能读到。这套逻辑 `ScrollFloat` 早已实现（注释里写着「修复画廊卡 0 进度坑」），这次抽成共享的 `useScrollContext` 两件共用，避免第三个组件再踩。

- 6fdcfe1: 修 [#88](https://github.com/hulianui/hulian/issues/88)：`$…$` **段内**的填空槽不再让整段标红。

  0.25.0 只处理了段外的 `____`，段内的原样喂给 KaTeX，触发 `Expected group after '_'` 后整条题面标红。而 `math.md` 写的是「分隔符内外都认」—— 文档举的例子恰好是段外那种，实现与承诺不符，测试也只覆盖了段外。消费方 17 份试卷制品里有 21 处填空槽落在段内（`$\overrightarrow{AC}=___$`、`$E(X)=___$`、`$\theta=_______$` …），是常规内容不是脏数据；0.24.0 的 MathText 对填空槽本来是有支持的，**这属于升级带来的回退**。

  段内改用 `\rule` 替换而不是把段切开：切开会把 `\frac{___}{2}` 劈成 `\frac{` 与 `}{2}` 两个非法残片、两边都标红。替换保住公式结构，填空落在分数分子、根号里都成立。

  **两处实现不同，无障碍行为有差异，已写进文档**：段外是真 DOM 空位（带 `aria-label`，读屏读「填空」），段内由 KaTeX 排（挂不上 aria，读屏读 MathML）。需要读屏念出「填空」就把填空槽写在 `$` 外面。

## 0.25.0

### Minor Changes

- 4b7c80f: **破坏性变更：MathText 退役，QuestionCard 迁到 `@hulianui/ui/math`。**

  MathText 用 CSS 拼行内数学版式（`inline-flex` 叠分数、`border-t` 当根号横线），排出来的东西是错的：`√` 是定高字符而横线是兄弟盒的 border，被开方数一含上标（`\sqrt{a^{2}+b^{2}}`）横线就接不上根号、末尾指数顶到线外；弧与帽子不跟随内容宽度，中文教材里跨 AB 的弧被排成 A 头上一顶帽子。这是 CSS 拼贴的固有极限，修一处还有下一处。它当初的卖点「零依赖换不撑乱中文行高」实测在 KaTeX 下同样成立 —— 那个差异一直是假的。

  数学渲染统一走 KaTeX 驱动的 `Formula`。

  迁移：

  | 原来                                          | 现在                                                      |
  | --------------------------------------------- | --------------------------------------------------------- |
  | `import { MathText } from "@hulianui/ui"`     | `import { Formula } from "@hulianui/ui/math"`             |
  | `import { QuestionCard } from "@hulianui/ui"` | `import { QuestionCard } from "@hulianui/ui/math"`        |
  | `<MathText>{stem}</MathText>`                 | `<Formula>{stem}</Formula>`                               |
  | `mathToPlain(src)`                            | 同名同义，改从 `@hulianui/ui/math` 引                     |
  | `parseMath` / `parseMathDocument`             | 不再导出（排版已由 KaTeX 接管）                           |
  | `delimiters={true}`                           | 不需要：`mixed` 默认认 `$`，没有 `$` 时自动退到裸记号切分 |
  | `scriptScale`                                 | 移除（上下标尺寸由 TeX 排版规则决定）                     |

  QuestionCard 换 subpath 是因为它的题干/选项内部就是 Formula，留在主 barrel 会把 KaTeX 拖进每一个 `@hulianui/ui` 消费者的包。主入口仍然一分 KaTeX 体积都不付。

  Formula 为接管题库场景补了两项能力：

  - **裸记号回退** —— 整串没有成对分隔符时自动切分出 `\frac{3}{8}`、`x^{2}`、`\angle ABC` 交给 KaTeX，其余按文本输出。PDF/Word/OCR 直出的题面不必先包 `$` 才能排。判据是「没有 `\` / `^` / `_` 就不是公式」，所以 `P(2,3)`、选项标号 `A.` 一律留作文本。新增纯函数 `splitBareMath` / `hasBareMath`。
  - **填空槽** —— `____` 渲染成可书写的空位（新 prop `blankWidth`，默认 2.5em），分隔符内外都认，读屏读到的是「填空」而不是一串下划线。

  视觉上有两处变化，都是改对了而非回归：变量按 TeX 规矩显示为斜体；公式比周围正文约大 1.21 倍。

### Patch Changes

- 4b7c80f: 修正英文站上的一批机翻错译，并给三处门禁补上真正的判据。

  **英文文案**（23 条，逐条核实过消费它的组件语境）：`分数` 曾译成 Score —— 而用它的只有 math 与 question-card 两处数学语境，正确译法是 Fraction；`工号` 曾是 Job number（应为 Employee ID）；`参考人数` 被理解成「参考编号」译作 Reference number（应为 Examinees）；`电量` 译成功率 Power（应为 Battery）；`等级带` 直译成 Level belt（应为 Grade bands）；diff-stat 的 `新增行 / 删除行` 是代码行却译成表格 row；badge 的 `纯点`、divider 的 `纯分隔线`、color-field 的 `无色块` 都是字面直译；heading 的六个层级原本混用三种译法（First level title / Level 3 heading / Sixth level title），统一成 Heading level N。

  **门禁**：

  - 英文词表的 `files` 块此前不受「非空 / 无 CJK / 保留占位符」那条质量断言覆盖（它只遍历 `exact`），而 per-file 覆盖正是「同一个中文在不同组件里要不同译法」的唯一出路，等于把这批译文放在质检之外。扩大覆盖后立刻抓到一条丢失 `PDF/Word/OCR` 标识符的译文。
  - picker 的子树跳过测试用的是**挂钟时间**阈值（`< max(0.5ms, base * 0.1)`）。memo 命中时实测 0.004–0.008ms、baseDuration 1.3–10ms，余量上百倍仍偶发翻红 —— 并发跑测试时一次调度延迟就是毫秒级。改成结构断言（组件确实被 memo 包着）+ 多次采样取最小值，对负载免疫。
  - `advisories` 条数曾以绝对值写死在测试里，任何一次组件增删都会打翻它。改成按组件文档数的比例下限，守的是「提取链路没断」而不是某个具体数字。

  另外 unit 测试 timeout 从默认 5s 放宽到 15s（最慢的用例单跑 1.4s，并发下涨到 5.4s 就撞线），并新增 `pnpm readme:sync` 一键同步 README 里的组件数 / demo 数 —— 此前只有校验没有修复入口，增删组件要手改 5 处。

## 0.24.0

### Minor Changes

- 2764188: 新增 Formula（`@hulianui/ui/math`）：KaTeX 驱动的二维数学排版；MathText 补 `delimiters` 认 `$…$` 边界 <!-- parity-id: katex-formula-subpath -->

  **新组件 Formula，走独立 subpath** — [#87](https://github.com/hulianui/hulian/issues/87)

  MathText 刻意划了零依赖边界：`\begin{cases}` 被拍平成一行、`\\` 变分号、`\left…\right` 丢命令留定高括号，文档写着「请自行接 KaTeX」。问题是这句话意味着每个做题库/教辅的下游各接一遍：各写一套分隔符切分、各配一份 KaTeX CSS、各踩一遍 SSR 的坑。消费方实测 1324 道入库题里 `\begin{...}` 环境 23 处，其中 `cases` 占 78% —— 分段函数是高中函数题的主力题型，不是长尾，而拍平后的 `f(x)=x, x<0；-x, x≥0` 已经读不出「这是分段定义」，题干读不懂题就废了。

  ```tsx
  import { Formula } from "@hulianui/ui/math";

  <Formula>
    {"$$f(x)=\\begin{cases} -x^{2}-2ax-a, & x<0 \\\\ e^{x}+\\ln(x+1), & x \\geq 0 \\end{cases}$$"}
  </Formula>;
  ```

  走 subpath 而不是进主 barrel，是因为 KaTeX 要 86KB gzip 的 JS（体积门禁实测）外加样式表与字体：**MathText 的消费者不该为用不上的能力买单**，而需要重型排版的页面本来就愿意付这个体积。样式由组件自己 `import`，消费方无需在入口引 CSS；组件没有 `"use client"`，`katex.renderToString` 是确定性纯函数，可直接用在 RSC 里。

  配套 `splitMathSegments`（切段，Word/OMML 导出链路要的就是它）与 `formulaToPlain`（可检索朴素文本）。坏数据分两档显示：认不出的控制序列就地标红、原样露出且不影响周围排版；整体解析失败则红色显示整条原文。

  **MathText 新增 `delimiters`**

  认 `$…$` / `$$…$$` / `\(…\)` / `\[…\]`，开了之后**只有分隔符内按数学解析，外面一律按纯文本原样输出**。

  这条修的是「渲染层反向污染数据 SSOT」：渲染层不认 `$`，上游就只能在入库时把它剥掉，而剥 `$` 是有损的 —— `$\{a_n\}$` 剥完成了 `{a_n}`，集合还是 LaTeX 分组再也分不出来；喂给 LLM 时公式与中文粘成一片；要做 Word 导出时切不出公式段就无从转换。边界是必须显式携带的信息，不该由渲染层猜、更不该逼上游删掉。

  默认 `false`，存量零改动 —— 因为开了之后 `售价 $100 起，成本 $80` 里的两个 `$` 会被当成一对分隔符，正文里有货币金额就别开。整串没有成对分隔符时自动回退到存量行为，半迁移的题库不会整题露出 `\frac`。`mathToPlain` 同步接受 `{ delimiters }`，检索口径必须与渲染传同一个值。

## 0.23.0

### Minor Changes

- RadarChart 半径轴可关；修 Banner 长文案撑破容器、SearchForm 窄屏挤成一团、MathText 关系符间距与 `^\circ` 不解析 <!-- parity-id: radar-radius-axis-and-mobile-fixes -->

  **RadarChart 新增 `radiusAxis`** — [#86](https://github.com/hulianui/hulian/issues/86)

  半径轴的刻度数字此前无条件渲染、`className` 够不到，消费方关不掉。它画在**数据区里而不是外面**：刻度锚点沿一条水平半径从雷达盘中心排到边缘，每个数字还被 recharts 旋转 90° 竖排。序列一多、数据填得满，前几个刻度就整个落进数据多边形内部，既压住图形又难读。

  echarts 的 radar 里 `axisLabel.show` 默认就是 `false`，只画环线与角轴名 —— 这串数字是移植到 recharts 时被默认带出来的，消费方既没要它也关不掉。

  ```tsx
  // 只留环线与角轴名（= echarts radar 的默认形态）
  <RadarChart radiusAxis={false} data={data} series={series} xKey="indicator" legendScroll />
  ```

  默认仍是 `true`，存量版式零改动。同时导出 `RadarChartProps` 类型。

  **Banner 长文案撑破容器、把 action 挤出屏幕**

  文案节点写的是 `<span className="truncate">`，而 `truncate` 里的 `overflow:hidden` 与 `text-overflow:ellipsis` **对 inline 元素不生效**，只剩 `white-space:nowrap` —— 文字既不换行又不被裁剪，于是横向撑破 flex 容器，把 `action` 按钮顶出可视区（窄屏尤其明显）。加 `block` 后省略号才真正生效。凡是 Banner 配长文案的地方都受此影响，不限于移动端。

  **SearchForm 在窄屏挤成一团**

  `gridTemplateColumns` 写死在 inline style 里且没有断点，390px 的手机上仍按 `columns`（默认 3）分列，每列约 120px，「标签 + 控件」压进去后字段与操作区互相叠在一起。inline style 优先级还压过工具类，消费方自己也覆盖不掉。

  改为列数走 CSS 变量、`sm` 以下强制单列。子项的 `colSpan` 一并压成 `col-auto` —— 单列网格里 `span 2` 不会被夹到 1，而是创建隐式列，反而更溢出。桌面表现不变。

  **MathText 关系符两侧留白不对称**

  `A \Rightarrow B` 渲染成 `A ⇒B`：命令名后的空格作为终止符被吃掉，左侧文本空格却保留。修法不是保留原文空格（那样间距取决于作者打没打空格），而是按 TeX 的符号类别在渲染层给对称留白 —— 新增 op 节点，分 `relation`（= ≠ ≤ ⇒ ∈ ⊥ …）与 `binary`（× ÷ ± ∪ …）两档，前缀记号（∠ △ ⊙ ∴ …）仍紧贴其修饰对象，`∠ABC` 不会被拆开。类别按**字符**登记而非命令名，`\neq` 与上游 OCR 直接给的 `≠` 同等对待。`±`/`∓` 的一元用法（`±3`、`(±3)`）会降级成紧贴。

  **MathText `^\circ` / `_\alpha` 整条路径不被解析**

  `^` 与 `_` 的单 token 简写此前只认单个字符，不认命令：`90^\circ` 原样输出 `90^\circ`，而 `90^{\circ}` 正常。`90^\circ` 是 LaTeX 写度数最常见的形式（少打两个花括号），`\circ` 在初中题面频次统计里排第三 —— 题面上直接露出原始记号，正是本组件要消灭的东西。现在 `90^\circ` → `90°`、`x^\alpha b` 的上标只吃 `\alpha`（`b` 仍是正文），不认识的命令照旧原样保留不吞内容（`x^\oiint`）。

  **⚠️ `mathToPlain` 的输出有变化**

  关系符两侧的空格现在统一被归一化掉，与既有的紧凑口径对齐：

  ```
  mathToPlain("A = B")            // 旧 "A = B"    → 新 "A=B"
  mathToPlain("3 \\times 4 = 12") // 旧 "3 ×4 = 12" → 新 "3×4=12"
  ```

  旧行为里 `\times` 左有空格右没有，本身就是不对称的；而 `mathToPlain("x\\neq 0")` → `"x≠0"` 这条紧凑口径一直如此。若下游拿 `mathToPlain` 的输出做全文检索或文本比对，需要同步。DOM 渲染的留白只发生在渲染层，不进朴素文本。

  **ButtonGroup 文档补一条成员等高的坑**

  连排靠 `-ml-px` 把相邻边框叠在一起，这个拼接假定成员等高。而 Button 的尺寸档里 `icon`（36px）**没有等高的文字档**（文字档是 `sm` 32 / `md` 40 / `lg` 48），所以 `size="icon"` 与任何带文字的按钮混排都会错位 —— 典型是 `−/数值/+` 步进器。要混排就用等高的一对：`iconSm`(32) 配 `sm`(32)。这一条看代码发现不了，三个按钮读起来很整齐，只有渲染出来才看得见中间那个高 4px。

## 0.22.0

### Minor Changes

- a6249c8: MathText 补齐高中学段记号：向量箭头、黑板粗体数集、集合/逻辑符号、LaTeX 转义字符

  上一轮符号表是按 22k 字符的**初中**题面频次建的，方法没问题，样本口径偏窄。消费方拿 1324 道题（题干 + 解析，含小学到高中）重做了一遍统计，向量与集合/逻辑记号是高中的主力，初中样本里几乎不出现 —— 于是它们全落在表外，在页面上直接显示成反斜杠原文。

  **向量箭头 `\vec` / `\overrightarrow`** — [#83](https://github.com/hulianui/hulian/issues/83)

  这两个合计出现 282 次，在整张频次表里排第 3，比已经支持的 `\overline`（5 次）高 56 倍。此前 `DECORATE_COMMANDS` 只有 `overline` 与 `hat` 两档，取不到值就按字面输出（这一步本身是对的，符合「不认识的记号不吞掉」），只是这两个应该被认识。

  新增 `arrow` 一档。**箭头宽度跟随内容**：杆是可拉伸的 border，箭头尖是不变形的 SVG，所以 `\vec{a}` 是短箭头、`\overrightarrow{AB}` 自动盖住两个字母。TeX 里 `\vec` 是定宽短箭头、`\overrightarrow` 才满宽，这个差异被有意抹平 —— 题面场景下两个记号都指向量，宽度不携带信息，而自适应能让 `\vec{AB}` 这种写法也盖得住。箭头是绝对定位的覆盖层，**不撑高行盒**，与分数一样不会打乱中文正文的行距。

  ```tsx
  <MathText>{"已知 \\overrightarrow{AB} 与 \\vec{a} 共线"}</MathText>
  ```

  **`\mathbb{}` 映射黑板粗体，不是剥壳** — [#84](https://github.com/hulianui/hulian/issues/84)

  `\mathbb{R}` → ℝ，26 个大写字母全覆盖（C/H/N/P/Q/R/Z 用 BMP 的字母式符号，其余落 SMP 数学字母区）。刻意不做成「剥掉外壳留下裸字母」：题面里实数集 ℝ 与变量 `R` 是两个东西，剥成同一个字母后「定义域为 ℝ」读起来就像「定义域为 R」，而且没人看得出信息已经丢了。参数里认不出的字符逐个原样保留，`\mathbb{R+}` → `ℝ+`，不会因为一个 `+` 就整体放弃。

  **LaTeX 转义字符 `\{` `\}` `\%` `\$` `\&` `\#` `\_`**

  集合构建式 `\{x \mid x>0\}` 里的花括号此前会连着反斜杠一起显示出来 —— `\mid` 补了表也没用，因为两侧还露着 `\{` `\}`。与符号表不同，转义字符是一个**有限闭集合**而非长尾，所以整套补齐、不按频次裁。

  **其余按实测频次补入的命令**

  `\Leftrightarrow ⇔`（充要条件，10 次）·`\to →`（极限，4 次）·`\mid ∣`（集合构建式，4 次）·`\backsim ∽`·`\varphi φ`·`\Gamma Γ`·`\langle ⟨` `\rangle ⟩`（内积）·`\forall ∀`·`\frown ⌢`。

  另新增两个取参数的命令：`\underline{}` 给已有内容加下划线（与填空槽是两回事，后者是空位）；`\overset{}{}` 把上方记号叠在内容上，`\overset{\frown}{AB}` 即弧 AB —— 这是弧的规范写法，`\frown{AB}` 在 LaTeX 里是「弧符号紧跟一个分组」，本组件仍按字面渲染成 `⌢{AB}`，看着不对正是设计意图，好过猜一个上游没表达的意思。

  `\overset` 的上方记号在 `mathToPlain` 里会被**保留**（`⌢AB`），这一点与 `\overline` / `\vec` 不同：后者是纯样式线，没有对应字符；前者的上方是有语义的内容，检索时丢掉就少了东西。

  **报告里有三条不成立，这里说明一下**

  `\Rightarrow`（52 次）、`\mathbf{}`（8 次）、`\quad`（8 次）**在 0.20.0 里就已经支持**，逐个实测过。另外报告提到「剥 `\mathbf{}` 外壳要小心命令边界，`\cdot\mathbf{b}` 直接剥会变成不存在的 `\cdotb`」—— 这个坑在本组件里不存在：解析器是从左到右逐命令消费的，不是字符串替换，`\cdot` 在遇到 `\mathbf` 之前就已经被消费成 `·` 了。那是消费方在自己的入库归一化里做字符串替换才会踩的坑。

  **顺带修掉的一处性能问题：`MathText` 现在是 `memo` 的**

  `MathText` 每次渲染都要把整条题面重新 `parseMath` 一遍，而它此前不是 memo 的 —— 父级任何一次无关更新（题库页面上通常是筛选、分页、选中态这类），一屏几十个实例就会全部重新解析一遍。性能扫描在「父组件更新但 props 不变」这一步实测到 3 次可避免的重渲染，加 memo 后归零。props 全是原始值（`children` 是字符串），浅比较就够；`locale` 走 context，语言切换仍会正常更新。同库的 `Markdown` 早就是这么做的，这次只是把 `MathText` 补齐。

  **顺带修掉的一处文档缺陷**

  `MathText` 与 `QuestionCard` 的中文文档把「禁忌 / 坑」章节的标题写成了「坑」，而 conventions 生成器认的是前者。结果是这两个组件的中文注意事项**从来没进过 `conventions.json`** —— 英文侧一直是全的，中文侧是 0 条，通过 MCP 查约定的中文用户看不到它们。标题已统一（其余 369 个组件本来就是对的）。

## 0.21.0

### Minor Changes

- 61b47ea: 三件「照文档写就是错的」：Navbar 居中段真的居中、极坐标图例可关、TreeSelect 选得到中间层

  三个 issue 的共同点是**没有报错**：写法照着文档，结果不对，肉眼容易当成自己写错了。

  **Navbar：`NavbarBrand` 默认可伸长（默认行为变更）** — [#81](https://github.com/hulianui/hulian/issues/81)

  `NavbarContent justify="center"` 此前并不在导航栏中心。根因是三段伸缩性不对称：`NavbarBrand` 是 `shrink-0`，两个 `NavbarContent` 各 `flex-1` 平分**剩余**空间，于是居中段只居中在「自己那一格」里，整体随品牌名长度左偏（1440 宽、100px 品牌名实测偏左 265px；品牌名越长偏得越多，同一份代码在不同租户站点上偏移还不一样）。

  `NavbarBrand` 改为默认 `flex-1 basis-0`，三段等分。品牌内容仍靠 `justify-start` 贴左，且 flex 项默认 `min-width: auto` 不会被压小，**brand 段与 end 段的视觉不变**，变的只有中段真的落到了中心。

  有一种版式会因此改变：**品牌 + 一段紧贴品牌的 `justify="start"` 内容**（没有居中段）。等分后那段内容会被推到 1/3 处。这种版式传 `grow={false}` 回到旧行为：

  ```tsx
  <Navbar>
    <NavbarBrand grow={false}>瑚琏</NavbarBrand>
    <NavbarContent justify="start">…</NavbarContent> {/* 仍紧贴品牌 */}
  </Navbar>
  ```

  品牌区要在窄屏截断时，除 `truncate` 外仍需自行加 `min-w-0`（解开 flex 项的 `min-width: auto`），这点没变。

  **Chart：`RadarChart` / `PieChart` / `RadialChart` 补 `legend`，六件全部补 `legendScroll`** — [#80](https://github.com/hulianui/hulian/issues/80)

  0.19.0 给 Area/Bar/Line 补了 `legend` 后，极坐标三件没跟上：它们的 `<Legend>` 写死在图内，消费方**既关不掉也挪不动**，自绘就变成两份图例并排（`legendStyle` 是内部常量，`className` 只到外层 `div`）。28 条序列时图例铺满 5 行，吃掉 `height={320}` 的一半有余，雷达盘被压扁、图例文字盖住角轴标签。

  现在三件都吃 `legend?: boolean | "top" | "bottom"`，签名与笛卡尔三件一致。**默认 `true`**（它们历来自带图例），既有调用零改动；`legend={false}` 关掉。注意这是库内唯一一处默认值按图种分档的 prop：笛卡尔三件默认 `false`、极坐标三件默认 `true`。

  代价说清楚：这三件的图例不再是 recharts 的 `<Legend>`，而是与其它三件同一套自绘图例（`Dot` 色点 + token 字号），**色块从方形变圆点、间距字号略有差异**；同时它不再参与 recharts 的内部高度分配，改由 `height` 精确让出一行。色点颜色与扇区/序列走同一条解析路径，不会对不上。

  另补 `legendScroll`（六件通用，默认 `false`）：图例恒为单行 + 横向滚动，对齐 echarts 的 `legend.type: "scroll"`。序列多到换行时，「把 `height` 调大」并不成立——28 条序列的图例是 5 行，要把雷达盘撑回可读尺寸得把总高翻倍。开了它图例永远只占一行（让出 32px 给常显细滚动条），画布拿走其余全部：

  ```tsx
  {
    /* 关掉自带图例，自己画 */
  }
  <RadarChart legend={false} data={data} series={series} xKey="indicator" height={320} />;

  {
    /* 28 条序列：图例单行横滚，不吃画布 */
  }
  <RadarChart legendScroll data={data} series={series28} xKey="indicator" height={320} />;
  ```

  超出部分要横滑才看得到——序列多到几十条时这是取舍，不是免费的。

  **TreeSelect：透传 `expandTrigger`，单选可以选到中间层** — [#78](https://github.com/hulianui/hulian/issues/78)

  单选 `TreeSelect` 此前**只有叶子节点选得中**：内部 `Tree` 的 `expandTrigger` 默认 `"row"`，有子节点的行点了只展开就 return，走不到 `setSelected`，`onChange` 永远不触发，点几次都选不中，而这个能力没有开放给消费方。

  `TreeSelect` 现在透传 `expandTrigger?: "row" | "icon"`，默认仍是 `"row"`（既有行为不变）。要「选到中间层」——选到某个部门、某个大类、某一册教材——传 `"icon"`：箭头管展开、行的其余部分管选中，与多选态「勾选框管选、行管展开」在心智上对称。

  ```tsx
  <TreeSelect nodes={NODES} expandTrigger="icon" value={v} onChange={setV} placeholder="选择章节" />
  ```

  多选（`checkable`）不受影响：勾选框是独立命中区。三件的「禁忌 / 坑」都已补上对应说明——这三条此前在文档里全看不出来。

## 0.20.0

### Minor Changes

- 0d9fb08: 运行时性能首轮：Combobox 大集合虚拟化 + 19 个组件跳过无谓重渲染

  新建的内部扫描器（`packages/hulian-scan`，private 不发布）用 react-scan + Playwright 把全部 372 个公开组件场景跑了一遍 React Profiler，首轮拿到 125 条硬 finding（55 avoidable-render、41 cascade-fanout、16 long-task、13 dropped-frames）。本次发版是把其中**在 packed 消费态下仍可复现**的那部分修掉，每项都在 workspace 与仓库外 tarball 两种环境复测过。

  **Combobox / Select / RemoteSelect：大集合自动虚拟化（默认行为变更）**

  `items` 给到 100 项及以上时列表自动虚拟化，只渲染视口内的项（`@tanstack/react-virtual`，已是既有依赖，不新增包体）。千项候选的展开从「一次挂载上千个 `<li>`」变成「挂载二三十个」。`Select` 的 `searchable` 皮肤与 `RemoteSelect` 的候选列表走同一条路径，同样自动生效——RemoteSelect 是远程分页累积，翻够页数后会切过去。

  代价要说清楚：**行高按 32px 固定估算，不做逐项测量**。默认 `ComboboxItem` / `SelectItem` 恰好是 32px，所以绝大多数用法无感；但如果你的选项是两行文案、带头像、或用 `className` 改了 padding/字号，那么在 ≥100 项时滚动条长度与项的落位会逐渐偏移——**不报错，短列表也复现不出来**，只有滚到列表中后段才看得出跳动。三个组件因此都补了 `virtualized` 逃生口，这种选项显式传 `virtualized={false}` 即可回到全量渲染：

  ```tsx
  {/* 单行项 → 什么都不用改，≥100 项自动虚拟化 */}
  <Combobox items={CITIES}>…</Combobox>

  {/* renderOption 渲染「姓名 + 邮箱」两行 → 行高 ≠ 32px，关掉 */}
  <RemoteSelect fetcher={searchUsers} virtualized={false} renderOption={…} />
  ```

  依赖「选项全在 DOM 里」的测试同理：虚拟化后 `getAllByRole("option")` 只拿得到视口内那几条，断言总数改用列表容器上的 `data-hulian-virtual-count`，或对该用例传 `virtualized={false}`。

  **19 个组件跳过稳定 props 的重渲染**

  Button、Calendar、Cascader、Checkbox、CodeDiff、CodeReviewThread、ColorSwatchPicker、ContributionGraph、CountrySelect、DatePicker、DateTimePicker、Gantt、Glimpse、Markdown、PricingTable、QRCode、Scheduler、TimePicker、TreeSelect 接了 `memo`。判据是扫描证据而非手感：只有当浅比较能安全跳过时才加，函数/ReactNode/可变对象 props 的组件单独看证据，没有批量塞自定义深比较。对外行为与 DOM 不变。

  **其余定点优化**

  - `Select`：`searchable` 皮肤下按 value 找候选从每项 `find()` 线性扫改为 Map 查表，选项多时 trigger 与列表的每次渲染都少一轮 O(n)。
  - `CircularGallery`：削掉每帧重复的几何计算与纹理编码。
  - `GhostCursor`：降低 shader 每帧开销。
  - React 18 兼容回填：`SelectTriggerProps` 改用 `ComponentPropsWithoutRef` + 显式 `ref`，`SwipeAction` 的 ref 写法同步调整——两处此前只在 React 19 的类型下成立。

- 组件内置文案全面接入 ConfigProvider locale <!-- parity-id: ui-0.20.0-runtime-locale -->

  `ConfigProvider` 的 `locale` 与 `enUS` 字典此前就在，但只有一部分组件真的读它——余下的把中文写死在组件里。接了 `<ConfigProvider locale={enUS}>` 的英文项目因此会看到一半英文一半中文，而且没有任何报错提示哪些组件没跟上。

  这批把 130 个组件的内置文案（按钮标签、空态、占位、aria-label、日期与星期格式、单位与分隔符等）接进 locale 字典，字典本身扩了 1688 行。除了整体翻译，几处按语言而非按字符串处理的差异也一并做了：Scheduler 的星期与日期区间按 locale 格式化（`Jun 1 – Jun 7` / `6月1日 – 6月7日`），CountrySelect 的国家名与副标题由 locale 决定取中文还是英文。

  对既有项目**没有行为变化**：不传 `locale` 时全部沿用原中文，缺失字典段落时逐条回退到组件内置中文（老版本的部分字典也不会因为缺 key 而崩）。要英文只需：

  ```tsx
  import { ConfigProvider, enUS } from "@hulianui/ui";

  <ConfigProvider locale={enUS}>{children}</ConfigProvider>;
  ```

  文档站同步产出英文版：376 个组件各配一份 `.en.md`（随包发布，MCP 的 `get_component_doc` 会读到），区块与页面示例、changelog、llms.txt / registry.json 等 AI 分发产物也都出了英文版。

## 0.19.1

### Patch Changes

- 67038ed: `nav-menu.md`：消歧 `semantics` 那条坑位，并补一个站点主导航示例（closes #76）

  0.19.0 加 `semantics` 时（#69），props 表写的是「**站点主导航选 `list`**」，而禁忌/坑那条写成了
  「站点主导航留在默认 `tree` 档，读屏用户是真的找不到那些链接」—— 后者本意是**条件警告**（若留在
  tree 就找不到），但中文里「留在」既可以是「保持」，也可以出现在省略了「如果」的条件小句里，
  而这句前面正好是一句祈使（「别随便选」），读者的语感会顺着读成祈使句，于是变成「请留在 tree」，
  与 props 表相反。

  代价不对称：#69 整条 issue 就是围绕「主导航该是 list 还是 tree」，读错就把刚修好的可达性问题
  原样留着，而且**两档皮肤一模一样、不会有任何报错**。所以：

  - 把条件补全（「**如果**留在默认 `tree` 档 → 读屏按『列出页面所有链接』一条都找不到 → 那种场景请显式传 `semantics="list"`」），并点明「看不出选错」这个前提。
  - 示例区此前**没有一个**带 `semantics`，照抄就会退回默认档。现在把「站点主导航」作为第一个示例（带 `semantics="list"` + `render` 接路由），并给原来的会话列表示例注明它为什么不需要（命令式选择、行是 `<button>`，不是链接导航；若会话项是真链接则同样要传）。

  改的是随包发布的组件文档（`src/**/*.md` 在 npm 包内，MCP 的 `get_component_doc` 本地模式直接读它），
  所以发 patch 让消费方的 agent 也拿到修正后的文案。组件实现未改动。

## 0.19.0

### Minor Changes

- 126ace2: 新增 AuthPanel，六处逃生口清掉消费方缺口（closes #67 #69 #70 #71 #72 #73）

  两个下游（hulian-admin 的分屏登录/注册页、cairn 的试卷标注）一次报来六条，共同点是**查完文档后仍绕不过去**：分屏认证页的渐变面板只能裸 `<div>` + inline style，后台登录页的字段外观只能 `className` 覆盖，主导航为了保住 link 语义只能手写 `<Link>` 行，图例色点只能裸 `<span>`，框选坐标只能在调用处包一层 floor/ceil——全是 conventions 明令禁止的「业务侧打补丁」。这批把它们收回库内。

  **新组件**

  - `AuthPanel`：分屏登录/注册/找回密码页左侧那块宣传面板（渐变底 + 品牌 + 标语 + 卖点 + 底部区）。它存在的理由不是省几行 flex，而是**渐变此前没有正经的表达方式**——Tailwind 工具类给不出 `radial-gradient(125% 125% at 0% 0%, color-mix(in oklab, …), …)` 这种带 token 混色的写法，而 guard 的 `no-style-override` 是 error 级，两条一撞只剩裸 `<div>` + inline style 一条路（官方 `signup` block 自己就是这么写的，本次已换掉）。四档配方 `radial` / `linear` / `mesh` / `none` 都以 `--color-bg` 打底做 `color-mix`，**暗色自动跟随，不必另写一套**；`color` 走 `resolveTone`，与 `Brand.color` / `Dot.color` / `ChartSeries.color` 同一条路径（#71）。

    ```tsx
    <div className="grid min-h-dvh xl:grid-cols-2">
      <AuthPanel
        brand={<Brand name="瀚云" />}
        title="把想法送上全球边缘"
        highlights={["免费开始", "从 git push 到全球边缘上线"]}
        className="hidden xl:flex"
      />
      <div className="grid place-items-center p-8">
        <LoginForm surface={false} /> {/* 左面板已承担视觉重量，右边再套卡就是卡中卡 */}
      </div>
    </div>
    ```

  **能力增强**

  - `LoginForm` 补 `fields` 与 `surface`：前者是两个主字段的**外观槽**（`label` / `placeholder` / `prefix` / `suffix` / `description` / `autoComplete`），只覆盖外观，取值与校验仍由模板托管，所以换 label 不会把浏览器的账号/密码自动填充弄丢；后者关掉自带卡面时把边框 / 底色 / 阴影 / **内距**四件一起关——只关三件会逼消费方再写 `xl:p-0` 补最后一刀，等于没关（#70）。
  - `NavMenu` 补 `semantics?: "tree" | "list"`（默认 `tree`，既有消费方零改动）。`#59` 的 `render` 逃生口虽然渲出了真 `<a>`，但行上的 `role="treeitem"` 会压过它的隐式 link role：中键新标签页 / 右键复制链接回来了，无障碍树里它仍是 treeitem，读屏最常用的「列出页面所有链接」一条主导航都列不出来。`list` 档不写 role（`<a>` 是 link、`<button>` 是 button），选中态改用 `aria-current="page"`，键盘退回「Tab 逐项 + 原生激活」——站点主导航在 ARIA APG 里本就是 list + link，`tree` 留给文件树 / 大纲树（#69）。
  - `Dot` 补 `color?: string`：走 `resolveTone` 接任意色。五档 `tone` 接不住图表序列色（默认取值就是 `chart-1..6`），而图例色点要的正是「跟序列同色」。与 `tone` 同传时 `color` 优先（#73）。
  - `AreaChart` / `BarChart` / `LineChart` 补 `legend?: boolean | "top" | "bottom"`：多序列图不给图例，读者无从知道哪条线是哪条序列。内部复用 `Dot` + `series.label`，色点与序列色同源。`height` 仍是**组件总高**——开图例时画布相应变矮，不会把总高撑高（#73）。
  - `RegionSelect` 补 `errorPlaceholder` / `onError`：底图 404 / 403 / 跨域 / 网络失败时有出口，不再永久停在「载入图片…」。预读此前只挂 `onload` 不挂 `onerror`；现在预读与画布 `<image>` 共用同一失败态（中途鉴权过期只让 SVG 那次请求失败时同样有出口），缓存里的失败结果（`complete` 且 `naturalWidth` 为 0）也进失败态，`src` 变化会复位。后端按需渲染的底图（页图还没推到当前环境、签名 URL 过期、权限不足）这不是边缘情况，是常态（#67）。

  **行为变更**

  - `RegionSelect` 的 `onChange` 现在给**整数**坐标（新增 `round?: "expand" | "nearest" | "none"`，默认 `expand`；另导出纯函数 `roundBox`）。此前给的是浮点，而组件自称的坐标系是「原图像素」——落库（`list[int]` 之类的列约束）、服务端裁图（PIL / OpenCV / sharp 的 crop 都要整数，各自的隐式取整方向还不一致，裁出来差一两像素且没人解释得清）、`box === savedBox` 这种「有没有改过」的判断，三处都吃不下浮点。

    默认选 `expand`（左上 `floor`、右下 `ceil`）而不是 `nearest`：**取整不缩小框**，否则一个刚好拖够 `minSide` 的框会被收成 `minSide - 1`，人明明拖够了却存不上，症状是「拖了没反应」。`minSide` 的判定也相应移到取整之后，与最终出口一致。拖拽预览（`onDrafting`）仍是浮点，视觉更跟手。要亚像素传 `round="none"` 即回到旧行为；已在调用处自己包 floor/ceil 的可以删掉了（#72）。

  **文档**

  两条会**静默失效**、光看代码看不出来的坑写进了对应的 `<slug>.md`：

  - `<Dot style={{ color }} />` 改不动圆点颜色——圆点是背景色，`color` 管的是文字色。那样写编译通过、guard 只报 `no-style-override`、页面上一律灰点，写的人以为生效了。自定义颜色只走 `color` prop。
  - `RegionSelect` 的取整缺陷在 1:1 或整数倍缩放下完全测不出来（坐标本就落在整数上）。自己写测试请用除不尽的比例，库内用的是 756→396。

  `nav-menu.md` 里那句「`render` 让读屏按链接播报」按实现更正为**需配 `semantics="list"`**——消费方正是照着这句话选型的。

## 0.18.0

### Minor Changes

- 新增 8 个组件，修 9 条消费方缺口。 <!-- parity-id: ui-0.18.0-consumer-gaps -->

  **新组件**

  - `ShieldBadge` / `ShieldBadgeGroup`：README 徽章（shields.io 风格的双段贴纸）。纯 CSS 渲染吃主题，不再靠 img.shields.io 远程图片；配纯函数 `compactCount`（1.5k / 3.4M）。
  - `AwardBadge`：桂冠奖章（GitHub Trending / Product Hunt 那类荣誉牌）。桂冠由 `laurelLeaves` / `laurelStemPath` 纯函数算出，吃 currentColor、缩放不糊、零图片请求。
  - `ContributionGraph`：贡献活动墙。calendar 周列 × 星期行 / strip 单行活动条，日期算术抽成 `buildContributionCalendar` 纯函数，色阶复用 Heatmap 的 bucketize。
  - `Legend`：独立图例。recharts 的 Legend 出不了图外，自绘图形（Sparkline / Heatmap / 贡献墙 / 地图）此前只能各自手搓彩点；缺省色按序取 chart-1..6，与 Chart 同套 token。
  - `AppLauncher`：应用启动台（macOS Launchpad 形态）。搜索与分类各自可受控，`keywords` 支持拼音别名，方向键在网格漫游焦点，筛选分节是纯函数。
  - `RegionSelect`：在图上拖框选一块区域、拿回**原图像素坐标**（区别 ImageCropper 出 Blob）。坐标系零换算、自然尺寸自量、touch-none、描边按图宽（#54）。
  - `Brand`：品牌标识（方角徽章 + 站点名）。Avatar 是圆的顶不了；`render` 可接框架路由件（#57）。
  - `Tilt`：通用视差倾斜包裹器（对标 react-parallax-tilt）。指针/陀螺仪/手动角度三种驱动 + glare 反光，零依赖、吃瑚琏动效曲线、默认尊重 reduced-motion。

  **能力增强**

  - `QRCode`：补 `minVersion`（钉住版本下限让一组码密度一致）、`boostLevel`（不升版本白拿更高纠错）、`logo.excavate` / `logo.opacity`（水印式 logo），并新增 `qrCodeSvgString()` / `qrCodeToPngDataUrl()` 两个导出函数（服务端出 SVG / 浏览器出 PNG，按 DPR 放大、默认白底）。
  - 布局原语 `Stack` / `Container` / `Grid` / `GridItem` / `Heading` / `Text` / `Prose` / `SafeArea` / `StreamingText` 改成**泛型多态**：`as="form"` 后 `onSubmit` 能拿到 `FormEvent<HTMLFormElement>`（#62）。
  - `Grid` 的 `cols` 与 `Stack` 的 `direction` 响应式档位补 `xl` / `2xl`，与 Tailwind 断点表对齐（#61）。
  - `Container` 的 `size` 补 `2xl`(max-w-6xl) / `3xl`(max-w-7xl)；居中与内距解耦成 `centered` 与 `padded`（#58）。
  - `NavMenuItem` 补 `render` 逃生口：既保住 `<a>` 语义又能走客户端路由（#59）。
  - `DrawerContent` 默认渲染右上角关闭按钮，配 `showClose` / `closeLabel`；locale 补 `drawer.close`（#63）。
  - `LoginForm` 补 `rememberLabel` / `rememberDescription`：「记住我」并不总是体验糖，有时是刷新令牌开关（#64）。

  **修复**

  - `Image`：消费方传的 `onLoad` / `onError` 与内部的**合并**而不是被顶掉——此前一传 `onLoad` 图片就永久停在 `opacity-0`；同时补 `forwardRef` 到内层 `<img>`（#55）。
  - `List`：`aria-label` / `aria-labelledby` / `aria-describedby` 透到 `role="list"` 的节点上，读屏不再听到无名列表（#60）。
  - 清掉 55 处引用**未定义色 token** 的工具类（`text-muted-foreground` / `bg-background` / `bg-card` 等）——Tailwind 对未定义 token 不报错也不生成规则，元素静默继承父级颜色，「次要文字」渲染成正文同色。
  - 三个源文件里的裸控制字节（用作 join 分隔符的 U+0000 / U+0001 被写成真字节），此前让 `file` 判定为 binary、grep 与 git diff 双双失灵。

  **行为变更**

  - `Container` 的 `padded={false}` 此前会连居中一起关掉，现在只关左右内距；要两者都关请同时传 `centered={false}`。

## 0.17.0

### Minor Changes

- b02bc6f: LoginForm 补三个逃生口 + 新增 ClickCaptcha 点选人机验证（closes #50 #51）

  一个 BuildAdmin 系后台的两个登录页**查完文档后仍绕开 `LoginForm` 各自手写表单**——不是没查，是它接不住：校验只有必填、外部拿不到字段实时值、没有验证码位。以它为核心的 `page-login` / `block-login` 推荐链因此整条断掉（装了也得拆）。这批补上缺口，模板不再是"只能做 demo"。

  **LoginForm 三个口子**（都向后兼容，不传行为与之前完全一致）：

  ```tsx
  <LoginForm
    // 1. 字段级校验：沿用 useForm 的 FormRule[] 形状，内置必填始终先跑
    rules={{
      username: [{ pattern: /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/, message: "账号格式不正确" }],
      password: [{ min: 6, max: 32, message: "密码 6~32 位" }],
    }}
    // 2. 受控逃生口：外部持有实时值（受控回写不会二次触发 onValuesChange，不会循环）
    values={values}
    onValuesChange={(_changed, all) => setValues(all)}
    // 3. 提交前异步拦截 + 表单内插槽：验证码链路终于能挂进来
    extra={<ClickCaptcha backgroundSrc={captcha.background} onComplete={setPoints} />}
    beforeSubmit={async () => {
      if (points.length < 3) return false; // 返回 false / 抛错即中止提交
      ticket.current = await api.verifyCaptcha(captcha.id, points);
    }}
    onFinish={({ username, password }) => api.login(username, password, ticket.current)}
  />
  ```

  `beforeSubmit` 执行期间提交按钮保持 loading，弹验证码这类异步步骤不必自己再管 loading。

  **新增 `ClickCaptcha`**：点选式人机验证的**纯 UI 层**——给定背景图与提示图，采集点击序列并回传**相对坐标（x/y ∈ [0,1]）**。

  有意不做的事：不发请求、不认协议。`captchaId` 语义、`captchaInfo` 编码、接口路径各家后端不同（BuildAdmin / 极验 / 防水墙），进库就是 API 债。你在 `onComplete` 里编码成自家协议串再发请求，按结果把 `status` 置 `success` / `failed`。

  组件吃掉的正是自建时最占篇幅、最容易做错的部分：坐标换算（相对值，容器缩放 / 响应式 / 高 DPI 都不错位）、序号标记与撤销、换一张、失败抖动并清空、加载遮罩、图片加载失败兜底，以及**键盘可达**（区域可聚焦，方向键移准星、Enter/Space 落点、Backspace 撤销）。抖动走 `motion-safe:`，`prefers-reduced-motion` 下不抖，失败仍有 `aria-live` 文案播报。

  滑块拼图式（SliderCaptcha）本批不做——同一「纯 UI 层」原则，需要时单独提。

  配套：`@hulianui/tokens` 新增关键帧 `hulian-captcha-shake`；`@hulianui/mcp` 搜索词表补「验证码 / 人机验证 / 点选」→ `click-captcha`（此前搜这些词只会命中 InputOTP / Slider，正是 #51 的起点）。

## 0.16.0

### Minor Changes

- 679de2b: Command 新增 `onQueryChange` —— 让消费方能自己排序、分组、写空态

  搜索词此前是 `Command` 的纯内部状态，外部读不到。于是任何「按相关度重排、按类型分组、把命中数写进空态、给一条带 `?q=` 的『查看全部结果』链接」的需求都做不了，只能退回默认的子串过滤 + 静态 `groups`。

  现在 `onQueryChange` 会在搜索词变化时（含**每次打开面板的清空**）播出当前值，配合 `filter={() => true}` 即可把过滤权完全交给消费方：

  ```tsx
  const [query, setQuery] = useState("");
  const groups = useMemo(() => buildGroups(mySearch(query)), [query]);

  <Command
    open={open}
    onOpenChange={setOpen}
    groups={groups}
    filter={() => true}
    onQueryChange={setQuery}
  />;
  ```

  向后兼容：不传该 prop 时行为与之前完全一致（默认子串过滤照常）。回调走内部 ref，不会因消费方每次渲染新建箭头函数而触发额外副作用。

  这是文档站全站搜索（closes #40 的搜索部分）dogfood 时撞出来的库缺口。

## 0.15.1

### Patch Changes

- 4e0f452: 修正两处让公开子路径入口用不了的问题（#35 / #36 P0-2）

  **`@hulianui/ui/vitest-preset` 补类型声明**

  `docs/consuming.md` §1 推荐的这条入口在包里没有对应 `.d.ts`，`strict` 的 TS 消费方
  按文档写就会 `TS7016: Could not find a declaration file`，而 `vitest.config.ts` 通常
  落在 tsconfig 的 `include` 里，等于直接卡住消费方的 typecheck 门禁。

  新增 `vitest-preset.d.ts`（`withHulian` / `hulianDedupe` / `hulianConditions` /
  `hulianMainFields` / `hulianInlineDeps`），并给 exports 补 `types`，与同为工具入口的
  `./vite` 对齐。`withHulian` 用泛型透传入参类型，消费方自己的字段在 `defineConfig`
  里不会被抹成宽泛的 `UserConfig`。

  **guard / conventions 不再错禁公开子路径**

  `no-private-deep-import` 的 pattern 是 `^@hulianui/ui/`，把**所有**子路径一律判 error，
  于是这些全成了违规：

  ```ts
  import { Button } from "@hulianui/ui/button"; // consuming.md §3 明确推荐
  import { withHulian } from "@hulianui/ui/vitest-preset"; // 库自己的官方集成入口
  import { hulian } from "@hulianui/ui/vite";
  ```

  门禁与文档、与 package.json exports 三方打架。现在改成以 exports 为真源：显式条目加
  `./*` 能解析到的目录（有 `index.ts` 的）全部放行，只拦真正解析不出来的——库内部路径
  （`_icons`、`src/...`）与 0.15.0 随 MUI 一起移除的 `date-pickers`。放行名单在生成
  conventions 时从真实目录算出，不需要人工维护。

## 0.15.0

### Minor Changes

- 48c9f9a: 新增 Annotation 手写风格标注

  **Annotation（新增 · data-display/info）**

  给一段行内内容画上荧光笔底色 + 手绘箭头 + 手写小标签，用来在文档、演示、组件解剖图里就地讲解「这一块是什么」。与 Callout 互补：Callout 是打断正文的块级提示框，Annotation 是不占布局位置的旁注。

  `side` 说的是**标签在哪**（与 Tooltip / Popover 同义），箭头自动从标签指回目标。八个方位共用两条定位规则 —— 箭头的头端贴目标、标签接在箭头尾端外侧 —— 所以换方位不需要各自调偏移量，几何算在 `annotationGeometry` 纯函数里。

  与同类的纯 CSS 方案相比有三处不同：标签是**真实 DOM 节点**而非 `::after` + `content: attr()`，因此能放 ReactNode（内嵌 Code、链接）且读屏能读到；箭头是**真实 SVG 元素**而非 `mask: url(data:...)`，直接吃颜色变量、省掉一层遮罩合成；配色走语义 token，暗色下荧光笔自动提亮，且只染标注自身 —— 被标注的正文保持原色。

  荧光笔底色向左右外扩模仿马克笔涂过头，量走 `--hl-ann-spread`（默认 `0.3em`）。同一行里几条标注紧挨着时底色会连成一片，`className="[--hl-ann-spread:0.1em]"` 即可收窄。

  **tokens：新增 `--hl-annotation-font` 手写字体栈 + `--hl-ann-hue` 注册属性**

  字体栈刻意很短，只列经实测确认默认可用的：macOS 走翩翩体、Windows 走楷体。原因是 macOS 把「手札体 / 行楷 / 报隶 / 魏碑」这类字体登记为**可下载字体** —— 字体名在系统里注册着但字形默认不在本地，浏览器的逐字符回落会在这种名字上停住（认为已命中）却拿不到字形，画成默认黑体，于是把排在后面、真正装了的字体永远挡在门外。往这个栈里「多加几个备选」会让效果变差而不是变好。

  `@property --hl-ann-hue` 让色相可插值，供 `tone="rainbow"` 循环换色；`inherits: true` 是必须的 —— 箭头与标签是宿主的子元素，靠继承拿到动画中的色相。

- 7e1b107: **BREAKING**：日期族全部自研为零依赖，MUI 与 emotion 整族切除

  `src/_mui/` 目录不复存在。`@mui/material`、`@mui/x-date-pickers`、`@emotion/react`、`@emotion/styled`
  四个包已从 `dependencies` / `peerDependencies` / `peerDependenciesMeta` 全部移除，
  `@hulianui/ui/date-pickers` 子路径入口移除，`MuiBridgeProvider` 移除。

  **装 `@hulianui/ui` 现在没有 optional peer、没有子路径入口、没有必须挂的第三方 Provider。**

  ### 新增（自研零依赖）

  - **`Calendar`** —— 常驻日历面板，日/月/年三层下钻，不带触发器与浮层
  - **`DateTimePicker`** —— 左日历 + 右时/分/秒列一体弹层，边界只在压着 min/max 那天生效
  - **`TimeField`** —— 分段键盘输入（时/分/秒各一段 `role="spinbutton"`）：`↑↓` 调值、`←→` 切段、
    数字键两位缓冲覆写并自动跳段、`Backspace` 清段

  ### 改名

  - **`DateField` → `DatePicker`**。库内命名统一为 `DatePicker` / `TimePicker` / `DateRangePicker`，
    与行业惯例一致。`DatePicker` 这个名字此前指向 MUI 桥接件，现在指向这个自研实现。
  - 随之移除导出类型 `DateFieldPicker`，粒度类型统一用 `CalendarPicker`。

  ### 迁移

  | 之前                                                                        | 现在                                                               |
  | --------------------------------------------------------------------------- | ------------------------------------------------------------------ |
  | `import { X } from "@hulianui/ui/date-pickers"`                             | `import { X } from "@hulianui/ui"`                                 |
  | `pnpm add @mui/material @mui/x-date-pickers @emotion/react @emotion/styled` | 不需要，可以卸掉                                                   |
  | `<MuiBridgeProvider>` 包裹                                                  | 删掉                                                               |
  | `DateField`                                                                 | `DatePicker`                                                       |
  | 值是完整 ISO 时间戳                                                         | 定宽字符串：`"YYYY-MM-DD"` / `"HH:mm[:ss]"` / `"YYYY-MM-DD HH:mm"` |
  | `DatePicker` 的 `views` / `openTo`                                          | `picker="date" \| "month" \| "year"`                               |
  | `DatePicker` / `TimeField` 的 `label`                                       | `placeholder` + `aria-label`（不带浮动 label）                     |
  | `DateTimePicker` 的 `minutesStep`                                           | `minuteStep`（与 `TimePicker` 对齐）                               |
  | `DateTimePicker` 的 `format`                                                | `displayFormat`（只改显示，不改值）                                |

  值改成定宽字符串是刻意的：字典序即时间序，范围比较可以直接比字符串，
  既不用引 date 库做比较，也不会被时区和 UTC 日界搅进来。

  ### 顺带修复

  `recharts` 3.x 把 `react-is` 声明为 **peerDependency**，而瑚琏既没装也没声明它 ——
  此前一直是靠 MUI 的依赖链蹭到的。MUI 一走，体积门禁当场 `Could not resolve "react-is"`。
  recharts 是我们的 `dependency`，它的 peer 就该由我们兜住，现已补进 `dependencies`：
  在不自动装 peer 的包管理器（如 yarn classic）下，此前用 `Chart` 会直接打包失败。

  ### 真机验证抓到的两个修复

  单测（jsdom）全绿之后，用真实浏览器逐个走了一遍键盘与浮层，抓到两个 jsdom 测不出来的问题：

  - **`TimeField` 的两位缓冲在受控用法下失效**：`applyParts` 只在非受控时记录「刚提交的值」，
    于是受控下父组件回传值会被当成「外部改了值」，连带清空缓冲 —— 输 `3` 再输 `0` 得到 `00` 而不是 `30`。
    全部用 `defaultValue` 的测试碰不到这条路径，已补两条受控回环的回归测试。
  - **时间列的滚动定位每次多滚一格**（`TimePicker` 原有问题，`DateTimePicker` 继承）：
    `el.offsetTop` 的 offsetParent 不是滚动容器而是带列头的外层 div，于是选中项被顶到可视区外。
    滚动容器补 `relative` 后，选中项正好落在列顶。jsdom 无布局、`offsetTop` 恒 0，只有真机看得见。

  ### 门禁

  - 消费方冒烟门禁收敛回单场景，并在消费面里钉死日期族必须能从根 barrel 导入且零额外依赖
  - `scripts/bundle-size.sh` 反向断言升级：`@mui/*` / `@emotion/*` 出现在**任何一类**依赖里即失败
  - 体积基线的 `mui-bridge` 采样点换成 `date-picker`（53.6KB initial）；根 barrel 实测 957.5KB

- ce1c41b: 新增 MathText / QuestionCard，外加 Image 与 Table 两处真 bug 修复

  **MathText（新增 · typography/text）**

  行内数学排版。零依赖解析 LaTeX 子集（分数 / 根号 / 上下标 / 填空槽）并渲染成真数学版式。分数用 `inline-flex` 竖排，不撑乱中文行高。需要可检索的朴素文本时走 `mathToPlain`。RSC 安全。

  **QuestionCard（新增 · data-display/collection）**

  教辅题库的标准展示件：题号 / 题型 / 分层 / 题干 / 选项 / 小问 / 附图 / 章节 / 出处。题干与选项走 MathText 的真数学版式；待复核题亮左侧警示边条，不与正常题混排。dogfood Card / Tag / Chip / Image。

  **fix(image)：命中缓存的图片永久停在 `opacity-0`**

  只靠 `onLoad` 翻转淡入态是不够的 —— 图片命中缓存（或 SSR 出的 HTML 在 hydration 之前就解完码）时，`load` 事件早在 React 挂上处理器之前就烧完了，`onLoad` 永不触发。

  现象极具迷惑性：**网络面板 200、`naturalWidth` 正常，页面上却是一块空白**，很容易被误判成图片本身挂了。改为挂载后经 ref 补查一次 `img.complete && naturalWidth > 0`。

  **fix(table)：表头恒不换行**

  `table-layout: auto` 下列宽会收缩到 `min-content`，中文表头因此被挤成「拆／出／条／目」每行一个字（英文则按空格断开），列宽反而更窄。表头是短标签，`nowrap` 让它成为列的宽度下界，才是正确的度量基准。需要截断的列继续走 `meta.ellipsis` + `maxWidth`，不靠折行省地方。

- 15ef604: **BREAKING**：日期族改走子路径导入，MUI / emotion 降为 optional peerDependency。

  - `Rating` / `Stepper` 重写为零依赖自研，仍从根 barrel 导入，**不再需要** `MuiBridgeProvider`。
  - `Calendar` / `DatePicker` / `DateTimePicker` / `TimeField` / `MuiBridgeProvider` 移出根 barrel，
    改从 `@hulianui/ui/date-pickers` 导入，并需自行安装 `@mui/material` `@mui/x-date-pickers`
    `@emotion/react` `@emotion/styled` 四个 optional peer。

  迁移：

  ```diff
  - import { DatePicker, MuiBridgeProvider } from "@hulianui/ui"
  + import { DatePicker, MuiBridgeProvider } from "@hulianui/ui/date-pickers"
  ```

  为什么：`@emotion` 是 runtime CSS-in-JS（不兼容 RSC），此前是硬依赖 —— 任何人只想用一个
  Button 也会被迫装下整个 MUI + emotion。源码分发下光把它降为 optional peer 还不够：根 barrel
  导出会强制每个消费方的 tsc 去编译 `_mui/*.tsx`，没装 MUI 的项目直接 `TS2307`。所以连同
  barrel 一起移出。

  收益：`dependencies` 27 → 22；root-barrel 体积基线 1250KB → 1098KB（-12.2%）；
  不用日期族的项目彻底不接触 emotion。

- a502b85: 新增 PasswordGenerator 密码生成器（Bitwarden 式双模面板）

  **字符密码 + 密码短语双模**。密码模式给长度（5–128）、四类字符开关、最少数字/符号、排除形近字符；短语模式给词数（3–20）、分隔符、首字母大写、附加数字，词从内置 1747 词的常用短词表里取。参数改了立刻重算，熵值实时评级四档强度条。

  **真正的含金量在算法，不在面板**，所以生成逻辑全部作为纯函数导出，服务端 / 表单校验 / CLI 都能直接调：

  ```ts
  import { generatePassword, generatePassphrase, passwordEntropy, strengthOf } from "@hulianui/ui";
  ```

  三条不可省的安全实现：

  - **随机源只用 `crypto.getRandomValues`**。`Math.random()` 是可预测 PRNG，用它生成的密码等于没生成。环境不支持时组件显示错误提示，**不静默降级**。
  - **拒绝采样消除模偏**。`bytes[i] % pool.length` 这种常见写法会让前几个字符出现概率偏高——熵被悄悄削掉而外观毫无异样。
  - **结果整体洗牌**。否则「前两位必是大写和小写」成了可被利用的位置规律。

  生成函数第二参数是可注入的随机源，测试里传伪随机即可让输出确定可复现。

  文案接入 `ConfigProvider` 的 `locale.passwordGenerator`（内置 zhCN / enUS），亦可用 `labels` prop 逐条覆盖。结果区是 `aria-live` 的 `<output>`，强度条是 `role="meter"` 带 `aria-valuetext`，不靠颜色单独传达强弱。SSR 首帧渲染占位符，不会水合失配。

  配套 70 个测试（47 个算法 + 23 个组件），覆盖拒绝采样、约束满足、洗牌有效性、词库无重复、SSR 占位。

- 720fa91: `react-easy-crop` 升到 6.2.3（ImageCropper 的裁剪引擎）

  走 minor 而不是 patch：它挂在 `dependencies` 而不是 `peerDependencies`，升 major 会改变下游
  装到的传递依赖大版本，不该藏在 patch 里发。

  **API / 坐标语义零变更**。ImageCropper 的源码一行没动，`onCropComplete(area, croppedAreaPixels)`
  的含义、`restrictPosition` 的夹紧规则、出图坐标全部照旧。v6.0.0 的 breaking 是构建产物层面的：
  去掉 UMD build、去掉 `tslib` 运行时依赖（少一个传递依赖）、`exports` map 拆出
  `index.d.mts` / `index.d.ts` 双份类型。

  **两处实际差异**：

  1. **v6.0.1 给媒体元素加了 `max-width: unset`** —— 防全局 `img { max-width: 100% }` 类 reset
     （Tailwind Preflight 正是这种）挤压裁剪媒体。我们默认 `objectFit: "contain"`，
     `.reactEasyCrop_Contain` 的 `max-width: 100%` 优先级更后，所以默认路径行为不变；
     受益的是传 `objectFit: "cover"` 系列的消费方。
  2. **v6.1.0 给 resize 后的回调加了 250ms 防抖**。视觉布局仍是即时重算（实测容器 320→200px
     后裁剪框立刻跟到 143×200，比例仍是 5:7），防抖只推迟 `onCropComplete` 的发射。
     理论上留下一个「resize 后 250ms 内点确认会用到旧几何」的窗口，实操中人手够不到；
     实测 resize 前后各点一次确认，源区域稳定在 571×800（≈5:7），说明防抖后回调正常收敛、
     不会永久停在旧几何。

  **验收**：3302 用例全绿、消费方 typecheck 门禁绿、12 个体积入口全在基线内（root-barrel
  反而因少了 tslib 略降）、www 构建通过。真浏览器实拖实裁自证：滚轮缩放到 3×、拖拽对位、
  确认出图 413×578 JPEG，产物像素与裁剪框内所见一致。

- 20f2f57: 新增 `@hulianui/ui/vite` —— 软链消费时自动修好 dev server

  ```ts
  // vite.config.ts
  import { hulian } from "@hulianui/ui/vite";
  export default defineConfig({ plugins: [react(), hulian()] });
  ```

  **治的病**：Vite **有意跳过 linked 包的依赖预打包**（`link:` / workspace / `file:` 指向目录），
  因为它假定你正在改那个包、需要 HMR。于是源码分发的瑚琏回到逐文件 transform 的老路。
  实测同一页面（引 8 个组件，Vite 7.3.6）：

  | 消费方式              | 浏览器模块请求 | dev server RSS |
  | --------------------- | -------------- | -------------- |
  | `pnpm add`（tarball） | 16             | 43 MB          |
  | **软链**              | **250**        | 83 MB          |
  | 软链 + 本插件         | **13**         | 80 MB          |

  请求数差 15 倍，而这只是 8 个组件的量 —— 真实项目引十几个组件、跨多个页面按同样比例放大，
  就是「dev server 常驻数 GB、HMR 卡到点了没反应」。

  **怎么判断**：插件读自己的 realpath 是否还在 `node_modules` 里 —— pnpm 正常安装会落在
  `.pnpm/@hulianui+ui@x.y.z/...`，软链则落在你的仓库目录。所以**正常安装的项目加了也无害**
  （探测到不是软链就什么都不做，且保持安静），可以直接写进项目模板。

  **代价**：预打包意味着库源码不再有 HMR，改 `packages/ui` 后需重启 dev server；
  正在改库时传 `hulian({ prebundle: false })` 换回来。冷启动那次预打包约 4 秒
  （5204 个模块 → 一个 9.4 MB chunk），之后走缓存。

  **刻意不做的事**：不加 `resolve.dedupe`。实测 Vite dev 会把所有 bare `import "react"` 重写到
  同一份预构建产物，React 不会分裂，加了是噪音。这与 `@hulianui/ui/vitest-preset` 需要 dedupe
  并不矛盾 —— 那边走的是 SSR 转换 + Node 解析，没有浏览器侧预构建统一这一层。两个环境两套配置，
  别互相套用。

  `vite` 以 optional peer 声明（`>=5`），不用 Vite 的消费方不受影响。插件只用 `config` /
  `configResolved` 两个钩子与 `optimizeDeps`，这些在 Vite 5~8 都稳定 —— Vite 8 换 Rolldown 后
  预打包仍在，linked 包仍默认跳过。

### Patch Changes

- ce9b419: 消费方产物瘦身：Button 首屏 -75%，凡用图标的组件均 -3.7 KB

  三处改动，都不动任何 API：

  **`_icons` 补 `/*#__PURE__*/` —— 全库受益**

  67 个内联图标都是 `createIcon(...)` 的调用结果。打包器对顶层函数调用一律保守：无法证明无副作用就整条留下。于是**任何组件只要引一个图标，67 个全进它的 bundle**。Button 只用 `Loader2`，产物里却背着 11.6 KB 的完整图标集。加上 PURE 标注后 Tag 从 13.6 KB 降到 9.9 KB（**-27%**），Table、ProTable、MarkdownEditor、Video 各降约 3.7 KB。

  新增图标时记得连 `/*#__PURE__*/` 一起写，`_icons/index.tsx` 顶部有说明。

  **动画引擎改按需加载 —— Button 40.1 KB → 10.0 KB**

  `LazyMotionProvider` 的 `features` 从静态 `domAnimation` 改为 `import()`，约 24 KB 的动画引擎因此切成独立 chunk，不再占用任何组件的首屏关键路径。

  行为上：features 到达之前 `m.*` 渲染为无动画元素，慢网络下「一进页面就播」的入场动画可能少播一次淡入。**不会卡在不可见** —— features 缺席时元素以最终态呈现，不是停在 `opacity: 0`。交互触发的动效（按压、hover、overlay 开合）完全不受影响。文档站逐帧实测：入场动画照常逐帧推进，chunk 到得比动画该开始的时刻还早。

  **ProTable 的虚拟滚动补上文档与测试**

  `virtual` 一直随 `...tableProps` 透传给内部 Table，能力早就有，但整个 `pro-table/` 目录没有一处写着 "virtual"，文档也没提，很容易被当成不支持而把上万行直接铺进 DOM。现在 Props 段显式点名，并加了测试钉住这条隐式透传契约（连同 Table 自身的虚拟滚动 —— 它此前同样没有任何测试保护）。

  **配套：两把尺子 + 一处文档更正**

  - `pnpm size` —— 体积门禁（已进 CI）。pack 出 tarball → 仓库外空白工程 → esbuild 打包量 gzip，基线在 `scripts/size-limits.json`；`--why <入口>` 看体积构成。
  - `pnpm compile-cost` —— 编译压力诊断（不进 CI，耗时受机器负载影响太大）。量 dev 模块图规模、内存，以及 tsc 的 Files/内存/耗时。实测同样 8 个组件，根 barrel 是子路径的 **27 倍模块**；只 import 一个 Button，根 barrel 让 tsc 吃 **722 MB / 3020 files**，子路径只要 105 MB / 83 files —— 而这一层 `optimizeDeps` / `optimizePackageImports` 都救不了，它们只塌缩打包器的模块图，tsserver 照样直面源码。

  `docs/consuming.md` 里「Vite 默认不对 node_modules 里的源码包做预构建」一句按实测更正：Vite 7 对**正常 `pnpm add` 装进来**的瑚琏会自动预打包（16 个模块请求 / 43 MB），**软链消费**才会退回逐文件 transform（250 个请求）——那时 `optimizeDeps.include` 是必需项而非优化项。

- bd4ffd4: 修复：日期族的对外入口与依赖清单在文档 / registry / MCP 三处都对不上

  日期族改走 `@hulianui/ui/date-pickers` 子路径之后，还有四处仍在告诉使用者「从根 barrel 导入」——
  组件文档、registry 的 `meta.import`、conventions 的 `import-from-root-barrel` 约束、MCP 的
  `list_components` 表头。照抄任意一处的结果都是 `TS2305: has no exported member`。

  同时修一个更早就存在的问题：registry 单件安装日期族时只列了 `@mui/material` /
  `@mui/x-date-pickers` / `dayjs`，**漏掉 `@emotion/react` 与 `@emotion/styled`**。registry 的依赖
  是扫源码 import 反推的，而 emotion 是 MUI v9 的样式引擎、组件从不直接 import 它，于是永远扫不出来 ——
  照 registry 装完直接跑不起来。现按「伴生 peer」补齐。

  消费方冒烟门禁也补上了第二个场景（装 MUI + 走子路径），此前 `src/_mui/` 的 exports 映射零覆盖：
  它既不在根 barrel 也不在 showcase barrel，库内 tsc 与 workspace 链接两条路都测不到。

- 9f2ad65: 依赖升级：semver range 内的安全批次 + 组件依赖 minor

  **安全批**（patch / 小 minor，行为无预期变化）：
  react `19.2.7→19.2.8`、tailwindcss `4.3.0→4.3.3`、@tanstack/react-virtual `3.14.2→3.14.9`、
  react-colorful `5.7.0→5.8.0`、@types/react `19.2.16→19.2.18`、@types/react-dom `19.2.3→19.2.4`，
  以及仓库侧的 next `16.2.6→16.2.12`、@next/mdx、@tailwindcss/postcss、turbo `2.9.16→2.10.8`、
  @changesets/cli、msw、@faker-js/faker、@mui/material-nextjs、@tauri-apps/\*。

  **组件依赖批**（minor，但都是运行时行为依赖，已跑全量测试）：
  @base-ui/react `1.5.0→1.6.0`、@mui/material `9.0.1→9.2.0`、@mui/x-date-pickers `9.3.0→9.10.1`、
  recharts `3.8.1→3.10.1`、motion `12.40.0→12.43.0`、lucide-react `1.17.0→1.28.0`。

  **顺带修掉一处版本裂开**：tiptap 的直接依赖此前锁在 3.25.0，而它的传递依赖
  （`@tiptap/extension-bubble-menu` / `extension-floating-menu` / `extensions`）已被解析到 3.29.x，
  `pnpm install` 会报一串 unmet peer。现已把 `@tiptap/react` / `pm` / `starter-kit` /
  `extension-link` / `extension-placeholder` / `tiptap-markdown` 统一到 3.29.2，peer 警告清零。

  验证：3302 个测试全绿、typecheck 通过、文档站 `next build` 通过、12 个入口体积门禁全绿
  （体积零变化 —— 体积门禁在临时工程里全新安装，本来测的就是 range 内的最新依赖）。

  跨大版本的 typescript 7 / vitest 4 / jsdom 30 / @types/node 26 / react-easy-crop 6 不在本次范围内。

- 235cee5: 新增可执行的 `@hulianui/guard` 约束门禁，并让 MCP 安装指引返回页面递归依赖、显式接入清单和安装后检查命令。

  `SelectTrigger` 现在透传原生 button 属性，并在 searchable 模式下正确合并消费方 ref 与内部锚点 ref。

- f4328bb: 修复：升到 TypeScript 6/7 的消费方一 `import { Video }` 就报 TS2882

  `video.tsx` 里的 `import "@vidstack/react/player/styles/base.css"` 是一条 side-effect import，
  而 vidstack 没有随包提供样式表的类型声明。TypeScript **6.0 起** `noUncheckedSideEffectImports`
  默认为 `true`，于是这条 import 直接报错：

  ```
  TS2882: Cannot find module or type declarations for side-effect import of
  '@vidstack/react/player/styles/base.css'.
  ```

  因为瑚琏是**源码分发**（`exports "." → "./src/index.ts"`，消费方直接编译这份源码），
  这不是我们仓内的小事 —— **任何已经升到 TS 6/7 的下游只要引了 Video 就当场编译失败**，
  与我们自己升不升 TypeScript 无关。用 TS 7.0.2 在一个仓库外的干净消费方工程实测复现、并验证修复。

  修法：新增 `src/video/vidstack-css.d.ts` 声明该样式路径，并在 `video.tsx` 顶部加三斜线引用把它
  带进下游的 program（消费方的 tsconfig 只 include 自己的 src，不会自动加载库里的 `.d.ts`）。

  两个刻意的选择，改动时请勿"顺手优化"：

  - **用带包名前缀的通配** `declare module "@vidstack/react/player/styles/*.css"`，而不是全局
    `declare module "*.css"` —— 后者会顺着源码分发渗进消费方的类型环境，把他们自己的
    CSS Module 类型一起吃掉。
  - **三斜线必须排在 `"use client"` 之前**。三斜线指令只在任何语句之前才生效，而 `"use client"`
    是一条 ExpressionStatement；排在它后面会被当成普通注释静默失效（实测过：放下面时消费方仍报
    TS2882，且库内因为 tsconfig 的 `src/**/*.ts` 会自动 include 那份 `.d.ts` 而**假绿**）。
    指令前允许有注释，所以这个顺序对 `"use client"` 本身没有影响。

  对 TS 5.x 消费方无任何影响（那里本就不报这条）。

## 0.14.0

### Minor Changes

- be31a60: 清 issue #19 / #20 / #21 / #31

  **#31 Sortable：`InteractiveAwarePointerSensor.activators` 缺 `override`（0.13.0 回归 · 阻断级）**

  `static activators` 补 `override`。这一行是 0.13.0 随 #26 首次发布时带进来的：本包**发的是源码**（`exports` 指向 `./src/index.ts`，产物里零 `dist/`），所以它会进入**每个消费方**的 tsc program，凡是 tsconfig 开了 `noImplicitOverride` 的工程 `tsc --noEmit` 直接 TS4114 失败。`skipLibCheck` 救不了——它只跳 `.d.ts`，跳不过我们发出去的 `.tsx`。消费方此前除了为一个依赖关掉自己代码的一项检查，没有别的绕法。

  根子在门禁：`tsconfig.base.json` 只有 `strict: true`，而 `noImplicitOverride` 不在 strict 家族里、需单独开，于是库内编译通过、问题只在消费方暴露。现已在 `tsconfig.base.json` 与「消费方身份 typecheck」门禁的 tsconfig 里**双双开启**——后者刻意比库更严一档，因为对发源码的包来说，**库没开的检查项都是漏给消费方的雷**。全仓开启后零违规，即此前只此一处。

  **#19 packaging：新增子路径导出，按需引入不再拖进整棵源码树**

  `exports` 增加 `"./*": "./src/*/index.ts"`，从此可写 `import { Tag } from "@hulianui/ui/tag"`。

  此前 exports 只有 `.` 与 `./showcase`，取任何一个组件都只能走根 barrel；叠加源码分发，消费方的打包器会把整棵 `src/`（700+ tsx）连同全部 26 个 dependencies（tiptap / recharts / vidstack / ogl / MUI …）拉进模块图——即使一个都没用到。实测某 Vite 桌面 App 只用约 15 个组件，dev server 常驻 3.1 GB、CPU ~90%，HMR 卡到「点了没反应」。

  以打包后的真实产物量了一下同一个 `Tag`：

  | 引入方式                     | 模块数 | 带进来的 npm 包 |
  | ---------------------------- | ------ | --------------- |
  | `@hulianui/ui`（根 barrel）  | 5198   | 128             |
  | `@hulianui/ui/tag`（子路径） | 8      | 4               |

  顺带给 `theme` / `access` / `config` / `lib` 四个基础设施目录补了 `index.ts`（它们是根 barrel 已对外的公共 API，却是仅有的几个没有目录入口的），导出面与根 barrel 对应段落逐条对齐——两个入口是同一份公共契约的两种取法，子路径不额外放开内部实现。

  ⚠️ **这不是全自动的瘦身**：根 barrel 的行为完全不变，**仍会拖出全部 26 个 dependencies**，收益只在你改写 import 之后才拿得到。把重依赖组件（`_mui/*` / `markdown-editor` / `video` / `*-chart` / WebGL 系）移出根 barrel 是破坏性改动，留到 1.0。接入指引见 `docs/consuming.md` 第 3 节（含已经踩上又暂不想改 import 时的 Vite 止血办法）。

  消费方冒烟门禁同步挂上三条子路径（普通组件 + 两个需专门补 `index.ts` 的基础设施目录）：exports 映射写错这一类问题，库内 tsc 走相对路径、workspace 链接走目录直读，**两者都测不到**，只有走 pack 产物的真实解析才拦得住。

  **#21 deps：`tiptap-markdown` 升到 0.9.0，unmet peer 警告根除**

  `^0.8.10` → `^0.9.0`。0.8.10 的 peer 锁在 `@tiptap/core@^2.0.3`，而库装的是 v3，于是**每个**消费方安装时都会看到一条 unmet peer WARN（只是警告不阻断，但足以让人怀疑自己装错了）。上游 0.9.0 的 peer 已是 `@tiptap/core@^3.0.1`，属干净升级——因此没有采用 `peerDependencyRules` 静音那条路。`MarkdownEditor` 用到的 `Markdown` 扩展与 `editor.storage.markdown.getMarkdown()` 两处 API 在 0.9.0 均未变，测试全绿。

  **#20 docs(tooltip)：触发器必须用 `render` 注入，写成硬要求**

  `TooltipTrigger` 默认自渲一个 `<button>`，children 是塞进它*里面*而不是替换它——从 HeroUI（`Tooltip.Trigger` 是把 props 合并进子元素）迁过来会很自然地把 `<button>` 当 children 传，结果 DOM 里套成 `button > button`。实测确认：children 形态嵌套 button 数为 1，`render` 形态为 0。

  这个错误 **tsc / eslint / build / 肉眼全都不报**（children 类型完全合法，嵌套 button 在浏览器里照样可点），只有查 a11y 树才看得出来。原文档只提了 `render` 与 flex 截断的关系，那句话隐含「可以不用 render」，反倒容易让人以为 children 是正常用法。现已在 Slots 与「禁忌 / 坑」两处写明是硬要求，并给出正反例。

  顺带补上另一条实测确认的坑：`TooltipContent` 渲染出的 popup **不带 `role="tooltip"`**（整棵树里该 role 计数为 0），写验收 / E2E 脚本时按 `[role="tooltip"]` 查会查不到，请按文本或类名定位。

## 0.13.0

### Minor Changes

- 8ff9043: 清 issue #24–#29，外加两处自查发现的真 bug

  **#24 packaging：源码里的裸 `process` 让消费方 tsc 直接失败**

  新增内部 `lib/is-dev.ts`（模块作用域 `declare const process`），`pagination` 与 `animated-theme-toggler` 的开发期告警改用它。装 `@types/node` 是更坏的解——它会把整套 Node 全局类型灌进浏览器端消费方，`setTimeout` 从此返回 `NodeJS.Timeout` 而非 `number`，反倒掩盖真实的平台错配。

  同时给 CI 加了「以消费方身份 typecheck」门禁（`pnpm pack` 产物 + 仓库外临时目录 + 不装 `@types/node`）。这次的本质不是那两行代码，而是**库的自查环境比消费方宽松**——`packages/ui` 的 tsconfig 里 `types: ["vitest/globals"]` 让 `@types/node` 经 vitest 类型链混了进来，于是「库内 tsc 绿、装出去就挂」这一类问题会持续漏网。

  **#25 Heatmap：区分「无数据」与「值为 0」**

  新增 `emptyCellTone`；`buildMatrix` 的 `get` 缺席时返回 `undefined` 而非 `?? 0`；`HeatmapCellInfo` 增加 `empty` 字段供 `formatTooltip` 判别。

  ⚠️ **一处行为变更**：缺席格的默认 tooltip / `aria-label` 文案从 `Y · X：0` 改为 `Y · X：无数据`，且不受 `emptyCellTone` 门控。颜色保持完全向后兼容（不传 `emptyCellTone` 时与旧版逐字节一致），但 aria-label 谎报「0」属于无障碍缺陷，不宜再 gate。**若你的测试或 e2e 按 aria-label / title 定位缺席格，需要更新选择器。**

  **#26 Sortable：行内交互元素不再劫持拖拽（指针 + 键盘双路）**

  指针路径加 `InteractiveAwarePointerSensor`；键盘路径把 `<li>` 登记为 `activatorNode`，让 dnd-kit 上游那句 `if (activator && event.target !== activator) return false` 生效——此前 `activatorNode` 为 null 会让整条守卫被跳过，行内按钮上的 Enter 被 `preventDefault` 吞掉，键盘用户根本按不动。`handle` 从此只是取向选择，不再是「避免劫持子元素」的必需补丁。

  **#27 TreeSelect：新增 `clearable`**，对齐 Select 已有的语义与视觉。此前单选选中后无法在组件内回到未选态，筛选条件只能收窄不能放宽。

  **#28 Sortable：`renderItem` 的 state 增加 `index`**，省掉消费方 `findIndex` 兜回来，也让行内控件能有带序号的唯一 `aria-label`。

  **#29 Stat：新增 `hint`**（与趋势无关的注脚槽），并对「传了 `deltaLabel` 却没有 `delta`」补开发期告警——原先是静默吞掉，TS 过、控制台干净、页面只少一行字，属最难查的一类。

  **自查发现的两处真 bug（非上述 issue）**

  - **Kanban 整卡拖拽此前完全失效**：卡片守卫用的是无边界 `closest("…[role='button']…")`，而 dnd-kit 会给可拖卡片挂 `role="button"`——守卫命中卡片自己，于是每次按下都被判成「按在交互元素上」。原有测试全部用孤立 `createElement` 断言，测不到真实渲染的卡片，因此一直绿着。现已抽出 `lib/drag-guard.ts` 与 Sortable 共用同一份带边界的实现，并补了基于真实渲染的回归测试。
  - **Dialog / Drawer 正文滚动区裁掉焦点环**：`overflow-y-auto` 会连带把 `overflow-x` 从 `visible` 变成裁剪（CSS 规范：一轴非 visible 时另一轴的 visible 计算成 auto），而 `w-full` 表单控件与滚动容器左右边界零余量，`ring-2 + ring-offset-2` 向外 4px 的两条竖边整条被切掉（症状是「聚焦只剩上下两条线」）。横向改为经 `--hl-overlay-pad` 变量做负边距补偿——覆盖 Popup 内边距时需一并覆盖该变量。

    纵向同样要留（`mt-3 pt-1` / `-mb-1 pb-1`，视觉间距净变化为零）：表单最后一个控件的下边界与滚动容器完全贴合，环往下那 4px 一样会被切掉。纵向只留 4px 而非跟横向一样借 24px——上下方紧挨着标题与 footer，借多了滚动内容会从标题底下穿出一大截。

  - **ModalForm / DrawerForm 的操作按钮**从滚动区移进 `footer` 槽（经 HTML `form` 属性关联提交），长表单时按钮不再跟着滚走。

  **其它**

  - 开发期误用告警统一走新的 `lib/warn-once.ts`，同一误用整个进程只打一次（原先写在 render body 里，每次重渲染都打、StrictMode 下翻倍）。
  - FAB 补 `draggable` 示例与文档（此前 showcase 里没有任何可拖示例，用户会以为拖拽坏了）；拖拽期间不再套用按压缩放（缩小表达「按进平面」，与拖拽的「拿起来移动」语义相反），并补上缺失的 `onPointerCancel` 重置。

- 8ff9043: 动效手感统一：曲线 SSOT 打通、浮层从触发器长出、按压反馈铺开

  对照 Emil Kowalski 的动效判据（easing / duration / 物理性 / 可中断性 / 性能 / 内聚性）做的一轮系统性打磨。行为变更，无 API 破坏。

  **曲线 SSOT 打通（覆盖面最大）**

  - `@hulianui/tokens` 的 preset.css 新增 `@theme` 缓动块：把 Tailwind 内置的 `--ease-out` / `--ease-in-out` 覆盖为瑚琏曲线，并新增 `--ease-drawer`（iOS/Ionic 抽屉曲线）。
  - 同时覆盖 `--default-transition-timing-function` —— 库内 90+ 个组件写的是裸 `transition-colors`，此前全部走 Tailwind 默认的 `cubic-bezier(0.4, 0, 0.2, 1)`，与 motion token 驱动的动效并存两套手感。现已统一。
  - `motion/tokens.ts` 补 `motionEase.drawer` / `motionEaseCss.drawer`。

  **浮层从触发器长出**

  13 个 Base UI overlay（Tooltip / Popover / Select / Menu / ContextMenu / Combobox / Cascader / HoverCard / Popconfirm / TreeSelect / DateField / DateRangePicker / TimePicker）接上 `--transform-origin`，进出场不再从自身中心缩放。Dialog / AlertDialog / Modal 保持居中（它们不锚定触发器）。

  **按压反馈**

  - 新增导出 `pressableClass` —— `pressable`（motion 版）的纯 CSS 平替，零 motion 运行时。
  - 铺到 Fab（主钮 + 子动作）、Toggle、Segmented、SocialButton、Choicebox（大卡用 0.99）；ActionSheet 走 active 底色（移动端全宽条目变色比缩放更贴原生）。

  **其它**

  - Drawer / ActionSheet 面板改用 drawer 曲线 + 300ms，遮罩淡入与面板滑动解耦（原先共用一套参数）。
  - Command 命令面板去掉缩放进场、缩至 150ms 纯淡入 —— ⌘K 是键盘高频入口，位移进场会让每次唤起慢半拍。
  - Tooltip 支持 `data-instant`：同组内已有 tooltip 打开时，相邻触发器瞬时显示（跳过延迟与动画）。
  - 清零 `transition-all`（Fab / BentoGrid / VoiceRecord / InfiniteMenu / ShimmerButton 改指名属性）。
  - VoiceRecord 波形条从动态 `height` 改为 `scaleY` —— 每 100ms 刷新、十余条同时动 height 会逐帧触发整行 flex 重排。
  - Folder 的 `ease-in` 改 `ease-out`。

  **文档**

  文档站新增 `/theme/motion` —— `/theme` 下此前有色彩/圆角/阴影/间距等页，唯独动效缺席。新页含曲线手感对比（悬停即看）、时长阶梯、「该不该动」的频率判据，以及按压反馈与浮层原点的接法。

## 0.12.0

### Minor Changes

- 64106c0: 下游缺口回流（二）：日期时间族补齐 + 图标选择器 + 路由页签条 + Tree 虚拟滚动与拖拽

  承接 0.11.0，把两份下游缺口清单（`5069tk-app/docs/HULIAN-GAPS.md`、`hulian-admin` 的
  `gap-matrix.md`）里剩下的**能力型**条目一次清完。0.11.0 处理的是缺陷与集成契约，这一版是补能力。

  **新增组件（4 件）**

  - **`DateField`** —— 零依赖单日期选择器（forms/datetime）。此前库里只有 `_mui` 那份 MUI X 桥的
    `DatePicker`，想选一个日期就得把整条 MUI + emotion 拖进来、还得记得挂 `MuiBridgeProvider`。
    本件走 Base UI Popover + dayjs，与 `DateRangePicker` 同源（共用新抽出的 `lib/date` 里的
    `monthMatrix` / `WEEKDAY_LABELS`）。

    - `picker: "date" | "month" | "year"` 三粒度，值形状随之为 `YYYY-MM-DD` / `YYYY-MM` / `YYYY`
      —— 一并补掉 gap-matrix a9 说的「`year` 类型完全缺失」
    - 面板标题可点，逐层上卷 date → month → year；`picker` 决定「点到哪一层就提交」
    - `minDate` / `maxDate` / `disabledDate` / `displayFormat` / `clearable` / `showToday`
    - 年份面板按**十年段**对齐（2020–2029 + 前后各一格补位），不是十二年段 —— 人对「20 年代」
      有直觉，2016–2027 这种切法读起来没有着落

  - **`TimePicker`** —— 零依赖时间选择器（forms/datetime）。此前只有 `_mui/TimeField`
    （分段键盘输入、无浮层、无 min/max/step），要 el-time-picker 那种「点开选」只能自己搓。
    时/分/秒三列浮层 + `minuteStep`/`secondStep` + `minTime`/`maxTime` 逐列禁用。
    两处值得记下的实现取舍：

    1. **逐列禁用的判据是「整段与范围有无交集」，不是「端点是否越界」**。`minTime="09:30"` 时
       9 点这一格仍可选（9:30~9:59 可达），被禁的是 9 点内 30 分之前的分钟；照「端点越界即禁」
       写会把整个 9 点误禁
    2. **尚未选值时存在一个隐含基准** `clamp(00:00:00, [min,max])`。否则 `minTime="09:30"` 下
       基准小时恒为 0，分钟列会被整列判死，面板看着像坏了
       另导出 `parseTime` / `formatTimeParts` / `clampTime` / `snapToStep` 等纯函数供表单校验复用
       （`formatTime` 已被 Video 占用，故对外叫 `formatTimeParts`）。

  - **`IconPicker`**（gap-matrix a8）—— 分类页签 + 跨类搜索（名字/中文别名）+ 网格 + 最近使用。
    **图标集不进组件库**：`sources[].renderIcon` 把「名字 → 节点」的映射交给消费方，
    lucide / iconfont / 本地 svg 三种来源都能接，库自身不为了一个选择器把几千个图标打进每个包里。
    搜索**跨全部分类**（用户找图标时心里没有「它属于哪一类」这个概念），故搜索期间分类页签隐藏。

  - **`RouteTabs`**（gap-matrix a17）—— 中后台多标签工作区那条页签栏，从 `AdminLayout` 里抽出来
    独立可用。补齐右键菜单（关闭其他/左侧/右侧/全部/刷新）、固定页签、拖拽调序、
    激活项滚入视口、溢出左右滚动按钮。
    **顺带根治一个真 bug**：`AdminLayout` 内置那版在受控模式下「关闭其他/全部」只调了 `setActive`、
    没有任何对外回调，消费方点了看着毫无反应；且「关闭全部」实为 `closeOthers`，与菜单文案对不上。
    现在 `AdminLayout` 内嵌 `RouteTabs` 并新增 `onTabsAction` 出口（受控时是唯一出口），
    `closeAll` 也修正为「关全部可关页签（含当前页）」。批量动作的判定抽成纯函数
    （`affectedKeys` / `nextActiveKey` / `isClosable` / `orderTabs` / `reorderTabs`）一并导出，
    让消费方与组件用同一份口径，不各算各的。

  **既有组件增强**

  - **`Tree` 虚拟滚动 + 拖拽排序**（gap-matrix a13 后半 + 5069tk #7）

    - `virtual`：几百上千节点的权限树/组织树。**开启后强制平铺渲染** —— 没有展开过渡、
      `showLine` 连接线失效（平铺后没有嵌套 DOM 可挂线），已写进禁忌区
    - `draggable` + `onDrop` + `allowDropInside`：原生 HTML5 拖放，**不引 dnd-kit**
      （Table 刚为「不开拖拽也被迫拉起整条 dnd-kit」付过代价）。顺序不归组件，
      `onDrop` 只回传「谁落到谁的哪一侧」。已拦三种非法落点：丢到自己身上、丢进自己的子树（成环）、
      `inside` 到自己的直接父级（等于没动却会触发一次写库）
    - 落点几何函数对**非有限值**做了守卫：NaN 参与比较时两个分支都为假，会静默落到 `inside`
      ——那是改父级，三种落点里最危险的一种

  - **`SearchForm` 控件类型补齐**（gap-matrix a14）：新增 `number` / `number-range` /
    `datetime` / `datetime-range` / `multi-select` / `remote-select`（后者直接复用 RemoteSelect 的
    `fetcher` / `resolveValue` 契约，不另立平行类型）。值形状按类型定：`*-range` 恒为二元组、
    多值字段为数组，重置后各自回到对应空形状。
    **operator 刻意不进 `SearchForm`** —— 那是后端查询契约，塞进来会让通用组件编码某一家后端的协议。

  - **`_mui/DatePicker` / `DateTimePicker` 透传补齐**（gap-matrix a9）：`views` / `openTo` /
    `format` / `disabledDate`。`disabledDate` 对外收 ISO 日期串、在桥这层转 Dayjs，
    免得消费方为一个禁用判定被迫认识 dayjs。

  - **`Sparkline` 新增 `baseline`**（5069tk #12）：在指定数值处画一条横向虚线（上期均值 / 目标值 /
    及格线），让序列有个「对比的参照」而不只是形状。基准值会一并纳入归一化域，保证它落在视口内。
    另导出纯函数 `valueToY`，与 `normalize` 共用同一条归一口径。

  - **`ProTable` 改吃 `Pagination` 的 `totalItems`**：不再在内部手算 `Math.ceil(total/pageSize)`，
    页数换算只留一处，边界（0 条 / 整除）不会两边各算各的。

  - **`Listbox` 新增 `style`**：用于表达 Tailwind 类给不出的动态值（`Transfer` 的 `listHeight` 要用）。

  **新增 i18n 文案**：`adminLayout.closeLeft` / `closeRight` / `refreshTab` / `scrollLeft` / `scrollRight`。

  **行为变化提示**：`AdminLayout` 的「关闭全部」语义修正为关全部可关页签（此前等同「关闭其他」）；
  受控页签的批量动作现在需要接 `onTabsAction` 才会生效（此前根本不生效）。其余全部为可选新 prop
  或新组件，既有用法零影响。

## 0.11.0

### Minor Changes

- 38d57d5: 下游 dogfood 缺口回流：可访问性 / 集成契约 / 表格·表单能力补齐

  本轮全部条目来自两个真实消费方在实现页面时记录的缺口清单（`5069tk-app/docs/HULIAN-GAPS.md`
  与 `hulian-admin` 的 `gap-matrix.md`），不是凭空设计的 API。0.10.0 已闭合的那批不再重复。

  **修的是缺陷（会产出功能性问题，不只是不方便）**

  - **`Link` 补 `render` 口子，消除死锚点。** `Link` 是纯皮肤 `<a>`，`LinkProps` 里没有 `render`，
    于是 `<Link render={<NextLink href="…" />}>` 把 `render` 当未知 DOM 属性交给 `<a>`（React 静默丢弃），
    **`href` 从头到尾没传下去**。产出的是一个看起来像链接、点了没反应、也没有 `link` role 的 `<a>` ——
    视觉与 hover 全对，只有点击和 `getByRole("link")` 会露馅，读屏用户完全拿不到它。
    现照 `Button` 的同款 `cloneElement` 范式合并皮肤与 props，`external` 的 `target`/`rel` 与外链图标一并生效。

  - **`Table` 不开 `rowDraggable` 时不再执行任何 dnd-kit hook。** `useSensors` 原先写在组件顶层
    （hook 不可条件调用），任何用了 `Table` 的下游都会被迫拉起整条 dnd-kit 运行时。下游 vitest 里
    `@dnd-kit/*` 没有 `exports` 字段、只有 legacy main/module，解析出第二份 React 后整页崩，
    而栈顶落在 dnd-kit 内部、几乎无法归因到「表格没开拖拽」。现把 sensors 收进只在 `dragEnabled`
    时挂载的 `RowDndProvider`（`useSortable` 本就只在 `DraggableRow` 里），并加了一条盯住
    「hook 有没有被调用」本身的回归测试。

  - **`AnimatedThemeToggler` 缺 `ThemeProvider` 不再 throw。** 原先直接抛 = 整页白屏，一个装饰性
    开关不该有这种杀伤力。现降级为自持主题态：直接读写 `<html data-theme>` 与同一个 localStorage
    键，dev 下打一条指明「少挂了 ThemeProvider」的告警。新增导出 `useThemeOptional`（缺上下文返回
    `null`）与 `THEME_STORAGE_KEY`；`useTheme` 的强约束语义不变，应用代码想要「缺 Provider 就报错」
    继续用它。

  - **`Radio` 支持无障碍名。** `RadioProps` 此前只有 `value/disabled/label/id/className`，
    不给 `label`（图标卡片、自定义排版）时读屏只报「单选按钮」，拿不到这是哪个选项 —— 是真实的
    a11y 缺陷，不只是测试不好写。现透传 `aria-label` / `aria-labelledby` / `aria-describedby` 到 Root。

  - **`Input` 转发 `ref` 到内层原生 `<input>`**（不是外壳 span）。`focus()` / `select()` / 取 `.value` /
    react-hook-form 的 `register()` 都指望拿到原生控件；此前不转发，消费方只能「受控值 + 包一层容器查 DOM」绕。

  - **`Tree` 三条行为缺陷**：
    - `disabled` 改为**只挡选中/勾选，不挡展开** —— 此前禁用父节点连箭头都点不动，整棵子树彻底不可达。
    - 新增 `expandTrigger?: "row" | "icon"`（默认 `"row"`，行为不变）。默认下有子节点的行点了只展开、
      **永远选不中**；要选目录/部门/任意层级分类改 `"icon"`：只有箭头管展开，行归 select/check。
      「只能选叶子」是这个默认值的副作用，**不是契约**。
    - `TreeNode` 新增 `searchText?: string`。`label` 是 `ReactNode` 时，内置搜索与键盘首字母跳转
      此前会退化成拿 `key` 去匹配 —— 用户按看得见的文字搜一条都搜不出来。搜索与 typeahead 现共用
      同一条取值口径（新导出纯函数 `nodeSearchText`）。
    - 顺带：搜索平铺态下点父节点此前是切一个当下被忽略的 expanded 位（即毫无反应），现改为 select，
      并补上选中高亮与 `aria-selected`。

  **能力补齐**

  - **`Pagination` 接总条数口径**：新增 `totalItems` + `pageSize`。原有的 `total` 是**总页数**，
    与几乎所有后端回的 `total`（总条数）语义相反，此前每个消费方都在调用处补一次 `Math.ceil`，
    边界（0 条 / 整除）上最容易各算各的。两者同传以 `total` 为准并在 dev 下告警；
    `total` 的语义修正留到 1.0 主版本一次性做。同时补 `showTotal`（默认「共 N 条」，可传函数拿到
    条目区间）与 `showQuickJumper`（回车/失焦提交，自动夹紧）。

  - **`Table` 新增 `onRowDoubleClick`**，对上后台列表「双击进编辑」的老习惯。与 `onRowClick` 相互
    独立可同传，行内交互元素复用同一条冒泡隔离。

  - **`Transfer` 新增 `listHeight`（默认 240）与 `showSelectAll`。** 面板列表区高度此前是硬编码的
    `max-h-60`，几百节点的权限/部门数据下被挤成一条缝，只能在外面改样式绕。全选**只作用于当前
    过滤结果里的可用项** —— 搜出 3 条时点全选不会把看不见的另外 200 条也勾上。
    （配套给 `Listbox` 加了 `style`，用于表达 Tailwind 类给不出的动态值。）

  - **`LogViewer` 面向流式日志**：`autoScroll` 从「每次渲染无条件贴底」改为**黏底** —— 只在用户
    本就停在底部时跟随，上滚看历史不再被新行拽回去，滚回底部自动恢复（判定留 8px 容差，
    亚像素与惯性滚动会让 `scrollTop` 差零点几）。新增 `maxLines`：一条跑几小时的构建流会把几万个
    DOM 节点堆在页面里，滚动直接卡死。

  - **`Switch` 新增 `size`（sm/md/lg）与 `touchTarget`。** 此前只有一档 24px 高的轨道且无尺寸开关，
    低于移动端触控目标推荐值，消费方只能自己在外面包一层 ≥44px 的可点区。`touchTarget` 扩出的是
    不可见命中区，不占布局不改视觉；默认关，因为它会上下各溢出约 10px，桌面端密排表单里可能压到邻居。
    `md` 档与加这个 prop 之前逐像素一致。

  - **`Alert` 新增 `tone="brand"`**，与 Tag / Button / Badge 对齐同一套 tone 取值。`info` 保留为
    历史别名（同配方、不会移除），新代码用 `brand`。

  - **`Collapsible` 的 Trigger 加 `min-h-11`（44px）。** 它常配单行短文案，仅靠 `py-2.5` 只有 40px。

  **集成契约显式化（此前一字未写，每个下游各查一遍）**

  - 新增 **`@hulianui/ui/vitest-preset`** 导出：`withHulian(config)` 一行合并消费方 Vitest/Vite
    所需的解析配置，另导出 `hulianDedupe` / `hulianConditions` / `hulianMainFields` / `hulianInlineDeps`
    四个常量供自拼。瑚琏是源码分发，消费方的解析器要负责找瑚琏的第三方依赖，而这些依赖恰好横跨
    四种模块形态（自研零依赖件 / 纯 ESM peer / 有 exports 但 `import` 指向 `.cjs.mjs` 壳 / 无 exports
    只有 legacy main-module），各需一条不同配置。踩中时的症状是 `useRef`/`useId`/`useContext`/`useMemo`
    读到 null，**且栈顶落在第三方包内部**，每次都像是「那个组件坏了」。

  - 新增 **`docs/consuming.md`** 并从 README 置顶引用，写明上面这条与「`_mui` 桥接族必须置于
    `MuiBridgeProvider` 之内」。后者不挂的后果是硬故障：桥主题把 `theme.alpha` 重写成 `color-mix`，
    MUI 核心件会对 `var(--color-*)` 调 `alpha()` 直接抛 `Unsupported color`，**真实浏览器同样触发**。
    六份 `_mui` 组件文档（Rating / Stepper / Calendar / DatePicker / DateTimePicker / TimeField）
    顶部均已补上这条前置条件 —— 此前 showcase 套了 Provider、文档只字未提，照文档抄必踩。

  **行为变化提示（均为修正，非新增开关）**：`Tree` 的 disabled 节点现可展开；`Tree` 搜索态点父节点
  现会 select；`LogViewer` 的 `autoScroll` 现是黏底而非强制贴底；`Collapsible` Trigger 最小高度
  40px→44px。其余全部为可选新 prop，不传时与本版之前逐字一致。

## 0.10.0

### Minor Changes

- 新增 ColorField —— 紧凑单行颜色输入框（forms/advanced） <!-- parity-id: ui-0.10.0-color-field -->

  表单里一行的颜色输入：左侧色块调起系统取色器 + 十六进制文本输入。与 ColorPicker 的分工是「不抢版面」——后者是完整取色面板（饱和度方块 + 格式切换器），适合独立占一块地方；ColorField 适合主题配置表、设计 token 编辑器这类一行一色的场景。

  - 短写自动展开：`#abc` → `#aabbcc`（逐位重复，不是 `#abc000`）
  - 内部维护草稿态，解决受控颜色输入没法手输的问题：受控值经规范化后回灌会让人敲到 `#3` 就被打回，所以键入期间以草稿为准、只在解析成功时抛值、失焦丢草稿归一
  - `onValueChange` 参数恒为规范化后的 `#rrggbb`，输入不合法时不触发
  - 草稿不合法时自身标红，无需外部传 `invalid`
  - 另导出纯函数 `normalizeHex` / `isHexColor`，供消费方校验导入的主题配置
  - 尺寸 sm/md/lg 复用 Input 的外壳变体，色块随之缩放

  动因：Quay 从 HeroUI 收敛到瑚琏时，`ColorField`（hex 文本输入）是库里唯一缺的等价物 —— 现有 ColorPicker 是完整面板，塞进设置页一行会撑坏版式。

- ProTable 托管模式增强：defaultSorting / params，以及内联 request 的无限请求防呆 <!-- parity-id: ui-0.10.0-pro-table -->

  - `defaultSorting?: SortingState`：托管模式内部排序 state 的**首次挂载初值**（非受控默认值语义，后续改 prop 不回灌）。首拉即带 sort，因此能表达「默认按某列倒序」。展示模式的默认排序仍直接传受控 `sorting`
  - `params?: Record<string, unknown>`：托管模式固定查询参数，**浅比较**（键集合 + `Object.is` 逐值）后内容变化才回第 1 页重查，仅引用变化不触发——所以 `params={{ scopeId }}` 写内联对象字面量无需 `useMemo`
  - `request` 改由 ref 持有最新引用并**移出 effect 依赖数组**，改用 `managed = Boolean(request)` 驱动首拉。此前消费者写内联 `request={async (p) => …}` 会每次渲染换身份 → 无限请求

  `ProTableRequestParams` 增 `params` 字段（运行时恒有值，未传 prop 时为 `{}`）。**刻意不并入 `filters`**：`filters` 只装查询区提交值，固定条件不该被同名 filter 覆盖、也不该受查询区「重置」影响；需要合并的在 request 内自己写 `{ ...p.filters, ...p.params }`。

  两个已知代价，均已写进 pro-table.md 禁忌区：

  1. request 移出依赖后，「换一个 request 函数」本身不再触发重查（antd ProTable 同款取舍），要刷新请改 `params` 或调 `actionRef.reload()`
  2. `params` 只做浅比较，嵌套对象/数组每次 render 换引用仍会每次重查——组件层不兜底深比较，请拍平成一层或自己保持引用稳定

  `params` 变化的重置走「渲染期派生 state」而非 `useEffect`，好让新 params 与 `page=1` 在同一次提交生效，避免先用旧页码发一次废请求。

- 新增 RemoteSelect —— 远程搜索选择器（forms/advanced），含 multiple 多选 <!-- parity-id: ui-0.10.0-remote-select -->

  补上库里唯一缺的「远程数据」能力：此前 Combobox 只有 Base UI 的本地 filter，选项必须先全量落到前端，门店/会员/商品这类几万条的字典没法用。RemoteSelect 把过滤权交给服务端。

  - `fetcher(query, { page, pageSize, signal })` 数据源，`signal` 在被新一次搜索取代时 abort；同时用请求序号丢弃过期响应（只 abort 不够——fetcher 可能忽略 signal，慢响应后到会覆盖新结果）
  - 输入防抖（默认 300ms），loading / 空态、`共 N 条` 页脚
  - 滚到底自动追加下一页；`total` 缺省时按「本页满页即可能还有」推断
  - **`resolveValue(values)` 初值回显**：编辑表单打开时 value 常不在首屏那一页里（在第 7 页、或被搜索词过滤掉），只有它能把 label 解出来。与 `fetcher` 是两个后端语义（按关键词分页搜 vs 按主键批量取），刻意不合并
  - `multiple` 多选复用 ComboboxChips 皮肤，已选但未加载的 value 同样靠 resolveValue 解出 chip 文案；chip 严格按 value 顺序渲染——底层 ChipRemove 按渲染序绑定 `selectedValue[index]`，乱序会删错项
  - `labelKey` / `valueKey` 映射任意后端字段名，`renderOption` 可拿到 `raw` 原始行

  顺带给 `ComboboxContent` 加了两个可选项（不设即与此前完全一致）：`onListScroll`（列表滚动回调，用于滚到底加载更多）与 `footer`（列表下方常驻页脚，不随列表滚动）。

  动因：对标 hulian-admin Vue 后台的 `baInput/remoteSelect.vue`（355 行），React 侧缺等价物，表单页的远程字典只能各自手搓。

- Select 新增 clearable / searchable / loading 与选项分组 <!-- parity-id: ui-0.10.0-select -->

  把 el-select 上最常用的几个开关补齐，心智对齐——都挂在 `<Select>` 上，而不是散到 Trigger / Content 子件。全部可选、默认关闭，既有用法零影响。

  - `clearable`：有值时 Trigger 右侧浮出清除按钮（常态 hidden，`group-hover` / `group-focus-within` 才显形），单选回传 `onValueChange(null)`、多选回传 `[]`。清除按钮是 Trigger 的兄弟节点而非嵌在 `<button>` 里（嵌套按钮非法且会吞点击）
  - `searchable`：切到 Combobox 搜索皮肤，过滤 100% 由 Base UI Combobox 承担，未自造搜索逻辑。对外值形状仍是 `string` / `string[]`，内部做 `string ⇄ { value, label }` 搬运
  - `searchPlaceholder`（默认「搜索」）/ `emptyMessage`（默认「无匹配项」）
  - `loading` + `loadingText`：Trigger 图标换 Spinner，浮层只出加载占位不渲染选项；loading 期间不给清除按钮
  - 新增导出 `SelectGroup` / `SelectGroupLabel`：Base UI 1.5.0 早有分组能力，瑚琏此前未暴露

  两处刻意的取舍：

  1. `clearable` 开启后，组件对**非受控**用法接管为内部受控镜像——要能程序化置空就得拿得到值，而 Base UI 的 store 不对外暴露。未开 `clearable` 时 value 归属与 DOM 结构与旧版完全一致（不加包裹层），分两条路径以保证既有消费方零影响
  2. `searchable` 与 `SelectGroup` 不能同时生效：该皮肤下列表由 items 过滤结果驱动（Base UI Combobox 的 List 只对函数式 children 走 filteredItems），静态声明的分组会被拍平。已写进 select.md 禁忌区

  新增导出类型：`SelectGroupProps` / `SelectGroupLabelProps` / `SelectItemData`。

- Table 新增列几何能力与行拖拽排序 <!-- parity-id: ui-0.10.0-table -->

  补齐对标 el-table-column 的列控制，以及列表页排序的刚需交互。两组能力默认全关，不传 prop 时行为与改造前逐字一致。

  **列几何**

  - `layout?: "auto" | "fixed"`（默认 `auto`）：`auto` 下只有显式写了 `size` / `minSize` / `maxSize` 的列才落宽度，避免未声明的列被拍成等宽；`fixed` 下每列按 `getSize()` 出实宽，表宽取 `table.getTotalSize()` 并以 `min-w-full` 兜底
  - `resizable?: boolean`：表头右缘拖拽手柄（`role="separator"`），`columnResizeMode: "onChange"` 实时改宽、双击复位；开启即强制 `layout="fixed"`。内建前插列（`__select__` / `__expander__` / `__drag__`）恒不可调宽，单列可用 `ColumnDef.enableResizing=false` 关掉
  - `columnSizing` / `onColumnSizingChange`：受控列宽，家风同 `sorting` / `rowSelection`
  - `ColumnMeta` 增 `align` / `headerAlign` / `ellipsis` 三项（对应 el 的 `align` / `header-align` / `show-overflow-tooltip`）。`ellipsis` 列的溢出文本悬停出 Tooltip，触发器强制 render 成 `<span>` —— 默认的 `<button>` 会被行点击的 `ROW_INTERACTIVE_SELECTOR` 命中，导致整列点不动行

  列宽契约沿用 TanStack 原生 `size` / `minSize` / `maxSize`（不发明 `width` 平行 API），th 与 td 共用同一个内联 style 对象，不使用 colgroup。固定列的 sticky offset 随列宽变化同帧重算。

  **行拖拽排序**

  - `rowDraggable?: boolean` + `dragHandle?: "row" | "cell"`（默认 `cell`，前插 `__drag__` 手柄列）
  - `onRowDragEnd?: (e: RowDragEndEvent<TData>) => void`，载荷含 `activeId` / `overId` / `activeIndex` / `overIndex` / `position` / `activeRow` / `overRow` / `nextData`；`position` 的推导与 baTable 的 `newIndex > oldIndex ? "down" : "up"` 同构，便于直接映射后端 `dragSort` 接口
  - `getRowCanDrag?: (row, index) => boolean` 锁定指定行；树形子行（depth > 0）恒禁用

  **顺序不归组件管**：Table 从不改 `data`，只回报落点，重排由消费方落库或本地乐观更新。基于已在依赖里的 @dnd-kit，未引入新依赖。落点指示线用 inset box-shadow 而非 border —— `border-collapse` 下 border 会与相邻行分隔线合并、顶掉 1~2px 行高。

  新增导出类型：`TableColumnAlign` / `ColumnSizingState` / `RowDragEndEvent` / `RowDropPosition`。

- Upload 新增 limit / renderPreview / sortable，并拆出传输层 useUpload <!-- parity-id: ui-0.10.0-upload -->

  **皮肤层**

  - `limit`：数量上限，按受控 `files.length` 计。达标后触发器整体禁用（`aria-disabled` + `tabIndex=-1` + input disabled）并渲染「已选 n/limit」计数；本次选择中超出剩余名额的文件进 `onReject`，`reason` 新增 `"limit"` 分支
  - `renderPreview?: (file) => ReactNode`：返回非空节点时列表项左侧变 40px 缩略图位，状态点降级为右下角标；返回 null 回落默认状态圆点
  - `sortable` + `onSort`：手柄式拖拽调序（@dnd-kit，与 Sortable/Kanban 同源）。顺序仍受控，只给 `sortable` 不给 `onSort` 会静默退回静态列表
  - `UploadFile` 增 `url`（上传完成后的远端地址，不参与组件内部逻辑）与 `raw`（原始 File 句柄，供 `renderPreview` 做 `createObjectURL` 本地预览）
  - 上传中的进度条补 `role="progressbar"` + `aria-valuenow/min/max` + 百分比文本，越界值内部 clamp 到 0–100
  - 另导出纯函数 `moveUploadFile(files, activeId, overId)`：调序核心，原地或未知 id 时返回同一引用，便于避免无谓 `onSort`

  **传输层（新文件 use-upload.ts）**

  `useUpload({ request, concurrency?, onChange?, onSuccess?, onError? })` → `{ files, add, remove, retry, reorder, clear, uploading }`。

  `request(file, { onProgress, signal })` 由消费者提供，库内**不存在** action / headers / withCredentials / 信封解包——对后端零假设。它提供的是纯前端并发编排：队列闸门（默认并发 3）、AbortController 取消、进度状态机。`remove` / `clear` / 卸载会 abort 对应请求，且迟到的 resolve 被丢弃，不会复活已移除的行。

  之所以下放到通用库而不是留给每个消费方：这类队列各自手搓必然各带一份竞态 bug，定位与 `useForm` 同级。目录因此是 8 个文件（6 件套 + use-upload.ts/.test.tsx），照 `src/form/` 既有先例分段导出。

  已知取舍：`sortable` 让 upload.tsx 静态 import 了 @dnd-kit，未用该功能的消费者在 source 分发下也会打进包（未引新依赖，但确实增加 Upload 最小体积）；`limit` 按受控 `files.length` 计，非受控用法下只能拦住「单次选太多」，拦不住累计。两点均已写进 upload.md。

- fix(nav-menu): collapsed 态飞出层补齐无限级级联，并改用 fixed 定位逃出侧栏裁剪 <!-- parity-id: ui-0.10.0-nav-menu -->

  收起态此前有两处**功能缺失**，叠在一起等于「侧栏收起后没有子菜单」：

  **1. 只渲染一级子项。** 旧实现的 collapsed 分支是 `item.children!.map(FlyoutLeaf)` —— 没有递归。
  三级及以下的菜单项在 DOM 里**根本不存在**（不是隐藏，是不渲染），窄屏/收起态下彻底不可达。
  现在飞出层递归渲染整棵子树，与 inline 态能力对齐：

  - 每层一个 `role="group"` 面板，父项带 `aria-haspopup` + 右向 chevron，显隐靠
    `li:hover>&` / `li:focus-within>&` **直接子选择器**（不用同名 `group-hover/x:`——那是后代选择器，
    祖先 hover 会连带点亮所有后代面板，三四级同时炸开）
  - 键盘改走「级联菜单」语义：`→` 进子层、`←`/`Esc` 回父层、`↑↓` 只在**同层兄弟**间移动、
    `Home/End` 落本层首尾；roving tabindex 贯穿全树（整棵树一个 tab 落点）
  - 深层项选中时，tab 落点收敛到它的**顶层祖先**（图标轨上真实可见的那颗），不落进未展开的深处；
    祖先链带 `data-selected` 弱高亮

  **2. 面板被祖先 `overflow` 整块裁掉。** 图标轨几乎总住在可滚动的侧栏容器里——`AdminLayout`
  自己就把 NavMenu 包在 `ScrollArea` 中。`position: absolute` 的面板会被那个祖先裁掉：面板在 DOM 里、
  有尺寸、`opacity: 1`，**却一个像素都画不出来**（`elementFromPoint` 打到的是内容区）。
  所以第一层面板改用 `position: fixed` + JS 实测坐标（挂载时量一次，`scroll` 捕获阶段与 `resize`
  时重算）；第二层起仍是 `absolute`，因为它们的祖先已经是不裁剪的面板。

  未定位的那一帧**不用 `visibility: hidden` 兜**：那会把整棵子树摘出无障碍树，等于把上面刚补的
  「深层项 DOM 恒在」再拿掉一半。面板静息态本就是 `opacity-0`，首帧位置不对也画不出来。

  已知代价（已写进 nav-menu.md 禁忌区）：把图标轨放进**不派发 scroll 事件的自定义滚动实现**时，
  第一层面板的位置会失准。

## 0.9.0

### Minor Changes

- 72b94d4: Toast 语调补齐五档：`ToastTone` 由 `info | danger | neutral` 扩到 `neutral | info | success | warning | danger`，与 Alert / Tag 对齐。

  `success` / `warning` 复用 tokens 里早已存在的 `--color-success` / `--color-warning`（此前类型注释所述「token 无」与事实不符），左边条与标题着色随之补 `border-l-success` / `text-success` 与 `border-l-warning` / `text-warning`。消费端不必再把成功态降级成 `info`、警告态降级成 `neutral`。

  `priority` 维持现状：仅 `danger` 走 `high`（assertive 打断播报），`warning` 与其余 tone 一样是 polite。纯新增，无破坏性变更。

### Patch Changes

- 20c98d3: fix(dialog): DialogContent 封顶 85dvh 并让正文内部滚动

  此前 Popup 没有任何高度约束与 overflow 处理，内容一长就顶穿视口：正文向上下溢出屏幕，
  footer 被推到可视区外，「确定 / 保存」按钮点不到，且没有任何滚动条可用。表单类弹窗
  （多凭据字段 + 说明 Alert）必然触发。

  改为与 DrawerContent 同一套三段式（该组件早已是此写法，两者此前行为不一致）：

  - Popup: `flex max-h-[85dvh] flex-col`
  - Title / Description: `shrink-0`
  - 正文: `min-h-0 flex-1 overflow-y-auto`（`min-h-0` 必需，否则 flex item 的
    `min-height:auto` 会让正文撑开父级、overflow 永不生效）
  - Footer: `shrink-0`

  短内容不受影响：未达 max-h 时弹窗仍按内容高度自适应，不出滚动条。
  ModalForm / DrawerForm 复用 Dialog 引擎，一并受益。

## 0.8.0

### Minor Changes

- 7830039: AdminLayout 新增 `breakpoint` 响应式断点（与 LayoutSider 同语义：视口 ≤ 断点自动收起侧栏、> 时展开；受控时只回调 onCollapsedChange），修复窄屏侧栏挤占屏宽（#14）；ToastProvider 支持透传渲染 children，包裹式 `<ToastProvider><App/></ToastProvider>` 不再静默吞掉应用子树（#13）。

## 0.7.1

### Patch Changes

- 5ea7c69: MarkdownEditor：tiptap-markdown 0.8.x 类型绑 @tiptap/core v2，源码分发下消费方 tsc 报 Extension 与 AnyExtension 不匹配（vite 构建不受影响）——extensions 处显式收口为 AnyExtension，消费方 tsc 恢复干净。

## 0.7.0

### Minor Changes

- eec0d69: BarChart horizontal 类目轴宽按最长标签自适应（CJK 全角估宽·48–160px）+ yAxisWidth 逃生舱，修复 CJK ≥4 字截断（#6）；Heatmap 支持小数值域 domain=[min,max] 按值域比例分档、valueFormat/unit 格式化 tooltip 与图例、showLegend 色阶图例（#10）。

## 0.6.0

### Minor Changes

- 0278e6d: feat(voice-record): 新增 VoiceRecord 语音录制组件，并修复「按住说话」在移动端的交互死锁

  - 交互改为纯 Pointer Events，移除叠加的 `onTouchStart/onTouchEnd`，消除触屏上 pointer 与 touch 各触发一次导致的双重 start，同时消掉 passive listener 里 `preventDefault` 的告警。
  - 新增 `onPointerCancel` 处理：iOS 手势被系统打断时浏览器派发的是 pointercancel 而非 pointerup，此前会导致永远收不到「松手」而死锁在录音态。
  - 松手判定改用本地按压 ref，不再依赖父组件异步 `status` prop 的回环，避免快速点按时停止被丢弃。

## 0.5.0

### Minor Changes

- 迁移 Base UI 到稳定版：同伴包从已废弃的 `@base-ui-components/react@1.0.0-rc.0` 换为 `@base-ui/react@^1.5.0`（官方改名后的稳定线），消除安装时的 deprecated 警告。 <!-- parity-id: ui-0.5.0-base-ui -->

  **破坏性（peer）**：消费者需把安装的同伴包从 `@base-ui-components/react` 换成 `@base-ui/react`。组件 API 与导入方式（从根入口 `@hulianui/ui` 导入）不变。

  附带：Collapsible 等组件的 `disabled` 现遵循 Base UI 1.x 行为，用 `aria-disabled` + `data-disabled` 标记（保持可聚焦），不再设原生 `disabled` 属性。移除了 rc.0 时期的 Toast flushSync 补丁（修复已上游合入稳定版）。

## 0.4.2

### Patch Changes

- 修复：`lucide-react` 之前误放在 `devDependencies`，但大量组件运行时 import 它，导致 monorepo 之外的消费者打包时报 `Could not resolve "lucide-react"`。已改为 `dependencies`，安装时自动带上。同时把仅离线烘焙用的 `*.bake.mjs`（引用 dotted-map/proj4 等开发期工具）排出发布包。 <!-- parity-id: ui-0.4.2-lucide -->

## 0.4.1

### Patch Changes

- 发布包瘦身：排除 `*.test.ts` / `*.test.tsx`，367 个测试文件不再随包发布（tarball 2181→1814 文件、解包 6.6MB→5.5MB）。`./showcase` 公开入口与组件源照常保留。 <!-- parity-id: ui-0.4.1-package -->

## 0.4.0

### Minor Changes

- 2bf8ebc: AI-first 组件文档体系 + Vant 式 examples API + 12 组件 bug 修复

  - 新增 `ExampleSpec` 类型与 `ShowcaseSpec.examples` 字段：Vant 式「用法」场景（标题 + 说明 + 可复制代码 + 活预览）。
  - 353 组件逐件使用文档（`<slug>.md`），API 表按 Props / Events / Slots 拆分；产出 `llms.txt` / `llms-full.txt` / `registry.json` 供 AI 消费。
  - 修 Markdown 表格 GFM 转义管道解析（`\|` 与代码段内裸管道不再劈列）。
  - 修 12 个组件 bug（含 conversation 自动贴底打断上滚、message-actions/lanyard 卸载未清理、true-focus/gantt 越界、cubes 背面重叠等），10 个附单测。

## 0.3.0

### Minor Changes

- Admin-grade data component growth, driven by the admin-starter vertical slices: <!-- parity-id: ui-0.3.0-admin -->

  - **pro-table**: cursor pagination mode for managed requests (`paginationMode="cursor"`, prev/next navigation with internal cursor stack, resets on filter/sort/pageSize changes); `pageSizeOptions` with per-page switcher; managed request rejections are now caught (`onRequestError` prop, defaults to console.error); `search.onSearch` is now optional in types (runtime was already optional).
  - **table**: `rowClassName` row-level styling hook (merges with zebra/selection classes); customizable empty state via `emptyText`/`renderEmpty`, default text now flows through the locale system (`table.empty`, zh/en).
  - **steps-form**: per-step navigation control (`nextDisabled`/`nextText`/`showNav`) and async `onStepValidate` with loading state on the forward button; all new props optional, default behavior unchanged.

  Note: `Locale` gained a required `table.empty` field — consumers spreading `zhCN`/`enUS` are unaffected; hand-built full `Locale` objects need the new key.

- New agent/conversation building blocks: `Dossier` (slot-filling progress panel), `Artifact` + `ConfirmCard` (inline conversation cards), `ThreadList` (conversation history sidebar), `ImageCropper` (react-easy-crop wrapper with fixed-ratio frame and pinch zoom), `Conversation` `hideScrollbar` prop, and `ThemeProvider` `forcedTheme` for route-level forced theming. <!-- parity-id: ui-0.3.0-agent -->

### Patch Changes

- Fixes: chat-message bubble max-width constrained by available width (mobile overflow); prompt-input focus ring-offset residue (ring-0 paired with ring-offset-0); thread-list delete button 44px touch target. <!-- parity-id: ui-0.3.0-fixes -->

## 0.2.3

### Patch Changes

- d923732: 修复 17 个特效/动效组件的画廊展示问题（CDP 实测证据驱动 + 有头浏览器复验）：

  - WebGL shader 全黑：dither（ES 3.00 数组初始化器在 ES 1.00 编译失败 →Bayer 改程序式生成）、grid-scan / pixel-blast / shape-blur（fwidth 无导数支持 →shader 升 #version 300 es）
  - WebGL 颜色解析失败：ghost-cursor（ogl Color 不认 var()/oklch→getComputedStyle+离屏 canvas2d 转 rgb）、magic-rings（正则拆 rgb 撞 oklch 计算值 → 同款修法）
  - 默认色撞深色演示底：fuzzy-text、pixel-snow 默认色改按画布真实底色亮度自适应，亮暗主题均可读
  - card-swap：Fragment children 不被 Children.toArray 展开致 total=1 轮换从未启动 → 递归 flatten；motion v12 被中断动画 promise 永不归还 → 每段加超时兜底+在飞守卫；新增 placement="center" 解决画廊容器裁切
  - ballpit：窄容器超填充致剧烈抖动 → 新增面积占用率上限自适应（球数/半径随容器缩放）+ 位置校正式重叠分离 + 低速收敛
  - star-border：animation 简写含两个方向关键字属非法 CSS 整条被丢 → 拆为合法 alternate / alternate-reverse 双向流光
  - orbit-images：offset-path 绝对坐标不随容器缩放致子项全程在视野外 → 真缩放层 + 动画失效时静态均匀分布兜底
  - scroll-float：useScroll 盲绑视口在内滚容器中进度钉死 → 自动探测可滚动祖先（static 容器自动补 relative），无滚动上下文降级 in-view 浮现
  - target-cursor：默认改容器作用域（absolute+容器事件+离开即隐藏），多实例互不干扰；新增 fullScreen prop 保留全页模式
  - ripple-button：波纹 span 补 transform: scale(0) 基线 + 键盘/程序化激活从中心扩散
  - text-pressure：字符盒宽与缩放同步，相邻字符不再重叠

## 0.2.2

### Patch Changes

- 3b81b35: fix(ui): 消除 Base UI rc.0 Toast 的 React 19 flushSync 告警

  Toast 出现时 `ToastRoot` 在 layout effect 里调 `ReactDOM.flushSync` 写回测得高度，React 19 报 `flushSync was called from inside a lifecycle method`（dev 下每次 2 条：1 条正常 + 1 条 StrictMode 双调用）。经 `pnpm patch` 把 base-ui 的 `recalculateHeight` 改为 `flushSync` 可选形参（默认关），对齐上游 mui/base-ui master 修复——layout-effect 路径直接 setState（React 本就在 paint 前同步 flush，无需 flushSync 且无闪烁），observer 回调仍走 flushSync。

  仅影响 dev 控制台噪声（production 本就剥离该警告）。注意：补丁经 `patchedDependencies` 落地，惠及本仓库 + dev 软链消费方；npm 发布版不携带该补丁，registry 消费方如遇同告警需各自加同款 patch。

## 0.2.1

### Patch Changes

- 6195d52: fix(book-3d): 修复立体书三处渲染缺陷

  - 页块/书脊补 `translateZ(-thk/2)` 在 z 轴居中，封面右缘不再被书页盖住
  - 翻开内页改 opacity 非对称门控（打开快入、关闭迟出），消除闭合态左缘穿帮，且翻开/关闭途中不再露出深色后封造成的黑页
  - 翻开模式后封改透明，消除内页淡入时白叠深色的灰色过渡

## 0.2.0

### Minor Changes

- 54d02ff: DialogContent 新增 `footer` 槽：渲染在正文下方、顶部分隔线 + 右对齐的操作区（取消/确定等），与 `DrawerContent` 的 `footer` API 对齐。补齐二者不一致的缺口。
- 9debc9e: ProTable 升级为浮起卡片表面 + Table 新增 `bordered` prop（mock-pilot dogfood 驱动）：

  - **ProTable**：根容器从「漂在页面底色上的透明描边框」改为完整的浮起卡片——`bg-surface` 表面 + 发丝边 `border-hairline` + `shadow-sm` 阴影 + `p-4`，与 `Card` 同层级。工具栏/表格/分页统一在卡内。全屏态不变。
  - **Table**：新增 `bordered?: boolean`（默认 `true`）。`false` 时去掉表格自身的描边框 + 圆角；ProTable 内层 Table 传 `bordered={false}`，由外层卡片提供外框，避免双框。基础 `Table` 独立使用时仍默认带框，行为不变。

- b8db07a: 表格表头与刷新键打磨（mock-pilot dogfood 驱动）：

  - **Table**：表头文字由 `text-muted` + `font-medium`（灰、中等）改为 `text-foreground` + `font-semibold`（黑/白、加粗），列标题更突出、层级更清晰。
  - **ProTable**：刷新键改为「仅在传入 `onReload` 时才渲染」。原先无论是否提供 `onReload` 都渲染刷新图标，未提供时点击无任何反应（死按钮）。现在无 handler 即不渲染；整条工具栏仍可用 `toolbar={false}` 或逐项 `toolbar={{ reload: false }}` 隐藏。

### Patch Changes

- 14c3b6d: 两处暗色/观感修复（mock-pilot dogfood 驱动）：

  - **Switch**：旋钮由 `bg-surface` 改为恒白 `bg-white`。原 `bg-surface` 在暗色=gray-900，比 off 轨道 gray-800 还暗且与面板同色，导致暗色 off 态整个开关「黑融黑」不可见；白旋钮在灰轨道与蓝轨道、亮暗两态都保证对比。
  - **Table**：虚拟滚动 sticky 表头背景由 `bg-bg` 改为 `bg-surface`，匹配卡片表面而非页面底色。表头保持透明（muted + medium 文字 + 行底分隔线），不加填充灰底——表格本身已是 surface 卡片/带框原语，灰底带反而割裂观感。

## 0.1.2

### Patch Changes

- 新增主题感知的发丝边框令牌 `--color-hairline`（亮色 transparent / 暗色取 border）。有阴影的组件亮色去硬 border、暗色保留发丝轮缘，~34 处 `border-border` → `hairline`。 <!-- parity-id: ui-0.1.2-hairline -->

## 0.1.1

### Patch Changes

- video 组件 SSR 安全：MediaPlayer 加挂载守卫，首帧渲同比例占位、挂载后再渲真播放器，避免 Vidstack 在 SSR/静态导出时摸 `window` 报错。 <!-- parity-id: ui-0.1.1-video -->
