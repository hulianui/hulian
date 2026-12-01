import type { ReactNode } from "react";

/** per-stage 语气色（吃 token），同 Tag 的 tone 语义。 */
export type FunnelTone = "neutral" | "brand" | "success" | "warning" | "danger";

export interface FunnelStage {
  id: string;
  label: ReactNode;
  /** 该阶段的数量；漏斗宽度/高度按 value 比例缩放。 */
  value: number;
  /** 条的语气色，缺省 brand。 */
  tone?: FunnelTone;
}

/** 漏斗条形状：bar 圆角条 / trapezoid 连续梯形（vertical 生效）。 */
export type FunnelShape = "bar" | "trapezoid";

/** 漏斗缩放口径：proportional 按真实 value 比例 / uniform 按层级均匀收窄。 */
export type FunnelScale = "proportional" | "uniform";

/** 转化率基准：previous 相对上一级 / first 相对首层（顶层）。 */
export type FunnelConversionBase = "previous" | "first";

export interface FunnelRenderCtx {
  /** 真实数据比例 = value / max（max=0 时为 0）。 */
  widthRatio: number;
  /** 实际视觉宽度（vertical）/ 高度（horizontal）比例（叠加 `scale` / `minSize` 后）。 */
  displayRatio: number;
  /** 转化率（按 `conversionBase` 计算；首级或基准为 0 时为 null）。 */
  conversion: number | null;
  /** 阶段序号（0 起）。 */
  index: number;
  /** 当前阶段生效的语气色。 */
  tone: FunnelTone;
  /** 当前阶段对应的前景色 Tailwind 类名（与默认分支同源，避免自定义内容与底色失对比）。 */
  fgClassName: string;
}

export interface FunnelProps<S extends FunnelStage = FunnelStage> {
  stages: S[];
  /** 方向：vertical 每级一行按宽度比 / horizontal 每列按高度比。默认 vertical。 */
  orientation?: "vertical" | "horizontal";
  /**
   * 漏斗形状（#415）：`"bar"` 为居中圆角条，`"trapezoid"` 为按上下底宽衔接的连续梯形（vertical 生效）。
   * @default "bar"
   */
  shape?: FunnelShape;
  /**
   * 宽度/高度缩放口径（#415）：`"proportional"` 按真实值比例，`"uniform"` 按层级均匀收窄，
   * 避免指数衰减型漏斗后几层被压成细条。
   * @default "proportional"
   */
  scale?: FunnelScale;
  /**
   * 视觉最小宽度/高度占比下限（`0`–`1`，如 `0.3` 表示不低于 30%），对标 echarts funnel `minSize`（#415）。
   * `"proportional"` 下默认不设百分比下限（保留既有行为）；`"uniform"` 下默认 `0.36`。
   */
  minSize?: number;
  /**
   * 转化率计算口径（#415）：`"previous"` 为相邻级转化率（默认），`"first"` 为相对首层的总转化率。
   * @default "previous"
   */
  conversionBase?: FunnelConversionBase;
  /** 是否显示级间转化率徽标，默认 true。 */
  showConversion?: boolean;
  /** 图表无障碍名称，默认“漏斗图”。 */
  ariaLabel?: string;
  /** 级间转化率前缀，默认“转化”。 */
  conversionLabel?: string;
  /** 自定义阶段内容（替换默认 label + value）。 */
  renderStage?: (stage: S, ctx: FunnelRenderCtx) => ReactNode;
  /** 点击某一级回调。 */
  onStageClick?: (stage: S) => void;
  className?: string;
}
