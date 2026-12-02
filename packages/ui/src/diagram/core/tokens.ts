import type { ConnectorTone, DiagramSkin, NodeTreatment } from "../types";

export interface DiagramThemeTokens {
  paper: string;
  paper2: string;
  surface: string;
  ink: string;
  inkStrong: string;
  muted: string;
  soft: string;
  rule: string;
  ruleSolid: string;
  accent: string;
  accentTint: string;
  accentBorder: string;
  link: string;
  linkTint: string;
  success: string;
  successTint: string;
  warning: string;
  warningTint: string;
  danger: string;
  dangerTint: string;
  series: readonly [string, string, string, string, string, string];
  fontSans: string;
  fontSerif: string;
  fontMono: string;
  dotColor: string;
}

/**
 * 默认皮肤：直接消费 `@hulianui/tokens` 的 OKLCH 语义 CSS 变量。
 * 每个 var() 都带高对比度回退值，确保独立使用时同样呈现 editorial 视觉效果。
 */
export const EDITORIAL_TOKENS: DiagramThemeTokens = {
  paper: "var(--color-bg, #f5f5f5)",
  paper2: "var(--color-subtle, #ececec)",
  surface: "var(--color-surface, #ffffff)",
  ink: "var(--color-foreground, #2d3142)",
  inkStrong: "var(--color-primary-foreground, #ffffff)",
  muted: "var(--color-muted-foreground, #4f5d75)",
  soft: "var(--color-muted-foreground, #5a6580)",
  rule: "var(--color-border, #d8dce3)",
  ruleSolid: "var(--color-border, #bfc0c0)",
  accent: "var(--color-primary, #bf4520)",
  accentTint: "var(--color-primary-subtle, rgba(191, 69, 32, 0.08))",
  accentBorder: "var(--color-primary-border, rgba(191, 69, 32, 0.45))",
  link: "var(--color-info, #2e5aa8)",
  linkTint: "var(--color-info-subtle, rgba(46, 90, 168, 0.08))",
  success: "var(--color-success, #1f7a4c)",
  successTint: "var(--color-success-subtle, rgba(31, 122, 76, 0.09))",
  warning: "var(--color-warning, #9a6000)",
  warningTint: "var(--color-warning-subtle, rgba(154, 96, 0, 0.09))",
  danger: "var(--color-danger, #c4322a)",
  dangerTint: "var(--color-danger-subtle, rgba(196, 50, 42, 0.09))",
  series: [
    "var(--color-chart-1, #7c8f6f)",
    "var(--color-chart-2, #5e7a9b)",
    "var(--color-chart-3, #b8915a)",
    "var(--color-chart-4, #9c6b50)",
    "var(--color-chart-5, #6e6479)",
    "var(--color-chart-6, #4b828e)",
  ],
  fontSans:
    'var(--hl-font-sans, "Geist", "PingFang SC", "Noto Sans SC", system-ui, sans-serif)',
  fontSerif:
    'var(--hl-font-serif, "Instrument Serif", "Noto Serif", Georgia, serif)',
  fontMono:
    'var(--hl-font-mono, "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace)',
  dotColor: "color-mix(in oklab, var(--color-muted-foreground, #4f5d75) 38%, transparent)",
};

export const LIGHT_TOKENS: DiagramThemeTokens = {
  paper: "#f5f5f5",
  paper2: "#ececec",
  surface: "#ffffff",
  ink: "#2d3142",
  inkStrong: "#111111",
  muted: "#4f5d75",
  soft: "#5a6580",
  rule: "rgba(45, 49, 66, 0.14)",
  ruleSolid: "#bfc0c0",
  accent: "#bf4520",
  accentTint: "rgba(191, 69, 32, 0.08)",
  accentBorder: "rgba(191, 69, 32, 0.45)",
  link: "#2e5aa8",
  linkTint: "rgba(46, 90, 168, 0.08)",
  success: "#1f7a4c",
  successTint: "rgba(31, 122, 76, 0.08)",
  warning: "#9a6000",
  warningTint: "rgba(154, 96, 0, 0.08)",
  danger: "#c4322a",
  dangerTint: "rgba(196, 50, 42, 0.08)",
  series: ["#7c8f6f", "#5e7a9b", "#b8915a", "#9c6b50", "#6e6479", "#4b828e"],
  fontSans: '"Geist", "PingFang SC", "Noto Sans SC", system-ui, sans-serif',
  fontSerif: '"Instrument Serif", "Noto Serif", Georgia, serif',
  fontMono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  dotColor: "rgba(45, 49, 66, 0.28)",
};

export const DARK_TOKENS: DiagramThemeTokens = {
  paper: "#2d3142",
  paper2: "#393e53",
  surface: "#33384c",
  ink: "#f5f5f5",
  inkStrong: "#111111",
  muted: "#bfc0c0",
  soft: "#949eb2",
  rule: "rgba(245, 245, 245, 0.14)",
  ruleSolid: "rgba(191, 192, 192, 0.30)",
  accent: "#f08a59",
  accentTint: "rgba(240, 138, 89, 0.12)",
  accentBorder: "rgba(240, 138, 89, 0.55)",
  link: "#739fdf",
  linkTint: "rgba(115, 159, 223, 0.12)",
  success: "#5ec492",
  successTint: "rgba(94, 196, 146, 0.12)",
  warning: "#e6b45c",
  warningTint: "rgba(230, 180, 92, 0.12)",
  danger: "#f27872",
  dangerTint: "rgba(242, 120, 114, 0.12)",
  series: ["#9caf8f", "#82a0c0", "#d3ad7a", "#b88670", "#8d8298", "#74adb8"],
  fontSans: '"Geist", "PingFang SC", "Noto Sans SC", system-ui, sans-serif',
  fontSerif: '"Instrument Serif", "Noto Serif", Georgia, serif',
  fontMono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  dotColor: "rgba(245, 245, 245, 0.26)",
};

export const TERMINAL_TOKENS: DiagramThemeTokens = {
  paper: "#141414",
  paper2: "#1b1b1b",
  surface: "#181818",
  ink: "#f5f5f5",
  inkStrong: "#111111",
  muted: "#9a9a9a",
  soft: "#767676",
  rule: "#2b2b2b",
  ruleSolid: "#3c3c3c",
  accent: "#ff5a36",
  accentTint: "rgba(255, 90, 54, 0.12)",
  accentBorder: "rgba(255, 90, 54, 0.55)",
  link: "#ff5a36",
  linkTint: "rgba(255, 90, 54, 0.10)",
  success: "#9a9a9a",
  successTint: "rgba(154, 154, 154, 0.10)",
  warning: "#ff5a36",
  warningTint: "rgba(255, 90, 54, 0.12)",
  danger: "#ff5a36",
  dangerTint: "rgba(255, 90, 54, 0.16)",
  series: ["#ff5a36", "#d4d4d4", "#9a9a9a", "#767676", "#b5b5b5", "#5c5c5c"],
  fontSans: '"Geist", "PingFang SC", system-ui, sans-serif',
  fontSerif: '"Instrument Serif", Georgia, serif',
  fontMono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  dotColor: "rgba(245, 245, 245, 0.22)",
};

export function resolveTokens(skin: DiagramSkin = "editorial"): DiagramThemeTokens {
  switch (skin) {
    case "light":
      return LIGHT_TOKENS;
    case "dark":
      return DARK_TOKENS;
    case "terminal":
      return TERMINAL_TOKENS;
    case "editorial":
    default:
      return EDITORIAL_TOKENS;
  }
}

export interface ResolvedNodeTreatment {
  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeDasharray?: string;
  tagColor: string;
}

export function resolveNodeTreatment(
  treatment: NodeTreatment = "default",
  tokens: DiagramThemeTokens,
): ResolvedNodeTreatment {
  switch (treatment) {
    case "focal":
      return {
        fill: tokens.accentTint,
        stroke: tokens.accent,
        strokeWidth: 1.1,
        tagColor: tokens.accent,
      };
    case "backend":
      return {
        fill: tokens.surface,
        stroke: tokens.ink,
        strokeWidth: 1,
        tagColor: tokens.ink,
      };
    case "store":
      return {
        fill: tokens.paper2,
        stroke: tokens.muted,
        strokeWidth: 1,
        tagColor: tokens.muted,
      };
    case "external":
      return {
        fill: tokens.paper2,
        stroke: tokens.soft,
        strokeWidth: 1,
        tagColor: tokens.soft,
      };
    case "input":
      return {
        fill: tokens.surface,
        stroke: tokens.ink,
        strokeWidth: 1,
        tagColor: tokens.ink,
      };
    case "optional":
      return {
        fill: tokens.paper,
        stroke: tokens.muted,
        strokeWidth: 1,
        strokeDasharray: "5,4",
        tagColor: tokens.soft,
      };
    case "security":
      return {
        fill: tokens.warningTint,
        stroke: tokens.warning,
        strokeWidth: 1,
        strokeDasharray: "5,3",
        tagColor: tokens.warning,
      };
    case "success":
      return {
        fill: tokens.successTint,
        stroke: tokens.success,
        strokeWidth: 1,
        tagColor: tokens.success,
      };
    case "warning":
      return {
        fill: tokens.warningTint,
        stroke: tokens.warning,
        strokeWidth: 1,
        tagColor: tokens.warning,
      };
    case "danger":
      return {
        fill: tokens.dangerTint,
        stroke: tokens.danger,
        strokeWidth: 1,
        tagColor: tokens.danger,
      };
    case "default":
    default:
      return {
        fill: tokens.surface,
        stroke: tokens.ruleSolid,
        strokeWidth: 1,
        tagColor: tokens.muted,
      };
  }
}

export function resolveConnectorColor(
  tone: ConnectorTone = "default",
  tokens: DiagramThemeTokens,
): string {
  switch (tone) {
    case "accent":
      return tokens.accent;
    case "link":
      return tokens.link;
    case "danger":
      return tokens.danger;
    case "success":
      return tokens.success;
    case "default":
    default:
      return tokens.muted;
  }
}

export function seriesColor(index: number, tokens: DiagramThemeTokens): string {
  const len = tokens.series.length;
  return tokens.series[((index % len) + len) % len]!;
}

/**
 * 检测字符串是否包含 CJK / Hangul 等宽字形。
 * 遵循 style-guide.md 规则：含 CJK 的标签切换为 12px sans，不用 8px tracked uppercase mono。
 */
export function containsWideScript(text: string): boolean {
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (isWideCodePoint(code)) return true;
  }
  return false;
}

export function isWideCodePoint(code: number): boolean {
  return (
    (code >= 0x1100 && code <= 0x115f) ||
    (code >= 0x2e80 && code <= 0xa4cf) ||
    (code >= 0xac00 && code <= 0xd7a3) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xfe10 && code <= 0xfe6f) ||
    (code >= 0xff00 && code <= 0xff60) ||
    (code >= 0xffe0 && code <= 0xffe6) ||
    (code >= 0x20000 && code <= 0x2fffd)
  );
}

/**
 * 逐字符宽度预算（完全对齐 style-guide.md § Width budget）：
 * - 全角/CJK/Hangul 字符 = 1.0em
 * - 常规 Latin = 0.60em (sans) / 0.62em (mono)
 * - 组合附加符 = 0em
 */
export function estimateTextWidth(
  text: string,
  fontSize: number,
  kind: "sans" | "mono" | "serif" = "sans",
  letterSpacingEm = 0,
): number {
  const narrowAdvance = kind === "mono" ? 0.62 : 0.6;
  let units = 0;
  let count = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    // Combining diacritical marks cost 0
    if ((code >= 0x0300 && code <= 0x036f) || (code >= 0xfe00 && code <= 0xfe0f)) {
      continue;
    }
    units += isWideCodePoint(code) ? 1.0 : narrowAdvance;
    count += 1;
  }
  const tracking = count > 1 ? (count - 1) * letterSpacingEm : 0;
  return (units + tracking) * fontSize;
}

export function truncateLabel(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(1, maxChars - 1))}…`;
}
