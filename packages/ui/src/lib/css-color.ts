// 任意 CSS 颜色（含 var(--…) / 嵌套 fallback / oklch / hex / rgb）→ 浏览器解析后的 sRGB。
//
// 背景（#444）：Canvas 2D 的 `ctx.fillStyle` 规范不解析 CSS `var(--token)`——直接赋值会被静默忽略并维持默认
// `#000000`，导致 WebGL 光束/极光等背景组件在深色底上变成纯黑不可见。必须先在**已挂载元素**（如 canvas 本身，
// 而非 document.body，才能感知局部 `[data-theme="dark"]` 容器）上调用 `getComputedStyle(host).getPropertyValue(...)`
// 解出真实颜色字符串，再喂给离屏 1×1 canvas 做全色域（含 oklch / display-p3 / color-mix）sRGB 转换。

const VAR_EXPR = /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]+))?\)/g;
const MAX_VAR_DEPTH = 6;
const SENTINEL_HEX = "#010203";

/**
 * 在已挂载元素（默认 `document.documentElement`）的计算样式上展开 `var(--token)` / `var(--token, fallback)`。
 * 支持链式变量（如 `--color-primary: var(--primary)`）、嵌套 fallback 及嵌入在 `color-mix(...)` 中的变量。
 */
export function resolveCssColor(css: string, host?: Element | null): string {
  const trimmed = css.trim();
  if (!trimmed || !trimmed.includes("var(")) return trimmed;
  if (typeof window === "undefined" || typeof getComputedStyle !== "function") return trimmed;
  const el = host ?? (typeof document !== "undefined" ? document.documentElement : null);
  if (!el) return trimmed;

  const computed = getComputedStyle(el);
  let current = trimmed;
  for (let i = 0; i < MAX_VAR_DEPTH && current.includes("var("); i++) {
    let changed = false;
    const next = current.replace(VAR_EXPR, (match, varName: string, fallback?: string) => {
      const val = computed.getPropertyValue(varName).trim();
      if (val) {
        changed = true;
        return val;
      }
      if (fallback !== undefined) {
        changed = true;
        return fallback.trim();
      }
      return match;
    });
    current = next.trim();
    if (!changed) break;
  }
  return current;
}

/**
 * 任意 CSS 颜色 → 0–255 整型 `[r, g, b]`，解析失败（含未定义 `var(--…)` 或非法颜色串）返回 `null`。
 * 使用哨兵色检测浏览器是否静默忽略非法 `fillStyle`，避免非法串或未展开变量误退化为纯黑 `[0, 0, 0]`。
 */
export function cssColorToRgb255OrNull(
  css: string,
  host?: Element | null,
): [number, number, number] | null {
  const resolved = resolveCssColor(css, host);
  if (!resolved || resolved.includes("var(")) return null;
  if (typeof document === "undefined") return null;
  try {
    const off = document.createElement("canvas");
    off.width = 1;
    off.height = 1;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.fillStyle = SENTINEL_HEX;
    const sentinel = ctx.fillStyle;
    ctx.fillStyle = resolved;
    if (ctx.fillStyle === sentinel && resolved.toLowerCase() !== SENTINEL_HEX) {
      return null;
    }
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0];
  } catch {
    return null;
  }
}

/**
 * 任意 CSS 颜色 → 0–1 浮点 `[r, g, b]`，解析失败返回 `null`。
 */
export function cssColorToRgb01OrNull(
  css: string,
  host?: Element | null,
): [number, number, number] | null {
  const rgb = cssColorToRgb255OrNull(css, host);
  if (!rgb) return null;
  return [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255];
}

/**
 * 任意 CSS 颜色 → 0–1 浮点 `[r, g, b]`，解析失败退回 `fallback`（默认 `[1, 1, 1]`）。
 */
export function cssColorToRgb01(
  css: string,
  host?: Element | null,
  fallback: [number, number, number] = [1, 1, 1],
): [number, number, number] {
  return cssColorToRgb01OrNull(css, host) ?? fallback;
}

/**
 * 任意 CSS 颜色 → 0–255 整型 `[r, g, b]`，解析失败退回 `fallback`（默认 `[255, 255, 255]`）。
 */
export function cssColorToRgb255(
  css: string,
  host?: Element | null,
  fallback: [number, number, number] = [255, 255, 255],
): [number, number, number] {
  return cssColorToRgb255OrNull(css, host) ?? fallback;
}
