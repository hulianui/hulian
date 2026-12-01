import { createRef } from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, fireEvent, cleanup, act } from "@testing-library/react";
import { StageDraw } from "./stage-draw";
import {
  createStrokeId,
  hitTestStroke,
  normalizePoint,
  pruneLaserPoints,
  strokeToSvgPath,
} from "./stage-draw-core";
import type { StageDrawApi, StageDrawStroke } from "./stage-draw.types";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function mockRect(el: Element, width = 1000, height = 500, left = 0, top = 0) {
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
    x: left,
    y: top,
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    toJSON: () => ({}),
  } as DOMRect);
}

describe("stage-draw-core", () => {
  it("normalizePoint 归一化并夹紧到 [0, 1]，兼容退化矩形与可选压感", () => {
    const rect = { left: 100, top: 50, width: 400, height: 200 };
    expect(normalizePoint(300, 150, rect)).toEqual({ x: 0.5, y: 0.5 });
    expect(normalizePoint(0, 0, rect)).toEqual({ x: 0, y: 0 });
    expect(normalizePoint(999, 999, rect)).toEqual({ x: 1, y: 1 });
    expect(normalizePoint(200, 100, rect, 0.7)).toEqual({
      x: 0.25,
      y: 0.25,
      pressure: 0.7,
    });
    expect(normalizePoint(200, 100, rect, 2)).toEqual({
      x: 0.25,
      y: 0.25,
      pressure: 1,
    });
    expect(normalizePoint(200, 100, { left: 0, top: 0, width: 0, height: 0 })).toEqual({
      x: 0,
      y: 0,
    });
  });

  it("strokeToSvgPath 处理 0 点、1 点圆点、2 点直线与 3+ 点二次贝塞尔曲线", () => {
    expect(strokeToSvgPath([], 1000, 500)).toBe("");
    expect(strokeToSvgPath([{ x: 0.5, y: 0.5 }], 0, 500)).toBe("");

    // Single point -> tiny dot segment
    expect(strokeToSvgPath([{ x: 0.2, y: 0.4 }], 1000, 500)).toBe("M 200 200 L 200.01 200");

    // Two points -> straight segment
    expect(
      strokeToSvgPath(
        [
          { x: 0.1, y: 0.2 },
          { x: 0.5, y: 0.6 },
        ],
        1000,
        500,
      ),
    ).toBe("M 100 100 L 500 300");

    // Three points -> midpoint quadratic curve
    expect(
      strokeToSvgPath(
        [
          { x: 0, y: 0 },
          { x: 0.5, y: 1 },
          { x: 1, y: 0 },
        ],
        100,
        100,
      ),
    ).toBe("M 0 0 Q 50 100 75 50 L 100 0");
  });

  it("hitTestStroke 精确判断点到折线与单点笔迹的距离", () => {
    const lineStroke: StageDrawStroke = {
      id: "s1",
      tool: "pen",
      color: "#ef4444",
      width: 3,
      points: [
        { x: 0.1, y: 0.5 },
        { x: 0.9, y: 0.5 },
      ],
    };
    expect(hitTestStroke(lineStroke, { x: 0.5, y: 0.51 }, 0.02)).toBe(true);
    expect(hitTestStroke(lineStroke, { x: 0.5, y: 0.6 }, 0.02)).toBe(false);
    expect(hitTestStroke(lineStroke, { x: 0.09, y: 0.5 }, 0.02)).toBe(true);
    expect(hitTestStroke(lineStroke, { x: 0.05, y: 0.5 }, 0.02)).toBe(false);

    const dotStroke: StageDrawStroke = {
      id: "s2",
      tool: "pen",
      color: "#ef4444",
      width: 3,
      points: [{ x: 0.3, y: 0.3 }],
    };
    expect(hitTestStroke(dotStroke, { x: 0.31, y: 0.3 }, 0.02)).toBe(true);
    expect(hitTestStroke(dotStroke, { x: 0.4, y: 0.3 }, 0.02)).toBe(false);
    expect(hitTestStroke({ points: [] }, { x: 0.5, y: 0.5 }, 0.1)).toBe(false);
  });

  it("pruneLaserPoints 仅保留衰减窗口内的尾迹点", () => {
    const pts = [
      { x: 0.1, y: 0.1, t: 100 },
      { x: 0.2, y: 0.2, t: 500 },
      { x: 0.3, y: 0.3, t: 900 },
    ];
    expect(pruneLaserPoints(pts, 1000, 750)).toEqual([
      { x: 0.2, y: 0.2, t: 500 },
      { x: 0.3, y: 0.3, t: 900 },
    ]);
    expect(pruneLaserPoints(pts, 2000, 750)).toEqual([]);
    expect(pruneLaserPoints(pts, 1000, 0)).toEqual([]);
  });

  it("createStrokeId 生成唯一 ID", () => {
    const a = createStrokeId();
    const b = createStrokeId();
    expect(a).not.toBe(b);
    expect(a.startsWith("sd-")).toBe(true);
  });
});

describe("StageDraw（#431）", () => {
  it("tool='none' 时遮罩层具备 pointer-events-none，切换绘制工具后启用 pointer-events-auto", () => {
    const { container, rerender } = render(<StageDraw />);
    const root = container.querySelector('[data-slot="stage-draw"]') as HTMLDivElement;
    expect(root.getAttribute("data-tool")).toBe("none");
    expect(root.className).toContain("pointer-events-none");

    rerender(<StageDraw tool="pen" />);
    expect(root.getAttribute("data-tool")).toBe("pen");
    expect(root.className).toContain("pointer-events-auto");
    expect(root.className).not.toContain("pointer-events-none");

    rerender(<StageDraw tool="pen" disabled />);
    expect(root.className).toContain("pointer-events-none");
  });

  it("pen 与 highlighter 绘制提交归一化笔迹并渲染 SVG path", () => {
    const onStrokesChange = vi.fn();
    const { container, rerender } = render(
      <StageDraw
        tool="pen"
        color="#3b82f6"
        strokeWidth={4}
        onStrokesChange={onStrokesChange}
      />,
    );
    const root = container.querySelector('[data-slot="stage-draw"]') as HTMLDivElement;
    mockRect(root, 1000, 500);

    fireEvent.pointerDown(root, { pointerId: 1, button: 0, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(root, { pointerId: 1, clientX: 500, clientY: 250 });
    fireEvent.pointerUp(root, { pointerId: 1, clientX: 500, clientY: 250 });

    expect(onStrokesChange).toHaveBeenCalledTimes(1);
    const committed: StageDrawStroke[] = onStrokesChange.mock.calls[0][0];
    expect(committed).toHaveLength(1);
    expect(committed[0].tool).toBe("pen");
    expect(committed[0].color).toBe("#3b82f6");
    expect(committed[0].width).toBe(4);
    expect(committed[0].opacity).toBe(1);
    expect(committed[0].points[0]).toMatchObject({ x: 0.1, y: 0.2 });
    expect(committed[0].points[1]).toMatchObject({ x: 0.5, y: 0.5 });
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(1);

    // Switch to highlighter and draw a second stroke
    rerender(
      <StageDraw
        tool="highlighter"
        color="#f59e0b"
        strokeWidth={4}
        highlighterOpacity={0.4}
        onStrokesChange={onStrokesChange}
      />,
    );
    fireEvent.pointerDown(root, { pointerId: 2, button: 0, clientX: 200, clientY: 400 });
    fireEvent.pointerMove(root, { pointerId: 2, clientX: 800, clientY: 400 });
    fireEvent.pointerUp(root, { pointerId: 2, clientX: 800, clientY: 400 });

    expect(onStrokesChange).toHaveBeenCalledTimes(2);
    const secondCommit: StageDrawStroke[] = onStrokesChange.mock.calls[1][0];
    expect(secondCommit).toHaveLength(2);
    expect(secondCommit[1].tool).toBe("highlighter");
    expect(secondCommit[1].width).toBe(20);
    expect(secondCommit[1].opacity).toBe(0.4);
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(2);
  });

  it("eraser 擦除命中的笔迹并保留未命中笔迹，支持撤销恢复", () => {
    const apiRef = createRef<StageDrawApi | null>();
    const onStrokesChange = vi.fn();
    const initial: StageDrawStroke[] = [
      {
        id: "hit-me",
        tool: "pen",
        color: "#ef4444",
        width: 3,
        points: [
          { x: 0.1, y: 0.2 },
          { x: 0.9, y: 0.2 },
        ],
      },
      {
        id: "keep-me",
        tool: "pen",
        color: "#22c55e",
        width: 3,
        points: [
          { x: 0.1, y: 0.8 },
          { x: 0.9, y: 0.8 },
        ],
      },
    ];
    const { container } = render(
      <StageDraw
        tool="eraser"
        defaultStrokes={initial}
        onStrokesChange={onStrokesChange}
        apiRef={apiRef}
      />,
    );
    const root = container.querySelector('[data-slot="stage-draw"]') as HTMLDivElement;
    mockRect(root, 1000, 500);

    fireEvent.pointerDown(root, { pointerId: 1, button: 0, clientX: 500, clientY: 100 });
    fireEvent.pointerUp(root, { pointerId: 1, clientX: 500, clientY: 100 });

    expect(onStrokesChange).toHaveBeenCalledTimes(1);
    const remaining: StageDrawStroke[] = onStrokesChange.mock.calls[0][0];
    expect(remaining.map((s) => s.id)).toEqual(["keep-me"]);
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(1);

    // Undo restores erased stroke
    act(() => {
      apiRef.current?.undo();
    });
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(2);
  });

  it("laser 渲染尾迹且不污染 strokes，并在衰减结束后停止 rAF 循环", () => {
    let fakeNow = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => fakeNow);

    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const onStrokesChange = vi.fn();
    const { container } = render(
      <StageDraw tool="laser" laserDecayMs={700} onStrokesChange={onStrokesChange} />,
    );
    const root = container.querySelector('[data-slot="stage-draw"]') as HTMLDivElement;
    mockRect(root, 1000, 500);

    fireEvent.pointerMove(root, { pointerId: 1, clientX: 200, clientY: 100 });
    fakeNow = 1100;
    fireEvent.pointerMove(root, { pointerId: 1, clientX: 400, clientY: 200 });

    expect(onStrokesChange).not.toHaveBeenCalled();
    expect(container.querySelector('[data-slot="stage-draw-laser"]')).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(0);

    // Advance past decay window and flush rAF
    fakeNow = 2000;
    act(() => {
      const cb = rafCallbacks.shift();
      cb?.(fakeNow);
    });
    expect(container.querySelector('[data-slot="stage-draw-laser"]')).toBeNull();
    // Loop stops once empty (no new rAF scheduled)
    expect(rafCallbacks).toHaveLength(0);
  });

  it("apiRef 支持 undo / redo / clear / canUndo / canRedo", () => {
    const apiRef = createRef<StageDrawApi | null>();
    const onStrokesChange = vi.fn();
    const { container } = render(
      <StageDraw tool="pen" apiRef={apiRef} onStrokesChange={onStrokesChange} />,
    );
    const root = container.querySelector('[data-slot="stage-draw"]') as HTMLDivElement;
    mockRect(root, 1000, 500);

    expect(apiRef.current?.canUndo()).toBe(false);
    expect(apiRef.current?.canRedo()).toBe(false);

    // Draw stroke 1
    fireEvent.pointerDown(root, { pointerId: 1, button: 0, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(root, { pointerId: 1, clientX: 300, clientY: 100 });
    fireEvent.pointerUp(root, { pointerId: 1, clientX: 300, clientY: 100 });

    // Draw stroke 2
    fireEvent.pointerDown(root, { pointerId: 2, button: 0, clientX: 100, clientY: 200 });
    fireEvent.pointerMove(root, { pointerId: 2, clientX: 300, clientY: 200 });
    fireEvent.pointerUp(root, { pointerId: 2, clientX: 300, clientY: 200 });

    expect(apiRef.current?.canUndo()).toBe(true);
    expect(apiRef.current?.canRedo()).toBe(false);
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(2);

    // Undo -> 1 stroke
    act(() => {
      apiRef.current?.undo();
    });
    expect(apiRef.current?.canRedo()).toBe(true);
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(1);

    // Redo -> 2 strokes
    act(() => {
      apiRef.current?.redo();
    });
    expect(apiRef.current?.canRedo()).toBe(false);
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(2);

    // Clear -> 0 strokes, and undo restores them
    act(() => {
      apiRef.current?.clear();
    });
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(0);

    act(() => {
      apiRef.current?.undo();
    });
    expect(container.querySelectorAll('[data-slot="stage-draw-stroke"]')).toHaveLength(2);
  });

  it("内置 toolbar 在 tool='none' 下仍可点击，并支持切换工具、切色与自定义 labels", () => {
    const onToolChange = vi.fn();
    const onColorChange = vi.fn();
    const { container } = render(
      <StageDraw
        toolbar
        onToolChange={onToolChange}
        onColorChange={onColorChange}
        labels={{ pen: "红笔" }}
      />,
    );
    const root = container.querySelector('[data-slot="stage-draw"]') as HTMLDivElement;
    const bar = container.querySelector('[data-slot="stage-draw-toolbar"]') as HTMLDivElement;

    expect(root.className).toContain("pointer-events-none");
    expect(bar.className).toContain("pointer-events-auto");

    const penBtn = container.querySelector('[data-slot="stage-draw-tool"][data-tool="pen"]') as HTMLButtonElement;
    expect(penBtn.getAttribute("aria-label")).toBe("红笔");
    fireEvent.click(penBtn);
    expect(onToolChange).toHaveBeenCalledWith("pen");
    expect(root.getAttribute("data-tool")).toBe("pen");
    expect(root.className).toContain("pointer-events-auto");

    const colorBtns = container.querySelectorAll('[data-slot="stage-draw-color"]');
    expect(colorBtns.length).toBe(5);
    fireEvent.click(colorBtns[2]);
    expect(onColorChange).toHaveBeenCalledWith("#22c55e");
  });
});
