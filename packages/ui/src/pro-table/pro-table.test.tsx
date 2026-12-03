import { describe, it, expect, vi } from "vitest";
import { render, fireEvent, waitFor, act, within } from "@testing-library/react";
import { useRef, useState } from "react";
import type { ColumnDef } from "../table/table.types";
import { ProTable } from "./pro-table";
import type { ProTableActions, ProTableRequestParams } from "./pro-table.types";

interface Row {
  id: number;
  name: string;
}
const columns: ColumnDef<Row, any>[] = [
  { accessorKey: "id", header: "工号" },
  { accessorKey: "name", header: "姓名" },
];
const data: Row[] = [
  { id: 1, name: "甲" },
  { id: 2, name: "乙" },
];

/**
 * 等首屏数据**真的落地**，而不是等 `request` 被调用。
 *
 * `waitFor(() => expect(request).toHaveBeenCalledTimes(1))` 只等到「请求发出去了」，
 * 此时 promise 还没 resolve：`total` 仍是 0（分页只有第 1 页，`第 2 页` 根本不存在）、
 * 表体还是加载态。之后紧接着去点分页或表头，就是在跟首次请求赛跑 —— 本机快，赢；
 * CI 上 2 核跑 513 个测试文件，输。这类竞态一直潜伏着，0.64.0 的首屏骨架（#349）
 * 把首屏渲染从 1 行空态变成 10 行占位，只是把它顶了出来。
 */
async function firstLoadSettled(findByText: (text: string) => Promise<HTMLElement>) {
  await findByText("甲");
}

describe("ProTable", () => {
  it("渲染标题与表格数据", () => {
    const { getByText } = render(<ProTable title="员工列表" columns={columns} data={data} />);
    expect(getByText("员工列表")).toBeTruthy();
    expect(getByText("甲")).toBeTruthy();
    expect(getByText("乙")).toBeTruthy();
  });

  it("默认渲染内置工具栏四件（刷新/密度/列设置/全屏）", () => {
    // 刷新键仅在传 onReload 时渲染（避免无 handler 的死按钮）。
    const { getByLabelText } = render(<ProTable columns={columns} data={data} onReload={() => {}} />);
    expect(getByLabelText("刷新")).toBeTruthy();
    expect(getByLabelText(/密度/)).toBeTruthy();
    expect(getByLabelText("列设置")).toBeTruthy();
    expect(getByLabelText("全屏")).toBeTruthy();
  });

  it("未传 onReload 时不渲染刷新键（避免死按钮）", () => {
    const { queryByLabelText } = render(<ProTable columns={columns} data={data} />);
    expect(queryByLabelText("刷新")).toBeNull();
    expect(queryByLabelText("列设置")).toBeTruthy();
  });

  it("toolbar=false 不渲染内置工具栏", () => {
    const { queryByLabelText } = render(<ProTable columns={columns} data={data} toolbar={false} />);
    expect(queryByLabelText("刷新")).toBeNull();
    expect(queryByLabelText("列设置")).toBeNull();
  });

  it("toolbar 对象逐项关闭（关全屏）", () => {
    const { queryByLabelText, getByLabelText } = render(
      <ProTable columns={columns} data={data} toolbar={{ fullscreen: false }} onReload={() => {}} />,
    );
    expect(getByLabelText("刷新")).toBeTruthy();
    expect(queryByLabelText("全屏")).toBeNull();
  });

  it("点击刷新触发 onReload", () => {
    const fn = vi.fn();
    const { getByLabelText } = render(<ProTable columns={columns} data={data} onReload={fn} />);
    fireEvent.click(getByLabelText("刷新"));
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("loading 时刷新图标旋转", () => {
    const { getByLabelText } = render(<ProTable columns={columns} data={data} loading onReload={() => {}} />);
    expect(getByLabelText("刷新").querySelector(".animate-spin")).toBeTruthy();
  });

  it("密度切换改变单元格内边距（py-2 → py-1.5）", () => {
    const { container, getByLabelText } = render(<ProTable columns={columns} data={data} />);
    expect(container.querySelector("td.py-2")).toBeTruthy();
    fireEvent.click(getByLabelText(/密度/));
    expect(container.querySelector("td.py-1\\.5")).toBeTruthy();
  });

  it("密度按钮图标随档位切换（rows-2 → rows-3 → rows-4 → rows-2）", () => {
    const { getByLabelText } = render(<ProTable columns={columns} data={data} />);
    const btn = () => getByLabelText(/密度/);
    const icon = () => btn().querySelector("svg")!.getAttribute("class");
    expect(icon()).toContain("lucide-rows-2");
    fireEvent.click(btn());
    expect(icon()).toContain("lucide-rows-3");
    fireEvent.click(btn());
    expect(icon()).toContain("lucide-rows-4");
    fireEvent.click(btn());
    expect(icon()).toContain("lucide-rows-2");
  });

  it("全屏切换给根容器加 fixed", () => {
    const { container, getByLabelText } = render(<ProTable columns={columns} data={data} />);
    expect(container.firstElementChild!.className).not.toContain("fixed");
    fireEvent.click(getByLabelText("全屏"));
    expect(container.firstElementChild!.className).toContain("fixed");
  });

  it("分页：渲染总条数文案", () => {
    const { getByText } = render(
      <ProTable
        columns={columns}
        data={data}
        pagination={{ page: 1, pageSize: 10, total: 47, onPageChange: () => {} }}
      />,
    );
    expect(getByText("共 47 条")).toBeTruthy();
  });

  it("透传 rootClassName 到根容器", () => {
    const { container } = render(
      <ProTable columns={columns} data={data} rootClassName="my-pro" />,
    );
    expect(container.firstElementChild!.classList.contains("my-pro")).toBe(true);
  });

  it("展示模式透传 rowClassName 给内部 Table（行级错误高亮承载）", () => {
    const { container } = render(
      <ProTable
        columns={columns}
        data={data}
        rowClassName={(row) => (row.name === "乙" ? "row-bad" : undefined)}
      />,
    );
    const trs = Array.from(container.querySelectorAll("tbody tr"));
    const hit = trs.find((tr) => tr.textContent?.includes("乙")) as HTMLElement;
    const miss = trs.find((tr) => tr.textContent?.includes("甲")) as HTMLElement;
    expect(hit.className).toContain("row-bad");
    expect(miss.className).not.toContain("row-bad");
  });

  it("透传 enableRowSelection 给 Table（前插全选列）", () => {
    const { getByLabelText } = render(
      <ProTable columns={columns} data={data} enableRowSelection getRowId={(r) => String(r.id)} />,
    );
    expect(getByLabelText("全选")).toBeTruthy();
  });
});

describe("ProTable 托管模式", () => {
  const cols: ColumnDef<Row, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];

  it("挂载即调 request 并渲染返回数据 + 总条数", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: [{ id: 1, name: "甲" }],
      total: 1,
    }));
    const { getByText } = render(
      <ProTable<Row> columns={cols} request={request} getRowId={(r) => String(r.id)} />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0][0]).toMatchObject({ page: 1, pageSize: 10, sort: null });
    expect(getByText("共 1 条")).toBeTruthy();
  });

  it("查询区 onSearch 把 filters 传入 request 并复位到第 1 页", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data: [], total: 0 }));
    const { getByText, getByLabelText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        getRowId={(r) => String(r.id)}
        search={{
          fields: [{ name: "name", label: "姓名" }],
          collapsible: false,
          onSearch: () => {},
        }}
      />,
    );
    // 等首次请求**结束**再点查询：查询区收的是 `loading={fetching}`（pro-table.tsx:350），
    // 首次请求在途时「查询」是禁用的，这一刻点下去没有任何事发生。
    await waitFor(() => expect((getByText("查询") as HTMLButtonElement).disabled).toBe(false));
    fireEvent.change(getByLabelText("姓名"), { target: { value: "甲" } });
    fireEvent.click(getByText("查询"));
    await waitFor(() =>
      expect(request.mock.calls.at(-1)![0]).toMatchObject({ page: 1, filters: { name: "甲" } }),
    );
  });

  it("点表头排序把 sort 传入 request", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: [{ id: 1, name: "甲" }],
      total: 1,
    }));
    const { getByText, findByText } = render(
      <ProTable<Row> columns={cols} request={request} getRowId={(r) => String(r.id)} />,
    );
    await firstLoadSettled(findByText);
    fireEvent.click(getByText("姓名"));
    await waitFor(
      () =>
        expect(request.mock.calls.at(-1)![0]).toMatchObject({
          sort: { field: "name", order: "asc" },
        }),
      { timeout: 3_000 },
    );
  });

  it("托管模式默认 manualSorting=true：严格保留服务端返回顺序，不做客户端二次重排", async () => {
    // 模拟服务端按数据库排序规则返回顺序（故意与 JS 字母序相反，用于验证前端不再打乱）
    const serverOrder: Row[] = [
      { id: 3, name: "Charlie" },
      { id: 1, name: "Alice" },
      { id: 2, name: "Bob" },
    ];
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: serverOrder,
      total: serverOrder.length,
    }));
    const { container, findByText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        defaultSorting={[{ id: "name", desc: false }]}
        getRowId={(r) => String(r.id)}
      />,
    );
    await findByText("Charlie");
    const renderedNames = Array.from(container.querySelectorAll("tbody tr td:nth-child(2)")).map(
      (td) => td.textContent,
    );
    expect(renderedNames).toEqual(["Charlie", "Alice", "Bob"]);
  });

  it("托管模式允许显式 manualSorting=false 切回客户端排序", async () => {
    const serverOrder: Row[] = [
      { id: 3, name: "Charlie" },
      { id: 1, name: "Alice" },
      { id: 2, name: "Bob" },
    ];
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: serverOrder,
      total: serverOrder.length,
    }));
    const { container, findByText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        manualSorting={false}
        defaultSorting={[{ id: "name", desc: false }]}
        getRowId={(r) => String(r.id)}
      />,
    );
    await findByText("Charlie");
    const renderedNames = Array.from(container.querySelectorAll("tbody tr td:nth-child(2)")).map(
      (td) => td.textContent,
    );
    expect(renderedNames).toEqual(["Alice", "Bob", "Charlie"]);
  });

  it("托管模式 page 分页下切换排序：自动回到第 1 页并只发一次新排序请求", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 40 }));
    const { getByText, findByLabelText } = render(
      <ProTable<Row> columns={cols} request={request} getRowId={(r) => String(r.id)} />,
    );
    fireEvent.click(await findByLabelText("第 2 页"));
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    expect(request.mock.calls.at(-1)![0]).toMatchObject({ page: 2, sort: null });

    fireEvent.click(getByText("姓名"));
    await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
    expect(request.mock.calls.at(-1)![0]).toMatchObject({
      page: 1,
      sort: { field: "name", order: "asc" },
    });
  });

  it("actionRef.reload() 触发重新请求", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data: [], total: 0 }));
    function Host() {
      const ref = useRef<ProTableActions>(null);
      return (
        <>
          <button onClick={() => ref.current?.reload()}>外部刷新</button>
          <ProTable<Row>
            columns={cols}
            request={request}
            actionRef={ref}
            getRowId={(r) => String(r.id)}
          />
        </>
      );
    }
    const { getByText } = render(<Host />);
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    fireEvent.click(getByText("外部刷新"));
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  });

  it("选中行时渲染批量操作区（含已选计数与自定义动作）", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: [{ id: 1, name: "甲" }],
      total: 1,
    }));
    const onBatch = vi.fn();
    const { getByLabelText, getByText, queryByText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        enableRowSelection
        getRowId={(r) => String(r.id)}
        batchActions={({ selectedRowKeys }) => (
          <button onClick={() => onBatch(selectedRowKeys)}>批量删除</button>
        )}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(queryByText("批量删除")).toBeNull();
    fireEvent.click(getByLabelText("选择行"));
    await waitFor(() => expect(getByText("已选 1 项")).toBeTruthy());
    fireEvent.click(getByText("批量删除"));
    expect(onBatch).toHaveBeenCalledWith(["1"]);
  });

  it("竞态守卫：后发先至时只采纳最新一次 request 结果", async () => {
    const resolvers: Array<(v: { data: Row[]; total: number }) => void> = [];
    const request = vi.fn(
      (_p: ProTableRequestParams) =>
        new Promise<{ data: Row[]; total: number }>((res) => resolvers.push(res)),
    );
    const { getByLabelText, getByText, queryByText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        onReload={() => {}}
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    fireEvent.click(getByLabelText("刷新"));
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    resolvers[1]({ data: [{ id: 2, name: "新" }], total: 1 });
    resolvers[0]({ data: [{ id: 1, name: "旧" }], total: 1 });
    await waitFor(() => expect(getByText("新")).toBeTruthy());
    expect(queryByText("旧")).toBeNull();
  });

  it("pageSizeOptions：渲染每页条数切换器，request 带当前 pageSize", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 40 }));
    const { getByRole } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        defaultPageSize={20}
        pageSizeOptions={[10, 20, 50, 100]}
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    expect(request.mock.calls[0][0]).toMatchObject({ page: 1, pageSize: 20 });
    // 切换器 Trigger 显示当前每页条数
    expect(getByRole("combobox").textContent).toContain("20 条/页");
  });

  it("不传 pageSizeOptions 时不渲染切换器（向后兼容）", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 40 }));
    const { queryByRole } = render(
      <ProTable<Row> columns={cols} request={request} getRowId={(r) => String(r.id)} />,
    );
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    expect(queryByRole("combobox")).toBeNull();
  });

  it("request 失败：onRequestError 收到错误，loading 复位且保留上次成功数据", async () => {
    const boom = new Error("network down");
    const onRequestError = vi.fn();
    let fail = false;
    const request = vi.fn(async (_p: ProTableRequestParams) => {
      if (fail) throw boom;
      return { data, total: 2 };
    });
    const { container, getByText, getByLabelText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        onRequestError={onRequestError}
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fail = true;
    fireEvent.click(getByLabelText("刷新"));
    await waitFor(() => expect(onRequestError).toHaveBeenCalledWith(boom));
    // loading 复位（无遮罩 spinner / 刷新图标不再旋转）+ 上次数据仍在
    await waitFor(() => expect(container.querySelector(".animate-spin")).toBeNull());
    expect(getByText("甲")).toBeTruthy();
  });

  it("request 失败且未传 onRequestError：默认 console.error 兜底（不抛 unhandled）", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const boom = new Error("default path");
    const request = vi.fn(async (_p: ProTableRequestParams) => {
      throw boom;
    });
    const { container } = render(
      <ProTable<Row> columns={cols} request={request} getRowId={(r) => String(r.id)} />,
    );
    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith("[ProTable] request failed:", boom),
    );
    await waitFor(() => expect(container.querySelector(".animate-spin")).toBeNull());
    spy.mockRestore();
  });

  it("cursor 模式 request 失败同样走 onRequestError 且 loading 复位", async () => {
    const boom = new Error("cursor fail");
    const onRequestError = vi.fn();
    const request = vi.fn(async (_p: ProTableRequestParams) => {
      throw boom;
    });
    const { container } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        paginationMode="cursor"
        onRequestError={onRequestError}
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(onRequestError).toHaveBeenCalledWith(boom));
    await waitFor(() => expect(container.querySelector(".animate-spin")).toBeNull());
  });
});

describe("ProTable 托管模式 · defaultSorting", () => {
  const cols: ColumnDef<Row, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];

  it("首次 request 即带上 defaultSorting（可表达「默认按某列倒序」）", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 2 }));
    render(
      <ProTable<Row>
        columns={cols}
        request={request}
        defaultSorting={[{ id: "name", desc: true }]}
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    expect(request.mock.calls[0][0]).toMatchObject({
      page: 1,
      sort: { field: "name", order: "desc" },
    });
  });

  it("defaultSorting 只是初值：点表头仍可改排序", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 2 }));
    const { getByText, findByText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        defaultSorting={[{ id: "name", desc: true }]}
        getRowId={(r) => String(r.id)}
      />,
    );
    await firstLoadSettled(findByText);
    // 换列排序（首点方向由 TanStack 按列类型决定，这里只关心「初值没锁死」）
    fireEvent.click(getByText("工号"));
    await waitFor(() =>
      expect(request.mock.calls.at(-1)![0].sort).toMatchObject({ field: "id" }),
    );
  });

  it("不传 defaultSorting 时首次 sort 仍为 null（向后兼容）", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 2 }));
    render(<ProTable<Row> columns={cols} request={request} getRowId={(r) => String(r.id)} />);
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    expect(request.mock.calls[0][0]).toMatchObject({ sort: null });
  });

  it("不破坏受控语义：展示模式下 sorting 受控值胜出，defaultSorting 不生效", () => {
    const { container } = render(
      <ProTable<Row>
        columns={cols}
        data={data}
        sorting={[{ id: "name", desc: true }]}
        onSortingChange={() => {}}
        defaultSorting={[{ id: "id", desc: false }]}
      />,
    );
    const sorted = container.querySelector('th[aria-sort="descending"]');
    expect(sorted).toBeTruthy();
    expect(sorted!.textContent).toContain("姓名");
    // defaultSorting 指向的「工号」列不被标记为已排序
    const ths = Array.from(container.querySelectorAll("th"));
    const idTh = ths.find((th) => th.textContent?.includes("工号"))!;
    expect(idTh.getAttribute("aria-sort")).toBe("none");
  });
});

describe("ProTable 托管模式 · params 固定查询参数", () => {
  const cols: ColumnDef<Row, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];

  it("params 透传给 request（与 filters 并列，不混入 filters）", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 2 }));
    render(
      <ProTable<Row>
        columns={cols}
        request={request}
        params={{ scopeId: 7 }}
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    expect(request.mock.calls[0][0]).toMatchObject({ params: { scopeId: 7 }, filters: {} });
    expect(request.mock.calls[0][0].filters).not.toHaveProperty("scopeId");
  });

  it("不传 params 时为空对象（向后兼容）", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 2 }));
    render(<ProTable<Row> columns={cols} request={request} getRowId={(r) => String(r.id)} />);
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    expect(request.mock.calls[0][0].params).toEqual({});
  });

  it("params 内容变化：重新 request 且回到第 1 页", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 40 }));
    function Host({ scopeId }: { scopeId: number }) {
      return (
        <ProTable<Row>
          columns={cols}
          request={request}
          params={{ scopeId }}
          getRowId={(r) => String(r.id)}
        />
      );
    }
    const { rerender, findByLabelText } = render(<Host scopeId={1} />);

    // 先翻到第 2 页。等的是「第 2 页这个按钮出现」而不是「request 被调用」——
    // total 要等首次请求 resolve 才有值，在那之前分页只有第 1 页。
    fireEvent.click(await findByLabelText("第 2 页"));
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    expect(request.mock.calls.at(-1)![0]).toMatchObject({ page: 2, params: { scopeId: 1 } });

    rerender(<Host scopeId={2} />);
    await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
    expect(request.mock.calls.at(-1)![0]).toMatchObject({ page: 1, params: { scopeId: 2 } });
    // 回第 1 页是同一次提交完成的：不应先用旧页码发一次废请求
    expect(request.mock.calls.filter((c) => c[0].params?.scopeId === 2)).toHaveLength(1);
  });

  it("浅比较：内联新对象但内容相同不触发重查", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({ data, total: 2 }));
    function Host() {
      const [tick, setTick] = useState(0);
      return (
        <>
          <button onClick={() => setTick((t) => t + 1)}>{`重渲染 ${tick}`}</button>
          {/* 每次 render 都是新对象字面量，内容不变 */}
          <ProTable<Row>
            columns={cols}
            request={request}
            params={{ scopeId: 1, kind: "a" }}
            getRowId={(r) => String(r.id)}
          />
        </>
      );
    }
    const { getByText } = render(<Host />);
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    fireEvent.click(getByText("重渲染 0"));
    fireEvent.click(getByText("重渲染 1"));
    await waitFor(() => expect(getByText("重渲染 2")).toBeTruthy());
    expect(request).toHaveBeenCalledTimes(1);
  });
});

describe("ProTable 托管模式 · request 防呆", () => {
  const cols: ColumnDef<Row, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];

  it("内联 request（每次 render 新身份）不造成重复请求", async () => {
    const spy = vi.fn();
    function Host() {
      const [tick, setTick] = useState(0);
      return (
        <>
          <button onClick={() => setTick((t) => t + 1)}>{`重渲染 ${tick}`}</button>
          <ProTable<Row>
            columns={cols}
            // 故意不包 useCallback：这正是会打爆服务端的写法
            request={async (_p) => {
              spy(_p);
              return { data, total: 2 };
            }}
            getRowId={(r) => String(r.id)}
          />
        </>
      );
    }
    const { getByText } = render(<Host />);
    // 首次请求 resolve → setState → 重渲染 → 若 request 进依赖数组即自激死循环
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByText("重渲染 0"));
    fireEvent.click(getByText("重渲染 1"));
    await waitFor(() => expect(getByText("重渲染 2")).toBeTruthy());
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("reload/翻页仍取到最新一版 request 闭包", async () => {
    const seen: string[] = [];
    function Host() {
      const [scope, setScope] = useState("a");
      return (
        <>
          <button onClick={() => setScope("b")}>切 scope</button>
          <ProTable<Row>
            columns={cols}
            request={async () => {
              seen.push(scope);
              return { data, total: 2 };
            }}
            onReload={() => {}}
            getRowId={(r) => String(r.id)}
          />
        </>
      );
    }
    const { getByText, getByLabelText } = render(<Host />);
    await waitFor(() => expect(seen).toEqual(["a"]));
    fireEvent.click(getByText("切 scope"));
    // 换 request 身份本身不重查（防呆的代价）
    expect(seen).toEqual(["a"]);
    fireEvent.click(getByLabelText("刷新"));
    await waitFor(() => expect(seen).toEqual(["a", "b"]));
  });
});

describe("ProTable 托管模式 · cursor 分页", () => {
  const cols: ColumnDef<Row, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];
  // 两页数据：第 1 页（cursor=null）→ nextCursor "c1"；第 2 页（cursor="c1"）→ 末页。
  const twoPages = (p: ProTableRequestParams) =>
    p.cursor === "c1"
      ? Promise.resolve({ data: [{ id: 2, name: "乙" }], nextCursor: null, hasMore: false })
      : Promise.resolve({ data: [{ id: 1, name: "甲" }], nextCursor: "c1", hasMore: true });

  it("首次请求 cursor=null；渲染上一页/下一页按钮对，不渲染 total 文案与数字分页", async () => {
    const request = vi.fn(twoPages);
    const { getByText, queryByText, queryByLabelText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        paginationMode="cursor"
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(request.mock.calls[0][0]).toMatchObject({ page: 1, cursor: null });
    expect(getByText("上一页")).toBeTruthy();
    expect(getByText("下一页")).toBeTruthy();
    expect(queryByText(/共 \d+ 条/)).toBeNull();
    expect(queryByLabelText("第 1 页")).toBeNull(); // 数字 Pagination 不渲染
    // 第 1 页上一页禁用，有下一页可点
    expect((getByText("上一页") as HTMLButtonElement).closest("button")!.disabled).toBe(true);
    expect((getByText("下一页") as HTMLButtonElement).closest("button")!.disabled).toBe(false);
  });

  it("下一页推进游标、上一页弹栈回退", async () => {
    const request = vi.fn(twoPages);
    const { getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        paginationMode="cursor"
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByText("下一页"));
    await waitFor(() => expect(getByText("乙")).toBeTruthy());
    expect(request.mock.calls.at(-1)![0]).toMatchObject({ page: 2, cursor: "c1" });
    // 末页：下一页禁用、上一页可用
    expect(getByText("下一页").closest("button")!.disabled).toBe(true);
    expect(getByText("上一页").closest("button")!.disabled).toBe(false);
    fireEvent.click(getByText("上一页"));
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(request.mock.calls.at(-1)![0]).toMatchObject({ page: 1, cursor: null });
  });

  it("hasMore 缺省时按 nextCursor != null 推断", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: [{ id: 1, name: "甲" }],
      nextCursor: null,
    }));
    const { getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        paginationMode="cursor"
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(getByText("下一页").closest("button")!.disabled).toBe(true);
  });

  it("查询条件变化重置游标栈回第 1 页", async () => {
    const request = vi.fn(twoPages);
    const { getByText, getByLabelText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        paginationMode="cursor"
        getRowId={(r) => String(r.id)}
        search={{ fields: [{ name: "name", label: "姓名" }], collapsible: false }}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByText("下一页"));
    await waitFor(() => expect(getByText("乙")).toBeTruthy());
    fireEvent.change(getByLabelText("姓名"), { target: { value: "甲" } });
    fireEvent.click(getByText("查询"));
    await waitFor(() =>
      expect(request.mock.calls.at(-1)![0]).toMatchObject({
        page: 1,
        cursor: null,
        filters: { name: "甲" },
      }),
    );
  });

  it("表头排序变化重置游标栈回第 1 页", async () => {
    const request = vi.fn(twoPages);
    const { getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        paginationMode="cursor"
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByText("下一页"));
    await waitFor(() => expect(getByText("乙")).toBeTruthy());
    fireEvent.click(getByText("姓名"));
    await waitFor(() =>
      expect(request.mock.calls.at(-1)![0]).toMatchObject({
        page: 1,
        cursor: null,
        sort: { field: "name", order: "asc" },
      }),
    );
  });

  it("cursor 模式渲染 pageSizeOptions 切换器（显示当前每页条数）", async () => {
    // 交互级（选项点选→重置栈）在 jsdom 不可靠（Base UI Select 先例皆用受控 open），
    // 重置语义已由 filter/sort 两条覆盖，此处验切换器在 cursor footer 可用。
    const request = vi.fn(twoPages);
    const { getByText, getByRole } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        paginationMode="cursor"
        defaultPageSize={10}
        pageSizeOptions={[10, 20]}
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(request.mock.calls[0][0]).toMatchObject({ pageSize: 10, cursor: null });
    expect(getByRole("combobox").textContent).toContain("10 条/页");
  });
});

// ProTable 的 virtual 是「继承 + rest 透传」来的（types 里没有显式声明，
// 渲染时随 {...tableProps} 一起下去），整个 pro-table/ 目录没有任何一处写着 "virtual"。
// 这种隐式契约最容易在重构解构列表时被无声掐断 —— 谁把 virtual 显式解构出来
// 忘了往下传，能力就没了，且不报错、类型也照样过。这条测试就是拦这个。
// （断言取滚动容器结构而非行数，理由见 table.test.tsx 里同名 describe 的注释。）
describe("ProTable 虚拟滚动透传", () => {
  const many: Row[] = Array.from({ length: 200 }, (_, i) => ({ id: i + 1, name: `员工${i + 1}` }));

  it("virtual 透传给内部 Table：表体套进定高滚动容器", () => {
    const { container } = render(
      <ProTable
        columns={columns}
        data={many}
        virtual={{ enabled: true, height: 360, rowHeight: 44 }}
      />,
    );
    const scroller = container.querySelector<HTMLElement>('div[style*="overflow"]');
    expect(scroller).not.toBeNull();
    expect(scroller!.style.height).toBe("360px");
  });

  it("不传 virtual 时不套滚动容器", () => {
    const { container } = render(<ProTable columns={columns} data={many} />);
    expect(container.querySelector('div[style*="overflow"]')).toBeNull();
  });
});

describe("托管模式下的受控行选择（#202）", () => {
  const cols: ColumnDef<Row, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];
  const makeRequest = () =>
    vi.fn(async (_p: ProTableRequestParams) => ({ data: [{ id: 1, name: "甲" }], total: 1 }));

  it("勾选会触发消费方的 onRowSelectionChange（旧口径下它从不触发，state 恒为 {}）", async () => {
    const onChange = vi.fn();
    const { getByLabelText, getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={makeRequest()}
        enableRowSelection
        getRowId={(r) => String(r.id)}
        rowSelection={{}}
        onRowSelectionChange={onChange}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByLabelText("选择行"));
    expect(onChange).toHaveBeenCalled();
  });

  it("传进来的 rowSelection 会回灌到表格（选中态由消费方说了算）", async () => {
    const { getByLabelText, getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={makeRequest()}
        enableRowSelection
        getRowId={(r) => String(r.id)}
        rowSelection={{ "1": true }}
        onRowSelectionChange={vi.fn()}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(getByLabelText("选择行").hasAttribute("data-checked")).toBe(true);
  });

  it("受控选择集合同样喂给 batchActions（批量条读的是统一出口，不必由本层持有）", async () => {
    const onBatch = vi.fn();
    const { getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={makeRequest()}
        enableRowSelection
        getRowId={(r) => String(r.id)}
        rowSelection={{ "1": true }}
        onRowSelectionChange={vi.fn()}
        batchActions={({ selectedRowKeys }) => (
          <button onClick={() => onBatch(selectedRowKeys)}>批量删除</button>
        )}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByText("批量删除"));
    expect(onBatch).toHaveBeenCalledWith(["1"]);
  });

  it("不传 rowSelection 时仍内部自持（托管 + 批量条的既有用法不变）", async () => {
    const onBatch = vi.fn();
    const { getByLabelText, getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={makeRequest()}
        enableRowSelection
        getRowId={(r) => String(r.id)}
        batchActions={({ selectedRowKeys }) => (
          <button onClick={() => onBatch(selectedRowKeys)}>批量删除</button>
        )}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByLabelText("选择行"));
    await waitFor(() => expect(getByText("已选 1 项")).toBeTruthy());
    fireEvent.click(getByText("批量删除"));
    expect(onBatch).toHaveBeenCalledWith(["1"]);
  });

  it("受控时 clearSelection 走消费方的出口：批量条与内置「清空」都真的清空（#356）", async () => {
    function Harness() {
      const [sel, setSel] = useState<Record<string, boolean>>({ "1": true });
      return (
        <ProTable<Row>
          columns={cols}
          request={makeRequest()}
          enableRowSelection
          getRowId={(r) => String(r.id)}
          rowSelection={sel}
          onRowSelectionChange={(u) => setSel((prev) => (typeof u === "function" ? u(prev) : u))}
          batchActions={({ clearSelection }) => (
            <button onClick={clearSelection}>取消选择</button>
          )}
        />
      );
    }
    const { getByLabelText, getByText, queryByText } = render(<Harness />);
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(getByLabelText("选择行").hasAttribute("data-checked")).toBe(true);
    fireEvent.click(getByText("取消选择"));
    // 批量条消失 = 选中集合真的空了（此前它写死 setInternalSelection，受控下清了个寂寞）
    await waitFor(() => expect(queryByText("取消选择")).toBeNull());
    expect(getByLabelText("选择行").hasAttribute("data-checked")).toBe(false);

    // 内置那个「清空」是同一条出口，一并守住
    fireEvent.click(getByLabelText("选择行"));
    await waitFor(() => expect(getByText("已选 1 项")).toBeTruthy());
    fireEvent.click(getByText("清空"));
    await waitFor(() => expect(queryByText("已选 1 项")).toBeNull());
  });

  it("受控时 actionRef.clearSelection() 同样生效，且调的是最新那份回调（#356）", async () => {
    const actionRef = { current: null as ProTableActions | null };
    const seenAt: number[] = [];
    function Harness() {
      const [sel, setSel] = useState<Record<string, boolean>>({ "1": true });
      const [tick, setTick] = useState(0);
      return (
        <>
          <button onClick={() => setTick((n) => n + 1)}>tick</button>
          <ProTable<Row>
            columns={cols}
            request={makeRequest()}
            actionRef={actionRef}
            enableRowSelection
            getRowId={(r) => String(r.id)}
            rowSelection={sel}
            // 内联箭头 + 闭包里读 tick：句柄若定格在首渲染，这里读到的恒是 0
            onRowSelectionChange={(u) => {
              seenAt.push(tick);
              setSel((prev) => (typeof u === "function" ? u(prev) : u));
            }}
          />
        </>
      );
    }
    const { getByLabelText, getByText } = render(<Harness />);
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByText("tick"));
    fireEvent.click(getByText("tick"));
    act(() => actionRef.current!.clearSelection());
    await waitFor(() => expect(getByLabelText("选择行").hasAttribute("data-checked")).toBe(false));
    expect(seenAt).toEqual([2]);
  });

  it("不传 rowSelection 时 clearSelection 仍清内部自持的那份（回归）", async () => {
    const { getByLabelText, getByText, queryByText } = render(
      <ProTable<Row>
        columns={cols}
        request={makeRequest()}
        enableRowSelection
        getRowId={(r) => String(r.id)}
        batchActions={({ clearSelection }) => <button onClick={clearSelection}>取消选择</button>}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByLabelText("选择行"));
    await waitFor(() => expect(getByText("已选 1 项")).toBeTruthy());
    fireEvent.click(getByText("取消选择"));
    await waitFor(() => expect(queryByText("已选 1 项")).toBeNull());
    expect(getByLabelText("选择行").hasAttribute("data-checked")).toBe(false);
  });

  it("受控却没给 onRowSelectionChange 时 dev 告警（勾不动和「组件坏了」长得一样）", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={makeRequest()}
        enableRowSelection
        getRowId={(r) => String(r.id)}
        rowSelection={{}}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(warn.mock.calls.some((c) => String(c[0]).includes("onRowSelectionChange"))).toBe(true);
    warn.mockRestore();
  });

  // 必须排在上面那条告警用例之后：warnOnce 同 key 整个进程只打一次，先渲染这一配置会把它吃掉。
  it("受控却没给 onRowSelectionChange 时 clearSelection 是空操作而不是崩溃", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={makeRequest()}
        enableRowSelection
        getRowId={(r) => String(r.id)}
        rowSelection={{ "1": true }}
        batchActions={({ clearSelection }) => <button onClick={clearSelection}>取消选择</button>}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    fireEvent.click(getByText("取消选择"));
    expect(getByText("取消选择")).toBeTruthy();
    warn.mockRestore();
  });
});

// —— 列显隐受控出口 + 锁定列（#236）——
describe("ProTable 列显隐（columnVisibility / meta.lockVisible）", () => {
  const openColumnSetting = (getByLabelText: (t: string) => HTMLElement) => {
    fireEvent.click(getByLabelText("列设置"));
  };
  const boxes = () =>
    Array.from(document.querySelectorAll("[role='checkbox']")) as HTMLElement[];

  it("不传 columnVisibility：内部自持，表头列数与此前一致", () => {
    const { container } = render(<ProTable columns={columns} data={data} />);
    expect(container.querySelectorAll("thead th").length).toBe(2);
  });

  it("不传时点列设置仍可切换（非受控路径不回归）", async () => {
    const { getByLabelText, container } = render(<ProTable columns={columns} data={data} />);
    openColumnSetting(getByLabelText);
    await waitFor(() => expect(boxes().length).toBe(2));
    fireEvent.click(boxes()[0]);
    await waitFor(() => expect(container.querySelectorAll("thead th").length).toBe(1));
  });

  it("受控 columnVisibility：false 的列不渲染，缺省的键视为可见", () => {
    const { container } = render(
      <ProTable
        columns={columns}
        data={data}
        columnVisibility={{ id: false }}
        onColumnVisibilityChange={() => {}}
      />,
    );
    const heads = Array.from(container.querySelectorAll("thead th")).map((th) => th.textContent);
    expect(heads).toEqual(["姓名"]);
  });

  it("受控时点勾选框回调完整的下一份映射，组件自身不改状态", async () => {
    const onChange = vi.fn();
    const { getByLabelText, container } = render(
      <ProTable
        columns={columns}
        data={data}
        columnVisibility={{}}
        onColumnVisibilityChange={onChange}
      />,
    );
    openColumnSetting(getByLabelText);
    await waitFor(() => expect(boxes().length).toBe(2));
    fireEvent.click(boxes()[0]);
    expect(onChange).toHaveBeenCalledWith({ id: false });
    // 受控：没有回灌就不动
    expect(container.querySelectorAll("thead th").length).toBe(2);
  });

  it("受控但没传 onColumnVisibilityChange：dev 告警（勾不动与组件坏了长得一样）", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<ProTable columns={columns} data={data} columnVisibility={{}} />);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("meta.lockVisible：勾选框置灰、点不动，且受控写 false 也关不掉", async () => {
    const onChange = vi.fn();
    const locked: ColumnDef<Row, any>[] = [
      { accessorKey: "id", header: "工号", meta: { lockVisible: true } },
      { accessorKey: "name", header: "姓名" },
    ];
    const { getByLabelText, container } = render(
      <ProTable
        columns={locked}
        data={data}
        columnVisibility={{ id: false }}
        onColumnVisibilityChange={onChange}
      />,
    );
    // 锁定列恒可见
    expect(container.querySelectorAll("thead th").length).toBe(2);
    openColumnSetting(getByLabelText);
    await waitFor(() => expect(boxes().length).toBe(2));
    expect(boxes()[0].getAttribute("data-disabled")).not.toBeNull();
    fireEvent.click(boxes()[0]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("保底：不允许把最后一列可见列也关掉", async () => {
    const onChange = vi.fn();
    const { getByLabelText } = render(
      <ProTable
        columns={columns}
        data={data}
        columnVisibility={{ id: false }}
        onColumnVisibilityChange={onChange}
      />,
    );
    openColumnSetting(getByLabelText);
    await waitFor(() => expect(boxes().length).toBe(2));
    fireEvent.click(boxes()[1]); // 关掉仅剩的「姓名」
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("ProTable 首轮加载（#349）", () => {
  const cols: ColumnDef<Row, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];
  // 骨架块 = Skeleton 原语的 aria-hidden <div>；遮罩 = 半透明 Spin 层。
  const skeletonBlocks = (c: HTMLElement) => c.querySelectorAll('tbody td div[aria-hidden="true"]');
  const overlay = (c: HTMLElement) => c.querySelector('[class*="bg-surface/60"]');
  function defer<T>() {
    let resolve!: (v: T) => void;
    const promise = new Promise<T>((r) => {
      resolve = r;
    });
    return { promise, resolve };
  }

  it("托管模式首轮：骨架行占位，不出「暂无数据」也不盖遮罩", async () => {
    const d = defer<{ data: Row[]; total: number }>();
    const { container, queryByText, getByText } = render(
      <ProTable<Row> columns={cols} request={() => d.promise} getRowId={(r) => String(r.id)} />,
    );
    await waitFor(() => expect(skeletonBlocks(container).length).toBeGreaterThan(0));
    expect(queryByText("暂无数据")).toBeNull();
    expect(overlay(container)).toBeNull();

    d.resolve({ data: [{ id: 1, name: "甲" }], total: 1 });
    await waitFor(() => expect(getByText("甲")).toBeTruthy());
    expect(skeletonBlocks(container).length).toBe(0);
  });

  it("托管模式请求回来是空的：骨架收起，「暂无数据」这时才该说", async () => {
    const { container, getByText } = render(
      <ProTable<Row>
        columns={cols}
        request={async () => ({ data: [], total: 0 })}
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(getByText("暂无数据")).toBeTruthy());
    expect(skeletonBlocks(container).length).toBe(0);
  });

  it("托管模式二次加载（已有行）：保留上一批数据 + 盖遮罩，不换骨架", async () => {
    const second = defer<{ data: Row[]; total: number }>();
    let call = 0;
    const actionRef = { current: null as ProTableActions | null };
    const { container, getByText } = render(
      <ProTable<Row>
        columns={cols}
        actionRef={actionRef}
        request={() =>
          ++call === 1 ? Promise.resolve({ data: [{ id: 1, name: "甲" }], total: 1 }) : second.promise
        }
        getRowId={(r) => String(r.id)}
      />,
    );
    await waitFor(() => expect(getByText("甲")).toBeTruthy());

    act(() => actionRef.current!.reload());
    await waitFor(() => expect(overlay(container)).toBeTruthy());
    // 上一批数据还在，没有被骨架顶掉
    expect(getByText("甲")).toBeTruthy();
    expect(skeletonBlocks(container).length).toBe(0);

    second.resolve({ data: [{ id: 2, name: "乙" }], total: 1 });
    await waitFor(() => expect(getByText("乙")).toBeTruthy());
  });

  it("展示模式：loading + 空数据走骨架不走遮罩；有数据才盖遮罩", () => {
    const { container: empty } = render(<ProTable columns={cols} data={[]} loading />);
    expect(skeletonBlocks(empty).length).toBeGreaterThan(0);
    expect(overlay(empty)).toBeNull();

    const { container: filled } = render(<ProTable columns={cols} data={data} loading />);
    expect(skeletonBlocks(filled).length).toBe(0);
    expect(overlay(filled)).toBeTruthy();
  });

  it("骨架行数跟随每页条数（占位高度贴近真实表高）", () => {
    const { container } = render(
      <ProTable
        columns={cols}
        data={[]}
        loading
        pagination={{ page: 1, pageSize: 3, total: 0, onPageChange: () => {} }}
      />,
    );
    expect(container.querySelectorAll("tbody tr").length).toBe(3);
  });
});

describe("ProTable 内置 FilterChipGroup 筛选回显栏与命令式筛选能力（#456）", () => {
  const cols: ColumnDef<Row, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];

  it("filterChips=true：提交后渲染已选胶囊（含 options 映射），点 × 单项移除并同步清空表单与重查", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: [{ id: 1, name: "甲" }],
      total: 1,
    }));
    const { getByText, getByLabelText, queryByRole } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        getRowId={(r) => String(r.id)}
        filterChips
        search={{
          collapsible: false,
          fields: [
            { name: "name", label: "姓名" },
            {
              name: "status",
              label: "状态",
              type: "select",
              options: [
                { value: "active", label: "在职" },
                { value: "leave", label: "离职" },
              ],
            },
          ],
        }}
      />,
    );

    await waitFor(() => expect((getByText("查询") as HTMLButtonElement).disabled).toBe(false));
    expect(queryByRole("group", { name: "已应用的筛选条件" })).toBeNull();

    // 填写「姓名」并提交
    const nameInput = getByLabelText("姓名") as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "张三" } });
    fireEvent.click(getByText("查询"));

    await waitFor(() => expect(getByText("张三")).toBeTruthy());
    const chipGroup = queryByRole("group", { name: "已应用的筛选条件" });
    expect(chipGroup).toBeTruthy();

    // 点击单项移除 ×
    fireEvent.click(getByLabelText("移除筛选条件：姓名"));

    await waitFor(() =>
      expect(request.mock.calls.at(-1)![0]).toMatchObject({ page: 1, filters: { name: "" } }),
    );
    expect(nameInput.value).toBe("");
    expect(queryByRole("group", { name: "已应用的筛选条件" })).toBeNull();
  });

  it("actionRef.setFilters / getFilters / removeFilter / resetFilters 联动查询区与胶囊与请求", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: [{ id: 1, name: "甲" }],
      total: 1,
    }));
    const actionRef = { current: null as ProTableActions | null };
    const { getByText, getByLabelText, queryByRole } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        actionRef={actionRef}
        getRowId={(r) => String(r.id)}
        filterChips
        search={{
          collapsible: false,
          fields: [
            { name: "name", label: "姓名" },
            {
              name: "status",
              label: "状态",
              type: "select",
              options: [
                { value: "active", label: "在职" },
                { value: "leave", label: "离职" },
              ],
            },
            { name: "range", label: "薪资区间", type: "number-range" },
          ],
        }}
      />,
    );

    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));

    // 命令式设置多个筛选条件
    act(() => {
      actionRef.current!.setFilters({ name: "李四", status: "active", range: ["10000", "20000"] });
    });

    await waitFor(() =>
      expect(request.mock.calls.at(-1)![0]).toMatchObject({
        page: 1,
        filters: { name: "李四", status: "active", range: ["10000", "20000"] },
      }),
    );
    expect(actionRef.current!.getFilters()).toEqual({
      name: "李四",
      status: "active",
      range: ["10000", "20000"],
    });
    expect((getByLabelText("姓名") as HTMLInputElement).value).toBe("李四");
    // 选项映射与区间格式均展示在胶囊栏（同时查询区 Select 也已同步回显「在职」）
    const chipGroup = queryByRole("group", { name: "已应用的筛选条件" })!;
    expect(within(chipGroup).getByText("在职")).toBeTruthy();
    expect(within(chipGroup).getByText("10000 ~ 20000")).toBeTruthy();

    // 命令式移除单项
    act(() => {
      actionRef.current!.removeFilter("status");
    });
    await waitFor(() =>
      expect(request.mock.calls.at(-1)![0].filters).toMatchObject({
        name: "李四",
        status: "",
        range: ["10000", "20000"],
      }),
    );

    // 点「清除全部」重置查询区并清空胶囊
    fireEvent.click(getByText("清除全部"));
    await waitFor(() =>
      expect(request.mock.calls.at(-1)![0].filters).toEqual({
        name: "",
        status: "",
        range: ["", ""],
      }),
    );
    expect((getByLabelText("姓名") as HTMLInputElement).value).toBe("");
    expect(queryByRole("group", { name: "已应用的筛选条件" })).toBeNull();

    // 再次设置后测试 resetFilters()
    act(() => {
      actionRef.current!.setFilters((prev) => ({ ...prev, name: "王五" }));
    });
    await waitFor(() => expect(actionRef.current!.getFilters().name).toBe("王五"));

    act(() => {
      actionRef.current!.resetFilters();
    });
    await waitFor(() =>
      expect(request.mock.calls.at(-1)![0].filters).toEqual({
        name: "",
        status: "",
        range: ["", ""],
      }),
    );
  });

  it("filterChips={{ when: 'collapsed' }} 仅在查询区折叠时展示已选筛选胶囊", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: [{ id: 1, name: "甲" }],
      total: 1,
    }));
    const actionRef = { current: null as ProTableActions | null };
    const { getByText, queryByRole } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        actionRef={actionRef}
        getRowId={(r) => String(r.id)}
        filterChips={{ when: "collapsed" }}
        search={{
          columns: 3,
          defaultCollapsed: true,
          fields: [
            { name: "f1", label: "字段1" },
            { name: "f2", label: "字段2" },
            { name: "f3", label: "字段3" },
            { name: "f4", label: "字段4" },
          ],
        }}
      />,
    );

    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));

    act(() => {
      actionRef.current!.setFilters({ f4: "深层筛选" });
    });

    // 折叠态下可见深层筛选胶囊
    await waitFor(() =>
      expect(queryByRole("group", { name: "已应用的筛选条件" })).toBeTruthy(),
    );
    expect(getByText("深层筛选")).toBeTruthy();

    // 展开查询区后隐藏胶囊
    fireEvent.click(getByText("展开"));
    expect(queryByRole("group", { name: "已应用的筛选条件" })).toBeNull();

    // 再次收起后重新出现
    fireEvent.click(getByText("收起"));
    expect(queryByRole("group", { name: "已应用的筛选条件" })).toBeTruthy();
  });

  it("filterChips={{ formatValue }} 支持自定义字段值格式化与返回 null 隐藏胶囊", async () => {
    const request = vi.fn(async (_p: ProTableRequestParams) => ({
      data: [{ id: 1, name: "甲" }],
      total: 1,
    }));
    const actionRef = { current: null as ProTableActions | null };
    const { getByText, getByRole } = render(
      <ProTable<Row>
        columns={cols}
        request={request}
        actionRef={actionRef}
        getRowId={(r) => String(r.id)}
        filterChips={{
          formatValue: (field, val) =>
            field.name === "secret" ? null : `定制:${String(val)}`,
        }}
        search={{
          collapsible: false,
          fields: [
            { name: "name", label: "姓名" },
            { name: "secret", label: "隐藏字段" },
          ],
        }}
      />,
    );

    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));

    act(() => {
      actionRef.current!.setFilters({ name: "甲", secret: "skip-me" });
    });

    await waitFor(() => expect(getByText("定制:甲")).toBeTruthy());
    const chipGroup = getByRole("group", { name: "已应用的筛选条件" });
    expect(within(chipGroup).queryByText("隐藏字段")).toBeNull();
  });
});

describe("ProTable · 主题定制令牌与内嵌查询区（#484）", () => {
  const cols: ColumnDef<Row, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];

  it("根节点暴露 data-slot=\"pro-table\" 并消费 --hl-pro-table-pad / --hl-pro-table-gap", () => {
    const { container } = render(<ProTable<Row> columns={cols} data={data} />);
    const root = container.querySelector('[data-slot="pro-table"]') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.className).toContain("p-[var(--hl-pro-table-pad,1rem)]");
    expect(root.className).toContain("gap-[var(--hl-pro-table-gap,1rem)]");
  });

  it("内嵌 SearchForm 默认使用 variant=\"embedded\" 去重影，且允许显式覆盖为 card", () => {
    const { container, rerender } = render(
      <ProTable<Row>
        columns={cols}
        data={data}
        search={{ fields: [{ name: "name", label: "姓名" }] }}
      />,
    );
    const embeddedForm = container.querySelector('[data-slot="search-form"]') as HTMLElement;
    expect(embeddedForm.getAttribute("data-variant")).toBe("embedded");
    expect(embeddedForm.className).toContain("shadow-none");
    expect(embeddedForm.className).toContain("bg-subtle");

    rerender(
      <ProTable<Row>
        columns={cols}
        data={data}
        search={{ variant: "card", fields: [{ name: "name", label: "姓名" }] }}
      />,
    );
    const cardForm = container.querySelector('[data-slot="search-form"]') as HTMLElement;
    expect(cardForm.getAttribute("data-variant")).toBe("card");
    expect(cardForm.className).toContain("shadow-sm");
  });
});
