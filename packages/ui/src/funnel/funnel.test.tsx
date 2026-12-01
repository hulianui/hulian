import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Funnel } from "./funnel";
import type { FunnelStage } from "./funnel.types";
import { expectMemoSkipsSubtree } from "../../test/memo-guard";

afterEach(cleanup);

const stages: FunnelStage[] = [
  { id: "in", label: "涌入", value: 1000 },
  { id: "route", label: "路由", value: 800 },
  { id: "done", label: "完成", value: 600 },
];

describe("Funnel 渲染跳过", () => {
  // 回归护栏：Funnel 若被改回普通函数组件（去掉 memo），这条立刻红。
  it("稳定父更新时跳过漏斗子树", async () => {
    await expectMemoSkipsSubtree(() => (
      <Funnel stages={stages} orientation="vertical" ariaLabel="漏斗图" />
    ));
  });
});

describe("Funnel 渲染", () => {
  it("渲染各级 label 与 value", () => {
    const { getByText } = render(<Funnel stages={stages} />);
    expect(getByText("涌入")).toBeTruthy();
    expect(getByText("路由")).toBeTruthy();
    expect(getByText("完成")).toBeTruthy();
    expect(getByText("1000")).toBeTruthy();
    expect(getByText("800")).toBeTruthy();
    expect(getByText("600")).toBeTruthy();
  });

  it("showConversion 时显示级间转化率文本", () => {
    const { getByText, queryByText } = render(<Funnel stages={stages} />);
    // 800/1000 = 80.0%，600/800 = 75.0%
    expect(getByText(/80\.0%/)).toBeTruthy();
    expect(getByText(/75\.0%/)).toBeTruthy();
    // 首级无转化率
    expect(queryByText(/100\.0%/)).toBeNull();
  });

  it("showConversion=false 时不显示转化率", () => {
    const { queryByText } = render(<Funnel stages={stages} showConversion={false} />);
    expect(queryByText(/80\.0%/)).toBeNull();
  });

  it("点击某一级触发 onStageClick 回调（传入该级数据）", () => {
    const onStageClick = vi.fn();
    const { getByText } = render(<Funnel stages={stages} onStageClick={onStageClick} />);
    fireEvent.click(getByText("路由"));
    expect(onStageClick).toHaveBeenCalledTimes(1);
    expect(onStageClick.mock.calls[0][0].id).toBe("route");
  });

  it("horizontal 方向同样渲染各级 label", () => {
    const { getByText } = render(<Funnel stages={stages} orientation="horizontal" />);
    expect(getByText("涌入")).toBeTruthy();
    expect(getByText("完成")).toBeTruthy();
  });

  it("renderStage 自定义内容生效", () => {
    const { getByText } = render(
      <Funnel stages={stages} renderStage={(s) => <span>自定-{s.id}</span>} />,
    );
    expect(getByText("自定-in")).toBeTruthy();
  });

  it("supports explicit localized labels without introducing a client boundary", () => {
    const source = readFileSync(resolve(process.cwd(), "src/funnel/funnel.tsx"), "utf8");
    expect(source).not.toMatch(/^\s*["']use client["']/m);
    expect(source).not.toContain("useComponentLocale");

    const { getByRole, getByText } = render(
      <Funnel stages={stages} ariaLabel="Funnel chart" conversionLabel="Conversion" />,
    );
    expect(getByRole("list").getAttribute("aria-label")).toBe("Funnel chart");
    expect(getByText(/Conversion 80\.0%/)).toBeTruthy();
  });

  it("renderStage 自动继承前景色并在 ctx 中透出 fgClassName / tone / displayRatio（#415）", () => {
    const seen: string[] = [];
    const { container } = render(
      <Funnel
        stages={[
          { id: "a", label: "曝光", value: 839, tone: "brand" },
          { id: "b", label: "点击", value: 42, tone: "warning" },
        ]}
        minSize={0.35}
        renderStage={(s, ctx) => {
          seen.push(`${s.id}:${ctx.tone}:${ctx.fgClassName}:${ctx.displayRatio.toFixed(2)}`);
          return <span>{s.label}</span>;
        }}
      />,
    );
    expect(seen).toEqual([
      "a:brand:text-primary-foreground:1.00",
      "b:warning:text-warning-foreground:0.35",
    ]);
    const bars = container.querySelectorAll('[role="listitem"] .text-warning-foreground');
    expect(bars.length).toBe(1);
  });

  it("shape=trapezoid + scale=uniform + conversionBase=first 渲染连续梯形与占首层转化率（#415）", () => {
    const { container, getByText } = render(
      <Funnel
        stages={[
          { id: "a", label: "顶层", value: 1000 },
          { id: "b", label: "二层", value: 200 },
          { id: "c", label: "三层", value: 50 },
        ]}
        shape="trapezoid"
        scale="uniform"
        conversionBase="first"
      />,
    );
    const clips = [...container.querySelectorAll('[style*="clip-path"]')];
    expect(clips.length).toBe(3);
    expect(getByText(/20\.0%/)).toBeTruthy();
    expect(getByText(/5\.0%/)).toBeTruthy();
  });
});
