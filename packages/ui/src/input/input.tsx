"use client";
import { Input as BaseInput } from "@base-ui/react/input";
import { cva } from "class-variance-authority";
import { forwardRef, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useComponentLocale } from "../config/locale-context";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/merge-refs";
import type { InputProps } from "./input.types";

// 外壳承载视觉：border/bg/圆角/focus-ring/invalid/disabled。内层 Base Input 透明。
// invalid 两条驱动路统一在 has-[[data-invalid]]：
//   · Field 内 → Field.Root invalid 让控件得 data-invalid
//   · 独立 → 下面把 invalid 翻译成 data-invalid 落到内层 input
export const inputShellVariants = cva(
  [
    "inline-flex w-full items-center gap-2 text-foreground transition-colors",
    "has-[:disabled]:opacity-[var(--hl-opacity-disabled,0.5)] has-[:disabled]:pointer-events-none",
  ],
  {
    variants: {
      // cell = 表格单元格里的就地编辑器：单元格本身就是输入框，密集成片地铺。
      // default 那身外壳（边框 + 底色 + 固定行高 + 焦点环）在这种场合是「盒子套盒子」，
      // 一屏几十个框；而 focus ring 有 2px 环 + 2px offset，会溢出单元格顶到相邻格（#149）。
      //
      // 焦点指示改用「浅底 + 内嵌下划线」：
      //   · 内嵌（inset box-shadow）而不是 border-b，因为 border 会占 2px 高度 —— 单元格
      //     无内距时那 2px 直接推动整行，聚焦一下表格抖一下；inset 画在盒内，零布局位移。
      //   · 只靠浅底不够：bg-primary-subtle 与 surface 的对比达不到焦点指示要求的 3:1，
      //     下划线取实心 primary 才是那条可达标的线。两者一起给「在编辑」的语义 + 可达性。
      variant: {
        default: [
          "rounded-[var(--hl-radius-control,var(--radius))] border border-border bg-surface",
          "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-bg",
          "has-[[data-invalid]]:border-danger has-[[data-invalid]]:focus-within:ring-danger",
        ],
        cell: [
          "rounded-sm border-0 bg-transparent p-0",
          "focus-within:bg-primary-subtle focus-within:shadow-[inset_0_-2px_0_0_var(--color-primary)]",
          "has-[[data-invalid]]:shadow-[inset_0_-2px_0_0_var(--color-danger)]",
        ],
      },
      // 只管字号：高度与内距是 default 外壳的事，cell 没有外壳也就没有这两样，
      // 所以它们下沉到 compoundVariants，否则 cell 会继承一个 h-10 把行撑起来。
      size: {
        // xs = 存量密集数据表的行内编辑器（一屏 20+ 行）：28px 高 / 12px 字。
        // 与 cell 是两回事 —— cell 是「无边框、像单元格」，xs 仍然有边框，
        // 因为在这类表里用户正是靠边框判断哪些格子可编辑（#187）。
        xs: "text-xs",
        sm: "text-sm",
        md: "text-sm",
        lg: "text-base",
      },
    },
    compoundVariants: [
      { variant: "default", size: "xs", class: "h-[var(--hl-control-h-xs,1.75rem)] px-2" },
      { variant: "default", size: "sm", class: "h-[var(--hl-control-h-sm,2rem)] px-2.5" },
      { variant: "default", size: "md", class: "h-[var(--hl-control-h-md,2.5rem)] px-3" },
      { variant: "default", size: "lg", class: "h-[var(--hl-control-h-lg,3rem)] px-3.5" },
    ],
    defaultVariants: { size: "md", variant: "default" },
  },
);

/** 密码显隐切换按钮：仅在 `passwordToggle && type === "password"` 时挂载，避免普通 Input 触发无用的 locale 读取。 */
function PasswordToggleButton({
  visible,
  disabled,
  onToggle,
}: {
  visible: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  const labels = useComponentLocale().input ?? {
    showPassword: "显示密码",
    hidePassword: "隐藏密码",
  };
  return (
    <button
      type="button"
      data-slot="input-password-toggle"
      disabled={disabled}
      aria-label={visible ? labels.hidePassword : labels.showPassword}
      aria-pressed={visible}
      onClick={onToggle}
      className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none"
    >
      {visible ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden="true"
        >
          <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
          <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
          <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
          <path d="m2 2 20 20" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden="true"
        >
          <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  );
}

/** 一键清空按钮：仅在 `canClear` 为真时挂载，避免普通 Input 触发无用的 locale 读取。 */
function ClearButton({ onClear }: { onClear: () => void }) {
  const clearLabel = useComponentLocale().input?.clear ?? "清空";
  return (
    <button
      type="button"
      data-slot="input-clear"
      aria-label={clearLabel}
      onClick={onClear}
      className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5"
        aria-hidden="true"
      >
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    </button>
  );
}

// ref 转发到真正的 <input>（不是外壳 span）：focus()/select()/取 .value、以及 react-hook-form
// 的 register() 都指望拿到原生控件。此前不转发，消费方只能「受控值 + 包一层容器查询 DOM」绕。
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className,
    size,
    variant,
    invalid,
    passwordToggle,
    clearable,
    onClear,
    showCount,
    type,
    prefix,
    suffix,
    value,
    defaultValue,
    onChange,
    ...props
  },
  forwardedRef,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [uncontrolledText, setUncontrolledText] = useState(() =>
    defaultValue != null ? String(defaultValue) : "",
  );
  const isControlled = value !== undefined;
  const currentText = isControlled ? (value == null ? "" : String(value)) : uncontrolledText;
  const canTogglePassword = Boolean(passwordToggle) && type === "password";
  const resolvedType = canTogglePassword ? (passwordVisible ? "text" : "password") : type;
  const canClear =
    Boolean(clearable) && !props.disabled && !props.readOnly && currentText.length > 0;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) setUncontrolledText(e.target.value);
    onChange?.(e);
  };

  const handleClear = () => {
    const el = inputRef.current;
    if (!isControlled) {
      setUncontrolledText("");
      if (el) el.value = "";
    }
    if (el && onChange) {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setter?.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    onClear?.();
    el?.focus();
  };

  const countNode = showCount
    ? typeof showCount === "function"
      ? showCount({ count: currentText.length, maxLength: props.maxLength })
      : props.maxLength != null
        ? `${currentText.length}/${props.maxLength}`
        : `${currentText.length}`
    : null;

  return (
    <span className={cn(inputShellVariants({ size, variant }), className)}>
      {prefix != null && <span className="shrink-0 text-muted-foreground">{prefix}</span>}
      <BaseInput
        ref={mergeRefs(inputRef, forwardedRef)}
        {...props}
        type={resolvedType}
        defaultValue={defaultValue}
        value={value === null ? "" : value}
        onChange={handleChange}
        {...(invalid && { "data-invalid": "", "aria-invalid": true })}
        className="w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
      />
      {canClear && <ClearButton onClear={handleClear} />}
      {countNode != null && (
        <span
          data-slot="input-count"
          className="shrink-0 text-xs tabular-nums text-muted-foreground"
        >
          {countNode}
        </span>
      )}
      {canTogglePassword && (
        <PasswordToggleButton
          visible={passwordVisible}
          disabled={props.disabled}
          onToggle={() => setPasswordVisible((v) => !v)}
        />
      )}
      {suffix != null && <span className="shrink-0 text-muted-foreground">{suffix}</span>}
    </span>
  );
});
