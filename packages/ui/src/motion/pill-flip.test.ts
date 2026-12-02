import { describe, it, expect, vi, afterEach } from "vitest";
import {
  PILL_DURATION_DESKTOP,
  PILL_DURATION_KEYBOARD,
  PILL_DURATION_MOBILE,
  REDUCED_FADE_DURATION,
  animatePanelEnter,
  animatePillFlip,
  computePillKeyframes,
  parseTransformMatrix,
  resolvePillDuration,
  resolveVisualRect,
} from "./pill-flip";

afterEach(() => {
  vi.restoreAllMocks();
});

function mockMatchMedia(queries: Record<string, boolean>) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: Boolean(queries[query]),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }) as unknown as MediaQueryList,
  );
}

describe("computePillKeyframes", () => {
  it("横排切项：起点重合旧位、中段沿主轴伸展且高度压缩 15%、终点归零", () => {
    const from = { left: 0, top: 4, width: 80, height: 32 };
    const to = { left: 84, top: 4, width: 80, height: 32 };
    const frames = computePillKeyframes(from, to);
    expect(frames).toHaveLength(3);
    expect(frames![0].transform).toBe("translate3d(-84px, 0px, 0) scale(1, 1)");
    expect(frames![2].transform).toBe("translate3d(0px, 0px, 0) scale(1, 1)");

    // 解析中段：横向伸展（sx > 1）且纵向压缩至 0.85（高度压缩 15%）
    const mid = String(frames![1].transform);
    const scaleMatch = /scale\(([^,]+),\s*([^)]+)\)/.exec(mid)!;
    expect(Number(scaleMatch[1])).toBeGreaterThan(1.2);
    expect(Number(scaleMatch[2])).toBeCloseTo(0.85, 2);
  });

  it("竖排切项：中段沿纵轴伸展且宽度压缩 15%", () => {
    const from = { left: 0, top: 0, width: 80, height: 36 };
    const to = { left: 0, top: 44, width: 80, height: 36 };
    const frames = computePillKeyframes(from, to, { axis: "vertical" });
    expect(frames).toHaveLength(3);
    const mid = String(frames![1].transform);
    const scaleMatch = /scale\(([^,]+),\s*([^)]+)\)/.exec(mid)!;
    expect(Number(scaleMatch[1])).toBeCloseTo(0.85, 2);
    expect(Number(scaleMatch[2])).toBeGreaterThan(1.2);
  });

  it("细下划线关闭交叉轴压缩时高度缩放保持 1", () => {
    const from = { left: 0, top: 38, width: 60, height: 2 };
    const to = { left: 70, top: 38, width: 80, height: 2 };
    const frames = computePillKeyframes(from, to, { compressCrossAxis: false });
    const mid = String(frames![1].transform);
    const scaleMatch = /scale\(([^,]+),\s*([^)]+)\)/.exec(mid)!;
    expect(Number(scaleMatch[2])).toBe(1);
  });

  it("位置与尺寸未变时返回 null（不播无效动画）", () => {
    const r = { left: 10, top: 4, width: 80, height: 32 };
    expect(computePillKeyframes(r, r)).toBeNull();
  });

  it("跨多格大幅跳转时伸展上限不超过 1.65×（防圆角过度拉伸）", () => {
    const from = { left: 0, top: 0, width: 60, height: 32 };
    const to = { left: 600, top: 0, width: 60, height: 32 };
    const frames = computePillKeyframes(from, to);
    const mid = String(frames![1].transform);
    const scaleMatch = /scale\(([^,]+),\s*([^)]+)\)/.exec(mid)!;
    expect(Number(scaleMatch[1])).toBeLessThanOrEqual(1.651);
  });
});

describe("parseTransformMatrix & resolveVisualRect", () => {
  it("解析 2D 与 3D CSS 矩阵并还原中断瞬间的视觉矩形", () => {
    expect(parseTransformMatrix("matrix(1.5, 0, 0, 0.85, -20, 0)")).toEqual({
      sx: 1.5,
      sy: 0.85,
      tx: -20,
      ty: 0,
    });
    expect(
      parseTransformMatrix("matrix3d(1.2, 0, 0, 0, 0, 0.85, 0, 0, 0, 0, 1, 0, 10, -4, 0, 1)"),
    ).toEqual({
      sx: 1.2,
      sy: 0.85,
      tx: 10,
      ty: -4,
    });

    const el = document.createElement("span");
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      transform: "matrix(1.5, 0, 0, 0.85, -20, 0)",
    } as CSSStyleDeclaration);
    const resting = { left: 100, top: 0, width: 80, height: 40 };
    const visual = resolveVisualRect(el, resting, { playState: "running" } as Animation);
    // centerX = 140 - 20 = 120, width = 80 * 1.5 = 120 → left = 60
    expect(visual.left).toBeCloseTo(60, 2);
    expect(visual.width).toBeCloseTo(120, 2);
    expect(visual.height).toBeCloseTo(34, 2);
  });
});

describe("resolvePillDuration & reduced-motion", () => {
  it("手机端 420ms、桌面端 280ms、键盘触发 190ms", () => {
    mockMatchMedia({ "(pointer: coarse)": true });
    expect(resolvePillDuration("pointer")).toBe(PILL_DURATION_MOBILE);
    expect(resolvePillDuration("keyboard")).toBe(PILL_DURATION_KEYBOARD);

    mockMatchMedia({ "(pointer: coarse)": false });
    expect(resolvePillDuration("pointer")).toBe(PILL_DURATION_DESKTOP);
    expect(resolvePillDuration("keyboard")).toBe(PILL_DURATION_KEYBOARD);
  });

  it("reduced-motion 开启时跳过胶囊位移动画，面板仅保留 150ms 淡入", () => {
    mockMatchMedia({ "(prefers-reduced-motion: reduce)": true });
    const el = document.createElement("div");
    const animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation);
    el.animate = animate;

    const pillAnim = animatePillFlip(
      el,
      { left: 0, top: 0, width: 80, height: 32 },
      { left: 84, top: 0, width: 80, height: 32 },
    );
    expect(pillAnim).toBeNull();
    expect(animate).not.toHaveBeenCalled();

    animatePanelEnter(el, 1);
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledWith([{ opacity: 0 }, { opacity: 1 }], {
      duration: REDUCED_FADE_DURATION,
      easing: "ease-out",
    });
  });

  it("中途打断会先 cancel 上一段动画再启动新动画", () => {
    mockMatchMedia({ "(prefers-reduced-motion: reduce)": false, "(pointer: coarse)": false });
    const el = document.createElement("div");
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation);
    el.animate = animate;

    animatePillFlip(
      el,
      { left: 0, top: 0, width: 80, height: 32 },
      { left: 168, top: 0, width: 80, height: 32 },
      { prevAnimation: { cancel } as unknown as Animation },
    );
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledTimes(1);
  });
});
