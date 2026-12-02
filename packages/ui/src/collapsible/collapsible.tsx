"use client";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cn } from "../lib/cn";
import { motionEaseCss, transitionCss } from "../motion";
import type {
  CollapsibleProps,
  CollapsibleTriggerProps,
  CollapsiblePanelProps,
} from "./collapsible.types";

// 根：透明转发 Base UI Collapsible.Root（open/defaultOpen/onOpenChange/disabled）。默认闭合。
export function Collapsible({ className, onOpenChange, ...props }: CollapsibleProps) {
  return (
    <BaseCollapsible.Root
      {...props}
      onOpenChange={onOpenChange ? (open) => onOpenChange(open) : undefined}
      className={cn("w-full", className)}
    />
  );
}

// Trigger（button，data-panel-open 驱动 chevron）。group 让 chevron 读父开合态。
export function CollapsibleTrigger({ className, children, ...props }: CollapsibleTriggerProps) {
  return (
    <BaseCollapsible.Trigger
      {...props}
      className={cn(
        // min-h-11（44px）：Trigger 常配单行短文案，仅靠 py-2.5 只有 40px，低于触控目标推荐值。
        "group flex min-h-11 w-full items-center justify-between gap-3 rounded-[var(--hl-radius-control,var(--radius))] px-3 py-2.5 text-left text-sm font-medium text-foreground outline-none transition-colors",
        "hover:bg-surface-hover",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        "data-[disabled]:opacity-[var(--hl-opacity-disabled,0.5)] data-[disabled]:pointer-events-none",
        className,
      )}
    >
      {children}
      <svg
        data-chevron
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4 shrink-0 text-muted-foreground transition-transform duration-[var(--hl-duration-base,200ms)] motion-reduce:transition-none group-data-[panel-open]:rotate-180"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </BaseCollapsible.Trigger>
  );
}

const panelTransition = {
  transition: `${transitionCss(
    { property: "opacity", duration: "fast" },
    { property: "transform", duration: "base", ease: "drawer" },
  )}, height calc(240ms * var(--hl-motion-transform-factor, 1)) ${motionEaseCss.drawer}`,
};

// Panel 本体零 padding（border-box 下 padding 会撑破塌零）；高度与位移均乘 --hl-motion-transform-factor
// 在 reduced-motion 下归零瞬切（仅保留 150ms 淡入淡出），正常模式按 drawer 曲线平滑展开收起。
export function CollapsiblePanel({ className, children, plain = false, ...props }: CollapsiblePanelProps) {
  return (
    <BaseCollapsible.Panel
      {...props}
      style={panelTransition}
      className={cn(
        "h-[var(--collapsible-panel-height)] overflow-hidden",
        "data-[starting-style]:h-0 data-[starting-style]:-translate-y-1 data-[starting-style]:opacity-0",
        "data-[ending-style]:h-0 data-[ending-style]:-translate-y-1 data-[ending-style]:opacity-0",
        className,
      )}
    >
      {plain ? children : <div className="px-3 pb-3 pt-1 text-sm text-muted-foreground">{children}</div>}
    </BaseCollapsible.Panel>
  );
}
