import { cleanup, render } from "@testing-library/react";
import { userEvent } from "@vitest/browser/context";
import { afterEach, describe, expect, it } from "vitest";
import { Table } from "./table";
import type { ColumnDef } from "./table.types";

afterEach(cleanup);

interface Row {
  a: string;
  b: string;
  c: string;
  d: string;
}
const data: Row[] = [{ a: "甲", b: "乙", c: "丙", d: "丁" }];
const columns: ColumnDef<Row, any>[] = (["a", "b", "c", "d"] as const).map((key) => ({
  accessorKey: key,
  header: key,
  size: 240,
}));

// #347 / 0.63.3：scrollbar="always" 的经典滚动条得真的画出来。皮肤里 scrollbar-width /
// scrollbar-color 一旦裸写，Chromium 121+ 会整体忽略 ::-webkit-scrollbar*，macOS 上一条都不画
// （0.63.2 就是这么回归的）。类名对不对 jsdom 看得见，「画没画」只有真实浏览器量
// offsetHeight-clientHeight 才知道（vitest.config 已去掉 headless 默认的 --hide-scrollbars）。
describe("Table 横向滚动条（真实浏览器）", () => {
  const renderWide = (props: { scrollbar?: "auto" | "always" }) => {
    const { container } = render(
      <div style={{ width: 400 }}>
        <Table columns={columns} data={data} minWidth={960} {...props} />
      </div>,
    );
    return container.firstElementChild!.firstElementChild as HTMLElement;
  };

  it('scrollbar="always"：外壳滚动条占据真实高度，标准属性在 Chromium 下保持 auto', () => {
    const shell = renderWide({ scrollbar: "always" });
    expect(shell.scrollWidth).toBeGreaterThan(shell.clientWidth);
    expect(shell.offsetHeight - shell.clientHeight).toBeGreaterThan(0);
    expect(getComputedStyle(shell).scrollbarWidth).toBe("auto");
  });

  it('默认 scrollbar="auto"：交给浏览器，不套皮肤', () => {
    const shell = renderWide({});
    expect(shell.scrollWidth).toBeGreaterThan(shell.clientWidth);
    expect(shell.className).not.toContain("[&::-webkit-scrollbar]:h-2.5");
  });
});

describe("Table 多级表头 fixed 布局与 headerTooltip（真实浏览器）", () => {
  it("layout=fixed + 多级表头：子列按各自声明的 size 渲染，不被分组默认 150px 截断", () => {
    const groupedCols: ColumnDef<{ s: string; a: string; b: string; c: string; d: string; e: string }, any>[] = [
      { accessorKey: "s", header: "状态", size: 200 },
      {
        id: "grp_mini",
        header: "小程序",
        columns: [
          { accessorKey: "a", header: "门店名", size: 200, meta: { ellipsis: true } },
          { accessorKey: "b", header: "POS编码", size: 120, meta: { ellipsis: true } },
          { accessorKey: "c", header: "战区", size: 120, meta: { ellipsis: true } },
          { accessorKey: "d", header: "大区", size: 110, meta: { ellipsis: true } },
          { accessorKey: "e", header: "代理商", size: 150, meta: { ellipsis: true } },
        ],
      },
    ];
    const { container } = render(
      <div style={{ width: 900 }}>
        <Table
          columns={groupedCols}
          data={[{ s: "已匹配", a: "杭州店", b: "C001", c: "华东", d: "浙江", e: "代理A" }]}
          layout="fixed"
        />
      </div>,
    );
    const table = container.querySelector("table")!;
    const grpTh = table.querySelectorAll("thead tr:nth-child(1) th")[1]!;
    const leafThs = [...table.querySelectorAll("thead tr:nth-child(2) th")];
    expect(Math.round(grpTh.getBoundingClientRect().width)).toBe(700);
    expect(leafThs.map((th) => Math.round(th.getBoundingClientRect().width))).toEqual([
      200, 120, 120, 110, 150,
    ]);
  });

  it("headerTooltip 触发器带 cursor-help，悬停弹出且长文案自动换行不撑破视口", async () => {
    const longTip =
      "本月（自然月，每月 1 日 0 点起）新增的客户数。固定口径，不受「客户新增月份」筛选影响，可直接与其余报表跨表对账。";
    const cols: ColumnDef<{ a: string }, any>[] = [
      { accessorKey: "a", header: "本月新增", size: 140, meta: { headerTooltip: longTip } },
    ];
    const { container } = render(
      <div style={{ width: 600, padding: 80 }}>
        <Table columns={cols} data={[{ a: "10" }]} layout="fixed" />
      </div>,
    );
    const trigger = container.querySelector(
      '[data-slot="table-header-tooltip-trigger"]',
    ) as HTMLElement;
    expect(getComputedStyle(trigger).cursor).toBe("help");
    await userEvent.hover(trigger);
    await new Promise((r) => setTimeout(r, 250));
    const popup = [...document.querySelectorAll("[data-open]")].find((el) =>
      el.textContent?.includes("每月 1 日 0 点起"),
    ) as HTMLElement | undefined;
    expect(popup).toBeTruthy();
    expect(popup!.getBoundingClientRect().width).toBeLessThanOrEqual(340);
  });
});
