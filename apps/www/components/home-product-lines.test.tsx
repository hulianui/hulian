import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeProductLines } from "./home-product-lines";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HomeProductLines template preview", () => {
  it("按容器真实宽高反算缩放与 iframe 高度，并以属性 + 内联宽高铺满窗口", () => {
    let roCallback: ResizeObserverCallback | null = null;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: ResizeObserverCallback) {
          roCallback = cb;
        }
        observe() {}
        disconnect() {}
      },
    );

    render(<HomeProductLines counts={[413, 57, 20, 22]} />);
    fireEvent.click(screen.getByRole("tab", { name: /模版/ }));

    const iframe = document.querySelector<HTMLIFrameElement>('iframe[title="模版演示"]');
    expect(iframe).not.toBeNull();
    const stage = iframe!.parentElement!;
    const host = stage.parentElement!;

    Object.defineProperty(host, "clientWidth", { configurable: true, value: 710 });
    Object.defineProperty(host, "clientHeight", { configurable: true, value: 480 });
    act(() => {
      roCallback?.([] as never, {} as never);
    });

    const expectedScale = 710 / 1600;
    const expectedH = Math.ceil(480 / expectedScale);
    expect(iframe!.getAttribute("width")).toBe("1600");
    expect(iframe!.getAttribute("height")).toBe(String(expectedH));
    expect(iframe!.style.width).toBe("1600px");
    expect(iframe!.style.height).toBe(`${expectedH}px`);
    expect(stage.style.width).toBe("1600px");
    expect(stage.style.height).toBe(`${expectedH}px`);
    expect(stage.style.transform).toBe(`scale(${expectedScale})`);

    // 容器变宽（如平板单列 850×480）时跟随铺满
    Object.defineProperty(host, "clientWidth", { configurable: true, value: 850 });
    act(() => {
      roCallback?.([] as never, {} as never);
    });
    const wideScale = 850 / 1600;
    const wideH = Math.ceil(480 / wideScale);
    expect(stage.style.transform).toBe(`scale(${wideScale})`);
    expect(iframe!.style.height).toBe(`${wideH}px`);
  });
});
