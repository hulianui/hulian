"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { cn } from "../lib/cn";
import {
  animatePillFlip,
  resolveVisualRect,
  type PillInputSource,
  type PillRect,
} from "../motion";
import type { TabBarProps } from "./tab-bar.types";
import { useComponentLocale } from "../config/locale-context";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// 移动端底部导航栏（"use client"·零依赖）：items 驱动，受控/非受控；激活项 text-primary + aria-current=page，
// 角标(badge)/红点(dot) 浮于图标右上；safeArea 吃 env(safe-area-inset-bottom)（自定义属性 + var 引用，桌面退化为 0）。
// 切换时由共享胶囊滑块经 WAAPI FLIP 纯 transform 从旧项伸展滑向新项（高度压缩 15%），落位后柔和淡隐保持静止态不变。
export function TabBar({
  items,
  value,
  defaultValue,
  onChange,
  safeArea = true,
  fixed = true,
  "aria-label": ariaLabel,
  className,
}: TabBarProps) {
  const labels = useComponentLocale().tabBar ?? { navigation: "底部导航" };
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.key);
  const active = value ?? internal;

  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef(new Map<string, HTMLButtonElement>());
  const prevRectRef = useRef<PillRect | null>(null);
  const animRef = useRef<Animation | null>(null);
  const prevActiveRef = useRef<string | undefined>(active);
  const activeChangedRef = useRef(false);
  const inputSourceRef = useRef<PillInputSource>("pointer");
  const [indicator, setIndicator] = useState<PillRect | null>(null);

  if (active !== prevActiveRef.current) {
    prevActiveRef.current = active;
    activeChangedRef.current = true;
  }

  const measure = useCallback(() => {
    const el = active != null ? btnRefs.current.get(active) : undefined;
    if (!el || el.offsetWidth <= 0 || el.offsetHeight <= 0) return;
    const insetX = Math.min(8, Math.floor(el.offsetWidth * 0.12));
    const insetY = Math.min(4, Math.floor(el.offsetHeight * 0.1));
    setIndicator({
      left: el.offsetLeft + insetX,
      top: el.offsetTop + insetY,
      width: Math.max(1, el.offsetWidth - insetX * 2),
      height: Math.max(1, el.offsetHeight - insetY * 2),
    });
  }, [active]);

  useIsoLayoutEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const nav = navRef.current;
    if (!nav) return;
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [measure, items.length]);

  useIsoLayoutEffect(() => {
    if (!indicator || indicator.width <= 0 || indicator.height <= 0) return;
    const el = indicatorRef.current;
    if (!activeChangedRef.current || !prevRectRef.current || !el) {
      prevRectRef.current = indicator;
      activeChangedRef.current = false;
      return;
    }

    const fromRect = resolveVisualRect(el, prevRectRef.current, animRef.current);
    prevRectRef.current = indicator;
    activeChangedRef.current = false;

    animRef.current = animatePillFlip(el, fromRect, indicator, {
      axis: "horizontal",
      compressCrossAxis: true,
      transientFade: true,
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

  const select = (key: string, source: PillInputSource = "pointer") => {
    inputSourceRef.current = source;
    if (value === undefined) setInternal(key);
    onChange?.(key);
  };

  const safeStyle: CSSProperties | undefined = safeArea
    ? ({
        "--hl-safe-bottom": "env(safe-area-inset-bottom, 0px)",
        paddingBottom: "var(--hl-safe-bottom)",
      } as CSSProperties & Record<string, string>)
    : undefined;

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel ?? labels.navigation}
      style={safeStyle}
      className={cn(
        "z-40 flex w-full items-stretch border-t border-border bg-surface",
        fixed ? "fixed inset-x-0 bottom-0" : "relative",
        className,
      )}
    >
      {indicator && indicator.width > 0 && (
        <span
          ref={indicatorRef}
          aria-hidden
          data-slot="tab-bar-indicator"
          className="pointer-events-none absolute rounded-full bg-primary/12 opacity-0"
          style={{
            left: indicator.left,
            top: indicator.top,
            width: indicator.width,
            height: indicator.height,
          }}
        />
      )}
      {items.map((it) => {
        const on = it.key === active;
        return (
          <button
            key={it.key}
            ref={(el) => {
              if (el) btnRefs.current.set(it.key, el);
              else btnRefs.current.delete(it.key);
            }}
            type="button"
            aria-current={on ? "page" : undefined}
            disabled={it.disabled}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                inputSourceRef.current = "keyboard";
              }
            }}
            onClick={() => !it.disabled && select(it.key, inputSourceRef.current)}
            className={cn(
              "relative z-10 flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-xs outline-none transition-colors focus-visible:bg-surface-hover disabled:pointer-events-none disabled:opacity-[var(--hl-opacity-disabled,0.5)]",
              on ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {(it.icon || it.activeIcon) && (
              <span className="relative flex text-xl leading-none">
                {on ? it.activeIcon ?? it.icon : it.icon}
                {it.badge != null ? (
                  <span className="absolute -right-2.5 -top-1 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[length:var(--hl-text-3xs,0.625rem)] font-medium leading-4 text-danger-foreground">
                    {it.badge}
                  </span>
                ) : it.dot ? (
                  <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-danger" />
                ) : null}
              </span>
            )}
            <span className="max-w-full truncate leading-tight">{it.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
