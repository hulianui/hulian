import type { CSSProperties, ReactNode } from "react";

/**
 * 全部 54 种视觉类型（100% 对齐 diagram-design v2.6）。
 */
export type DiagramType =
  // 1. 有向图 / 分区正交路由内核（17）
  | "architecture"
  | "architecture-delta"
  | "it-current-state"
  | "deployment"
  | "high-level"
  | "data-flow"
  | "dp-integration"
  | "medallion"
  | "flowchart"
  | "state-machine"
  | "swimlane"
  | "process"
  | "procedure-chart"
  | "event-modeling"
  | "dependency-graph"
  | "schedule-network"
  | "sbgn"
  // 2. 层级 / 实体建模内核（8）
  | "tree"
  | "org-chart"
  | "nested"
  | "layer-stack"
  | "er"
  | "database-schema"
  | "uml-class"
  | "git-graph"
  // 3. 矩阵 / 体验 / 业务蓝图内核（7）
  | "quadrant"
  | "wardley-map"
  | "user-journey"
  | "service-blueprint"
  | "story-map"
  | "dp-security-matrix"
  | "requirement-traceability"
  // 4. 统计 / 特殊几何图内核（14）
  | "bar"
  | "line"
  | "radar"
  | "waterfall"
  | "scatter"
  | "polar"
  | "unit-grid"
  | "venn"
  | "loop"
  | "fishbone"
  | "packet-structure"
  | "heatmap"
  | "treemap"
  | "pyramid"
  // 5. 时序 / 流程 / 排期内核（6）
  | "sequence"
  | "gantt"
  | "sankey"
  | "kanban"
  | "timeline"
  | "steps"
  // 6. 轴测投影内核（2）
  | "exploded-axonometric"
  | "axonometric-plan";

/**
 * 全部 9 种语义行为模式（Semantic Patterns）。
 */
export type SemanticPattern =
  | "fan-in-queue"
  | "stage-framework"
  | "unstructured-to-artifact"
  | "paired-policy-traces"
  | "secure-paved-road"
  | "governance-catalog"
  | "compensating-security-layers"
  | "traceable-block-decomposition"
  | "lifecycle-phase-map";

/**
 * 皮肤：
 * - `editorial`（默认）：绑定 `@hulianui/tokens` CSS 变量，随 `[data-theme]` 零闪烁切明暗与运行时换肤
 * - `light`：固定浅色编辑风回退色板
 * - `dark`：固定深色编辑风回退色板
 * - `terminal`：终端窗口 CLI 风格（深黑底 + 橙红单一强调色）
 */
export type DiagramSkin = "editorial" | "light" | "dark" | "terminal";

/**
 * 画布质感变体：
 * - `clean`：干净纸面（默认）
 * - `dots`：点阵纸纹理
 * - `sketchy`：手绘轻抖动 SVG 滤镜
 */
export type DiagramVariant = "clean" | "dots" | "sketchy";

/** 可选演进动效模式（遵守 prefers-reduced-motion，无 JS 时静帧完整）。 */
export type DiagramMotion = "none" | "reveal" | "step" | "loop";

/** 尺寸预设（对齐 output-spec.md）。 */
export type DiagramSizePreset =
  | "doc-inline"
  | "doc-wide"
  | "slide-16x9"
  | "slide-4x3"
  | "social-og"
  | "social-square"
  | "print-a4-landscape"
  | "print-a3-landscape"
  | "print-letter-landscape"
  | "fit";

/** 节点语义角色（对应 style-guide.md Node type -> treatment）。 */
export type NodeTreatment =
  | "default"
  | "focal"
  | "backend"
  | "store"
  | "external"
  | "input"
  | "optional"
  | "security"
  | "success"
  | "warning"
  | "danger";

/** 连线语义色与线型。 */
export type ConnectorTone = "default" | "accent" | "link" | "danger" | "success";

export interface DiagramLegendItem {
  label: string;
  tone?: NodeTreatment | ConnectorTone;
  dashed?: boolean;
  shape?: "box" | "line" | "dot";
}

export interface DiagramCalloutItem {
  /** 相对 viewBox 的坐标（若省略则自动贴在图底/右上空闲区）。 */
  x?: number;
  y?: number;
  text: string;
  targetX?: number;
  targetY?: number;
}

export interface DiagramSummaryCard {
  label: string;
  title: string;
  description: string;
  accent?: boolean;
}

export interface DiagramCommonProps {
  /** 稳定 slug，用于生成唯一 `<slug>-title` / `<slug>-desc` 无障碍 ID。 */
  slug?: string;
  /** 图表主标题（显示在顶部并写入 SVG `<title>`）。 */
  title: string;
  /** 可选眉标（默认显示类型名）。 */
  eyebrow?: string;
  /** 一句话内容摘要，写入 SVG `<desc>`（给读屏与可访问性检查）。 */
  description?: string;
  /** 皮肤，默认 `editorial`（跟随 @hulianui/tokens 明暗主题）。 */
  skin?: DiagramSkin;
  /** 画布变体，默认 `clean`。 */
  variant?: DiagramVariant;
  /** 动效模式，默认 `none`。 */
  motion?: DiagramMotion;
  /** 受控步进索引（0-based；`null` 表示全量展示）。适合与 `PaperFigure` / `SlideDeck` 联动。 */
  activeStep?: number | null;
  /** 非受控初始步进索引。 */
  defaultActiveStep?: number | null;
  /** 步进索引变化回调。 */
  onActiveStepChange?: (step: number | null) => void;
  /** 需要聚焦高亮的节点 ID 列表（如与 `Paper` 的 `<FigRef>` 或公式术语联动）。 */
  highlightNodes?: readonly string[];
  /** 需要聚焦高亮的连线 ID 或 `"from->to"` 键列表。 */
  highlightEdges?: readonly string[];
  /** 传入 `highlightNodes` / `highlightEdges` 时是否淡化其余非高亮元素，默认 `true`。 */
  dimOthers?: boolean;
  /**
   * 置于 `<Paper>` 内且切换到 `print` 打印/投稿态时，自动切换为 `light` 纸面皮肤并隐藏步进工具栏。
   * @default true
   */
  adaptPaperPrint?: boolean;
  /** 尺寸预设，默认 `fit`。 */
  sizePreset?: DiagramSizePreset;
  /** 可选语义行为模式标注。 */
  semanticPattern?: SemanticPattern;
  /** 是否显示底部图例。 */
  legend?: DiagramLegendItem[];
  /** 可选编辑风斜体批注（最多建议 2 条）。 */
  callouts?: DiagramCalloutItem[];
  /** 可选底部非等宽摘要卡片（1.1fr / 1fr / 0.9fr）。 */
  summaryCards?: DiagramSummaryCard[];
  /** 是否显示顶栏标题区（嵌入卡片时可设为 false，但 SVG `<title>` 仍保留）。 */
  showHeader?: boolean;
  /** 可选固定 viewBox 宽度（自动 4px 对齐）。 */
  width?: number;
  /** 可选固定 viewBox 高度（自动 4px 对齐）。 */
  height?: number;
  /** 额外操作槽（如自定义导出按钮）。 */
  actions?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface SizePresetSpec {
  width: number;
  height: number;
  label: string;
}

export const SIZE_PRESETS: Record<Exclude<DiagramSizePreset, "fit">, SizePresetSpec> = {
  "doc-inline": { width: 960, height: 560, label: "Document Inline" },
  "doc-wide": { width: 1120, height: 640, label: "Document Wide" },
  "slide-16x9": { width: 1280, height: 720, label: "Slide 16:9" },
  "slide-4x3": { width: 1024, height: 768, label: "Slide 4:3" },
  "social-og": { width: 1200, height: 632, label: "Social OG" },
  "social-square": { width: 1080, height: 1080, label: "Social Square" },
  "print-a4-landscape": { width: 1120, height: 792, label: "Print A4 Landscape" },
  "print-a3-landscape": { width: 1584, height: 1120, label: "Print A3 Landscape" },
  "print-letter-landscape": { width: 1056, height: 816, label: "Print Letter Landscape" },
};
