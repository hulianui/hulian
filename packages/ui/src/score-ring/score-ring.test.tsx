import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { resolveGrade, DEFAULT_GRADES } from "./score-ring.grade";
import { ScoreRing } from "./score-ring";
import { expectMemoSkipsSubtree } from "../../test/memo-guard";

describe("resolveGrade", () => {
  it("95 → A", () => expect(resolveGrade(95).label).toBe("A"));
  it("82 → B", () => expect(resolveGrade(82).label).toBe("B"));
  it("72 → C", () => expect(resolveGrade(72).label).toBe("C"));
  it("65 → D", () => expect(resolveGrade(65).label).toBe("D"));
  it("40 → F", () => expect(resolveGrade(40).label).toBe("F"));
  it("乱序 grades 也按 min 降序命中", () => {
    const g = resolveGrade(85, [
      { min: 0, label: "low" },
      { min: 80, label: "high" },
    ]);
    expect(g.label).toBe("high");
  });
  it("默认 5 档", () => expect(DEFAULT_GRADES.length).toBe(5));
});

describe("ScoreRing", () => {
  // 回归护栏：ScoreRing 若被改回普通函数组件（去掉 memo），这条立刻红。
  it("稳定父更新时跳过评分环子树", async () => {
    await expectMemoSkipsSubtree(() => <ScoreRing value={88} max={100} size={96} thickness={8} />);
  });

  it("渲染分值 + 等级", () => {
    const { container } = render(<ScoreRing value={88} />);
    expect(container.textContent).toContain("88");
    expect(container.textContent).toContain("B");
  });
  it("role=meter + aria-valuenow", () => {
    const { container } = render(<ScoreRing value={73} />);
    const m = container.querySelector('[role="meter"]')!;
    expect(m.getAttribute("aria-valuenow")).toBe("73");
  });
  it("两个 circle（背景 + 前景进度）", () => {
    const { container } = render(<ScoreRing value={50} />);
    expect(container.querySelectorAll("circle").length).toBe(2);
  });
  it("前景进度用 dashoffset 而非 transform 控制", () => {
    const { container } = render(<ScoreRing value={50} />);
    const fg = container.querySelectorAll("circle")[1];
    expect(fg.getAttribute("stroke-dashoffset")).toBeTruthy();
    expect(fg.className.baseVal ?? "").not.toMatch(/translate|scale/);
  });
  it("showGrade=false 不显等级字", () => {
    const { container } = render(<ScoreRing value={88} showGrade={false} />);
    expect(container.textContent).not.toContain("B");
  });
  it("decimals + suffix 保留小数并展示后缀（#424）", () => {
    const { container } = render(<ScoreRing value={5.9} decimals={1} suffix="%" showGrade={false} />);
    expect(container.textContent).toContain("5.9%");
    const m = container.querySelector('[role="meter"]')!;
    expect(m.getAttribute("aria-valuenow")).toBe("5.9");
    expect(m.getAttribute("aria-valuetext")).toBe("5.9%");
  });
  it("formatValue 接管环心主数值渲染（优先于 decimals/suffix）", () => {
    const { container } = render(
      <ScoreRing
        value={5.94}
        decimals={0}
        suffix="分"
        formatValue={(v) => `${v.toFixed(1)}%`}
        showGrade={false}
      />,
    );
    expect(container.textContent).toContain("5.9%");
    expect(container.textContent).not.toContain("分");
  });

  it("小尺寸未传 thickness 时自动缩小环宽与环心字号，避免内容撑破圆环", () => {
    const { container: small } = render(<ScoreRing value={96} size={40} showGrade={false} />);
    const smallCircle = small.querySelector("circle")!;
    const smallValue = small.querySelector(".tabular-nums") as HTMLElement;
    expect(Number(smallCircle.getAttribute("stroke-width"))).toBeLessThanOrEqual(4);
    expect(parseFloat(smallValue.style.fontSize)).toBeLessThanOrEqual(13);

    const { container: large } = render(<ScoreRing value={96} size={96} label="质量分" />);
    const largeCircle = large.querySelector("circle")!;
    const largeValue = large.querySelector(".tabular-nums") as HTMLElement;
    expect(Number(largeCircle.getAttribute("stroke-width"))).toBe(8);
    expect(parseFloat(largeValue.style.fontSize)).toBe(20);
  });
});
