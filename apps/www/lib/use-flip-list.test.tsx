import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { useFlipList } from "./use-flip-list";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function ListHarness({
  items,
  rects,
}: {
  items: string[];
  rects: Record<string, { left: number; top: number; width: number; height: number }>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useFlipList(ref, items.join(","));
  return (
    <div ref={ref}>
      {items.map((id) => (
        <div
          key={id}
          data-flip-id={id}
          ref={(el) => {
            if (el && rects[id]) {
              el.getBoundingClientRect = () =>
                ({
                  ...rects[id],
                  right: rects[id].left + rects[id].width,
                  bottom: rects[id].top + rects[id].height,
                  x: rects[id].left,
                  y: rects[id].top,
                  toJSON() {},
                }) as DOMRect;
            }
          }}
        >
          {id}
        </div>
      ))}
    </div>
  );
}

describe("useFlipList（模式 d + h）", () => {
  it("同行重排用直线 FLIP，跨行重排不斜穿网格，新增项延迟淡入", () => {
    const calls: Array<{ id: string; frames: Keyframe[]; opts: KeyframeAnimationOptions }> = [];
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = function (frames, opts) {
      calls.push({
        id: (this as HTMLElement).dataset.flipId ?? "",
        frames: frames as Keyframe[],
        opts: opts as KeyframeAnimationOptions,
      });
      return { cancel: vi.fn() } as unknown as Animation;
    };

    try {
      const { rerender } = render(
        <ListHarness
          items={["a", "b", "c"]}
          rects={{
            a: { left: 0, top: 0, width: 200, height: 100 },
            b: { left: 220, top: 0, width: 200, height: 100 },
            c: { left: 0, top: 120, width: 200, height: 100 },
          }}
        />,
      );
      expect(calls).toHaveLength(0);

      // b 同行左移到 x=0；c 跨行移到 (220, 0)；d 为新入项
      rerender(
        <ListHarness
          items={["b", "c", "d"]}
          rects={{
            b: { left: 0, top: 0, width: 200, height: 100 },
            c: { left: 220, top: 0, width: 200, height: 100 },
            d: { left: 0, top: 120, width: 200, height: 100 },
          }}
        />,
      );

      const moveB = calls.find((c) => c.id === "b")!;
      expect(moveB.frames[0].transform).toBe("translate3d(220px, 0px, 0)");

      const moveC = calls.find((c) => c.id === "c")!;
      // 跨行不斜穿网格（y 为 0，水平短距滑入）
      expect(String(moveC.frames[0].transform)).toContain(", 0, 0)");

      const enterD = calls.find((c) => c.id === "d")!;
      expect(enterD.frames[1].offset).toBe(0.45);
    } finally {
      Element.prototype.animate = origAnimate;
    }
  });

  it("reduced-motion 开启时跳过位移，新增项仅做 150ms 淡入", () => {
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
    const calls: Array<{ id: string; frames: Keyframe[]; opts: KeyframeAnimationOptions }> = [];
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = function (frames, opts) {
      calls.push({
        id: (this as HTMLElement).dataset.flipId ?? "",
        frames: frames as Keyframe[],
        opts: opts as KeyframeAnimationOptions,
      });
      return { cancel: vi.fn() } as unknown as Animation;
    };

    try {
      const { rerender } = render(
        <ListHarness
          items={["a"]}
          rects={{ a: { left: 0, top: 0, width: 200, height: 100 } }}
        />,
      );
      rerender(
        <ListHarness
          items={["a", "b"]}
          rects={{
            a: { left: 220, top: 0, width: 200, height: 100 },
            b: { left: 0, top: 0, width: 200, height: 100 },
          }}
        />,
      );
      expect(calls.find((c) => c.id === "a")).toBeUndefined();
      const enterB = calls.find((c) => c.id === "b")!;
      expect(enterB.frames).toEqual([{ opacity: 0 }, { opacity: 1 }]);
      expect(enterB.opts.duration).toBe(150);
    } finally {
      Element.prototype.animate = origAnimate;
    }
  });
});
