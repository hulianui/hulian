"use client";
import { memo, useState } from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
import { Calendar as CalendarIcon, X } from "../_icons";
import { Calendar } from "../calendar";
import {
  PICKER_PLACEHOLDER,
  formatValue,
  parseValue,
  resolveWeekStartsOn,
} from "../calendar/calendar-core";
import { cn } from "../lib/cn";
import { useComponentLocale } from "../config/locale-context";
import { overlayTransitions, usePopupContinuity } from "../motion";
import type { DatePickerProps } from "./date-picker.types";

// 零依赖单日期选择器：触发器 + Base UI Popover + 常驻面板组件 <Calendar>。
// 面板本身（三层下钻、禁用判定、今天快捷）全在 Calendar 里，这里只管
// 「显示什么、什么时候开合、怎么清空」—— 与 DateRangePicker 同源（共用 lib/date）。

// 触发器刻度与 Input 外壳逐字一致（32/40/48）：日期选择器几乎总是和 Input/Select 并排落在
// 同一行表单里，任何自创档位都会当场露出高度差。min-w 是本组件的内容宽度，不随档位变。
const triggerVariants = cva(
  [
    "inline-flex min-w-[10rem] items-center gap-2 rounded-[var(--hl-radius-control,var(--radius))] border border-border bg-bg text-foreground outline-none transition-colors",
    "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30",
    "disabled:cursor-not-allowed disabled:opacity-[var(--hl-opacity-disabled,0.5)]",
  ],
  {
    variants: {
      size: { sm: "h-[var(--hl-control-h-sm,2rem)] px-2.5 text-sm", md: "h-[var(--hl-control-h-md,2.5rem)] px-3 text-sm", lg: "h-[var(--hl-control-h-lg,3rem)] px-3.5 text-base" },
    },
    defaultVariants: { size: "md" },
  },
);

const triggerIconVariants = cva("shrink-0 text-muted-foreground", {
  variants: { size: { sm: "size-3.5", md: "size-4", lg: "size-5" } },
  defaultVariants: { size: "md" },
});

function DatePickerImpl({
  value: valueProp,
  defaultValue,
  onValueChange,
  picker = "date",
  weekStartsOn: weekStartsOnProp,
  size = "md",
  minDate,
  maxDate,
  disabledDate,
  placeholder,
  displayFormat,
  clearable = true,
  showToday = true,
  disabled,
  readOnly,
  "aria-label": ariaLabel,
  className,
  ...rest
}: DatePickerProps) {
  const labels = {
    clear: "清除",
    ...PICKER_PLACEHOLDER,
    ...useComponentLocale().datePicker,
  };
  const weekStartsOn = resolveWeekStartsOn(picker, weekStartsOnProp);
  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = useState<string | null>(defaultValue ?? null);
  const value = isControlled ? valueProp ?? null : internal;
  const selected = parseValue(value, picker, weekStartsOn);

  const [open, setOpen] = useState(false);
  const { popupRef } = usePopupContinuity();

  function commit(next: string | null) {
    if (!isControlled) setInternal(next);
    onValueChange?.(next);
  }

  function handleOpenChange(next: boolean) {
    if (disabled) return;
    setOpen(next);
  }

  function clearValue(e: React.MouseEvent) {
    e.stopPropagation();
    commit(null);
  }

  const text = selected
    ? displayFormat
      ? selected.format(displayFormat)
      : formatValue(selected, picker, weekStartsOn)
    : "";
  const showClear = clearable && value != null && !disabled && !readOnly;

  return (
    <BasePopover.Root open={open} onOpenChange={handleOpenChange}>
      <div className={cn("relative inline-flex", className)}>
        {/* 触发器过一层 Field.Control（#293）：Field 生成的 id / aria-labelledby /
            aria-describedby / invalid / disabled 由此串上 —— 此前 label 的 htmlFor 指向一个
            不存在的 id，读屏连字段名都念不出来。role="combobox"：aria-required 与 aria-expanded
            在 role=button 上都不受支持，而「从浮层挑一个值填进字段」正是 combobox 模式。 */}
        <BaseField.Control
          render={
            <BasePopover.Trigger
              render={
                <button
                  type="button"
                  {...rest}
                  role="combobox"
                  disabled={disabled}
                  aria-label={ariaLabel}
                  className={cn(triggerVariants({ size }), showClear && "pr-8")}
                >
                  <CalendarIcon className={triggerIconVariants({ size })} aria-hidden />
                  <span className={cn("truncate", !text && "text-muted-foreground")}>
                    {text || placeholder || labels[picker]}
                  </span>
                </button>
              }
            />
          }
        />
        {showClear && (
          <button
            type="button"
            aria-label={labels.clear}
            onClick={clearValue}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground outline-none transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <BasePopover.Portal>
        <BasePopover.Positioner side="bottom" align="start" sideOffset={8} className="z-[var(--hl-z-overlay,50)]">
          <BasePopover.Popup
            ref={popupRef}
            className={cn(
              "rounded-[var(--radius)] border border-hairline bg-surface p-3 text-foreground shadow-xl outline-none",
              "origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            )}
            style={overlayTransitions.popup}
          >
            {/*
              面板每次开合都随 Popup 挂卸，所以 cursor / view 天然回到「对齐当前值」的初态，
              不需要再在 onOpenChange 里手动重置。
              选中即关：Calendar 只在真正提交那一层才回调（下钻不回调），直接关掉是对的。
            */}
            <Calendar
              value={value}
              onValueChange={(next) => {
                commit(next);
                setOpen(false);
              }}
              picker={picker}
              weekStartsOn={weekStartsOnProp}
              minDate={minDate}
              maxDate={maxDate}
              disabledDate={disabledDate}
              showToday={showToday}
              readOnly={readOnly}
            />
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

export const DatePicker = memo(DatePickerImpl);
DatePicker.displayName = "DatePicker";
