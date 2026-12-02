/**
 * 纯浏览器端导出工具：将页面内渲染的 `<svg>` 序列化为独立 SVG 文件或 PNG Blob。
 * 自动把 `var(--color-*)` 计算为当前主题的真实色值，脱离页面后仍 100% 还原当前明暗皮肤。
 */

export interface ExportSvgOptions {
  /** 是否将 CSS 变量解析为当前 computed 颜色，默认 true。 */
  inlineComputedStyles?: boolean;
  /** 可选覆盖背景色。 */
  backgroundColor?: string;
}

export interface ExportPngOptions extends ExportSvgOptions {
  /** 光栅化倍率，默认 2（Retina 清晰度）。 */
  scale?: number;
}

const COLOR_STYLE_PROPS = ["fill", "stroke", "color", "stop-color"] as const;

function resolveCssVarsInClone(source: SVGSVGElement, clone: SVGSVGElement): void {
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return;
  }
  const srcNodes = [source, ...Array.from(source.querySelectorAll("*"))];
  const dstNodes = [clone, ...Array.from(clone.querySelectorAll("*"))];
  const len = Math.min(srcNodes.length, dstNodes.length);

  for (let i = 0; i < len; i++) {
    const srcEl = srcNodes[i]!;
    const dstEl = dstNodes[i]!;
    const computed = window.getComputedStyle(srcEl);
    for (const prop of COLOR_STYLE_PROPS) {
      const attrVal = dstEl.getAttribute(prop);
      if (attrVal && attrVal.includes("var(")) {
        const resolved = computed.getPropertyValue(prop);
        if (resolved && resolved.trim()) {
          dstEl.setAttribute(prop, resolved.trim());
        }
      }
    }
    const fontFamily = dstEl.getAttribute("font-family");
    if (fontFamily && fontFamily.includes("var(")) {
      const resolvedFont = computed.getPropertyValue("font-family");
      if (resolvedFont && resolvedFont.trim()) {
        dstEl.setAttribute("font-family", resolvedFont.trim());
      }
    }
  }
}

/** 将渲染后的 `<svg>` 导出为独立可打开的 SVG XML 字符串。 */
export function exportDiagramToSvgString(
  svg: SVGSVGElement,
  options: ExportSvgOptions = {},
): string {
  const { inlineComputedStyles = true, backgroundColor } = options;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

  if (inlineComputedStyles) {
    resolveCssVarsInClone(svg, clone);
  }

  const vb = svg.getAttribute("viewBox")?.trim().split(/\s+/).map(Number);
  if (vb && vb.length === 4 && Number.isFinite(vb[2]) && Number.isFinite(vb[3])) {
    if (!clone.getAttribute("width")) clone.setAttribute("width", String(vb[2]));
    if (!clone.getAttribute("height")) clone.setAttribute("height", String(vb[3]));
  }

  if (backgroundColor) {
    const bgRect = clone.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "rect");
    bgRect.setAttribute("width", "100%");
    bgRect.setAttribute("height", "100%");
    bgRect.setAttribute("fill", backgroundColor);
    const firstChild = clone.firstChild;
    if (firstChild) {
      clone.insertBefore(bgRect, firstChild);
    } else {
      clone.appendChild(bgRect);
    }
  }

  const serializer = new XMLSerializer();
  return `<?xml version="1.0" encoding="UTF-8"?>\n${serializer.serializeToString(clone)}`;
}

/** 将 `<svg>` 光栅化为 PNG Blob（需浏览器 Canvas 环境）。 */
export async function exportDiagramToPngBlob(
  svg: SVGSVGElement,
  options: ExportPngOptions = {},
): Promise<Blob> {
  const { scale = 2 } = options;
  const svgStr = exportDiagramToSvgString(svg, options);
  const vb = svg.getAttribute("viewBox")?.trim().split(/\s+/).map(Number);
  const width = vb && vb.length === 4 && vb[2] ? vb[2] : svg.clientWidth || 960;
  const height = vb && vb.length === 4 && vb[3] ? vb[3] : svg.clientHeight || 560;

  const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable");
    }
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((out) => {
        if (out) resolve(out);
        else reject(new Error("Failed to encode PNG blob"));
      }, "image/png");
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** 触发浏览器文件下载。 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
