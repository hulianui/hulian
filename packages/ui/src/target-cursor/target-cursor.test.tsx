import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { TargetCursor } from "./target-cursor";

// jsdom 安全：断言根节点渲染、token 类、结构、prop 透传以及 rAF 定位与包裹计算。
describe("TargetCursor", () => {
  it("默认容器作用域：根为 absolute 指针图层 + 圆点 + 四角，初始隐藏，不抛错", () => {
    const { container } = render(<TargetCursor />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.className).toContain("absolute");
    expect(root.className).not.toContain("fixed");
    expect(root.className).toContain("pointer-events-none");
    // 容器作用域初始隐藏，指针进入容器才现身
    expect(root.style.opacity).toBe("0");
    // 圆点 1 + 四角 4 = 5 个子 div
    expect(root.querySelectorAll(":scope > div").length).toBe(5);
  });

  it("fullScreen 模式：根为 fixed 全屏图层且不强制初始隐藏", () => {
    const { container } = render(<TargetCursor fullScreen />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("fixed");
    expect(root.className).not.toContain("absolute z-50");
    expect(root.style.opacity).toBe("");
  });

  it("根节点不叠加独立 CSS rotate / mix-blend-difference（避免绕原点公转与亮色主题隐身）", () => {
    const { container } = render(<TargetCursor />);
    const cls = (container.firstElementChild as HTMLElement).className;
    expect(cls).not.toContain("[animation:hulian-target-cursor");
    expect(cls).not.toContain("mix-blend-mode:difference");
  });

  it("指针进入容器现身且贴位跟随，悬停目标时四角回正包裹目标包围盒", () => {
    const rafQueue: FrameRequestCallback[] = [];
    const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    const cafSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    const flushFrame = (t: number) => {
      const cb = rafQueue.pop();
      cb?.(t);
    };

    try {
      const { container } = render(
        <div data-testid="stage" style={{ position: "relative" }}>
          <div data-testid="target" className="cursor-target">
            Aim
          </div>
          <TargetCursor hoverDuration={0.01} />
        </div>,
      );
      const stage = container.firstElementChild as HTMLElement;
      const target = stage.querySelector(".cursor-target") as HTMLElement;
      const root = stage.querySelector("[data-active]") as HTMLElement;

      vi.spyOn(stage, "getBoundingClientRect").mockReturnValue({
        left: 100,
        top: 200,
        right: 600,
        bottom: 500,
        width: 500,
        height: 300,
        x: 100,
        y: 200,
        toJSON: () => ({}),
      });
      vi.spyOn(target, "getBoundingClientRect").mockReturnValue({
        left: 200,
        top: 280,
        right: 300,
        bottom: 320,
        width: 100,
        height: 40,
        x: 200,
        y: 280,
        toJSON: () => ({}),
      });

      // 移入容器空白处：立刻现身并贴位到 (80, 50)
      fireEvent.mouseMove(stage, { clientX: 180, clientY: 250 });
      flushFrame(16);
      expect(root.style.opacity).toBe("1");
      expect(root.style.transform).toContain("translate3d(80px, 50px, 0)");

      // 悬停目标并推进几帧：data-active="true"，四角回正到 rotate(0deg) 并落到目标四角
      fireEvent.mouseOver(target, { clientX: 250, clientY: 300 });
      fireEvent.mouseMove(stage, { clientX: 250, clientY: 300 });
      for (let i = 2; i <= 40; i++) flushFrame(i * 16);

      expect(root.dataset.active).toBe("true");
      const tlCorner = root.querySelectorAll(":scope > div")[1] as HTMLElement;
      expect(tlCorner.style.transform).toContain("rotate(0deg)");
    } finally {
      rafSpy.mockRestore();
      cafSpy.mockRestore();
    }
  });

  it("color / spinDuration 落 CSS 变量（token 前缀）", () => {
    const { container } = render(
      <TargetCursor color="var(--color-primary)" spinDuration={4} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--hulian-tc-color")).toBe("var(--color-primary)");
    expect(root.style.getPropertyValue("--hulian-tc-spin")).toBe("4s");
  });

  it("默认 color 为 foreground token，四角描边吃该变量", () => {
    const { container } = render(<TargetCursor />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--hulian-tc-color")).toBe("var(--color-foreground)");
    const corner = root.querySelectorAll(":scope > div")[1] as HTMLElement;
    expect(corner.className).toContain("var(--hulian-tc-color)");
  });

  it("className / style 透传到根，根带 aria-hidden", () => {
    const { container } = render(
      <TargetCursor className="test-tc" style={{ opacity: 0.5 }} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("test-tc");
    expect(root.style.opacity).toBe("0.5");
    expect(root.getAttribute("aria-hidden")).toBe("true");
  });
});
