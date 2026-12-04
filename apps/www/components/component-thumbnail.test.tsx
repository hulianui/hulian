import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { ComponentThumbnail } from "./component-thumbnail";
import { canPreviewCategory } from "../lib/gallery-preview";
import { CATEGORIES } from "../lib/manifest";

// jsdom 没有 ResizeObserver。仓库既有惯例是在测试里桩掉（真实浏览器一律支持，
// 组件里加降级分支只会是永不执行的死代码）——与 preview-thumbnail.test.tsx 同一套。
const RO = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
beforeAll(() => vi.stubGlobal("ResizeObserver", RO));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.stubGlobal("ResizeObserver", RO);
});

// jsdom 没有 IntersectionObserver。useLazyMount 对此的约定是「直接挂载」
// （宁可多渲染也不能让画廊空着），所以下面的用例默认拿到已挂载态。
describe("canPreviewCategory", () => {
  it("装饰件不上活预览（WebGL context 有上限，且缩进小框看不出）", () => {
    expect(canPreviewCategory("decoration")).toBe(false);
  });

  it("其余分类一律上活预览", () => {
    const others = CATEGORIES.map((c) => c.key).filter((k) => k !== "decoration");
    expect(others.length).toBeGreaterThan(0);
    for (const key of others) expect(canPreviewCategory(key)).toBe(true);
  });
});

describe("ComponentThumbnail", () => {
  it("渲染该组件 showcase 的第一个示例", () => {
    render(<ComponentThumbnail slug="button" />);
    // button 的 examples[0] 是「基础用法」那五个变体
    expect(screen.getByText("默认")).toBeTruthy();
  });

  it("纯视觉：不入无障碍树、不可交互", () => {
    const { container } = render(<ComponentThumbnail slug="button" />);
    const host = container.querySelector("[data-component-thumbnail]")!;
    expect(host.getAttribute("aria-hidden")).toBe("true");
    expect(host.className).toContain("pointer-events-none");
  });

  it("未知 slug 不炸，只渲染占位", () => {
    const { container } = render(<ComponentThumbnail slug="not-a-real-component" />);
    const host = container.querySelector("[data-component-thumbnail]")!;
    expect(host).toBeTruthy();
    expect(host.textContent).toBe("");
  });

  it("有 IntersectionObserver 时，进入视口前不渲染示例", () => {
    // 只登记 observe、永不回调 → 停在未挂载态
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        disconnect() {}
        unobserve() {}
      },
    );
    const { container } = render(<ComponentThumbnail slug="button" />);
    const host = container.querySelector("[data-component-thumbnail]")!;
    expect(host.getAttribute("data-mounted")).toBe(null);
    expect(screen.queryByText("默认")).toBeNull();
  });

  it("舞台显式给宽（不 shrink-to-fit），且高骨架自动扩到桌面宽再等比缩放", () => {
    const { container } = render(<ComponentThumbnail slug="button" />);
    const host = container.querySelector("[data-component-thumbnail]") as HTMLElement;
    const stage = host.firstElementChild as HTMLElement;
    // 默认贴合宿主内宽，避免 w-full / @container / ResizeObserver 坍缩为 0px
    expect(stage.className).toContain("shrink-0");
    expect(stage.style.width).toBe("calc(100% - 24px)");
  });

  it("内容超高时扩到 860px 桌面舞台，极高内容切顶部对齐避免裁掉头部", () => {
    const callbacks: Array<{ cb: ResizeObserverCallback; targets: Element[] }> = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        entry: { cb: ResizeObserverCallback; targets: Element[] };
        constructor(cb: ResizeObserverCallback) {
          this.entry = { cb, targets: [] };
          callbacks.push(this.entry);
        }
        observe(target: Element) {
          this.entry.targets.push(target);
        }
        unobserve() {}
        disconnect() {}
      },
    );

    const { container } = render(<ComponentThumbnail slug="layout" />);
    const host = container.querySelector("[data-component-thumbnail]") as HTMLElement;
    const stage = host.firstElementChild as HTMLElement;

    Object.defineProperty(host, "clientWidth", { configurable: true, value: 331 });
    Object.defineProperty(host, "clientHeight", { configurable: true, value: 132 });
    // 模拟极高大骨架（860×900）
    Object.defineProperty(stage, "scrollWidth", { configurable: true, value: 860 });
    Object.defineProperty(stage, "scrollHeight", { configurable: true, value: 900 });
    Object.defineProperty(stage, "clientWidth", { configurable: true, value: 860 });
    Object.defineProperty(stage, "clientHeight", { configurable: true, value: 900 });

    const thumbObserver = callbacks.find((c) => c.targets.includes(host));
    expect(thumbObserver).toBeTruthy();

    act(() => {
      thumbObserver!.cb([], {} as ResizeObserver);
    });
    expect(stage.style.width).toBe("860px");
    // 极高骨架走保宽顶对齐裁切（不再居中把页头裁掉）
    expect(host.className).toContain("items-start");
    expect(stage.style.transformOrigin).toBe("top center");
  });
});
