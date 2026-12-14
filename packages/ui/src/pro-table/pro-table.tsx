"use client";
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { ColumnDef, RowSelectionState, SortingState } from "@tanstack/react-table";
import { Columns3, Maximize, Minimize, RefreshCw, Rows2, Rows3, Rows4 } from "../_icons";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { useLocaleValue } from "../config/locale-context";
import { useProTableConfig } from "../config/pro-table-config-context";
import { FilterChip, FilterChipGroup } from "../filter-chip/filter-chip";
import { cn } from "../lib/cn";
import { warnOnce } from "../lib/warn-once";
import { Pagination } from "../pagination/pagination";
import { PageSizeSelect } from "../pagination/pagination.page-size-select";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { SearchForm } from "../search-form/search-form";
import { canCollapse } from "../search-form/search-form.layout";
import { Spin } from "../spin/spin";
import { Table } from "../table/table";
import {
  buildActiveFilterChips,
  emptySearchFieldValue,
  emptySearchFormValues,
  seedSearchFormDefaults,
} from "./pro-table.filter-chips";
import type {
  ProTableFilterChipsConfig,
  ProTableProps,
  ProTableRequestParams,
  ProTableSort,
  ProTableToolbarFeatures,
} from "./pro-table.types";

const DENSITY_ORDER = ["default", "middle", "compact"] as const;
type Density = (typeof DENSITY_ORDER)[number];
// 密度按钮的图标随当前档位变：行越密、格子里的横线越多。此前恒为 Rows3，
// 点了之后表格行高变了、按钮却纹丝不动，看起来像没点上。
const DENSITY_ICON = { default: Rows2, middle: Rows3, compact: Rows4 } as const;

const iconBtn =
  "inline-grid size-8 place-items-center rounded-[var(--hl-radius-control,var(--radius))] text-muted-foreground outline-none transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

function colId<TData>(c: ColumnDef<TData, any>): string {
  if (c.id) return c.id;
  if ("accessorKey" in c && c.accessorKey != null) return String(c.accessorKey);
  return "";
}
function colLabel<TData>(c: ColumnDef<TData, any>): string {
  if (typeof c.header === "string") return c.header;
  return colId(c) || "—";
}

// SortingState（TanStack）→ 服务端单列 sort 协议。
function toProSort(s: SortingState): ProTableSort | null {
  if (!s.length) return null;
  return { field: s[0].id, order: s[0].desc ? "desc" : "asc" };
}

const EMPTY_PARAMS: Record<string, unknown> = {};
const EMPTY_VISIBILITY: Record<string, boolean> = {};

// params 浅比较（键集合 + Object.is 逐值）。undefined 视同 {}。
// 只比第一层：这正是「内联对象字面量不触发重查、但嵌套对象换引用会触发」的边界。
function shallowEqualParams(
  a: Record<string, unknown> = EMPTY_PARAMS,
  b: Record<string, unknown> = EMPTY_PARAMS,
): boolean {
  if (a === b) return true;
  const ak = Object.keys(a);
  if (ak.length !== Object.keys(b).length) return false;
  return ak.every((k) => Object.prototype.hasOwnProperty.call(b, k) && Object.is(a[k], b[k]));
}

// ProTable = 列表页编排层。两种模式：
//  · 展示模式（不传 request）：data/pagination/loading 由消费者控制（向后兼容旧用法）。
//  · 托管模式（传 request）：ProTable 自管 page/pageSize/sort/filters/loading/data/选择，
//    任一变化即调 request（带竞态守卫，后发先至只采纳最新）。
export function ProTable<TData>(props: ProTableProps<TData>) {
  const {
    columns,
    title,
    toolbarActions,
    toolbar = true,
    search,
    filterChips = false,
    onReload,
    loading: loadingProp,
    pagination: paginationProp,
    density: densityProp,
    onDensityChange,
    persistenceKey,
    rootClassName,
    className,
    // 托管模式
    request,
    params,
    onRequestError,
    paginationMode = "page",
    defaultPageSize = 10,
    defaultSorting,
    pageSizeOptions,
    actionRef,
    batchActions,
    // 行选择（展示模式下原样透传；托管模式 / 批量条 时由本层接管）
    enableRowSelection,
    rowSelection: rowSelectionProp,
    onRowSelectionChange,
    data: dataProp,
    manualSorting: manualSortingProp,
    sorting: sortingProp,
    onSortingChange,
    getRowId,
    // 列显隐（受控出口 · #236）
    columnVisibility: columnVisibilityProp,
    onColumnVisibilityChange,
    ...tableProps
  } = props;

  const t = useLocaleValue("proTable", {
    total: (n) => `共 ${n} 条`,
    reload: "刷新",
    density: "密度",
    densityValue: (density) => `密度：${density}`,
    columnSetting: "列设置",
    fullscreen: "全屏",
    exitFullscreen: "退出全屏",
    columnsTitle: "列展示",
    resetColumns: "重置",
    selected: (n) => `已选 ${n} 项`,
    clearSelection: "清空",
    pageSize: (n) => `${n} 条/页`,
    pageSizeLabel: "每页条数",
    prevPage: "上一页",
    nextPage: "下一页",
  });
  const managed = Boolean(request);
  const cursorMode = managed && paginationMode === "cursor";

  const features: ProTableToolbarFeatures | null =
    toolbar === false
      ? null
      : {
          reload: true,
          density: true,
          columnSetting: true,
          fullscreen: true,
          ...(typeof toolbar === "object" ? toolbar : {}),
        };

  const proTableConfig = useProTableConfig();
  const controlledTableDensity = densityProp != null && onDensityChange != null;
  const controlledGlobalDensity =
    densityProp == null &&
    proTableConfig?.density != null &&
    proTableConfig?.onDensityChange != null;
  const [internalDensity, setInternalDensity] = useState<Density>(
    densityProp ?? proTableConfig?.density ?? "default",
  );
  const density: Density = controlledTableDensity
    ? densityProp
    : controlledGlobalDensity
    ? proTableConfig!.density!
    : internalDensity;
  const [fullscreen, setFullscreen] = useState(false);

  const usingAutoPersistenceKey =
    persistenceKey === undefined && Boolean(proTableConfig?.defaultPersistenceKey);
  const resolvedPersistenceKey =
    persistenceKey === false
      ? undefined
      : persistenceKey || proTableConfig?.defaultPersistenceKey || undefined;

  useEffect(() => {
    if (!usingAutoPersistenceKey || !resolvedPersistenceKey) return;
    const map = proTableConfig?.__mountedAutoKeys;
    if (!map) return;
    const nextCount = (map.get(resolvedPersistenceKey) ?? 0) + 1;
    map.set(resolvedPersistenceKey, nextCount);
    if (nextCount > 1) {
      warnOnce(
        `pro-table/duplicate-auto-persistence-key:${resolvedPersistenceKey}`,
        `[hulian] ProTable：同一页面内有 ${nextCount} 张表格隐式共用了默认 persistenceKey "${resolvedPersistenceKey}"，列显隐偏好会互相覆盖。请为同页多表显式传不同的 persistenceKey（或对临时表传 persistenceKey={false}）。`,
      );
    }
    return () => {
      const curr = map.get(resolvedPersistenceKey) ?? 1;
      if (curr <= 1) map.delete(resolvedPersistenceKey);
      else map.set(resolvedPersistenceKey, curr - 1);
    };
  }, [usingAutoPersistenceKey, resolvedPersistenceKey, proTableConfig?.__mountedAutoKeys]);

  // —— 列显隐（#236）+ 全局 ConfigProvider.proTable 托管 ——
  // 受控优先级：单表显式 columnVisibility > ConfigProvider.proTable 按 persistenceKey 托管 > 组件内部自持。
  // 映射口径是「缺省即可见」，所以落库的偏好只需要记被关掉的那几列也能还原。
  const controlledVisibility = columnVisibilityProp != null;
  const globalControlledVisibility =
    !controlledVisibility &&
    resolvedPersistenceKey != null &&
    proTableConfig?.onColumnVisibilityChange != null;
  const [internalVisibility, setInternalVisibility] = useState<Record<string, boolean>>({});
  const columnVisibility = controlledVisibility
    ? columnVisibilityProp
    : globalControlledVisibility
    ? proTableConfig!.columnVisibilityMap?.[resolvedPersistenceKey!] ?? EMPTY_VISIBILITY
    : internalVisibility;
  if (controlledVisibility && onColumnVisibilityChange == null) {
    // 受控但没给出口 = 列设置点不动，且和「组件坏了」长得一模一样（同 rowSelection 那条）。
    warnOnce(
      "pro-table/controlled-column-visibility-without-handler",
      "[hulian] ProTable：传了 columnVisibility 却没传 onColumnVisibilityChange，列显隐将无法变更。要内部自持就别传 columnVisibility。",
    );
  }
  const applyVisibility = (next: Record<string, boolean>) => {
    if (controlledVisibility) {
      onColumnVisibilityChange?.(next);
      return;
    }
    if (globalControlledVisibility) {
      proTableConfig!.onColumnVisibilityChange!(resolvedPersistenceKey!, next);
      onColumnVisibilityChange?.(next);
      return;
    }
    setInternalVisibility(next);
    onColumnVisibilityChange?.(next);
  };
  // 锁定列（meta.lockVisible）恒可见：锁的语义是「这列不给关」，所以一份旧的落库偏好
  // 也不能把身份列/操作列关掉 —— 否则界面上根本没有打开它的入口。
  const isLocked = (c: ColumnDef<TData, any>) => c.meta?.lockVisible === true;
  const isColVisible = (c: ColumnDef<TData, any>) =>
    isLocked(c) || columnVisibility[colId(c)] !== false;

  // —— 托管模式状态 ——
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [filters, setFilters] = useState<Record<string, unknown>>(() =>
    !request && search?.values ? { ...search.values } : {},
  );
  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const searchControlled = search?.values !== undefined;
  const [draftValues, setDraftValues] = useState<Record<string, unknown>>(() =>
    search ? seedSearchFormDefaults(search.fields) : {},
  );
  const draftValuesRef = useRef(draftValues);
  draftValuesRef.current = draftValues;
  const [searchCollapsed, setSearchCollapsed] = useState<boolean>(
    () => search?.defaultCollapsed ?? true,
  );
  // defaultSorting 只做首次挂载初值（非受控默认值语义），之后由用户点表头接管。
  const [sorting, setSorting] = useState<SortingState>(defaultSorting ?? []);
  const [reloadKey, setReloadKey] = useState(0);
  const [fetched, setFetched] = useState<{
    data: TData[];
    total: number;
    nextCursor: string | null;
    hasMore: boolean;
  }>({ data: [], total: 0, nextCursor: null, hasMore: false });
  const [fetching, setFetching] = useState(false);
  const reqSeq = useRef(0);
  // ref 持有错误回调：回调身份变化不应重发请求（effect 依赖里不放它）。
  const onRequestErrorRef = useRef(onRequestError);
  onRequestErrorRef.current = onRequestError;
  // 防呆（不是可选优化）：request 同样只用 ref 持有最新引用，effect 依赖里不放它。
  // 否则消费者写内联 `request={async (p) => …}`（每次 render 新身份）会让拉数 effect
  // 每次 render 重跑 → setState → 再 render → 无限请求打爆服务端。
  // 代价：换 request 函数本身不触发重查（改 params 或 actionRef.reload()）。
  const requestRef = useRef(request);
  requestRef.current = request;
  // cursor 模式游标栈：stack[i] = 第 i+1 页的入参 cursor（第 1 页恒为 null）。
  // 上一页 = 弹栈；filters/sort/pageSize 变化 = 重置为 [null]（旧游标钉死了
  // 签发时的排序/筛选语义，跨条件复用会拿到错页或被服务端 422）。
  const [cursorStack, setCursorStack] = useState<(string | null)[]>([null]);
  const resetCursor = () => setCursorStack([null]);

  // —— params（固定查询参数）浅比较 ——
  // 用「渲染期派生 state」而不是 useEffect：新 params 与 page=1 在同一次提交里生效，
  // 拉数 effect 只跑一次；若放 effect 里 setPage 会先用旧页码发一次废请求再纠正。
  // version 而不是 JSON.stringify 做 effect 依赖：浅比较不关心键序，值也可能不可序列化。
  const [paramsState, setParamsState] = useState({ value: params, version: 0 });
  if (!shallowEqualParams(paramsState.value, params)) {
    setParamsState((s) => ({ value: params, version: s.version + 1 }));
    if (managed) {
      setPage(1); // 固定条件变了，旧页码的结果集已无意义
      if (cursorMode) setCursorStack([null]);
    }
  }
  const paramsVersion = paramsState.version;

  // 行选择：判据是「消费方有没有接管」，不是「是不是托管模式」（#202）。
  //
  // 旧口径下托管模式一律自持，传进来的 rowSelection / onRowSelectionChange 被直接丢弃且无任何
  // 告警——页面上勾得动、表头全选框也会变半选，看起来完全正常，但消费方的 state 恒为 {}，
  // 直到提交时拿到空数组才暴露。tsc、guard、控制台全都发现不了。
  //
  // 现在与 sorting 同一套约定：传了就受控，没传才内部自持（托管拉数与批量条都只需要能**读到**
  // 选中集合，读 rowSelection 这个统一出口即可，不必非得由本层持有）。
  const controlledSelection = rowSelectionProp != null;
  const [internalSelection, setInternalSelection] = useState<RowSelectionState>({});
  const rowSelection = controlledSelection ? rowSelectionProp : internalSelection;
  const setSelection = controlledSelection ? onRowSelectionChange : setInternalSelection;
  if (controlledSelection && onRowSelectionChange == null) {
    // 受控但没给出口 = 勾不动，且和「组件坏了」长得一模一样。
    warnOnce(
      "pro-table/controlled-selection-without-handler",
      "[hulian] ProTable：传了 rowSelection 却没传 onRowSelectionChange，选择态将无法变更。要内部自持选择就别传 rowSelection。",
    );
  }

  const sortParam = useMemo(() => toProSort(sorting), [sorting]);
  const filtersKey = JSON.stringify(filters);
  // cursor 模式下驱动拉数的键（page 模式恒空串，不触发多余请求）。
  const cursorKey = cursorMode
    ? `${cursorStack.length}:${cursorStack[cursorStack.length - 1] ?? ""}`
    : "";

  // 托管模式拉数（竞态守卫：只接受最新一次 seq 的结果）。
  useEffect(() => {
    const send = requestRef.current;
    if (!send) return;
    const seq = ++reqSeq.current;
    setFetching(true);
    const reqParams: ProTableRequestParams = cursorMode
      ? {
          page: cursorStack.length,
          pageSize,
          sort: sortParam,
          filters,
          params: params ?? EMPTY_PARAMS,
          cursor: cursorStack[cursorStack.length - 1],
        }
      : { page, pageSize, sort: sortParam, filters, params: params ?? EMPTY_PARAMS };
    send(reqParams)
      .then((res) => {
        if (seq !== reqSeq.current) return;
        setFetched({
          data: res.data,
          total: res.total ?? 0,
          nextCursor: res.nextCursor ?? null,
          hasMore: res.hasMore ?? res.nextCursor != null,
        });
      })
      // 失败兜底（page / cursor 两模式同路径）：不让 rejection 变 unhandled，
      // 保留上一次成功数据；loading 由下方 finally 统一复位。
      .catch((err) => {
        if (seq !== reqSeq.current) return;
        if (onRequestErrorRef.current) onRequestErrorRef.current(err);
        else console.error("[ProTable] request failed:", err);
      })
      .finally(() => {
        if (seq === reqSeq.current) setFetching(false);
      });
    // filters 用 filtersKey 稳定依赖；sortParam 已 memo；cursor 栈用 cursorKey 稳定依赖；
    // params 用 paramsVersion（浅比较后自增）稳定依赖；request 走 requestRef 不进依赖，
    // 只用 managed（有没有 request）驱动「展示模式 → 托管模式」的首拉。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [managed, page, pageSize, sortParam, filtersKey, reloadKey, cursorKey, paramsVersion]);

  // clearSelection 必须跟着上面的 setSelection 分流（#356）：受控模式下渲染读的是
  // rowSelectionProp，清内部 state 是清了个寂寞——批量条不消失、行仍是选中态、消费方 state
  // 不变，而按钮在、能点、有 hover 态，失败方式和 #202 一样安静，只有实机点一下才发现。
  // 受控却没给 onRowSelectionChange 时它是空操作（那种配法上面已经告警）。
  const clearSelection = () => setSelection?.({});
  const doReload = () => {
    if (managed) setReloadKey((k) => k + 1);
    else onReload?.();
  };

  // 托管模式排序变化：排序口径变了，page 模式回到第 1 页（避免停在旧页码看到错页），
  // cursor 模式重置游标栈（游标钉死签发时排序）。
  const handleSortingChange: typeof setSorting = (updater) => {
    setSorting(updater);
    setPage(1);
    if (cursorMode) resetCursor();
  };

  // —— 筛选回显与命令式联动（#456）——
  const syncSearchValues = (nextFormValues: Record<string, unknown>) => {
    if (!search) return;
    if (!searchControlled) {
      draftValuesRef.current = nextFormValues;
      setDraftValues(nextFormValues);
    }
    search.onChange?.(nextFormValues);
  };

  const commitFilters = (next: Record<string, unknown>, trigger: "search" | "reset") => {
    filtersRef.current = next;
    setFilters(next);
    if (managed) {
      setPage(1);
      if (cursorMode) resetCursor();
    }
    if (trigger === "reset") search?.onReset?.(next);
    else search?.onSearch?.(next);
  };

  const getFilters = () => ({ ...filtersRef.current });

  const setFiltersImperative = (
    next:
      | Record<string, unknown>
      | ((prev: Record<string, unknown>) => Record<string, unknown>),
  ) => {
    const resolved = typeof next === "function" ? next({ ...filtersRef.current }) : { ...next };
    if (search) {
      syncSearchValues({ ...emptySearchFormValues(search.fields), ...resolved });
    }
    commitFilters(resolved, "search");
  };

  const removeFilter = (name: string) => {
    const field = search?.fields.find((f) => f.name === name);
    const nextFilters = { ...filtersRef.current };
    if (field) {
      const emptyVal = emptySearchFieldValue(field);
      nextFilters[name] = emptyVal;
      const baseForm = searchControlled
        ? { ...(search?.values ?? {}) }
        : { ...draftValuesRef.current };
      baseForm[name] = emptyVal;
      syncSearchValues(baseForm);
    } else {
      delete nextFilters[name];
    }
    commitFilters(nextFilters, "search");
  };

  const clearAllFilters = () => {
    const cleared = search ? emptySearchFormValues(search.fields) : {};
    syncSearchValues(cleared);
    commitFilters(cleared, "reset");
  };

  const resetFilters = () => {
    const defaults = search ? seedSearchFormDefaults(search.fields) : {};
    syncSearchValues(defaults);
    commitFilters(defaults, "reset");
  };

  // 句柄的实现体走 ref（与本文件的 requestRef / onRequestErrorRef 同一惯例）：
  // useImperativeHandle 一旦建好句柄，闭包里的 onReload / onRowSelectionChange 就定格在那一次
  // 渲染，而这两个 prop 写成内联箭头（每次渲染新身份）是常态。#356 之后 clearSelection 从
  // prop 读「受控与否」和写回出口，命令式那条路更不能拿首渲染那一份去调。
  const latestActions = useRef({
    reload: doReload,
    clearSelection,
    getFilters,
    setFilters: setFiltersImperative,
    removeFilter,
    resetFilters,
  });
  latestActions.current = {
    reload: doReload,
    clearSelection,
    getFilters,
    setFilters: setFiltersImperative,
    removeFilter,
    resetFilters,
  };
  useImperativeHandle(
    actionRef,
    () => ({
      reload: () => latestActions.current.reload(),
      clearSelection: () => latestActions.current.clearSelection(),
      getFilters: () => latestActions.current.getFilters(),
      setFilters: (next) => latestActions.current.setFilters(next),
      removeFilter: (name) => latestActions.current.removeFilter(name),
      resetFilters: () => latestActions.current.resetFilters(),
    }),
    [],
  );

  const visibleColumns = useMemo(
    // 判据与 isColVisible 同源，这里内联是为了让 memo 的依赖只有 columns / columnVisibility
    () => columns.filter((c) => c.meta?.lockVisible === true || columnVisibility[colId(c)] !== false),
    [columns, columnVisibility],
  );

  const hasHiddenColumn = useMemo(
    () =>
      columns.some((c) => c.meta?.lockVisible !== true && columnVisibility[colId(c)] === false),
    [columns, columnVisibility],
  );

  const cycleDensity = () => {
    const next = DENSITY_ORDER[(DENSITY_ORDER.indexOf(density) + 1) % DENSITY_ORDER.length];
    if (controlledTableDensity) {
      onDensityChange(next);
      return;
    }
    if (controlledGlobalDensity) {
      proTableConfig!.onDensityChange!(next);
      onDensityChange?.(next);
      return;
    }
    setInternalDensity(next);
    onDensityChange?.(next);
  };

  const resetCols = () => applyVisibility({});

  const toggleCol = (c: ColumnDef<TData, any>) => {
    if (isLocked(c)) return; // 锁定列的勾选框已置灰，这里是第二道闸（键盘/程序化点击）
    const id = colId(c);
    const nextVisible = !isColVisible(c);
    // 保底：不允许隐藏最后一列可见列，避免空表头
    if (!nextVisible && visibleColumns.length <= 1) return;
    applyVisibility({ ...columnVisibility, [id]: nextVisible });
  };

  const showToolbar = features !== null || title != null || toolbarActions != null;

  // 解析最终数据 / 分页 / loading（托管 vs 展示）。
  const tableData = managed ? fetched.data : dataProp ?? [];
  const loading = managed ? fetching : loadingProp;
  // 首轮加载（#349）：一行都没有时，半透明遮罩底下透出来的是 Table 的「暂无数据」——
  // 转圈说「正在加载」、底下说「没有数据」，两句话互相打脸。这一档把表体让给 Table 的
  // 骨架行，遮罩不出（否则骨架上再压一层灰）。托管模式尤其绕不过去：loading 与 data
  // 都由组件内部持有，消费方连「现在是不是首轮」都拿不到，只能库里解。
  const firstLoad = Boolean(loading) && tableData.length === 0;
  // cursor 模式不走数字分页（keyset 无 total/随机跳页），由专属 footer 渲染。
  const pagination = cursorMode
    ? undefined
    : managed
    ? {
        page,
        pageSize,
        total: fetched.total,
        onPageChange: setPage,
        onPageSizeChange: (size: number) => {
          setPageSize(size);
          setPage(1); // 切每页条数回到第 1 页，避免落在超出新总页数的页码上
        },
      }
    : paginationProp;

  // 选中行 key 集合（批量条用）。
  const selectedRowKeys = useMemo(
    () => Object.keys(rowSelection ?? {}).filter((k) => (rowSelection as RowSelectionState)[k]),
    [rowSelection],
  );
  const showBatch = batchActions != null && selectedRowKeys.length > 0;

  const reloadVisible = features?.reload && (managed || onReload != null);
  const DensityIcon = DENSITY_ICON[density];

  const filterChipsConfig: ProTableFilterChipsConfig | null =
    filterChips === true ? {} : filterChips && typeof filterChips === "object" ? filterChips : null;
  const searchIsCollapsible =
    search != null &&
    (search.collapsible ?? true) &&
    canCollapse(search.fields, search.columns ?? 3);
  const filterChipsVisible =
    filterChipsConfig != null &&
    search != null &&
    (filterChipsConfig.when !== "collapsed" || (searchIsCollapsible && searchCollapsed));
  const activeFilterChips = useMemo(
    () =>
      filterChipsVisible && search
        ? buildActiveFilterChips(search.fields, filters, filterChipsConfig?.formatValue)
        : [],
    [filterChipsVisible, search, filters, filterChipsConfig?.formatValue],
  );

  return (
    <div
      data-slot="pro-table"
      className={cn(
        "flex flex-col gap-[var(--hl-pro-table-gap,1rem)]",
        // 列表页旗舰：整体即一张浮起卡片（表面 + 发丝边 + 阴影），与 Card 同层级。
        // 内边距与纵向间距走 --hl-pro-table-pad / --hl-pro-table-gap，允许主题层在 :root 统一抬升留白（#484）。
        !fullscreen &&
          "rounded-[var(--radius)] border border-hairline bg-surface p-[var(--hl-pro-table-pad,1rem)] shadow-sm",
        fullscreen && "fixed inset-0 z-[var(--hl-z-overlay,50)] overflow-auto bg-bg p-6",
        rootClassName,
      )}
    >
      {search && (
        <SearchForm
          {...search}
          // 内嵌在 ProTable 浮卡里时默认收敛为无阴影同心浅底面板，消除「浮卡套浮卡」双重阴影（#484）；
          // 消费方如需独立浮卡感可显式传 search={{ variant: "card", ... }}。
          variant={search.variant ?? "embedded"}
          values={searchControlled ? search.values : draftValues}
          onChange={(next) => {
            if (!searchControlled) {
              draftValuesRef.current = next;
              setDraftValues(next);
            }
            search.onChange?.(next);
          }}
          onCollapsedChange={(c) => {
            setSearchCollapsed(c);
            search.onCollapsedChange?.(c);
          }}
          className={cn("m-0", search.className)}
          loading={managed ? fetching : search.loading}
          onSearch={(values) => {
            filtersRef.current = values;
            setFilters(values);
            if (managed) {
              setPage(1);
              if (cursorMode) resetCursor();
            }
            search.onSearch?.(values);
          }}
          onReset={(values) => {
            filtersRef.current = values;
            setFilters(values);
            if (managed) {
              setPage(1);
              if (cursorMode) resetCursor();
            }
            search.onReset?.(values);
          }}
        />
      )}

      {activeFilterChips.length > 0 && filterChipsConfig && (
        <FilterChipGroup
          onClearAll={clearAllFilters}
          clearAllLabel={filterChipsConfig.clearAllLabel}
          className={filterChipsConfig.className}
        >
          {activeFilterChips.map((chip) => (
            <FilterChip
              key={chip.name}
              subject={chip.subject}
              subjectLabel={chip.subjectLabel}
              value={chip.value}
              size={filterChipsConfig.size ?? "sm"}
              onRemove={() => removeFilter(chip.name)}
            />
          ))}
        </FilterChipGroup>
      )}

      {showToolbar && (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 truncate text-base font-medium text-foreground">{title}</div>
          <div className="flex shrink-0 items-center gap-1.5">
            {toolbarActions}
            {toolbarActions != null &&
              (features?.reload ||
                features?.density ||
                features?.columnSetting ||
                features?.fullscreen) && <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />}
            {reloadVisible && (
              <button type="button" aria-label={t.reload} onClick={doReload} className={iconBtn}>
                <RefreshCw className={cn("size-4", loading && "animate-spin")} />
              </button>
            )}
            {features?.density && (
              <button
                type="button"
                aria-label={t.densityValue(density)}
                title={t.densityValue(density)}
                onClick={cycleDensity}
                className={iconBtn}
              >
                <DensityIcon className="size-4" data-density={density} aria-hidden />
              </button>
            )}
            {features?.columnSetting && (
              <Popover>
                <PopoverTrigger aria-label={t.columnSetting} className={iconBtn}>
                  <Columns3 className="size-4" />
                </PopoverTrigger>
                <PopoverContent align="end" className="w-[min(90vw,14rem)]">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{t.columnsTitle}</span>
                    {hasHiddenColumn && (
                      <button
                        type="button"
                        onClick={resetCols}
                        className="text-xs text-primary outline-none transition-opacity hover:opacity-80 focus-visible:underline"
                      >
                        {t.resetColumns}
                      </button>
                    )}
                  </div>
                  <div className="flex max-h-72 flex-col gap-2 overflow-auto">
                    {columns.map((c) => {
                      const id = colId(c);
                      // 锁定列（#236）：置灰 + 恒选中。「这两列不给关」在全量开关里表达不了，
                      // 而关掉身份列/操作列的那一行就既没有身份也没有出口。
                      const locked = isLocked(c);
                      return (
                        <label
                          key={id}
                          className={cn(
                            "flex items-center gap-2 text-sm",
                            locked ? "cursor-not-allowed opacity-60" : "cursor-pointer",
                          )}
                        >
                          <Checkbox
                            checked={isColVisible(c)}
                            disabled={locked}
                            onCheckedChange={() => toggleCol(c)}
                          />
                          <span className="truncate">{colLabel(c)}</span>
                        </label>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            )}
            {features?.fullscreen && (
              <button
                type="button"
                aria-label={fullscreen ? t.exitFullscreen : t.fullscreen}
                onClick={() => setFullscreen((f) => !f)}
                className={iconBtn}
              >
                {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
              </button>
            )}
          </div>
        </div>
      )}

      {showBatch && (
        <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius)] border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
          <span className="text-foreground">{t.selected(selectedRowKeys.length)}</span>
          <button
            type="button"
            onClick={clearSelection}
            className="text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
          >
            {t.clearSelection}
          </button>
          <div className="ml-auto flex items-center gap-2">
            {batchActions!({ selectedRowKeys, clearSelection })}
          </div>
        </div>
      )}

      <div className="relative">
        <Table<TData>
          columns={visibleColumns}
          data={tableData}
          density={density}
          bordered={false}
          className={className}
          enableRowSelection={enableRowSelection}
          rowSelection={rowSelection}
          onRowSelectionChange={setSelection}
          sorting={managed ? sorting : sortingProp}
          onSortingChange={managed ? handleSortingChange : onSortingChange}
          // 托管模式排序交由服务端 request 执行，默认关掉客户端二次重排，避免打乱后端返回顺序；
          // 展示模式维持默认 false（客户端排序），消费方仍可显式传 manualSorting 覆盖。
          manualSorting={manualSortingProp ?? managed}
          getRowId={getRowId}
          loading={loading}
          // 骨架铺到每页条数那么高，数据到位时不跳版。放在 {...tableProps} 之前：
          // 消费方要自己定行数仍可覆盖。
          loadingRows={pagination?.pageSize ?? pageSize}
          {...tableProps}
        />
        {loading && !firstLoad && (
          <div className="absolute inset-0 z-10 grid place-items-center rounded-[var(--radius)] bg-surface/60">
            <Spin />
          </div>
        )}
      </div>

      {pagination && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* tabular-nums：翻页时总数/位数一变，比例字距会让这行左右抽动。 */}
          <span className="text-sm text-muted-foreground tabular-nums">
            {t.total(pagination.total)}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {/* 切换器与 Pagination 的 pageSizeOptions（#271）共用同一份皮肤（PageSizeSelect），
                改一次两处同步。这里没有把它交给 Pagination 内部渲染：ProTable 的底栏是
                「左总数 / 右工具」的两列版式，切换器归右列的 gap-3，与分页器的 gap-1.5 不是一档。 */}
            {pageSizeOptions != null &&
              pageSizeOptions.length > 0 &&
              pagination.onPageSizeChange != null && (
                <PageSizeSelect
                  options={pageSizeOptions}
                  value={pagination.pageSize}
                  onChange={(n) => pagination.onPageSizeChange!(n)}
                  label={t.pageSize}
                  ariaLabel={t.pageSizeLabel}
                />
              )}
            {/* pagination.total 是总条数，直接喂 Pagination 的 totalItems（0.11.0 起），
                不再在这里手算 Math.ceil —— 页数换算只留一处，边界（0 条 / 整除）不会两边各算各的。 */}
            <Pagination
              page={pagination.page}
              totalItems={pagination.total}
              pageSize={pagination.pageSize}
              onPageChange={pagination.onPageChange}
              showFirstLast={pagination.showFirstLast ?? true}
            />
          </div>
        </div>
      )}

      {cursorMode && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          {pageSizeOptions != null && pageSizeOptions.length > 0 && (
            <PageSizeSelect
              options={pageSizeOptions}
              value={pageSize}
              onChange={(n) => {
                setPageSize(n);
                resetCursor(); // 换页长回到第 1 页：旧游标对应的页边界已失效
              }}
              label={t.pageSize}
              ariaLabel={t.pageSizeLabel}
            />
          )}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={cursorStack.length <= 1 || fetching}
              onClick={() => setCursorStack((s) => (s.length > 1 ? s.slice(0, -1) : s))}
            >
              {t.prevPage}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!fetched.hasMore || fetched.nextCursor == null || fetching}
              onClick={() =>
                setCursorStack((s) => (fetched.nextCursor == null ? s : [...s, fetched.nextCursor]))
              }
            >
              {t.nextPage}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
