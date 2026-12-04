import { createRef } from "react";
import { describe, it, expect, beforeAll, vi, afterEach } from "vitest";
import { render, cleanup, act } from "@testing-library/react";
import { FitScreen, computeFit } from "./fit-screen";
import type { FitScreenApi } from "./fit-screen.types";

// jsdom 无 ResizeObserver → 本地 stub(组件内已 typeof 守卫，渲染不抛即可)。
beforeAll(() => {
  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const DESIGN = { designW: 1920, designH: 1080 };

describe("computeFit", () => {
  it("fit 取较小缩放(等比不裁切)", () => {
    // 宽够高不够 → 取高方向较小者
    const r = computeFit({ outerW: 1920, outerH: 540, ...DESIGN, mode: "fit" });
    expect(r.scaleX).toBe(0.5);
    expect(r.scaleY).toBe(0.5);
  });

  it("cover 取较大缩放(铺满可裁切)", () => {
    const r = computeFit({ outerW: 1920, outerH: 540, ...DESIGN, mode: "cover" });
    expect(r.scaleX).toBe(1);
    expect(r.scaleY).toBe(1);
  });

  it("stretch 各轴独立(可变形)", () => {
    const r = computeFit({ outerW: 960, outerH: 1080, ...DESIGN, mode: "stretch" });
    expect(r.scaleX).toBe(0.5);
    expect(r.scaleY).toBe(1);
  });

  it("等比铺满时 scale=1", () => {
    const r = computeFit({ outerW: 1920, outerH: 1080, ...DESIGN, mode: "fit" });
    expect(r.scaleX).toBe(1);
  });

  it("非法/零尺寸回退 scale=1", () => {
    expect(computeFit({ outerW: 0, outerH: 0, ...DESIGN, mode: "fit" })).toEqual({ scaleX: 1, scaleY: 1 });
    expect(computeFit({ outerW: 100, outerH: 100, designW: 0, designH: 0, mode: "fit" })).toEqual({
      scaleX: 1,
      scaleY: 1,
    });
  });
});

describe("FitScreen", () => {
  it("渲染 children", () => {
    const { getByText } = render(
      <FitScreen>
        <div>大屏内容</div>
      </FitScreen>,
    );
    expect(getByText("大屏内容")).toBeTruthy();
  });

  it("外层 overflow-hidden 钳住", () => {
    const { container } = render(<FitScreen>x</FitScreen>);
    const outer = container.firstElementChild as HTMLElement;
    expect(outer.classList.contains("overflow-hidden")).toBe(true);
  });

  it("内层按设计尺寸固定 + transform 缩放", () => {
    const { container } = render(
      <FitScreen designWidth={800} designHeight={600}>
        x
      </FitScreen>,
    );
    const inner = container.firstElementChild?.firstElementChild as HTMLElement;
    expect(inner.style.width).toBe("800px");
    expect(inner.style.height).toBe("600px");
    expect(inner.style.transform).toContain("scale(");
  });

  it("透传 className 与 background", () => {
    const { container } = render(
      <FitScreen className="my-screen" background="#000000">
        x
      </FitScreen>,
    );
    const outer = container.firstElementChild as HTMLElement;
    expect(outer.classList.contains("my-screen")).toBe(true);
    expect(outer.style.background).toBe("rgb(0, 0, 0)");
  });

  it("interactive={false} 为内层加 inert + pointer-events-none + select-none", () => {
    const { container, rerender } = render(
      <FitScreen interactive={false}>
        <button type="button">缩略图按钮</button>
      </FitScreen>,
    );
    const outer = container.firstElementChild as HTMLElement;
    const inner = outer.firstElementChild as HTMLElement;
    expect(outer.getAttribute("data-interactive")).toBe("false");
    expect(inner.hasAttribute("inert")).toBe(true);
    expect(inner.classList.contains("pointer-events-none")).toBe(true);
    expect(inner.classList.contains("select-none")).toBe(true);

    rerender(
      <FitScreen interactive>
        <button type="button">缩略图按钮</button>
      </FitScreen>,
    );
    expect(outer.getAttribute("data-interactive")).toBe("true");
    expect(inner.hasAttribute("inert")).toBe(false);
    expect(inner.classList.contains("pointer-events-none")).toBe(false);
  });

  it("转发 ref 到外层容器", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<FitScreen ref={ref}>x</FitScreen>);
    expect(ref.current).toBe(container.firstElementChild);
  });

  it("尺寸变化时回吐 onScaleChange", () => {
    const onScaleChange = vi.fn();
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 540,
      right: 960,
      width: 960,
      height: 540,
      toJSON: () => ({}),
    });
    render(
      <FitScreen designWidth={1920} designHeight={1080} onScaleChange={onScaleChange}>
        x
      </FitScreen>,
    );
    expect(onScaleChange).toHaveBeenCalledWith({ scaleX: 0.5, scaleY: 0.5 });
  });

  it("外层套了 transform: scale 时按未变换的 clientWidth/Height 计算，不双重缩小", () => {
    const onScaleChange = vi.fn();
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(960);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(540);
    // 模拟祖先套了 scale(0.5) 导致 getBoundingClientRect 减半
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 270,
      right: 480,
      width: 480,
      height: 270,
      toJSON: () => ({}),
    });
    render(
      <FitScreen designWidth={1920} designHeight={1080} onScaleChange={onScaleChange}>
        x
      </FitScreen>,
    );
    expect(onScaleChange).toHaveBeenCalledWith({ scaleX: 0.5, scaleY: 0.5 });
  });

  it("apiRef 全屏切换与 fullscreenchange 状态同步", async () => {
    const apiRef = createRef<FitScreenApi | null>();
    const onFullscreenChange = vi.fn();
    const { container } = render(
      <FitScreen apiRef={apiRef} onFullscreenChange={onFullscreenChange}>
        x
      </FitScreen>,
    );
    const outer = container.firstElementChild as HTMLElement;
    let currentFs: Element | null = null;

    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      get: () => currentFs,
    });
    const reqMock = vi.fn().mockImplementation(async () => {
      currentFs = outer;
      document.dispatchEvent(new Event("fullscreenchange"));
    });
    const exitMock = vi.fn().mockImplementation(async () => {
      currentFs = null;
      document.dispatchEvent(new Event("fullscreenchange"));
    });
    outer.requestFullscreen = reqMock;
    document.exitFullscreen = exitMock;

    await act(async () => {
      await apiRef.current?.enterFullscreen();
    });
    expect(reqMock).toHaveBeenCalledTimes(1);
    expect(onFullscreenChange).toHaveBeenLastCalledWith(true);
    expect(apiRef.current?.isFullscreen()).toBe(true);
    expect(outer.getAttribute("data-fullscreen")).toBe("true");

    await act(async () => {
      await apiRef.current?.toggleFullscreen();
    });
    expect(exitMock).toHaveBeenCalledTimes(1);
    expect(onFullscreenChange).toHaveBeenLastCalledWith(false);
    expect(apiRef.current?.isFullscreen()).toBe(false);
    expect(outer.getAttribute("data-fullscreen")).toBeNull();
  });
});
