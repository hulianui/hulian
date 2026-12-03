"use client";
import {
  cloneElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { cn } from "../lib/cn";
import {
  animatePillFlip,
  pressableClass,
  resolveVisualRect,
  type PillInputSource,
  type PillRect,
} from "../motion";
import type { SegmentedIndicator, SegmentedProps, SegmentedTone } from "./segmented.types";

// 尺寸：root 高度 + 段内边距。
const sizeClasses: Record<"sm" | "md", { root: string; item: string }> = {
  sm: { root: "h-[var(--hl-control-h-sm,2rem)] text-sm", item: "px-2.5" },
  md: { root: "h-[var(--hl-control-h-md,2.5rem)] text-sm", item: "px-3.5" },
};

/**
 * 选中段的文字色。默认 brand，与 TabsList 的默认档一致（两件组件同一套视觉，选中色不能分叉）。
 * `neutral` 那格就是加 tone 之前写死的那一个类，位置也没挪 —— 要旧观感传 tone="neutral"，class 逐字不变。
 * 滑块不参与：白药丸 + 语义字是 Tabs solid 定下的形态，两件组件必须一致（#316）。
 * 未选中段不受 tone 影响（tone 只回答"选中意味着什么"）。
 */
const selectedTextByTone: Record<SegmentedTone, string> = {
  neutral: "text-foreground",
  brand: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

/** `indicator="dot"` 模式下前置 6px 指示圆点的底色（与 TabsList 同源，#434）。 */
const dotBgByTone: Record<SegmentedTone, string> = {
  neutral: "bg-foreground",
  brand: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

// SSR/jsdom 安全：浏览器用 layout effect 测量（避闪），服务端降级为普通 effect（不执行）。
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// 自研分段控制器：WAI-ARIA radiogroup 语义（互斥单选 + 方向键漫游 + roving tabindex）。
// 动画指示器复用 Tabs 的 active-tab CSS 变量滑块技法：测好选中段的 left/width，经纯 CSS
// transition 平滑滑动（时长/曲线复用 motion token CSS 镜像，零 motion 运行时）。
// Base UI 无 Segmented 原语，故自研；radio 引擎/键盘也手写（区别于 Tabs 薄包 Base UI）。
export function Segmented({
  items,
  value,
  defaultValue,
  onValueChange,
  disabled,
  size = "md",
  tone = "brand",
  shape = "rounded",
  indicator: indicatorMode = "text",
  equalWidth = true,
  className,
  "aria-label": ariaLabel,
  ...rest
}: SegmentedProps) {
  const isDot = (indicatorMode as SegmentedIndicator) === "dot";
  // 链接模式：任一段给了 render（通常是 <a href>）就整组按「一组链接」处理 —— 切语言、切版本这类
  // 选中项 = 当前页面的导航。语义从 radiogroup 换成 group + aria-current="page"：方向键漫游与
  // roving tabindex 是单选控件的约定，放在链接上反而让 Tab 跳不到其余几项。
  const linkMode = items.some((i) => i.render != null);
  const pill = shape === "pill";
  // 药丸形：轨道、滑块、段三层都全圆；圆角档里滑块比轨道小一圈（内缩 4px），全圆时同样全圆即可。
  const trackRadius = pill ? "rounded-full" : "rounded-[var(--hl-radius-control,var(--radius))]";
  const innerRadius = pill
    ? "rounded-full"
    : "rounded-[calc(var(--hl-radius-control,var(--radius))-0.25rem)]";
  const firstEnabled = items.find((i) => !i.disabled)?.value;
  const [internal, setInternal] = useState<string | undefined>(defaultValue ?? firstEnabled);
  const selected = value ?? internal;
  const selectedIndex = Math.max(
    0,
    items.findIndex((i) => i.value === selected),
  );

  const itemCount = items.length;

  const rootRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<(HTMLElement | null)[]>([]);
  const prevRectRef = useRef<PillRect | null>(null);
  const animRef = useRef<Animation | null>(null);
  const prevSelectedRef = useRef<string | undefined>(selected);
  const selectedChangedRef = useRef(false);
  const inputSourceRef = useRef<PillInputSource>("pointer");
  const [indicator, setIndicator] = useState<PillRect | null>(null);

  if (selected !== prevSelectedRef.current) {
    prevSelectedRef.current = selected;
    selectedChangedRef.current = true;
  }

  // 测量选中段几何 → 驱动滑块。jsdom 下 offsetWidth=0 → indicator.width 守卫使其不渲染。
  const measure = useCallback(() => {
    const el = btnRefs.current[selectedIndex];
    if (el) {
      setIndicator({
        left: el.offsetLeft,
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
      });
    }
  }, [selectedIndex]);

  useIsoLayoutEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    if (rootRef.current) ro.observe(rootRef.current);
    // 只观察 root 兜不住「段数变了」：Field 竖排是 `flex flex-col`，align-items 默认 stretch，
    // 会把 inline-flex 的 root 拉满整列宽 —— 加/删段时 root 宽度恒定，RO 一次都不响；而段是
    // `min-w-0 flex-1` 均分列宽，宽度恰恰随段数变。唯一的失效通道对不上唯一发生变化的量
    // （#297），所以**被测量的那个盒子**（选中段自身）也要观察。
    const selectedBtn = btnRefs.current[selectedIndex];
    if (selectedBtn) ro.observe(selectedBtn);
    return () => ro.disconnect();
    // itemCount / indicator / equalWidth 进依赖：段数或宽模型变化会影响选中段的 DOM 宽度，
    // 必须重新测量并把 RO 挪到新的那颗上。少了它，「点已经选中的那一段」不会让 selectedIndex
    // 变化，于是永远等不到重测。
  }, [measure, selectedIndex, itemCount, indicatorMode, equalWidth]);

  // 纯 transform FLIP 过渡：只在选中项真正变化时触发，ResizeObserver 仅静默同步基准矩形（静态豁免）。
  useIsoLayoutEffect(() => {
    if (!indicator || indicator.width <= 0 || indicator.height <= 0) return;
    const el = indicatorRef.current;
    if (!selectedChangedRef.current || !prevRectRef.current || !el) {
      prevRectRef.current = indicator;
      selectedChangedRef.current = false;
      return;
    }

    const fromRect = resolveVisualRect(el, prevRectRef.current, animRef.current);
    prevRectRef.current = indicator;
    selectedChangedRef.current = false;

    animRef.current = animatePillFlip(el, fromRect, indicator, {
      axis: "horizontal",
      compressCrossAxis: true,
      inputSource: inputSourceRef.current,
      prevAnimation: animRef.current,
    });
    inputSourceRef.current = "pointer";
  }, [indicator]);

  useEffect(
    () => () => {
      animRef.current?.cancel();
      animRef.current = null;
    },
    [],
  );

  const select = (next: string, source: PillInputSource = "pointer") => {
    inputSourceRef.current = source;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  // 方向键漫游：在未禁用段间循环移动，选中跟随焦点（WAI-ARIA radiogroup 规范）。
  const moveTo = (dir: 1 | -1, from: number) => {
    const n = items.length;
    for (let step = 1; step <= n; step++) {
      const idx = (((from + dir * step) % n) + n) % n;
      if (!items[idx].disabled) {
        select(items[idx].value, "keyboard");
        btnRefs.current[idx]?.focus();
        return;
      }
    }
  };

  const moveToEdge = (toStart: boolean) => {
    const order = items.map((_, i) => (toStart ? i : items.length - 1 - i));
    for (const idx of order) {
      if (!items[idx].disabled) {
        select(items[idx].value, "keyboard");
        btnRefs.current[idx]?.focus();
        return;
      }
    }
  };

  const onKeyDown = (e: KeyboardEvent, idx: number) => {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        moveTo(1, idx);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        moveTo(-1, idx);
        break;
      case "Home":
        e.preventDefault();
        moveToEdge(true);
        break;
      case "End":
        e.preventDefault();
        moveToEdge(false);
        break;
    }
  };

  // 静止几何直接落位（不给 width 加 CSS transition，消除重排），切项形变交由 WAAPI transform 驱动。
  const indicatorStyle: CSSProperties = indicator
    ? {
        left: indicator.left,
        width: indicator.width,
      }
    : {};

  return (
    <div
      {...rest}
      ref={rootRef}
      role={linkMode ? "group" : "radiogroup"}
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={cn(
        // bg-track：与 Tabs solid 同一个凹槽轨道语义，滑块用 bg-surface 浮在其上（#152）。
        // 等宽靠 grid 而不是 flex-1：flex-1(basis 0) 下 inline-flex 的宽度 = 各段内容宽之和，再被**平均**
        // 分给每段 —— 短段分多了、长段（文字 + 段内 Tag）分少了，内容居中溢出把两侧内边距都吃掉，
        // 徽标贴着段边。minmax(0,1fr) 在内容定宽时每列取「最宽那段」的内容宽，所有段等宽且都装得下；
        // 容器被压窄（w-full / 窄屏）时下限 0 又允许各段等分收缩出省略号（#114 的修复不退化）。
        // equalWidth=false 时切回 inline-flex 按内容自适应宽（#434，如窄屏「到店 / 外卖送」同行搜索框）。
        equalWidth
          ? "relative inline-grid grid-flow-col auto-cols-[minmax(0,1fr)] items-center gap-1 bg-track p-1 text-foreground"
          : "relative inline-flex items-center gap-1 bg-track p-1 text-foreground",
        trackRadius,
        sizeClasses[size].root,
        disabled && "pointer-events-none opacity-50",
        className,
      )}
    >
      {/* 滑块：静止落位在选中段几何处，切项由 WAAPI FLIP 驱动前缘先走 + 伸展 + 15% 高度压缩。
          未测量(width=0)时不渲染，避免初始闪一个 0 宽方块。 */}
      {indicator && indicator.width > 0 && (
        <span
          ref={indicatorRef}
          aria-hidden
          className={cn(
            "pointer-events-none absolute bottom-1 left-0 top-1 bg-surface shadow-sm",
            innerRadius,
          )}
          style={indicatorStyle}
        />
      )}
      {items.map((item, idx) => {
        const isSelected = item.value === selected;
        const itemClass = cn(
          // pressableClass 平替 transition-colors 并补按下缩放：滑块（下方 absolute 层）不受影响，
          // 只有当前项的文字/图标轻微内缩，形成"按到了"的即时反馈。
          // min-w-0 + truncate 缺一不可：flex item 默认 min-width:auto，配上 whitespace-nowrap
          // 后完全不可压缩，于是 root 的实际宽度被撑到「所有段文字之和」，flex-1 形同虚设，
          // 装不下的部分被上游容器裁掉——**选项存在但不可见也不可点**（#114）。
          // 补上之后段会等分压缩、文字变省略号，任何宽度下每一段都仍然可达。
          `relative z-10 inline-flex h-full min-w-0 items-center justify-center gap-1.5 truncate whitespace-nowrap outline-none ${pressableClass}`,
          !equalWidth && "shrink-0",
          innerRadius,
          sizeClasses[size].item,
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
          // 字重只给选中段：未选中段常规字重，选中态多一道「字重」信号、更好认。各段 flex-1 等宽，
          // 选中切换时字重变化不会挤动布局（Tabs 的段按内容定宽，故没有跟着改）。
          isDot
            ? isSelected
              ? "font-semibold text-foreground"
              : "font-normal text-muted-foreground hover:text-foreground"
            : isSelected
              ? cn(
                  "font-medium",
                  selectedTextByTone[tone],
                  // 在 AccentScope 内主色已由 --hl-accent-hue 统一驱动过渡：
                  // 1) 不再叠加 150ms color/background-color 过渡；
                  // 2) Chromium 对继承属性 color: var(--color-primary) 在 hue 过渡首帧会偶发回退到祖先
                  //    text-foreground（暗色下即闪白）；纯文字选中段改走非继承的 background-color +
                  //    bg-clip-text（与 Brand maskSrc 直写 backgroundColor 同源），避免变色闪白。
                  tone === "brand" &&
                    "[[data-accent-scope]_&]:transition-[scale,border-color,box-shadow,filter,opacity]",
                  tone === "brand" &&
                    typeof item.label === "string" &&
                    "[[data-accent-scope]_&]:bg-primary [[data-accent-scope]_&]:bg-clip-text [[data-accent-scope]_&]:text-transparent",
                )
              : "font-normal hover:text-foreground",
          "disabled:pointer-events-none disabled:opacity-[var(--hl-opacity-disabled,0.5)]",
        );
        const dot =
          isDot && isSelected ? (
            <span
              aria-hidden
              data-slot="segmented-dot"
              className={cn("size-1.5 shrink-0 rounded-full", dotBgByTone[tone])}
            />
          ) : null;
        const content = dot ? (
          <>
            {dot}
            {item.label}
          </>
        ) : (
          item.label
        );
        const setRef = (el: HTMLElement | null) => {
          btnRefs.current[idx] = el;
        };

        if (item.render) {
          const own = item.render.props as {
            className?: string;
            onClick?: (e: MouseEvent<HTMLElement>) => void;
          };
          return cloneElement(
            item.render,
            {
              key: item.value,
              ref: setRef,
              "aria-current": isSelected ? "page" : undefined,
              "aria-label": item.ariaLabel,
              "aria-disabled": disabled || item.disabled || undefined,
              className: cn(
                itemClass,
                (disabled || item.disabled) &&
                  "pointer-events-none opacity-[var(--hl-opacity-disabled,0.5)]",
                own.className,
              ),
              onClick: (e: MouseEvent<HTMLElement>) => {
                own.onClick?.(e);
                select(item.value);
              },
            } as Record<string, unknown>,
            content,
          );
        }

        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={item.ariaLabel ?? (typeof item.label === "string" ? undefined : item.value)}
            ref={setRef}
            disabled={disabled || item.disabled}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => select(item.value)}
            onKeyDown={(e) => onKeyDown(e, idx)}
            className={itemClass}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
