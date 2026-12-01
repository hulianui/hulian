import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cssColorToRgb01,
  cssColorToRgb01OrNull,
  cssColorToRgb255,
  resolveCssColor,
} from "./css-color";

afterEach(() => {
  vi.restoreAllMocks();
});

function mockCanvas2d(colorTable: Record<string, [number, number, number]>) {
  const realCreate = document.createElement.bind(document);
  vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
    if (tag !== "canvas") return realCreate(tag);
    let current = "#000000";
    const ctx = {
      get fillStyle() {
        return current;
      },
      set fillStyle(val: string) {
        // 模拟浏览器规范：合法颜色更新，var(...) 或非法字符串静默忽略保持原值
        if (val === "#010203" || val in colorTable) {
          current = val;
        }
      },
      fillRect: vi.fn(),
      getImageData: () => {
        const rgb = colorTable[current] ?? [0, 0, 0];
        return { data: new Uint8ClampedArray([rgb[0], rgb[1], rgb[2], 255]) };
      },
    };
    return {
      width: 0,
      height: 0,
      getContext: () => ctx,
    } as unknown as HTMLCanvasElement;
  }) as typeof document.createElement);
}

describe("resolveCssColor（#444）", () => {
  it("非 var() 原样返回（去掉首尾空白）", () => {
    expect(resolveCssColor("  #ffb852  ")).toBe("#ffb852");
    expect(resolveCssColor("oklch(0.75 0.15 65)")).toBe("oklch(0.75 0.15 65)");
  });

  it("在已挂载宿主元素上解出 var(--token)，支持局部容器覆写（如 data-theme=\"dark\"）", () => {
    const host = document.createElement("div");
    host.style.setProperty("--color-primary", "#ffb852");
    document.body.appendChild(host);
    try {
      expect(resolveCssColor("var(--color-primary)", host)).toBe("#ffb852");
    } finally {
      host.remove();
    }
  });

  it("支持链式变量与嵌套 fallback", () => {
    const host = document.createElement("div");
    host.style.setProperty("--primary", "#38bdf8");
    host.style.setProperty("--color-primary", "var(--primary)");
    document.body.appendChild(host);
    try {
      expect(resolveCssColor("var(--color-primary)", host)).toBe("#38bdf8");
      expect(resolveCssColor("var(--missing-a, var(--color-primary))", host)).toBe("#38bdf8");
      expect(resolveCssColor("var(--missing-a, #abcdef)", host)).toBe("#abcdef");
    } finally {
      host.remove();
    }
  });
});

describe("cssColorToRgb01 / cssColorToRgb01OrNull / cssColorToRgb255（#444）", () => {
  it("var(--color-primary) 先解变量再喂离屏 canvas，不再静默退化为纯黑 [0,0,0]", () => {
    const host = document.createElement("canvas");
    host.style.setProperty("--color-primary", "#ffb852");
    document.body.appendChild(host);
    mockCanvas2d({ "#ffb852": [255, 184, 82], "#000000": [0, 0, 0] });
    try {
      const [r, g, b] = cssColorToRgb01("var(--color-primary)", host);
      expect(r).toBeCloseTo(1, 3);
      expect(g).toBeCloseTo(184 / 255, 3);
      expect(b).toBeCloseTo(82 / 255, 3);
      expect(cssColorToRgb255("var(--color-primary)", host)).toEqual([255, 184, 82]);
    } finally {
      host.remove();
    }
  });

  it("未定义变量或非法颜色串走 fallback / null，不静默返回纯黑 [0,0,0]", () => {
    const host = document.createElement("canvas");
    document.body.appendChild(host);
    mockCanvas2d({ "#000000": [0, 0, 0] });
    try {
      expect(cssColorToRgb01OrNull("var(--does-not-exist)", host)).toBeNull();
      expect(cssColorToRgb01("var(--does-not-exist)", host)).toEqual([1, 1, 1]);
      expect(cssColorToRgb01("not-a-color", host, [0.2, 0.4, 0.6])).toEqual([0.2, 0.4, 0.6]);
      // 合法纯黑 #000000 仍正确解析为 [0, 0, 0]
      expect(cssColorToRgb01("#000000", host)).toEqual([0, 0, 0]);
    } finally {
      host.remove();
    }
  });
});
