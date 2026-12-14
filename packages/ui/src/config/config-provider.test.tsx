import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, renderHook, waitFor } from "@testing-library/react";
import { ConfigProvider } from "./config-provider";
import { useLocale, zhCN, enUS } from "./locale";
import { ProTable } from "../pro-table/pro-table";
import type { ColumnDef } from "../table/table.types";

describe("ConfigProvider / useLocale", () => {
  it("缺 Provider 时回退默认 zhCN（不抛）", () => {
    const { result } = renderHook(() => useLocale());
    expect(result.current.proTable.reload).toBe("刷新");
    expect(result.current.proTable.total(5)).toBe("共 5 条");
  });

  it("Provider 注入 enUS 后取到英文", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ConfigProvider locale={enUS}>{children}</ConfigProvider>
    );
    const { result } = renderHook(() => useLocale(), { wrapper });
    expect(result.current.proTable.reload).toBe("Refresh");
    expect(result.current.adminLayout.closeTab).toBe("Close tab");
  });

  it("支持 spread 自定义 locale", () => {
    const custom = { ...zhCN, proTable: { ...zhCN.proTable, reload: "重新加载" } };
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ConfigProvider locale={custom}>{children}</ConfigProvider>
    );
    const { result } = renderHook(() => useLocale(), { wrapper });
    expect(result.current.proTable.reload).toBe("重新加载");
  });
});

describe("ProTable × ConfigProvider 文案切换（端到端）", () => {
  const columns: ColumnDef<{ id: number }, any>[] = [{ accessorKey: "id", header: "ID" }];
  const data = [{ id: 1 }];

  it("默认 zh-CN：刷新 / 共 N 条", () => {
    const { getByLabelText, getByText } = render(
      <ProTable
        columns={columns}
        data={data}
        onReload={() => {}}
        pagination={{ page: 1, pageSize: 10, total: 3, onPageChange: () => {} }}
      />,
    );
    expect(getByLabelText("刷新")).toBeTruthy();
    expect(getByText("共 3 条")).toBeTruthy();
  });

  it("包 enUS Provider：Refresh / N items", () => {
    const { getByLabelText, getByText } = render(
      <ConfigProvider locale={enUS}>
        <ProTable
          columns={columns}
          data={data}
          onReload={() => {}}
          pagination={{ page: 1, pageSize: 10, total: 3, onPageChange: () => {} }}
        />
      </ConfigProvider>,
    );
    expect(getByLabelText("Refresh")).toBeTruthy();
    expect(getByLabelText("Density: default")).toBeTruthy();
    expect(getByText("3 items")).toBeTruthy();
  });
});

describe("ProTable × ConfigProvider.proTable 全局密度与按表列显隐持久化", () => {
  const columns: ColumnDef<{ id: number; name: string }, any>[] = [
    { accessorKey: "id", header: "工号" },
    { accessorKey: "name", header: "姓名" },
  ];
  const data = [{ id: 1, name: "甲" }];

  it("全局受控密度：任一表格切换密度后，同 Provider 下所有 ProTable 同步生效；单表固定 density prop 不受影响", () => {
    function Harness() {
      const [density, setDensity] = useState<"default" | "middle" | "compact">("compact");
      return (
        <ConfigProvider proTable={{ density, onDensityChange: setDensity }}>
          <div data-testid="t1">
            <ProTable persistenceKey="t1" columns={columns} data={data} />
          </div>
          <div data-testid="t2">
            <ProTable persistenceKey="t2" columns={columns} data={data} />
          </div>
          <div data-testid="pinned">
            <ProTable persistenceKey={false} density="default" columns={columns} data={data} />
          </div>
        </ConfigProvider>
      );
    }

    const { getByTestId } = render(<Harness />);
    const t1 = getByTestId("t1");
    const t2 = getByTestId("t2");
    const pinned = getByTestId("pinned");

    // 初始全局 compact（py-1），单表显式 density="default" 保持 py-2
    expect(t1.querySelector("td.py-1")).toBeTruthy();
    expect(t2.querySelector("td.py-1")).toBeTruthy();
    expect(pinned.querySelector("td.py-2")).toBeTruthy();

    // 点 t1 的密度按钮：compact → default，t1 与 t2 同步切到 py-2
    const t1DensityBtn = t1.querySelector("button[aria-label^='密度']") as HTMLElement;
    fireEvent.click(t1DensityBtn);
    expect(t1.querySelector("td.py-2")).toBeTruthy();
    expect(t2.querySelector("td.py-2")).toBeTruthy();
  });

  it("按 persistenceKey 隔离列显隐、支持浮层一键重置，且 persistenceKey={false} 豁免持久化", async () => {
    const onColChange = vi.fn();
    function Harness() {
      const [map, setMap] = useState<Record<string, Record<string, boolean>>>({
        "/orders": { id: false },
      });
      return (
        <ConfigProvider
          proTable={{
            defaultPersistenceKey: "/orders",
            columnVisibilityMap: map,
            onColumnVisibilityChange: (key, next) => {
              onColChange(key, next);
              setMap((prev) => ({ ...prev, [key]: next }));
            },
          }}
        >
          <div data-testid="auto">
            <ProTable columns={columns} data={data} />
          </div>
          <div data-testid="other">
            <ProTable persistenceKey="/members" columns={columns} data={data} />
          </div>
          <div data-testid="exempt">
            <ProTable persistenceKey={false} columns={columns} data={data} />
          </div>
        </ConfigProvider>
      );
    }

    const { getByTestId, getByText } = render(<Harness />);
    // 默认命中 defaultPersistenceKey="/orders"：工号列已隐藏，只剩姓名
    expect(getByTestId("auto").querySelectorAll("thead th").length).toBe(1);
    // 另一张表 persistenceKey="/members" 与豁免表均保持 2 列
    expect(getByTestId("other").querySelectorAll("thead th").length).toBe(2);
    expect(getByTestId("exempt").querySelectorAll("thead th").length).toBe(2);

    // 打开 auto 表的列设置浮层，存在隐藏列时展示「重置」，点击后恢复 2 列并回传 {}
    const colBtn = getByTestId("auto").querySelector("button[aria-label='列设置']") as HTMLElement;
    fireEvent.click(colBtn);
    await waitFor(() => expect(getByText("重置")).toBeTruthy());
    fireEvent.click(getByText("重置"));

    expect(onColChange).toHaveBeenCalledWith("/orders", {});
    await waitFor(() => expect(getByTestId("auto").querySelectorAll("thead th").length).toBe(2));
  });

  it("同页两张 ProTable 隐式共用同一个 defaultPersistenceKey 时输出开发期防撞告警", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <ConfigProvider
        proTable={{
          defaultPersistenceKey: "/same-route-collision",
          onColumnVisibilityChange: () => {},
        }}
      >
        <ProTable columns={columns} data={data} />
        <ProTable columns={columns} data={data} />
      </ConfigProvider>,
    );
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
