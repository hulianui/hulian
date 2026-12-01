import { describe, expect, it } from "vitest";
import { computeFunnel, trapezoidClipPath } from "./funnel-geometry";

describe("computeFunnel", () => {
  const r = computeFunnel([
    { id: "in", label: "涌入", value: 1000 },
    { id: "route", label: "路由", value: 800 },
    { id: "done", label: "完成", value: 600 },
  ]);
  it("首级宽度比为 1", () => {
    expect(r[0].widthRatio).toBe(1);
    expect(r[0].displayRatio).toBe(1);
  });
  it("宽度比 = value / 最大值", () => {
    expect(r[1].widthRatio).toBeCloseTo(0.8);
    expect(r[2].widthRatio).toBeCloseTo(0.6);
  });
  it("首级转化率为 null（无上一级）", () => {
    expect(r[0].conversion).toBeNull();
  });
  it("级间转化率 = 本级/上一级", () => {
    expect(r[1].conversion).toBeCloseTo(0.8); // 800/1000
    expect(r[2].conversion).toBeCloseTo(0.75); // 600/800
  });
  it("上一级为 0 时转化率为 null 不除零", () => {
    const z = computeFunnel([
      { id: "a", label: "a", value: 0 },
      { id: "b", label: "b", value: 0 },
    ]);
    expect(z[1].conversion).toBeNull();
    expect(z.every((s) => Number.isFinite(s.widthRatio))).toBe(true);
  });
  it("minSize 保底 displayRatio 但保留真实 widthRatio（#415）", () => {
    const res = computeFunnel(
      [
        { id: "a", label: "顶层", value: 1000 },
        { id: "b", label: "二层", value: 50 },
        { id: "c", label: "三层", value: 25 },
      ],
      { minSize: 0.3 },
    );
    expect(res[1].widthRatio).toBeCloseTo(0.05);
    expect(res[1].displayRatio).toBeCloseTo(0.3);
    expect(res[2].displayRatio).toBeCloseTo(0.3);
  });
  it("scale=uniform 均匀收窄至 minSize（默认 0.36）", () => {
    const res = computeFunnel(
      [
        { id: "a", label: "a", value: 839 },
        { id: "b", label: "b", value: 42 },
        { id: "c", label: "c", value: 21 },
      ],
      { scale: "uniform" },
    );
    expect(res[0].displayRatio).toBeCloseTo(1);
    expect(res[1].displayRatio).toBeCloseTo(0.68);
    expect(res[2].displayRatio).toBeCloseTo(0.36);
    expect(res[0].bottomRatio).toBeCloseTo(0.68);
    expect(res[1].bottomRatio).toBeCloseTo(0.36);
  });
  it("conversionBase=first 按占首层比例计算", () => {
    const res = computeFunnel(
      [
        { id: "a", label: "a", value: 1000 },
        { id: "b", label: "b", value: 500 },
        { id: "c", label: "c", value: 250 },
      ],
      { conversionBase: "first" },
    );
    expect(res[0].conversion).toBeNull();
    expect(res[1].conversion).toBeCloseTo(0.5);
    expect(res[2].conversion).toBeCloseTo(0.25);
  });
  it("trapezoidClipPath 生成合法 polygon", () => {
    expect(trapezoidClipPath(1, 0.6)).toBe("polygon(0.00% 0%, 100.00% 0%, 80.00% 100%, 20.00% 100%)");
  });
});
