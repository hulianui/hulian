import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs";

afterEach(cleanup);

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

const waitMs = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function visiblePanels(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]')).filter((el) => {
    if (el.hidden) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden";
  });
}

describe("Tabs 面板切换（真实浏览器）", () => {
  it("语义色档（tone）切换 tab 时，任何时刻都不会同时出现两个面板的内容", async () => {
    const { container, getByText } = render(
      <Tabs defaultValue="account" className="w-80">
        <TabsList variant="solid" tone="brand">
          <TabsTab value="account">账户</TabsTab>
          <TabsTab value="password">密码</TabsTab>
          <TabsTab value="team">团队</TabsTab>
        </TabsList>
        <TabsPanel value="account">账户面板。</TabsPanel>
        <TabsPanel value="password">密码面板。</TabsPanel>
        <TabsPanel value="team">团队面板。</TabsPanel>
      </Tabs>,
    );

    expect(visiblePanels(container).map((el) => el.textContent)).toEqual(["账户面板。"]);

    await act(async () => {
      fireEvent.click(getByText("密码"));
    });
    // 点击提交的同一帧：只可见新面板，旧面板不能同时出现
    const activePanels = visiblePanels(container);
    expect(activePanels.map((el) => el.textContent)).toEqual(["密码面板。"]);
    // 新面板自身的同侧入场 WAAPI 动画照常启动
    expect(activePanels[0].getAnimations().length).toBeGreaterThan(0);

    // 切页动画进行中（~60ms < 280ms）：依然只能看到新面板，且旧面板已被卸载
    await act(async () => {
      await nextFrame();
      await nextFrame();
      await waitMs(60);
    });
    expect(visiblePanels(container).map((el) => el.textContent)).toEqual(["密码面板。"]);
    expect(container.querySelectorAll('[role="tabpanel"]').length).toBe(1);
  });

  it("动画中途连续快速切换多个 tab，不会残留旧面板或同时显示两个面板", async () => {
    const { container, getByText } = render(
      <Tabs defaultValue="account" className="w-80">
        <TabsList variant="solid" tone="brand">
          <TabsTab value="account">账户</TabsTab>
          <TabsTab value="password">密码</TabsTab>
          <TabsTab value="team">团队</TabsTab>
        </TabsList>
        <TabsPanel value="account">账户面板。</TabsPanel>
        <TabsPanel value="password">密码面板。</TabsPanel>
        <TabsPanel value="team">团队面板。</TabsPanel>
      </Tabs>,
    );

    await act(async () => {
      fireEvent.click(getByText("密码"));
    });
    expect(visiblePanels(container).map((el) => el.textContent)).toEqual(["密码面板。"]);

    // 动画还没播完就立刻切到「团队」
    await act(async () => {
      await waitMs(40);
      fireEvent.click(getByText("团队"));
    });
    expect(visiblePanels(container).map((el) => el.textContent)).toEqual(["团队面板。"]);

    // 再切回「账户」
    await act(async () => {
      await waitMs(40);
      fireEvent.click(getByText("账户"));
    });
    expect(visiblePanels(container).map((el) => el.textContent)).toEqual(["账户面板。"]);

    await act(async () => {
      await nextFrame();
      await nextFrame();
      await waitMs(50);
    });
    expect(visiblePanels(container).map((el) => el.textContent)).toEqual(["账户面板。"]);
    expect(container.querySelectorAll('[role="tabpanel"]').length).toBe(1);
  });

  it("TabsPanel 带自定义 grid 类或 keepMounted 时，切换瞬间同样只显示当前面板", async () => {
    const { container, getByText } = render(
      <Tabs defaultValue="a" className="w-80">
        <TabsList>
          <TabsTab value="a">甲</TabsTab>
          <TabsTab value="b">乙</TabsTab>
        </TabsList>
        <TabsPanel value="a" keepMounted className="grid">
          面板甲
        </TabsPanel>
        <TabsPanel value="b" keepMounted className="grid">
          面板乙
        </TabsPanel>
      </Tabs>,
    );

    expect(visiblePanels(container).map((el) => el.textContent)).toEqual(["面板甲"]);

    await act(async () => {
      fireEvent.click(getByText("乙"));
    });
    expect(visiblePanels(container).map((el) => el.textContent)).toEqual(["面板乙"]);

    await act(async () => {
      await nextFrame();
      await nextFrame();
    });
    expect(visiblePanels(container).map((el) => el.textContent)).toEqual(["面板乙"]);
  });
});
