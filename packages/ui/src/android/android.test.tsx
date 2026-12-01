import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { DEVICE_METRICS, bodyHeightPx } from "../lib/device-metrics";
import { Android } from "./android";

describe("Android", () => {
  it("渲染机身（圆角边框 foreground）+ 打孔摄像头", () => {
    const { container } = render(<Android />);
    const root = container.firstElementChild!;
    expect(root.getAttribute("class")).toContain("rounded-[2rem]");
    expect(root.getAttribute("class")).toContain("border-foreground");
    // 摄像头 punch-hole（屏幕内 size-2.5 圆点）
    expect(root.querySelector(".size-2\\.5")).not.toBeNull();
  });
  // 机身高度由内屏比例 + 边框反推（真源 lib/device-metrics），不再写死 aspectRatio ——
  // 写死会让内屏比例随宽度漂移，PreviewSandbox 的 fit 缩放就在短边留白（#117 / #139）。
  it("width 落 style；机身高度由内屏比例 + 边框推导", () => {
    const { container } = render(<Android width={300} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.width).toBe("300px");
    expect(root.style.aspectRatio).toBe("");
    expect(Number.parseFloat(root.style.height)).toBeCloseTo(
      bodyHeightPx(DEVICE_METRICS.android, 300),
      6,
    );
  });
  it("model 预设决定宽度；width 显式传入时优先", () => {
    const preset = render(<Android model="galaxy-s24" />);
    expect((preset.container.firstElementChild as HTMLElement).style.width).toBe("285px");
    const override = render(<Android model="galaxy-s24" width={400} />);
    expect((override.container.firstElementChild as HTMLElement).style.width).toBe("400px");
  });
  it("imageSrc 优先渲染 img；否则 children", () => {
    const withImg = render(<Android imageSrc="/a.png" />);
    expect(withImg.container.querySelector("img")?.getAttribute("src")).toBe("/a.png");
    const withChild = render(<Android>安卓屏</Android>);
    expect(withChild.container.textContent).toContain("安卓屏");
  });
  it("className/props 透传", () => {
    const { container } = render(<Android className="mx-auto" data-testid="ad" />);
    const root = container.firstElementChild!;
    expect(root.getAttribute("class")).toContain("mx-auto");
    expect(root.getAttribute("data-testid")).toBe("ad");
  });
  it("orientation=\"landscape\"：横屏交换内屏比例，打孔摄像头移至左侧居中（#437）", () => {
    const { container } = render(<Android orientation="landscape" width={600} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute("data-orientation")).toBe("landscape");
    expect(root.style.width).toBe("600px");
    expect(Number.parseFloat(root.style.height)).toBeCloseTo(
      bodyHeightPx(DEVICE_METRICS.android, 600, "landscape"),
      6,
    );
    expect(Number.parseFloat(root.style.height)).toBeLessThan(600);
    const punchHole = root.querySelector(".size-2\\.5")!;
    expect(punchHole.className).toContain("left-2");
    expect(punchHole.className).toContain("top-1/2");
  });

  it("statusBar / statusBarTime / statusBarTone / homeIndicator 渲染系统栏并避让打孔摄像头（#447）", () => {
    const bare = render(<Android>内容</Android>);
    expect(bare.container.querySelector('[data-slot="device-status-bar"]')).toBeNull();
    expect(bare.container.querySelector('[data-slot="device-home-indicator"]')).toBeNull();

    const { container } = render(
      <Android statusBar statusBarTime="14:30" statusBarTone="dark" homeIndicator>
        <header>安卓顶栏</header>
      </Android>,
    );
    const bar = container.querySelector('[data-slot="device-status-bar"]') as HTMLElement;
    const content = container.querySelector('[data-slot="device-screen-content"]') as HTMLElement;
    const indicator = container.querySelector('[data-slot="device-home-indicator"]') as HTMLElement;
    expect(bar).toBeTruthy();
    expect(bar.style.height).toBe("44px");
    expect(bar.textContent).toContain("14:30");
    expect(bar.getAttribute("data-theme")).toBe("dark");
    expect(content).toBeTruthy();
    expect(content.textContent).toContain("安卓顶栏");
    expect(indicator).toBeTruthy();
    expect(indicator.style.height).toBe("20px");
    expect(indicator.getAttribute("data-theme")).toBe("dark");
  });
});
