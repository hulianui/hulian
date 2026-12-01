import type { ReactNode } from "react";
import type { Grade } from "./score-ring.grade";

export interface ScoreRingProps {
  /** 当前分值。 */
  value: number;
  /** 满分。@default 100 */
  max?: number;
  /** 等级带（不传用默认 A-F）。 */
  grades?: Grade[];
  /** 直径 px。@default 96 */
  size?: number;
  /** 环宽 px。未传时随 size 等比缩放（size=96 时默认 8）。 */
  thickness?: number;
  /** 环心副标签（如「质量分」）。 */
  label?: ReactNode;
  /** 是否显示等级字。@default true */
  showGrade?: boolean;
  /**
   * 默认数值展示的小数位数（未传 `formatValue` 时生效）。
   * 缺省沿用 `Math.round(value)` 取整。
   */
  decimals?: number;
  /**
   * 默认数值后缀（如 `"%"`、`"/100"`；未传 `formatValue` 时生效）。
   */
  suffix?: ReactNode;
  /**
   * 自定义环心主数值格式化函数；传入时接管中心数值渲染（优先于 `decimals` / `suffix`）。
   */
  formatValue?: (value: number) => ReactNode;
  className?: string;
}
