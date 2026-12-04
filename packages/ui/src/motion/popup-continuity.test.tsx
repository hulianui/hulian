import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, render, act } from "@testing-library/react";
import { POPUP_ITEM_STAGGER_MS, usePopupContinuity } from "./popup-continuity";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function TestPopup({
  count = 3,
  itemSelector = '[role="menuitem"]',
}: {
  count?: number;
  itemSelector?: string;
}) {
  const { popupRef, highlightElRef, highlightRect, hasSlidingHighlight } = usePopupContinuity({
    itemSelector,
    slidingHighlight: true,
  });
  return (
    <div ref={popupRef} data-testid="popup">
      {hasSlidingHighlight && highlightRect && (
        <span
          ref={highlightElRef}
          data-slot="test-highlight"
          style={{
            left: highlightRect.left,
            top: highlightRect.top,
            width: highlightRect.width,
            height: highlightRect.height,
          }}
        />
      )}
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} role="menuitem" data-idx={i}>
          项 {i}
        </div>
      ))}
    </div>
  );
}

describe("usePopupContinuity（模式 f）", () => {
  it("展开时驱动面板缩放 + 条目按 25ms 交错淡入", () => {
    const animateSpy = vi.fn(() => ({ cancel: vi.fn(), playState: "finished" }) as unknown as Animation);
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = animateSpy;
    try {
      render(<TestPopup count={3} />);
      // 1 次面板展开 + 3 次条目交错
      expect(animateSpy).toHaveBeenCalledTimes(4);
      const itemCalls = animateSpy.mock.calls.slice(1) as unknown as Array<
        [Keyframe[], KeyframeAnimationOptions]
      >;
      const delays = itemCalls.map(([, opts]) => Number(opts.delay));
      expect(delays[1] - delays[0]).toBe(POPUP_ITEM_STAGGER_MS);
      expect(delays[2] - delays[1]).toBe(POPUP_ITEM_STAGGER_MS);
      // 结束帧不得硬写 opacity: 1，必须保留给 WAAPI 隐式取底层计算值（否则禁用项会先拉亮到 1 再骤然置灰）
      for (const [keyframes] of itemCalls) {
        expect(keyframes[0]).toMatchObject({ opacity: 0 });
        expect(keyframes[1]).not.toHaveProperty("opacity");
      }
    } finally {
      Element.prototype.animate = origAnimate;
    }
  });

  it("超长列表（>24 项）跳过逐项交错，避免尾项延迟过大", () => {
    const animateSpy = vi.fn(() => ({ cancel: vi.fn(), playState: "finished" }) as unknown as Animation);
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = animateSpy;
    try {
      render(<TestPopup count={30} />);
      // 仅面板自身展开 1 次
      expect(animateSpy).toHaveBeenCalledTimes(1);
    } finally {
      Element.prototype.animate = origAnimate;
    }
  });

  it("11–24 项列表对尾部项同样应用封顶延迟，不会出现底部项先于顶部项显现", () => {
    const animateSpy = vi.fn(() => ({ cancel: vi.fn(), playState: "finished" }) as unknown as Animation);
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = animateSpy;
    try {
      render(<TestPopup count={14} />);
      // 1 次面板展开 + 全部 14 项条目动画（尾部项不能跳过动画而直接 opacity:1）
      expect(animateSpy).toHaveBeenCalledTimes(15);
      const itemCalls = animateSpy.mock.calls.slice(1) as unknown as Array<
        [Keyframe[], KeyframeAnimationOptions]
      >;
      const delays = itemCalls.map(([, opts]) => Number(opts.delay));
      expect(delays[13]).toBeGreaterThanOrEqual(delays[0]);
      expect(delays[13]).toBeGreaterThanOrEqual(delays[9]);
      expect(delays[11]).toBe(delays[13]);
    } finally {
      Element.prototype.animate = origAnimate;
    }
  });

  it("data-highlighted 切换时驱动滑动高亮块", async () => {
    const animateSpy = vi.fn(() => ({ cancel: vi.fn(), playState: "finished" }) as unknown as Animation);
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = animateSpy;
    const origRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      const idx = this.getAttribute("data-idx");
      if (idx != null) {
        const i = Number(idx);
        return { left: 4, top: 4 + i * 32, width: 160, height: 32, right: 164, bottom: 36 + i * 32, x: 4, y: 4 + i * 32, toJSON() {} };
      }
      return { left: 0, top: 0, width: 168, height: 120, right: 168, bottom: 120, x: 0, y: 0, toJSON() {} };
    };
    try {
      const { container } = render(<TestPopup count={3} />);
      const items = container.querySelectorAll('[role="menuitem"]');
      await act(async () => {
        items[0].setAttribute("data-highlighted", "");
        await Promise.resolve();
      });
      expect(container.querySelector('[data-slot="test-highlight"]')).toBeTruthy();

      const beforeMove = animateSpy.mock.calls.length;
      await act(async () => {
        items[0].removeAttribute("data-highlighted");
        items[2].setAttribute("data-highlighted", "");
        await Promise.resolve();
      });
      expect(animateSpy.mock.calls.length).toBe(beforeMove + 1);
    } finally {
      Element.prototype.animate = origAnimate;
      Element.prototype.getBoundingClientRect = origRect;
    }
  });

  it("逗号分隔的多选择器仅命中实际带 data-highlighted 的条目，不会锁死在首项", async () => {
    const animateSpy = vi.fn(() => ({ cancel: vi.fn(), playState: "finished" }) as unknown as Animation);
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = animateSpy;
    const origRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      const idx = this.getAttribute("data-idx");
      if (idx != null) {
        const i = Number(idx);
        return { left: 4, top: 4 + i * 32, width: 160, height: 32, right: 164, bottom: 36 + i * 32, x: 4, y: 4 + i * 32, toJSON() {} };
      }
      return { left: 0, top: 0, width: 168, height: 120, right: 168, bottom: 120, x: 0, y: 0, toJSON() {} };
    };
    try {
      const multiSelector = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';
      const { container } = render(<TestPopup count={3} itemSelector={multiSelector} />);
      // 初始无高亮项时，不应错误锁在第一个 menuitem
      expect(container.querySelector('[data-slot="test-highlight"]')).toBeNull();

      const items = container.querySelectorAll('[role="menuitem"]');
      await act(async () => {
        items[2].setAttribute("data-highlighted", "");
        await Promise.resolve();
      });
      const highlight = container.querySelector<HTMLElement>('[data-slot="test-highlight"]');
      expect(highlight).toBeTruthy();
      expect(highlight?.style.top).toBe("68px");

      // 移出后高亮块应消失
      await act(async () => {
        items[2].removeAttribute("data-highlighted");
        await Promise.resolve();
      });
      expect(container.querySelector('[data-slot="test-highlight"]')).toBeNull();
    } finally {
      Element.prototype.animate = origAnimate;
      Element.prototype.getBoundingClientRect = origRect;
    }
  });

  it("面板尺寸晚于首次测量落位时同步更新高亮块宽度且不触发横向 FLIP 动画", async () => {
    const animateSpy = vi.fn(() => ({ cancel: vi.fn(), playState: "finished" }) as unknown as Animation);
    const origAnimate = Element.prototype.animate;
    const origRect = Element.prototype.getBoundingClientRect;
    const origRO = globalThis.ResizeObserver;
    let currentWidth = 120;
    const resizeCallbacks: ResizeObserverCallback[] = [];

    class MockResizeObserver implements ResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        resizeCallbacks.push(cb);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }

    Element.prototype.animate = animateSpy;
    Element.prototype.getBoundingClientRect = function () {
      const idx = this.getAttribute("data-idx");
      if (idx != null) {
        const i = Number(idx);
        return {
          left: 4,
          top: 4 + i * 32,
          width: currentWidth,
          height: 32,
          right: 4 + currentWidth,
          bottom: 36 + i * 32,
          x: 4,
          y: 4 + i * 32,
          toJSON() {},
        };
      }
      return {
        left: 0,
        top: 0,
        width: currentWidth + 8,
        height: 120,
        right: currentWidth + 8,
        bottom: 120,
        x: 0,
        y: 0,
        toJSON() {},
      };
    };
    globalThis.ResizeObserver = MockResizeObserver;

    try {
      const { container } = render(<TestPopup count={3} />);
      const items = container.querySelectorAll('[role="menuitem"]');
      await act(async () => {
        items[1].setAttribute("data-highlighted", "");
        await Promise.resolve();
      });
      const highlight = container.querySelector<HTMLElement>('[data-slot="test-highlight"]');
      expect(highlight?.style.width).toBe("120px");

      const callsBeforeResize = animateSpy.mock.calls.length;
      currentWidth = 230;
      await act(async () => {
        for (const cb of resizeCallbacks) cb([], {} as ResizeObserver);
        await Promise.resolve();
      });
      expect(highlight?.style.width).toBe("230px");
      expect(animateSpy.mock.calls.length).toBe(callsBeforeResize);
    } finally {
      Element.prototype.animate = origAnimate;
      Element.prototype.getBoundingClientRect = origRect;
      globalThis.ResizeObserver = origRO;
    }
  });

  it("prefers-reduced-motion: reduce 时跳过缩放与交错动画", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: query === "(prefers-reduced-motion: reduce)",
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList,
    );
    const animateSpy = vi.fn(() => ({ cancel: vi.fn(), playState: "finished" }) as unknown as Animation);
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = animateSpy;
    try {
      render(<TestPopup count={3} />);
      expect(animateSpy).not.toHaveBeenCalled();
    } finally {
      Element.prototype.animate = origAnimate;
    }
  });
});
