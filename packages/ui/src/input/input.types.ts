import type { InputHTMLAttributes, ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import type { inputShellVariants } from "./input";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix" | "value">,
    VariantProps<typeof inputShellVariants> {
  /**
   * 受控值。除原生类型外还收 `null`，按空串渲染（#220）。
   *
   * `useForm` 的 `register().value` 把「显式清空」的 `null` 原样给出来（塌成 `""` 会让
   * `form.values` 与 binding 两处口径对不上），而原生 `<input value={null}>` 会被 React
   * 判成非受控并打告警——所以由本组件收口。`undefined` 仍是「非受控」，不受影响。
   */
  value?: InputHTMLAttributes<HTMLInputElement>["value"] | null;
  /** 独立使用时标红；在 hulian Field 内由 Field.Root invalid 自动驱动，无需重复传。 */
  invalid?: boolean;
  /** `type="password"` 时在输入框右侧内建显隐明文切换按钮，带无障碍 `aria-label`（#438）。@default false */
  passwordToggle?: boolean;
  /** 是否在非空时显示一键清空按钮（#491）。@default false */
  clearable?: boolean;
  /** 点击一键清空按钮时触发（#491）。 */
  onClear?: () => void;
  /** 显示字符计数；传函数可自定义渲染格式（#491）。 */
  showCount?: boolean | ((info: { count: number; maxLength?: number }) => ReactNode);
  prefix?: ReactNode;
  suffix?: ReactNode;
}
