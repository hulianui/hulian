import { createRef } from "react";
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, cleanup, fireEvent, act } from "@testing-library/react";
import { SlideDeck, SlideFragment } from "./slide-deck";
import {
  clampSlideState,
  computeNextSlideState,
  computePrevSlideState,
  slideProgress,
} from "./slide-deck-core";
import type { SlideDeckApi, SlideDeckItem } from "./slide-deck.types";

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

const slides: SlideDeckItem[] = [
  {
    id: "cover",
    title: "封面",
    content: <div data-testid="slide-0">封面页内容</div>,
  },
  {
    id: "agenda",
    title: "分步议程",
    stepsCount: 2,
    content: (
      <div data-testid="slide-1">
        <h2>议程</h2>
        <SlideFragment step={1}>
          <span data-testid="frag-1">第一点</span>
        </SlideFragment>
        <SlideFragment step={2}>
          <span data-testid="frag-2">第二点</span>
        </SlideFragment>
      </div>
    ),
  },
  {
    id: "summary",
    title: "总结",
    content: ({ index }) => <div data-testid="slide-2">总结页 #{index + 1}</div>,
  },
];

describe("slide-deck-core 纯函数", () => {
  it("clampSlideState 钳制越界页码与分步", () => {
    expect(clampSlideState(slides, -3, -1)).toEqual({ index: 0, step: 0 });
    expect(clampSlideState(slides, 99, 5)).toEqual({ index: 2, step: 0 });
    expect(clampSlideState(slides, 1, 5)).toEqual({ index: 1, step: 2 });
  });

  it("computeNextSlideState 优先推进分步，再翻页，支持 loop", () => {
    expect(computeNextSlideState(slides, 0, 0)).toEqual({ index: 1, step: 0 });
    expect(computeNextSlideState(slides, 1, 0)).toEqual({ index: 1, step: 1 });
    expect(computeNextSlideState(slides, 1, 1)).toEqual({ index: 1, step: 2 });
    expect(computeNextSlideState(slides, 1, 2)).toEqual({ index: 2, step: 0 });
    expect(computeNextSlideState(slides, 2, 0, false)).toEqual({ index: 2, step: 0 });
    expect(computeNextSlideState(slides, 2, 0, true)).toEqual({ index: 0, step: 0 });
  });

  it("computePrevSlideState 优先回退分步，再退回上一页最后一步", () => {
    expect(computePrevSlideState(slides, 2, 0)).toEqual({ index: 1, step: 2 });
    expect(computePrevSlideState(slides, 1, 2)).toEqual({ index: 1, step: 1 });
    expect(computePrevSlideState(slides, 1, 0)).toEqual({ index: 0, step: 0 });
    expect(computePrevSlideState(slides, 0, 0, false)).toEqual({ index: 0, step: 0 });
    expect(computePrevSlideState(slides, 0, 0, true)).toEqual({ index: 2, step: 0 });
  });

  it("slideProgress 计算百分比", () => {
    expect(slideProgress(0, 0)).toBe(0);
    expect(slideProgress(0, 1)).toBe(100);
    expect(slideProgress(0, 4)).toBe(25);
    expect(slideProgress(3, 4)).toBe(100);
  });
});

describe("SlideDeck 组件", () => {
  it("渲染当前页、页码计数与空态", () => {
    const { getByTestId, container, rerender } = render(<SlideDeck slides={slides} />);
    expect(getByTestId("slide-0").textContent).toBe("封面页内容");
    expect(container.querySelector('[data-slot="slide-deck-counter"]')?.textContent).toBe("1 / 3");

    rerender(<SlideDeck slides={[]} />);
    expect(container.textContent).toContain("暂无幻灯片");
  });

  it("键盘导航支持分步揭示、翻页、Home/End 与 G 键网格总览", () => {
    const onIndexChange = vi.fn();
    const onStepChange = vi.fn();
    const { container, getByTestId } = render(
      <SlideDeck slides={slides} onIndexChange={onIndexChange} onStepChange={onStepChange} />,
    );
    const root = container.querySelector<HTMLElement>('[data-slot="slide-deck"]')!;

    // 第 0 页 → 第 1 页 (step=0)
    fireEvent.keyDown(root, { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    const frag1 = getByTestId("frag-1").closest("[data-slot='slide-fragment']")!;
    expect(frag1.getAttribute("data-visible")).toBe("false");

    // 推进 step=1 → 第一点显现
    fireEvent.keyDown(root, { key: " " });
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    expect(frag1.getAttribute("data-visible")).toBe("true");

    // 推进 step=2 → 第二点显现
    fireEvent.keyDown(root, { key: "ArrowRight" });
    expect(onStepChange).toHaveBeenLastCalledWith(2);

    // 翻至第 2 页
    fireEvent.keyDown(root, { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(getByTestId("slide-2").textContent).toContain("总结页 #3");

    // Home 回首页，End 去末页
    fireEvent.keyDown(root, { key: "Home" });
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(root, { key: "End" });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    // G 打开总览网格，点击第 1 页缩略图直接跳转并退出总览
    fireEvent.keyDown(root, { key: "g" });
    expect(container.querySelector('[data-slot="slide-deck-overview"]')).not.toBeNull();
    const thumbs = container.querySelectorAll<HTMLButtonElement>('[data-slot="slide-deck-thumb"]');
    expect(thumbs.length).toBe(3);
    fireEvent.click(thumbs[1]);
    expect(container.querySelector('[data-slot="slide-deck-overview"]')).toBeNull();
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    // 再次 G 打开总览，Esc 退出总览
    fireEvent.keyDown(root, { key: "G" });
    expect(container.querySelector('[data-slot="slide-deck-overview"]')).not.toBeNull();
    fireEvent.keyDown(root, { key: "Escape" });
    expect(container.querySelector('[data-slot="slide-deck-overview"]')).toBeNull();
  });

  it("支持 apiRef 命令式翻页、跳转与 controlsExtra / overlay 插槽", () => {
    const apiRef = createRef<SlideDeckApi | null>();
    const { container } = render(
      <SlideDeck
        slides={slides}
        apiRef={apiRef}
        controlsExtra={<button type="button">演讲者视图</button>}
        overlay={<div data-testid="custom-overlay">画笔层</div>}
      />,
    );
    expect(container.textContent).toContain("演讲者视图");
    expect(container.querySelector('[data-testid="custom-overlay"]')).not.toBeNull();

    act(() => {
      apiRef.current?.goTo(2);
    });
    expect(container.querySelector('[data-slot="slide-deck"]')?.getAttribute("data-index")).toBe("2");

    act(() => {
      apiRef.current?.prev();
    });
    expect(container.querySelector('[data-slot="slide-deck"]')?.getAttribute("data-index")).toBe("1");
    expect(container.querySelector('[data-slot="slide-deck"]')?.getAttribute("data-step")).toBe("2");
  });

  it("跨窗口 BroadcastChannel 同步页码与分步", () => {
    const channels: Array<{
      name: string;
      onmessage: ((e: MessageEvent) => void) | null;
      postMessage: (data: unknown) => void;
      close: () => void;
    }> = [];

    class MockBroadcastChannel {
      name: string;
      onmessage: ((e: MessageEvent) => void) | null = null;
      constructor(name: string) {
        this.name = name;
        channels.push(this);
      }
      postMessage(data: unknown) {
        for (const ch of channels) {
          if (ch !== this && ch.name === this.name) {
            ch.onmessage?.({ data } as MessageEvent);
          }
        }
      }
      close() {}
    }

    vi.stubGlobal("BroadcastChannel", MockBroadcastChannel);

    const onIndexB = vi.fn();
    const apiA = createRef<SlideDeckApi | null>();
    render(<SlideDeck slides={slides} channelName="demo-sync" apiRef={apiA} />);
    render(<SlideDeck slides={slides} channelName="demo-sync" onIndexChange={onIndexB} />);

    act(() => {
      apiA.current?.goTo(2, 0);
    });
    expect(onIndexB).toHaveBeenCalledWith(2);

    vi.unstubAllGlobals();
  });
});
