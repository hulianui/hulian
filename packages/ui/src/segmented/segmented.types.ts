import type { HTMLAttributes, ReactElement, ReactNode } from "react";

export interface SegmentedItem {
  /** 该段的唯一值（也是选中态的标识）。 */
  value: string;
  /** 段内容（文字或图标）。 */
  label: ReactNode;
  /** 无障碍名称：label 为富节点（图标/徽标）时必填，否则降级取 value（英文键，念读不友好）。 */
  ariaLabel?: string;
  /** 单段禁用（整体 disabled 之外的细粒度控制）。 */
  disabled?: boolean;
  /**
   * 把这一段渲染成自定义元素（通常是 `<a href>` 或框架路由件），段内容由 `label` 给。
   * 任一段给了它，整组就按「一组链接」处理：`role="group"`、选中段 `aria-current="page"`、
   * 不做方向键漫游（切语言 / 切版本这类导航用）。元素自己的 `onClick` 照常触发。
   */
  render?: ReactElement;
}

/**
 * 语义档。与 `TabsList` 的 `tone` 同名同取值 —— Segmented 与 solid Tabs 是同一套视觉
 *（同 `bg-track` 凹槽、同 `bg-surface` 滑块），选中色再分叉就会出现「长得一样、选中色不同」
 * 的两件组件（#316）。取值仍是「语义 tone SSOT」（见 `Button` 的 `tone`）的子集。
 */
export type SegmentedTone = "brand" | "success" | "warning" | "danger" | "neutral";

/**
 * 选中指示模式（#434，与 `TabsList` 的 `indicator` 同源）：
 * - `text`：选中文字吃 `tone` 语义色（默认，存量行为不变）；
 * - `dot`：选中文字保持 `text-foreground font-semibold` 高对比，前置一颗 6px `tone` 强调圆点，
 *   未选中项降级为 `text-muted-foreground`。
 */
export type SegmentedIndicator = "text" | "dot";

/**
 * 继承根节点原生属性（`id` / `data-*` / `aria-*` / `onFocus` / `onBlur` …）。
 * 表单受控件必须能接 react-hook-form 的 `Controller` —— 尤其 `field.onBlur` 传不进去时
 * `touchedFields` 永不更新、`mode: "onBlur"` 的表单静默失效（#157）。
 */
export interface SegmentedProps extends HTMLAttributes<HTMLDivElement> {
  /** 段定义数组。 */
  items: SegmentedItem[];
  /** 受控选中值。 */
  value?: string;
  /** 非受控初始选中值（缺省取首个未禁用段）。 */
  defaultValue?: string;
  /** 瑚琏收敛签名（单值，radio 语义互斥）。 */
  onValueChange?: (value: string) => void;
  /** 整体禁用。 */
  disabled?: boolean;
  size?: "sm" | "md";
  /**
   * 选中段的语义色档。@default "brand"
   *
   * 只染选中段的文字，滑块保持 `bg-surface` 白药丸（同 Tabs solid：白药丸 + 语义字）。
   * 默认 `brand`（选中段吃品牌色），与 `TabsList` 的默认档一致。
   * `neutral` = 加 tone 之前的渲染（选中段 `text-foreground`），要旧观感的调用点显式传它。
   */
  tone?: SegmentedTone;
  /** `rounded` 与控件同档圆角；`pill` 轨道、滑块、段都全圆（顶栏 / 营销页）。@default "rounded" */
  shape?: "rounded" | "pill";
  /**
   * 选中指示模式（#434，与 `TabsList` 视觉同源）。
   * - `text`：选中段文字吃 `tone` 语义色（默认）；
   * - `dot`：选中段文字保持 `text-foreground font-semibold`，前置一颗 6px `tone` 强调圆点，
   *   未选中段降级为 `text-muted-foreground`。
   * @default "text"
   */
  indicator?: SegmentedIndicator;
  /**
   * 各段是否强制等宽平分。
   * 默认 `true`（等宽 grid，与既有行为一致）；设为 `false` 按各段内容自适应宽度，
   * 适合字数不等且与搜索框同行的窄屏场景（如「到店 / 外卖送」，#434）。
   * @default true
   */
  equalWidth?: boolean;
  className?: string;
  "aria-label"?: string;
}
