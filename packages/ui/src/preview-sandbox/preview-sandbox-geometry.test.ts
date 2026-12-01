import { describe, expect, it } from "vitest";
import {
  computePreviewScale,
  PREVIEW_SANDBOX_DEVICES,
  resolveDefaultFrameWidth,
  resolveFrameKind,
  resolveViewport,
} from "./preview-sandbox-geometry";

describe("resolveViewport", () => {
  // 档位清单不再手写，而是「desktop（无外框例外）+ 设备真源里的全部机型」。
  // watch 此前缺席纯粹是两份清单没同步（#139）。
  it("内置档位 = desktop + 真源里的全部机型", () => {
    expect(Object.keys(PREVIEW_SANDBOX_DEVICES).sort()).toEqual([
      "android",
      "desktop",
      "iphone",
      "tablet",
      "watch",
    ]);
  });
  it("档位名 → 预设尺寸", () => {
    expect(resolveViewport("iphone")).toEqual({ width: 390, height: 844 });
    expect(resolveViewport("desktop")).toEqual({ width: 1280, height: 800 });
  });
  it("不传 → desktop", () => {
    expect(resolveViewport(undefined)).toEqual(PREVIEW_SANDBOX_DEVICES.desktop);
  });
  it("自由尺寸取整", () => {
    expect(resolveViewport({ width: 500.4, height: 300.6 })).toEqual({ width: 500, height: 301 });
  });
  it("非法自由尺寸夹到 ≥1（0 会让缩放算成 Infinity）", () => {
    expect(resolveViewport({ width: 0, height: -20 })).toEqual({ width: 1, height: 1 });
    expect(resolveViewport({ width: Number.NaN, height: 600 })).toEqual({ width: 1280, height: 600 });
  });
  it("orientation=\"landscape\"：翻转 iphone / android / tablet 视口宽高，不误翻 desktop 与自由尺寸（#437）", () => {
    expect(resolveViewport("iphone", "landscape")).toEqual({ width: 844, height: 390 });
    expect(resolveViewport("android", "landscape")).toEqual({ width: 915, height: 412 });
    expect(resolveViewport("tablet", "landscape")).toEqual({ width: 1112, height: 834 });
    expect(resolveViewport("desktop", "landscape")).toEqual({ width: 1280, height: 800 });
    expect(resolveViewport({ width: 500, height: 700 }, "landscape")).toEqual({ width: 500, height: 700 });
  });
  it("手机外壳开启 statusBar / homeIndicator 时同步扣除安全区高度（#447）", () => {
    expect(resolveViewport("iphone", "portrait", { statusBar: true })).toEqual({
      width: 390,
      height: 844 - 48,
    });
    expect(
      resolveViewport("iphone", "portrait", { statusBar: true, homeIndicator: true }),
    ).toEqual({
      width: 390,
      height: 844 - 48 - 20,
    });
    expect(
      resolveViewport("android", "portrait", { statusBar: true, homeIndicator: true }),
    ).toEqual({
      width: 412,
      height: 915 - 44 - 20,
    });
    expect(
      resolveViewport("iphone", "landscape", { statusBar: true, homeIndicator: true }),
    ).toEqual({
      width: 844,
      height: 390 - 28 - 14,
    });
    // tablet / desktop 不受手机系统栏扣除影响
    expect(resolveViewport("tablet", "portrait", { statusBar: true, homeIndicator: true })).toEqual(
      { width: 834, height: 1112 },
    );
    expect(
      resolveViewport("desktop", "portrait", { statusBar: true, homeIndicator: true }),
    ).toEqual({ width: 1280, height: 800 });
  });
});

describe("resolveFrameKind", () => {
  it("三个机型档位有外框", () => {
    expect(resolveFrameKind("iphone")).toBe("iphone");
    expect(resolveFrameKind("android")).toBe("android");
    expect(resolveFrameKind("tablet")).toBe("tablet");
  });
  it("desktop 与自由尺寸没有外框", () => {
    expect(resolveFrameKind("desktop")).toBeNull();
    expect(resolveFrameKind({ width: 390, height: 844 })).toBeNull();
    expect(resolveFrameKind(undefined)).toBeNull();
  });
});

describe("resolveDefaultFrameWidth（#441）", () => {
  it("竖屏取 1:1 逻辑屏宽 + 双侧边框", () => {
    expect(resolveDefaultFrameWidth("iphone")).toBe(410);
    expect(resolveDefaultFrameWidth("android")).toBe(428);
    expect(resolveDefaultFrameWidth("tablet")).toBe(862);
    expect(resolveDefaultFrameWidth("watch")).toBe(408);
  });
  it("横屏交换逻辑屏宽高后再加双侧边框，watch 不翻转", () => {
    expect(resolveDefaultFrameWidth("iphone", "landscape")).toBe(864);
    expect(resolveDefaultFrameWidth("android", "landscape")).toBe(931);
    expect(resolveDefaultFrameWidth("tablet", "landscape")).toBe(1140);
    expect(resolveDefaultFrameWidth("watch", "landscape")).toBe(408);
  });
});

describe("computePreviewScale", () => {
  const vp = { viewportW: 1280, viewportH: 800 };

  it("容器小于视口 → 等比缩小，取较紧的一边", () => {
    expect(computePreviewScale({ outerW: 640, outerH: 800, ...vp, scale: "fit" })).toBe(0.5);
    expect(computePreviewScale({ outerW: 1280, outerH: 400, ...vp, scale: "fit" })).toBe(0.5);
  });
  it("容器大于视口 → 停在 1，不放大（与 FitScreen 的关键差别）", () => {
    expect(computePreviewScale({ outerW: 2560, outerH: 1600, ...vp, scale: "fit" })).toBe(1);
  });
  it("容器还没测量到 → 1，而不是 0（首帧不闪空）", () => {
    expect(computePreviewScale({ outerW: 0, outerH: 0, ...vp, scale: "fit" })).toBe(1);
  });
  it("数字 scale 原样生效，且不受容器尺寸影响", () => {
    expect(computePreviewScale({ outerW: 100, outerH: 100, ...vp, scale: 2 })).toBe(2);
    expect(computePreviewScale({ outerW: 0, outerH: 0, ...vp, scale: 0.75 })).toBe(0.75);
  });
  it("非法数字 scale 回退 1", () => {
    expect(computePreviewScale({ outerW: 100, outerH: 100, ...vp, scale: 0 })).toBe(1);
    expect(computePreviewScale({ outerW: 100, outerH: 100, ...vp, scale: -1 })).toBe(1);
    expect(computePreviewScale({ outerW: 100, outerH: 100, ...vp, scale: Number.NaN })).toBe(1);
  });
});
