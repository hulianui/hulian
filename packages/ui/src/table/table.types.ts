import type {
  HTMLAttributes,
  ReactNode,
  Ref,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";
import type {
  Column,
  ColumnDef,
  SortingState,
  RowSelectionState,
  ExpandedState,
  ColumnFiltersState,
  ColumnSizingState,
  OnChangeFn,
  Row,
  RowData,
} from "@tanstack/react-table";

// 透传给消费者：列定义直接用 TanStack 的 ColumnDef，不发明瑚琏平行 API
export type {
  ColumnDef,
  SortingState,
  RowSelectionState,
  ExpandedState,
  ColumnFiltersState,
  ColumnSizingState,
} from "@tanstack/react-table";

/** 列内容水平对齐（对标 el-table-column 的 align / header-align）。 */
export type TableColumnAlign = "left" | "center" | "right";

/** 单元格垂直对齐（#194）。 */
export type TableCellVerticalAlign = "top" | "middle" | "bottom";

/** 单元格换行策略（#194）。 */
export type TableCellWhitespace = "nowrap" | "normal" | "pre-wrap";

/** 行密度（仅调单元格内边距）。高层 `Table` 与组合原语 `TableRoot` 共用同一档位。 */
export type TableDensity = "default" | "middle" | "compact";

/** `meta.filterRender` 的上下文（#290）。 */
export interface TableColumnFilterRenderContext<TData> {
  /** 该列当前的筛选值（`column.getFilterValue()`）。内置文本框那档是 `string`。 */
  value: unknown;
  /** 写该列筛选值；传 `undefined` 即清除这一列的筛选（不是写空串）。 */
  setValue: (next: unknown) => void;
  /** TanStack 的列实例：取 `column.id`、`getFacetedUniqueValues()` 之类都从这里走。 */
  column: Column<TData, unknown>;
}

/**
 * 列筛选控件的位置（#290）：
 * · `"header"`（默认）—— 控件长在表头格里，与列名 / 排序按钮同格；
 * · `"row"` —— 表头行**之下**另起一整行放这些控件（后台表的经典形状），表头行不再被顶高。
 */
export type TableFilterPlacement = "header" | "row";

// 列 meta 增量（模块增强）：固定列 / 筛选框 / 对齐 / 溢出省略。皆为可选，不写即关。
declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** 固定列：贴左/右。派生 TanStack 原生 columnPinning，offset 走 getStart/getAfter。 */
    sticky?: "left" | "right";
    /** 该列表头渲染内置文本筛选框（驱动 column.setFilterValue + getFilteredRowModel）。 */
    filterable?: boolean;
    /**
     * 换掉该列的筛选控件（#290）：对标 antd 的 `column.filterDropdown`、el-table 的自绘表头。
     * 不写则维持内置文本框 —— 纯增量，默认行为不变。
     *
     * 内置文本框只会「按子串搜」：枚举列（状态 / 部门 / 年份）只能让用户手打出精确值，
     * 日期列拿不到日期控件，数字列拿不到区间。这些列要的是自己的控件，不是同一个输入框。
     *
     * 写了它就等于该列可筛选（不必再写 `filterable: true`）。回调拿到当前值与写值函数，
     * 值的形状由这一列的 `filterFn` 决定（传 `undefined` 即清除该列筛选）：
     * ```tsx
     * meta: {
     *   filterRender: ({ value, setValue }) => (
     *     <Select value={(value as string) ?? ""} onValueChange={(v) => setValue(v || undefined)} …/>
     *   ),
     * }
     * ```
     * 控件的无障碍名字归你（内置文本框那份 `aria-label` 只属于内置文本框）。
     */
    filterRender?: (ctx: TableColumnFilterRenderContext<TData>) => ReactNode;
    /** 单元格内容水平对齐；不写则沿用表格默认（左）。对标 el-table-column 的 `align`。 */
    align?: TableColumnAlign;
    /** 表头水平对齐；不写则跟随 `align`，两者都不写为左。对标 el-table-column 的 `header-align`。 */
    headerAlign?: TableColumnAlign;
    /**
     * 单元格溢出省略号 + 悬停 Tooltip 显示全文（对标 el-table-column 的 `show-overflow-tooltip`）。
     * 依赖该列有确定宽度：给显式 `size`（或 `maxSize`），或整表 `layout="fixed"`；
     * 否则列会被内容撑开，省略号不会出现。
     * Tooltip 全文取该列的**原始值**（string/number），非文本值只截断不挂浮层。
     */
    ellipsis?: boolean;
    /**
     * 单元格垂直对齐（#194）。不写则跟随表级 `cellVerticalAlign`，仍不写为 `middle`。
     * 表头不跟随，恒 `middle`。
     *
     * 允许换行的列几乎必然要 `top`：同一行里短单元格垂直居中、长单元格首行在上方，
     * 两者对不齐，整行读起来是散的。
     */
    verticalAlign?: TableCellVerticalAlign;
    /**
     * 换行策略（#194）。不写则跟随表级 `cellWhitespace`，仍不写为浏览器默认（换行）。
     *
     * · `nowrap` —— 日期 / 月数 / 状态这类短列，保持一行；
     * · `normal` —— 长文本换行（宽度上限用 `maxSize` 表达）；
     * · `pre-wrap` —— 连用户输入里的换行与空格一起保留（自动带 `break-words`，
     *   否则超长无空格串会撑破列宽）。
     *
     * 与 `ellipsis` 互斥：截断本身就要求单行，同传时以 `ellipsis` 为准。
     */
    whitespace?: TableCellWhitespace;
    /**
     * 锁定显隐（#236）：该列不允许在 `ProTable` 的「列设置」里被关掉，
     * 工具栏里置灰、勾选框恒选中。身份列（公司名）与操作列典型：关掉了这行就
     * 既没有身份也没有出口，那不是一个用户该被允许做出的选择。
     *
     * 锁的语义是「这列不给关」，所以受控的 `columnVisibility` 对它写 `false` 也不生效
     * —— 否则一份旧的列偏好落库值就能把出口关掉，而界面上根本打不开。
     */
    lockVisible?: boolean;
    /**
     * 表头说明气泡（#416）：渲染在排序 `<button>` 外部的同级问号触发器，
     * 保证合法 HTML（不产生 `<button>` 嵌套）、独立键盘聚焦且点击不误触列排序。
     */
    headerTooltip?: ReactNode;
    /**
     * 表头辅助槽位（#416）：渲染在排序 `<button>` 外部的同级区域（紧随 `headerTooltip` 之后），
     * 用于放置需要独立交互的表头小控件而不与排序点击冲突。
     */
    headerExtra?: ReactNode;
  }
}

/** 单元格跨度：缺省即 1；小于 1 表示该格不渲染（等价 el-table 的 `[0, 0]`）。 */
export interface TableCellSpan {
  rowSpan?: number;
  colSpan?: number;
}

/** 单元格级回调（`cellSpan` / `cellClassName`）的公共上下文。 */
export interface TableCellContext<TData> {
  /** 当前行的原始数据。 */
  row: TData;
  /** 渲染顺序下标（排序/筛选之后），与 `rows` 同序。 */
  rowIndex: number;
  /** 当前可见行的原始数据，按渲染顺序 —— 「与上一行同值就合并」直接比 `rows[rowIndex - 1]`。 */
  rows: TData[];
  /** 列 id（内置列为 `__select__` / `__expander__` / `__drag__`，它们通常不该参与合并）。 */
  columnId: string;
  /** 可见列的下标（含内置前插列）。 */
  columnIndex: number;
  /** 该格的取值（`column.accessorKey` 解出来的原始值）。 */
  value: unknown;
}

/** `cellSpan` 回调的上下文。 */
export type TableCellSpanContext<TData> = TableCellContext<TData>;

/** `cellClassName` 回调的上下文（#289）。形状同 `cellSpan`，两者判断依据是同一套。 */
export type TableCellClassNameContext<TData> = TableCellContext<TData>;

/**
 * 行拖拽落点（相对目标行）：
 * · `"before"` —— 落在目标行之前（上移，对标 baTable 的 direction `"up"`）
 * · `"after"`  —— 落在目标行之后（下移，对标 baTable 的 direction `"down"`）
 */
export type RowDropPosition = "before" | "after";

/**
 * 行拖拽结束事件。
 *
 * 刻意回传**相对位置语义**（activeId / overId / position）而非只回吐重排后的数组——
 * 后端排序接口通常要 `{ move, target, order, direction }` 这种「把 move 挪到 target 的上/下」，
 * 只给新数组无法还原这个语义。映射示例：
 * ```ts
 * api.sortable({
 *   move: e.activeId,
 *   target: e.overId,
 *   order: filter.order,
 *   direction: e.position === "after" ? "down" : "up",
 * });
 * ```
 * 需要本地乐观更新的场景直接用 `nextData`（已按落点重排）。
 */
export interface RowDragEndEvent<TData> {
  /** 被拖拽行的 id（由 getRowId 派生；未传 getRowId 时为行在 data 中的下标字符串） */
  activeId: string;
  /** 落点目标行的 id */
  overId: string;
  /** 被拖拽行在拖拽前的可见行序（table 渲染行数组下标；无排序/筛选时等同 data 下标） */
  activeIndex: number;
  /** 目标行在拖拽前的可见行序 */
  overIndex: number;
  /** 相对目标行的落点：overIndex > activeIndex（向下拖）= "after"，反之 = "before" */
  position: RowDropPosition;
  /** 被拖拽行的原始数据 */
  activeRow: TData;
  /** 目标行的原始数据 */
  overRow: TData;
  /** 已按落点重排的新 data 数组（本地乐观更新用；组件自身不改 data） */
  nextData: TData[];
}

/** 虚拟滚动（可选·需 @tanstack/react-virtual）。仅推荐用于大数据平铺表，不建议与树形/明细面板同开。 */
export interface VirtualOptions {
  enabled: boolean;
  /** 每行估算高度(px)，默认 44。 */
  rowHeight?: number;
  /** 滚动容器固定高度(px)，默认 480。 */
  height?: number;
  /** 视口外预渲染行数，默认 8。 */
  overscan?: number;
}

/** `renderRowExtra` 的上下文（#237）。 */
export interface TableRowExtraContext {
  /**
   * 当前可见列数 —— 整宽行的 `colSpan` 直接用它。
   * 含自动前插的选择 / 展开器 / 拖拽手柄列，所以不是消费方 `columns.length`。
   */
  colSpan: number;
  /** 该行的渲染顺序下标（排序/筛选之后）。 */
  rowIndex: number;
}

/** `footer` 为函数形态时的上下文（#237）。 */
export interface TableFooterContext<TData> {
  /** 当前可见行的原始数据，按渲染顺序（已排序/筛选）—— 合计行按它算才与眼前的表一致。 */
  rows: TData[];
  /** 当前可见列数（同 `TableRowExtraContext.colSpan`）。 */
  colSpan: number;
}

/**
 * 表头吸顶的锚点（#238）：
 * · `"self"`（= `true`，默认口径）—— 吸在**表格自己的滚动区**上，必须配 `maxHeight`（或 `virtual`）；
 * · `"scrollParent"` —— 吸在**外部滚动容器**（页面 / AdminLayout 内容区）上，表格自身不滚。
 */
export type TableStickyHeaderMode = "self" | "scrollParent";

export interface TableProps<TData> {
  /** 列定义，直接用 TanStack ColumnDef（accessorKey/header/cell/meta.sticky/meta.filterable…） */
  columns: ColumnDef<TData, any>[];
  data: TData[];
  /** 默认 true；false 则表头不可点、不渲染排序箭头、不写 aria-sort */
  enableSorting?: boolean;
  /**
   * 服务端排序模式：传 `true` 时保留表头排序图标、点击交互与 `onSortingChange`，
   * 但跳过客户端 `getSortedRowModel()` 二次重排，严格按传入 `data` 的原始顺序渲染
   * （避免服务端按数据库排序规则返回当前页后被前端再次打乱）。
   * @default false
   */
  manualSorting?: boolean;
  /** 受控排序态；不传则组件内部非受控 useState */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  /** 默认 true：偶数行斑马纹 */
  striped?: boolean;
  /** 默认 true：表格外层描边框 + 圆角。被 ProTable 卡片包裹时置 false，由卡片提供外框，避免双框。 */
  bordered?: boolean;
  /** 行密度：default 宽松 / middle 中等 / compact 紧凑（仅调单元格内边距，默认 default）。 */
  density?: TableDensity;
  /** 行稳定 key；默认按行 index */
  getRowId?: (row: TData, index: number) => string;
  /**
   * 行级附加 className（按行数据/行号派生，如导入预览错误行标红、状态行着色）。
   * 返回 undefined 则该行不加；与斑马纹/选中态类合并，不覆盖。
   */
  rowClassName?: (row: TData, index: number) => string | undefined;
  /**
   * 单元格级附加 className（#289）：对标 el-table 的 `cell-class-name`、antd 的 `column.onCell`。
   * 落在 `<td>` **本体**上，与斑马纹 / 选中态 / 固定列底色等类**合并**（同 `rowClassName`），
   * 返回 `undefined` 则该格不加。
   *
   * 用于「按值着色」——枚举字段（状态 / 阶段 / 优先级）同一列不同行不同底色。这既不是行态
   * （`rowClassName`）也不是列态（`meta.align` 那批枚举），只能逐 (行, 列) 派生。
   *
   * 走 `ColumnDef.cell` 在格子**里面**套一层带背景的元素顶不上：`<td>` 自己已有斑马纹 / 选中态 /
   * 固定列底色，内层色块与 td 底色是两层，单元格内边距那一圈会露出底下的颜色，做不到整格着色。
   *
   * 内建前插列（`__select__` / `__expander__` / `__drag__`）同样会回调到，按 `columnId` 自行排除。
   */
  cellClassName?: (ctx: TableCellClassNameContext<TData>) => string | undefined;
  /**
   * 落在**滚动外壳**上，不是 `<table>` 本体（`stickyScrollbar` 开启时根节点还会再外移一层）。
   *
   * 所以 `min-w-*` 写在这里是错的：它钉住的是滚动容器，容器从此收不窄 → 横滚条永不出现 →
   * 超出视口的列被祖先裁掉且滚不出来。表本体的宽度下限用 `minWidth`（#193）。
   */
  className?: string;

  // —— 列几何（列宽 / 布局 / 拖拽调宽）——
  /**
   * 列宽布局模式：
   * · `"auto"`（默认）—— `table-layout: auto`。**只有显式写了** `size` / `minSize` / `maxSize`
   *   的列才落宽度样式，其余列按内容自适应（不写 size 的列绝不会被钉成 TanStack 的默认 150px）；
   * · `"fixed"` —— `table-layout: fixed`，每列都按 `column.getSize()` 出实宽，
   *   表格总宽 = `table.getTotalSize()`（不足容器时 `min-w-full` 兜底撑满）。
   *
   * 开启 `resizable` 时强制走 `"fixed"`（拖拽必须有确定宽度，否则手柄拖不动）。
   */
  layout?: "auto" | "fixed";
  /**
   * 列宽拖拽：表头右缘出拖拽手柄，实时改列宽（TanStack columnResizeMode="onChange"），
   * 双击手柄复位该列。开启即切 `layout="fixed"`。
   * 单列可用 `ColumnDef.enableResizing = false` 单独关闭；内建的选择列/展开器列恒不可拖。
   */
  resizable?: boolean;
  /** 受控列宽态（列 id → 像素宽）；不传则内部非受控。 */
  columnSizing?: ColumnSizingState;
  onColumnSizingChange?: OnChangeFn<ColumnSizingState>;

  // —— 行点击 / 整行导航（不传=关）——
  /**
   * 行点击回调（列表页点整行进详情）。开启后整行 cursor-pointer、tabIndex=0、
   * 键盘 Enter/Space 可达，保持 <tr> row 语义不换 role。
   * 行内交互元素（链接/按钮/表单控件，含自动前插的复选框/展开器）已做冒泡隔离，点它们不触发行级动作。
   */
  onRowClick?: (row: TData, index: number) => void;
  /**
   * 声明式整行导航：返回 href 则该行点击/Enter 整页跳转，cmd/ctrl+点击新开 tab；
   * 返回 undefined 则该行不可点。SPA 路由跳转（router.push）请用 onRowClick。
   * 与 onRowClick 同传时 onRowClick 优先，不再执行导航。
   */
  rowHref?: (row: TData, index: number) => string | undefined;
  /**
   * 行双击回调（后台列表「双击进编辑」的老习惯）。与 onRowClick 相互独立、可同传：
   * 双击时浏览器必然先派两次 click，所以 onRowClick 会先跑两次再跑这个 —— 两者都传时
   * 请保证 onRowClick 的动作可重入、且不与双击语义冲突（典型是单击选中、双击编辑）。
   * 行内交互元素上的双击同样不触发（复用行点击那套冒泡隔离）。
   */
  onRowDoubleClick?: (row: TData, index: number) => void;

  // —— 行选择（不传=关）——
  /** 开启行选择：自动前插复选框列（含表头全选）。可传布尔或 (row)=>boolean 限定可选行。 */
  enableRowSelection?: boolean | ((row: Row<TData>) => boolean);
  /** 受控选择态；不传则内部非受控。 */
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;

  // —— 可展开明细（不传=关）——
  /** 提供则前插展开器列，展开行下渲染整宽明细面板。 */
  renderExpandedRow?: (row: Row<TData>) => ReactNode;
  /** 限定哪些行可展开（明细模式默认全部可展开）。 */
  getRowCanExpand?: (row: Row<TData>) => boolean;

  // —— 常驻整宽行 / 表尾（不传=关）——
  /**
   * 每条数据行**之后**常驻挂 0..N 条整宽附属行（#237）。与 `renderExpandedRow` 是两件事：
   * 它不前插展开器列、不要求展开态、也不限一条 —— 「这条工作经历下面常驻挂 N 张职称证书」
   * 属于行的一部分而不是折叠明细。
   *
   * **返回的是裸 `<tr>`**（可以是数组 / Fragment / `null`），组件不替你包壳：
   * 附属行的分隔线、底色、`colSpan` 分几段全归你，包一层就再也表达不了「一条拆成三格」。
   * 整宽写法：`<tr><td colSpan={ctx.colSpan}>…</td></tr>`，`ctx.colSpan` 已含自动前插的
   * 选择/展开器/拖拽列，不要拿 `columns.length` 自己算。
   *
   * 与 `cellSpan` 不能同开（附属行插在数据行之间，纵向合并会跨过它们，同 `renderExpandedRow`）。
   */
  renderRowExtra?: (row: Row<TData>, ctx: TableRowExtraContext) => ReactNode;
  /**
   * 表尾 `<tfoot>` 内容（#237）：合计行、「+ 手动添加一条」这类常驻表尾行。
   * 口径同 `EditableTable.summary` —— **消费方自备 `<tr><td colSpan=…>`**，跨列对齐自己掌控。
   *
   * 传函数则拿到 `{ rows, colSpan }`（`rows` 是排序/筛选后的可见行原始数据）。
   * 与 `EditableTable.summary` 的一个区别：**空表也渲染**，因为「加一条」这类表尾行
   * 恰恰在空表时最需要出现。
   */
  footer?: ReactNode | ((ctx: TableFooterContext<TData>) => ReactNode);

  // —— 树形（不传=关）——
  /** 提供则启用树形：从行取子行；纯树形模式下展开器与按 `row.depth` 的层级缩进内联进树列（默认首个数据列），不再额外前插独立展开器列。 */
  getSubRows?: (row: TData) => TData[] | undefined;
  /**
   * 树形懒加载：声明该行是否有尚未加载的子节点（#417）。
   * 返回 `true` 时，即便 `getSubRows(row)` 当前为空也会显示展开箭头，无需伪造占位子行。
   */
  getRowHasChildren?: (row: TData) => boolean;
  /**
   * 树形懒加载：首次展开尚无子节点的行时触发（#417）。
   * 返回 Promise 期间该行展开按钮自动进入 loading 态并防重复点击；
   * Promise resolve 后自动展开该行展示新子树；reject 时保持收起以便重试。
   */
  onLoadChildren?: (row: TData) => void | Promise<unknown>;
  /** 树形每级缩进像素，默认 16。开启 `treeLine` 时每级轨道宽至少为 20px 以完整容纳展开按钮。 */
  indent?: number;
  /**
   * 树形连接线：开启后在树列内绘制连续的纵向/分支连接线与叶子节点圆点，
   * 直观呈现父子层级关系。仅纯树形模式（未同时开 `renderExpandedRow`）生效。
   * @default false
   */
  treeLine?: boolean;
  /**
   * 指定承载树形缩进、连接线与展开器的列 id（`ColumnDef.id` 或 `accessorKey`）。
   * 不传或该列被隐藏时，自动落到第一个可见的业务数据列。仅纯树形模式生效。
   */
  treeColumnId?: string;

  // —— 展开受控态（树形 + 明细共用 TanStack expanded model）——
  expanded?: ExpandedState;
  onExpandedChange?: OnChangeFn<ExpandedState>;

  // —— 筛选（无 filterable / filterRender 列即关）——
  /** 受控列筛选态；不传则内部非受控。 */
  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>;
  /**
   * 筛选控件放哪（#290）。默认 `"header"` 即历史行为：控件长在 `<th>` 内部，与列名、排序按钮同格。
   *
   * `"row"` 把它们挪到表头行**之下**独立的一整行：表头恢复成单行高度，排序按钮不再与输入框挤在
   * 一格；多级表头下这一行永远贴在最末级列名之下，与叶子列一一对齐。没有任何可筛选列时不渲染。
   */
  filterPlacement?: TableFilterPlacement;

  // —— 行拖拽排序（不传=关）——
  /**
   * 开启行拖拽排序（@dnd-kit·useSortable 挂在 `<tr>` 上 + verticalListSortingStrategy）。
   * 组件**不改 data**——顺序由消费方按 onRowDragEnd 自行落库/重排（受控家风同 sorting/selection）。
   */
  rowDraggable?: boolean;
  /**
   * 拖拽把手：
   * · `"cell"`（默认）—— 前插一列手柄，只有手柄可抓起，与行点击 / 行内控件零冲突；
   * · `"row"` —— 整行任意位置可抓起（行内交互元素上已做冒泡隔离，点复选框/按钮不会起拖）。
   */
  dragHandle?: "row" | "cell";
  /** 拖拽结束回调（落点未变 / 越界不触发）。回传相对位置语义，详见 RowDragEndEvent。 */
  onRowDragEnd?: (event: RowDragEndEvent<TData>) => void;
  /**
   * 限定哪些行可拖：返回 false 则该行手柄禁用、既抓不起也不能作为落点。
   * 树形子行（row.depth > 0）恒不可拖（跨层级拖拽语义未定义）。
   */
  getRowCanDrag?: (row: TData, index: number) => boolean;

  // —— 虚拟滚动（不传=关·可选依赖）——
  virtual?: VirtualOptions;

  /**
   * 底部悬浮横向滚动条：宽表比视口高时，在视口底部常驻一条代理滚动条，
   * 不必把整页滚到表底才够得着真正的横向滚动条。
   *
   * 只在**需要**时出现：内容确实横向溢出、且表格底边已在视口之下；
   * 滚到表底（真滚动条自己看得见了）会自动收起，避免上下两条并排。
   *
   * 与 `meta.sticky` 冻结列共存（代理条在表格外，互不干涉）。
   * **`virtual` 开启时本项无效**——虚拟滚动的容器是定高的，横向滚动条一直贴在容器底边。
   *
   * ⚠️ 开启后表格外会多包一层 `div`（`position: sticky` 的代理条必须是滚动容器的**兄弟**，
   * 放进 `overflow-x-auto` 里面就只相对那个容器定位、永远贴不到视口底）。`className` 仍落在
   * 内层滚动容器上，所以在 flex / grid 父容器里，成为 item 的是这层外壳而不是它。
   * @default false
   */
  stickyScrollbar?: boolean;

  /**
   * 外壳横向滚动条的显示策略。
   *
   * - `"auto"`：交给浏览器。macOS 默认是 overlay 滚动条，不滚的时候完全不可见 ——
   *   1440 宽的屏上一张 1800 宽的列表，用户看不出右边还有列。
   * - `"always"`：外壳套用与 `stickyScrollbar` 代理条**同一份**经典滚动条皮肤
   *   （给 `::-webkit-scrollbar` 定了尺寸，WebKit / Blink 退回常驻滚动条；`scrollbar-width: thin`
   *   只给不认 `::-webkit-scrollbar` 的 Firefox —— Chromium 下两者并存会把伪元素整体忽略掉），
   *   横向溢出时滚动条一直画着。内容不溢出时浏览器自然不画、不占高度。
   *
   * 与 `stickyScrollbar` 正交：一个管外壳自己的真滚动条，一个管表格底边过了折叠线之后的代理条，
   * 宽长表两者同开最稳。`stickyHeader="scrollParent"` 下外壳不横向滚动，本项无对象可作用。
   *
   * 无论取哪档，外壳都会按真实滚动态打 `data-overflow-left` / `data-overflow-right`
   * （对应侧还有被裁掉的内容），冻结列的分隔阴影只在对应侧溢出时才出现；消费方也可以拿它做
   * 自己的溢出提示。
   * @default "auto"
   */
  scrollbar?: "auto" | "always";

  // —— 单元格排版（表级默认，列 meta 可逐列覆盖）——
  /**
   * 单元格水平对齐的**表级默认**（#292）。不写即维持历史默认（左）。
   *
   * 对齐是**整表口径**而不是逐列偏好：后台列表里「有的列居中、有的列靠左」几乎都不是设计决定，
   * 而是几十份列定义各写各的。逐列写 `meta.align` 表达不了「这张表统一居中」——同一句话要在
   * 每个列定义里重复一遍，漏写的那列就是那条视觉裂缝，而且下次改口径要再犁一遍所有列。
   *
   * 列 `meta.align` 仍然优先：整表居中、金额列右对齐（数字按个位对齐才比得出量级）是常见形状。
   */
  cellAlign?: TableColumnAlign;
  /**
   * 表头水平对齐的**表级默认**（#292）。不写则跟随 `cellAlign`，两者都不写维持历史默认
   * （普通列左、跨列的组名居中）。列 `meta.headerAlign` / `meta.align` 仍然优先。
   *
   * 单独给它是为了「表头居中、内容靠左」这种排版——表头是标签、正文是内容，两者本可不同轴。
   * 显式写了它，跨列组名那条「恒居中」的兜底也让位于你（组名要不要居中由你说了算）。
   */
  headerAlign?: TableColumnAlign;
  /**
   * 单元格垂直对齐的**表级默认**（#194）。默认 `middle`（与此前逐像素一致）。
   * 允许换行的表通常整表 `top`，个别列再用 `meta.verticalAlign` 调回来。
   */
  cellVerticalAlign?: TableCellVerticalAlign;
  /**
   * 换行策略的**表级默认**（#194）。不写即浏览器默认（换行）。
   * 典型形状是「表级 `nowrap` + 少数几列 `meta.whitespace: "normal"`」——
   * 宽表里日期/月数/状态保持一行，只有公司名/职务/描述几列换行。
   */
  cellWhitespace?: TableCellWhitespace;

  // —— 表头吸顶 / 宽度下限 ——
  /**
   * 表头吸顶（#192 / #238）。与 `virtual` 正交：虚拟滚动恒吸顶，普通表由本项开关。
   *
   * · `true` / `"self"` —— 吸在**表格自己的滚动区**上，**必须同时给 `maxHeight`**（或开 `virtual`）：
   *   sticky 要锚在一个真的会纵向滚动的祖先上，而表格外壳默认没有高度约束、永远不滚。
   *   只给这一项时组件在 dev 下告警并保持原样。
   * · `"scrollParent"` —— 吸在**外部滚动容器**（页面 / AdminLayout 内容区）上：表格自身不产生
   *   纵向滚动区，整张表跟着页面滚、表头钉在页面顶部。用 `stickyHeaderOffset` 避开自家固定页头。
   *
   * ⚠️ `"scrollParent"` 下外壳**不再有 `overflow-x-auto`**，表格自身不横向滚动 —— 这不是取舍
   * 而是 CSS 的硬约束：`overflow-x: auto` 会让另一轴的 `visible` 一并计算成 `auto`，于是外壳
   * 自己成了 scrollport，把表头锚死在它身上（实测滚动页面时表头直接划走）。横向溢出因此交给
   * 外部滚动容器。要「表内横滚 + 表头吸顶」只有 `"self"` + `maxHeight` 这一条路。
   * 同理 `stickyScrollbar`（代理横向滚动条）在这一档下无对象可镜像，会被忽略并在 dev 下告警。
   */
  stickyHeader?: boolean | TableStickyHeaderMode;
  /**
   * 吸顶表头的偏移量（#238，数值按 px），落成 `<thead>` 的 `top`。
   * 典型用途是避开自家的固定页头：`stickyHeaderOffset={56}`。
   * 不传即 `0`（与加这个 prop 之前逐字一致）。两档 `stickyHeader` 都生效。
   */
  stickyHeaderOffset?: number | string;
  /**
   * 表格滚动区的最大高度（数值按 px）。给了它外壳才会纵向滚动，
   * 也是 `stickyHeader` 生效的前提。`virtual` 开启时以 `virtual.height` 为准。
   */
  maxHeight?: number | string;
  /**
   * `<table>` 本体的宽度下限（#193）。
   *
   * **不要把 `min-w-*` 写进 `className`** —— 那落在**滚动外壳**上，容器从此收不窄，
   * `scrollWidth === clientWidth` 于是横滚条永不出现，超出视口的列被祖先直接裁掉且滚不出来
   * （数据不可达，而且宽窗口下自查不到，只有收窄到阈值以下才暴露）。
   */
  minWidth?: number | string;

  // —— 单元格合并（不传=关）——
  /**
   * 单元格合并（#176）：对标 el-table 的 `:span-method`、antd 的 `column.onCell`。
   * 逐格回调，返回该格要横跨/纵跨几格；返回 `undefined` 或 `{}` 即不合并。
   *
   * **被合掉的格子不会再回调**——只需在「一段的第一行」返回 `rowSpan`，
   * 后面那几行不必自己判断「我是不是被合掉的那格」（返回 `0` 也认，方便从 el-table 直译过来）。
   *
   * 回调拿到的 `rowIndex` 是**渲染顺序**（排序/筛选之后）的下标，`rows` 是同序的原始数据，
   * 所以「与上一行同门店就合并」这类判断直接比 `rows[rowIndex - 1]` 即可 —— 不会像 el-table
   * 那样一排序就整片错位。
   *
   * 不支持的组合（会静默不合并并在 dev 下告警）：
   * · `virtual` 虚拟滚动 —— 只渲染可见窗口，跨窗口的纵向合并无解；
   * · `renderExpandedRow` 明细展开 —— 展开面板是插在数据行之间的 `<tr>`，纵向合并会跨过它。
   */
  cellSpan?: (ctx: TableCellSpanContext<TData>) => TableCellSpan | void;

  // —— 加载态 ——
  /**
   * 加载中（#349）。**只有一行都没有时**才接管表体：渲染骨架行，且**不渲染空态**——
   * 首轮加载数据还没到，此时那句「暂无数据」说的是一件还不知道真假的事，
   * 与转圈的遮罩正好互相打脸。
   *
   * 已经有行时（翻页 / 刷新 / 改筛选）本项**只打 `aria-busy`**，行照旧显示：
   * 保留上一批内容再盖一层半透明遮罩（ProTable 自带）比闪一屏骨架稳，
   * 那一档的遮罩不归 Table 管。
   */
  loading?: boolean;
  /**
   * 骨架行数（仅「`loading` 且无行」那一档生效）。默认 5，取值收在 1..20——
   * 每页 100 条时铺 100 行骨架只是把首屏 DOM 撑大，占位到一屏高就够了。
   * 建议传每页条数，让占位高度贴近真实表高，数据到位时不跳版。
   */
  loadingRows?: number;

  // —— 空态（data 为空时）——
  /** 空态文案（渲染进内置 <Empty> 标题）。默认取 locale.table.empty（zhCN「暂无数据」）。 */
  emptyText?: ReactNode;
  /** 完全自定义空态渲染（优先级高于 emptyText）。 */
  renderEmpty?: () => ReactNode;
}

// ── 组合原语（#241）────────────────────────────────────────────────────────
// 高层 `Table` 是「数据 + 列定义 → 表」；原语是「结构你自己写，皮肤用库的」。
// 两条路并存，不互相包含：结构差异大的表（一行里嵌两层、整行是编辑器、按数据动态拆行）
// 翻译成 ColumnDef + cell 回调只会更难读，那不是配置该管的事。

/** `TableRoot`：滚动外壳 + `<table>`。密度/斑马纹经 context 下发给下面的原语。 */
export interface TableRootProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * **外层滚动容器**（`overflow-x-auto` 那层）的引用（#265）。
   *
   * 横向滚动态只存在于那一层：读写 `scrollLeft` / `scrollWidth`、挂 `ResizeObserver`、
   * 自绘底部悬浮横滚条都得从这里拿。绕不过去 —— 从子 `<table>` 往上 `parentElement`
   * 是在业务里写死实现细节（外壳哪天多包一层就断），在外面再套一个 `div` 拿到的
   * 又不是 scrollport（`scrollLeft` 恒为 0）。
   */
  ref?: Ref<HTMLDivElement>;
  /** 行密度（仅调单元格内边距），下发给 `TableHead` / `TableCell`。@default "default" */
  density?: TableDensity;
  /**
   * 偶数行斑马纹（只作用于 `TableBody` 里的行）。
   * 默认 `false` —— 与高层 `Table` 相反：手写结构里常有整宽附属行 / 跨行合并，
   * 「第几行」与视觉上的第几条记录对不上，斑马纹反而把结构读乱。
   * @default false
   */
  striped?: boolean;
  /** 外层描边 + 圆角。嵌进卡片时置 `false` 避免双框。@default true */
  bordered?: boolean;
  /** `table-layout`。@default "auto" */
  layout?: "auto" | "fixed";
  /** `<table>` **本体**的宽度下限（不要写进 `className`，那落在滚动外壳上）。 */
  minWidth?: number | string;
  /** `<table>` 本体的类名（`className` 落在外层滚动容器上）。 */
  tableClassName?: string;
  /**
   * 表级换行策略（#285），经 context 下发给 `TableCell`；与高层 `Table` 的 `cellWhitespace` 同名同义。
   * 不写为浏览器默认（换行）。典型形状是「表级 `nowrap` + 少数几列 `TableCell whitespace="normal"`」。
   * `TableHead` 不受它影响，恒不换行（同高层 `Table`）。
   */
  cellWhitespace?: TableCellWhitespace;
  /**
   * 表级单元格水平对齐（#292），经 context 下发给 `TableCell`；与高层 `Table` 的 `cellAlign` 同名同义。
   * 不写为 `left`。按格的 `TableCell align` 仍然优先。
   */
  cellAlign?: TableColumnAlign;
  /**
   * 表级表头水平对齐（#292），经 context 下发给 `TableHead`；与高层 `Table` 的 `headerAlign` 同名同义。
   * 不写则跟随 `cellAlign`，仍不写为 `left`。按格的 `TableHead align` 仍然优先。
   */
  headerAlign?: TableColumnAlign;
}

/** 原语列宽（#286）：数字按 px，字符串原样落 CSS。落 inline style，语义同高层 `Table` 的 `size` / `minSize` / `maxSize`。 */
export interface TablePrimitiveWidthProps {
  /** 单元格宽度（落 `style.width`）。列宽是数据（来自配置 / 用户可改）时用它，别写 `style`。 */
  width?: number | string;
  /** 宽度下限（落 `style.minWidth`）。 */
  minWidth?: number | string;
  /** 宽度上限（落 `style.maxWidth`）；`truncate` 要生效必须有它收口，否则 auto 布局下列被内容撑开。 */
  maxWidth?: number | string;
}

/** `TableHeader`：`<thead>`。 */
export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
  ref?: Ref<HTMLTableSectionElement>;
}
/** `TableBody`：`<tbody>`。 */
export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
  ref?: Ref<HTMLTableSectionElement>;
}
/** `TableFooter`：`<tfoot>`（自带上边框 + 表尾底色 + 中等字重）。 */
export interface TableFooterProps extends HTMLAttributes<HTMLTableSectionElement> {
  ref?: Ref<HTMLTableSectionElement>;
}

/** `TableRow`：`<tr>`。分隔线/悬停/斑马纹按所在段（thead/tbody/tfoot）自动区分。 */
export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  ref?: Ref<HTMLTableRowElement>;
  /** 选中态：主色底 + `data-selected`（同高层 `Table` 的选中行皮肤）。 */
  selected?: boolean;
}

/** `TableHead`：`<th>`（表头单元格，恒不换行 + 半粗）。 */
export interface TableHeadProps
  extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "align" | "width">,
    TablePrimitiveWidthProps {
  ref?: Ref<HTMLTableCellElement>;
  /**
   * 水平对齐（走 class，不是 HTML 的废弃 `align` 属性）。
   * 不写则跟随 `TableRoot` 的 `headerAlign`，再跟随 `cellAlign`（#292）。@default "left"
   */
  align?: TableColumnAlign;
}

/** `TableCell`：`<td>`。 */
export interface TableCellProps
  extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "align" | "width">,
    TablePrimitiveWidthProps {
  ref?: Ref<HTMLTableCellElement>;
  /**
   * 水平对齐（走 class，不是 HTML 的废弃 `align` 属性）。
   * 不写则跟随 `TableRoot` 的 `cellAlign`（#292）。@default "left"
   */
  align?: TableColumnAlign;
  /** 垂直对齐。@default "middle" */
  verticalAlign?: TableCellVerticalAlign;
  /** 按格换行策略（#285），覆盖 `TableRoot` 的 `cellWhitespace`；同高层 `Table` 的列级 `meta.whitespace`。 */
  whitespace?: TableCellWhitespace;
}
