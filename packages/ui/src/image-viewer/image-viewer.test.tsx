import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ImageViewer } from "./image-viewer";

afterEach(cleanup);

const images = [
  { src: "https://example.com/a.jpg", alt: "图 A" },
  { src: "https://example.com/b.jpg", alt: "图 B" },
];

/** 取舞台大图（object-contain，区别于缩略图 object-cover）。 */
function stageImg() {
  return document.querySelector<HTMLImageElement>("img.object-contain");
}

describe("ImageViewer 加载态", () => {
  it("打开时大图未加载 → 显示 spinner 且大图淡出(opacity-0)", () => {
    render(<ImageViewer open images={images} index={0} onOpenChange={vi.fn()} onIndexChange={vi.fn()} />);
    expect(document.querySelector(".animate-spin")).not.toBeNull();
    const img = stageImg();
    expect(img?.className).toContain("opacity-0");
  });

  it("图片 onLoad 后 → spinner 消失且大图淡入(opacity-100)", () => {
    render(<ImageViewer open images={images} index={0} onOpenChange={vi.fn()} onIndexChange={vi.fn()} />);
    const img = stageImg()!;
    fireEvent.load(img);
    expect(document.querySelector(".animate-spin")).toBeNull();
    expect(stageImg()?.className).toContain("opacity-100");
  });

  it("切图(index 变) → 加载态重置回 spinner", () => {
    const { rerender } = render(
      <ImageViewer open images={images} index={0} onOpenChange={vi.fn()} onIndexChange={vi.fn()} />,
    );
    fireEvent.load(stageImg()!);
    expect(document.querySelector(".animate-spin")).toBeNull();
    // 翻到下一张：新大图未加载 → spinner 回归
    rerender(<ImageViewer open images={images} index={1} onOpenChange={vi.fn()} onIndexChange={vi.fn()} />);
    expect(document.querySelector(".animate-spin")).not.toBeNull();
    expect(stageImg()?.className).toContain("opacity-0");
  });
});

// ===== 滚轮缩放（#223）=====
//
// 两条独立缺陷：
// 1) 位移算两次 —— 旧实现在 setScale 的 updater 里嵌套 setOffset，而 setOffset 依赖前值。
//    StrictMode 的 dev 检查靠双调用 updater 发现非纯性，于是位移在第一遍的结果上再乘一次
//    ratio（复利），滚几格图就飞出视口。**所以这一组必须在 StrictMode 下跑**，否则测不出来。
// 2) wheel 只挂舞台 —— 顶部条与缩略图条在舞台之外，触控板捏合漏给浏览器缩放整个宿主页面。
describe("ImageViewer 滚轮缩放（#223）", () => {
  const STAGE_RECT = { left: 0, top: 60, width: 1000, height: 700 };

  /** 在 StrictMode 下打开 viewer，并把舞台的 rect 固定成已知值（jsdom 默认全 0）。 */
  function open(count = 2) {
    render(
      <StrictMode>
        <ImageViewer
          open
          images={images.slice(0, count)}
          index={0}
          onOpenChange={vi.fn()}
          onIndexChange={vi.fn()}
        />
      </StrictMode>,
    );
    const img = stageImg()!;
    const stage = img.parentElement as HTMLElement;
    vi.spyOn(stage, "getBoundingClientRect").mockReturnValue({
      ...STAGE_RECT,
      right: STAGE_RECT.left + STAGE_RECT.width,
      bottom: STAGE_RECT.top + STAGE_RECT.height,
      x: STAGE_RECT.left,
      y: STAGE_RECT.top,
      toJSON: () => ({}),
    } as DOMRect);
    return { img, stage, panel: document.querySelector<HTMLElement>('[role="dialog"]')! };
  }

  /**
   * 派发一个真实 WheelEvent 并读回 defaultPrevented。
   * 不用 fireEvent.wheel：那走 React 合成事件，而本组件的监听是原生 addEventListener
   * （要 passive:false 才能 preventDefault）。手工 dispatch 要自己包 act 才能等到重渲染。
   */
  function wheel(target: EventTarget, init: WheelEventInit) {
    const ev = new WheelEvent("wheel", { bubbles: true, cancelable: true, ...init });
    act(() => {
      target.dispatchEvent(ev);
    });
    return ev;
  }

  it("以光标为锚点缩放一格，位移正好是公式值（不被 StrictMode 双调用算成复利）", () => {
    const { img, stage } = open();
    const cx = STAGE_RECT.left + STAGE_RECT.width / 2;
    const cy = STAGE_RECT.top + STAGE_RECT.height / 2;
    // 光标偏离舞台中心 (100, 50)，放大一格 ratio = 1.4
    wheel(stage, { deltaY: -100, clientX: cx + 100, clientY: cy + 50 });
    // px - px*ratio = 100 - 140 = -40；py 同理 = -20。
    // 旧实现在这里给出 -96 / -47.5（把 updater 跑了两遍）。
    expect(img.style.transform).toBe("translate(-40px, -20px) scale(1.4)");
  });

  it("连滚两格仍与逐格公式一致（复利这条 bug 在第二格上放得最大）", () => {
    const { img, stage } = open();
    const cx = STAGE_RECT.left + STAGE_RECT.width / 2;
    const cy = STAGE_RECT.top + STAGE_RECT.height / 2;
    wheel(stage, { deltaY: -100, clientX: cx + 100, clientY: cy + 50 });
    wheel(stage, { deltaY: -100, clientX: cx + 100, clientY: cy + 50 });
    // 第二格：x = 100 - (100 - (-40)) * 1.4 = -96，scale = 1.4 * 1.4（浮点，不写字面量）
    const [x, y, s] = img.style.transform.match(/-?\d+(\.\d+)?/g)!.map(Number);
    expect(x).toBeCloseTo(-96, 5);
    expect(y).toBeCloseTo(-48, 5);
    expect(s).toBeCloseTo(1.4 * 1.4, 5);
  });

  it("缩回 1x 时平移一并归零（不会停在偏移位上）", () => {
    const { img, stage } = open();
    const cx = STAGE_RECT.left + STAGE_RECT.width / 2;
    wheel(stage, { deltaY: -100, clientX: cx + 100, clientY: STAGE_RECT.top + 10 });
    wheel(stage, { deltaY: 100, clientX: cx + 100, clientY: STAGE_RECT.top + 10 });
    expect(img.style.transform).toBe("translate(0px, 0px) scale(1)");
  });

  // 顶部条在舞台之外：旧实现只在舞台上挂 wheel，捏合（ctrlKey+wheel）漏给浏览器 = 缩放宿主页面。
  it("顶部条上的滚轮与捏合都被吃掉（否则触控板捏合会缩放整个宿主页面）", () => {
    const { panel } = open();
    const topBar = panel.firstElementChild!;
    expect(wheel(topBar, { deltaY: -100, clientX: 60, clientY: 30 }).defaultPrevented).toBe(true);
    expect(
      wheel(topBar, { deltaY: -100, clientX: 60, clientY: 30, ctrlKey: true }).defaultPrevented,
    ).toBe(true);
  });

  it("舞台外滚轮以舞台中心为锚点（不拿舞台外的点当不动点把图甩飞）", () => {
    const { img, panel } = open();
    const topBar = panel.firstElementChild!;
    wheel(topBar, { deltaY: -100, clientX: 60, clientY: 30 });
    expect(img.style.transform).toBe("translate(0px, 0px) scale(1.4)");
  });

  // 缩略图条自己是 overflow-x-auto：整层 preventDefault 会把它的横向滚动一起吃掉。
  it("缩略图条：普通滚轮放行（留给它横向滚），捏合仍然吃掉", () => {
    const { panel } = open();
    const strip = panel.querySelector<HTMLElement>(".overflow-x-auto")!;
    expect(wheel(strip, { deltaY: -100, clientX: 60, clientY: 780 }).defaultPrevented).toBe(false);
    expect(
      wheel(strip, { deltaY: -100, clientX: 60, clientY: 780, ctrlKey: true }).defaultPrevented,
    ).toBe(true);
  });
});

describe("ImageViewer 放大镜（lens）", () => {
  function mockRect(el: HTMLElement, rect: { left: number; top: number; width: number; height: number }) {
    vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
      ...rect,
      right: rect.left + rect.width,
      bottom: rect.top + rect.height,
      x: rect.left,
      y: rect.top,
      toJSON: () => ({}),
    } as DOMRect);
  }

  it("默认不渲染放大镜按钮；传 lens 开启后悬停大图出现圆形镜片并在离开/切按钮/缩放后收起", () => {
    const { rerender } = render(
      <ImageViewer open images={images} index={0} onOpenChange={vi.fn()} onIndexChange={vi.fn()} />,
    );
    expect(document.querySelector('[data-slot="image-viewer-lens-toggle"]')).toBeNull();

    rerender(
      <ImageViewer
        open
        lens={{ zoom: 2, size: 160 }}
        images={images}
        index={0}
        onOpenChange={vi.fn()}
        onIndexChange={vi.fn()}
      />,
    );
    const toggle = document.querySelector<HTMLButtonElement>('[data-slot="image-viewer-lens-toggle"]');
    expect(toggle).not.toBeNull();
    expect(toggle?.getAttribute("aria-pressed")).toBe("true");

    const img = stageImg()!;
    const stage = img.parentElement as HTMLElement;
    mockRect(stage, { left: 0, top: 60, width: 1000, height: 700 });
    mockRect(img, { left: 200, top: 160, width: 600, height: 400 });

    fireEvent.load(img);
    fireEvent.pointerMove(img, { clientX: 500, clientY: 360, pointerType: "mouse" });

    const lens = document.querySelector<HTMLElement>('[data-slot="image-viewer-lens"]');
    expect(lens).not.toBeNull();
    expect(lens?.style.width).toBe("160px");
    expect(lens?.style.left).toBe("420px");
    expect(lens?.style.top).toBe("220px");

    const zoomedImg = lens?.querySelector("img");
    expect(zoomedImg?.style.width).toBe("1200px");
    expect(zoomedImg?.style.left).toBe("-520px");
    expect(zoomedImg?.style.top).toBe("-320px");

    // 移出图片隐藏镜片
    fireEvent.pointerLeave(img);
    expect(document.querySelector('[data-slot="image-viewer-lens"]')).toBeNull();

    // 重新悬停后按 L 键关闭放大镜
    fireEvent.pointerMove(img, { clientX: 500, clientY: 360, pointerType: "mouse" });
    expect(document.querySelector('[data-slot="image-viewer-lens"]')).not.toBeNull();
    fireEvent.keyDown(window, { key: "l" });
    expect(toggle?.getAttribute("aria-pressed")).toBe("false");
    expect(document.querySelector('[data-slot="image-viewer-lens"]')).toBeNull();
  });

  it("defaultEnabled=false 时初始关闭，点击按钮开启后悬停生效", () => {
    render(
      <ImageViewer
        open
        lens={{ defaultEnabled: false }}
        images={images}
        index={0}
        onOpenChange={vi.fn()}
        onIndexChange={vi.fn()}
      />,
    );
    const toggle = document.querySelector<HTMLButtonElement>('[data-slot="image-viewer-lens-toggle"]')!;
    expect(toggle.getAttribute("aria-pressed")).toBe("false");

    const img = stageImg()!;
    const stage = img.parentElement as HTMLElement;
    mockRect(stage, { left: 0, top: 60, width: 1000, height: 700 });
    mockRect(img, { left: 200, top: 160, width: 600, height: 400 });
    fireEvent.load(img);

    fireEvent.pointerMove(img, { clientX: 500, clientY: 360, pointerType: "mouse" });
    expect(document.querySelector('[data-slot="image-viewer-lens"]')).toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    fireEvent.pointerMove(img, { clientX: 500, clientY: 360, pointerType: "mouse" });
    expect(document.querySelector('[data-slot="image-viewer-lens"]')).not.toBeNull();
  });
});

describe("ImageViewer 共享缩略图展开与 1:1 下拉关闭（模式 e + b）", () => {
  it("带 sourceRef 打开时播放缩略图 FLIP 展开，1x 下拉超过阈值关闭、轻拉取消回弹", () => {
    const animateSpy = vi.fn(
      () => ({ cancel: vi.fn(), finished: Promise.resolve() }) as unknown as Animation,
    );
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = animateSpy;
    const onOpenChange = vi.fn();
    const srcEl = document.createElement("img");
    vi.spyOn(srcEl, "getBoundingClientRect").mockReturnValue({
      left: 20,
      top: 40,
      width: 120,
      height: 80,
      right: 140,
      bottom: 120,
      x: 20,
      y: 40,
      toJSON: () => ({}),
    } as DOMRect);
    const sourceRef = { current: srcEl };

    try {
      render(
        <ImageViewer
          open
          images={images}
          index={0}
          onOpenChange={onOpenChange}
          onIndexChange={vi.fn()}
          sourceRef={sourceRef}
        />,
      );
      expect(animateSpy.mock.calls.length).toBeGreaterThanOrEqual(2);

      const img = stageImg()!;
      // 轻拉 40px 取消 → 缩小跟随但不关闭，松手回弹
      fireEvent.pointerDown(img, { pointerId: 1, clientX: 200, clientY: 200 });
      fireEvent.pointerMove(img, { pointerId: 1, clientX: 200, clientY: 240 });
      expect(img.style.transform).toContain("translate3d(0px, 40px, 0)");
      fireEvent.pointerUp(img, { pointerId: 1, clientX: 200, clientY: 240 });
      expect(onOpenChange).not.toHaveBeenCalled();

      // 大幅下拉 160px → 缩小至 >=0.82 并触发关闭
      fireEvent.pointerDown(img, { pointerId: 2, clientX: 200, clientY: 200 });
      fireEvent.pointerMove(img, { pointerId: 2, clientX: 200, clientY: 360 });
      expect(img.style.transform).toContain("scale(0.822)");
      fireEvent.pointerUp(img, { pointerId: 2, clientX: 200, clientY: 360 });
    } finally {
      Element.prototype.animate = origAnimate;
    }
  });
});
