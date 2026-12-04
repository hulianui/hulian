"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Menu, X } from "../_icons";
import { cn } from "../lib/cn";
import {
  animatePillFlip,
  motionEaseCss,
  POPUP_ITEM_STAGGER_MS,
  prefersReducedMotion,
  resolveVisualRect,
  type PillRect,
} from "../motion";
import { isCoarsePointer, REDUCED_FADE_DURATION } from "../motion/pill-flip";
import type {
  NavbarProps,
  NavbarBrandProps,
  NavbarContentProps,
  NavbarItemProps,
  NavbarMenuProps,
  NavbarMenuToggleProps,
  NavbarBreakpoint,
} from "./navbar.types";
import { useComponentLocale } from "../config/locale-context";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// 复合导航栏皮肤（含可交互 MenuToggle 故 "use client"）。
// 布局/路由由消费者用子件组合，本件只负责皮肤与无障碍语义。
const NAV_SIZE = {
  md: "h-16 gap-4 px-4 sm:px-6",
  // 文档站 / 营销站的紧凑顶栏：56px，左右内距收一档
  sm: "h-14 gap-2 px-3 sm:px-5",
} as const;

const NAV_VARIANT = {
  // 卡面色半透明：中后台默认，顶栏是一块浮在内容上的面板
  surface: { bg: "bg-surface/80", border: "border-border" },
  // 页面底色半透明 + 更淡的分隔线：顶栏融进页面，营销 / 文档站用
  page: { bg: "bg-bg/75", border: "border-border/60" },
} as const;

export function Navbar({
  sticky = false,
  bordered = true,
  size = "md",
  variant = "surface",
  className,
  children,
  ...props
}: NavbarProps) {
  const v = NAV_VARIANT[variant];
  return (
    <nav
      className={cn(
        "flex w-full items-center backdrop-blur-md",
        NAV_SIZE[size],
        v.bg,
        bordered && cn("border-b", v.border),
        sticky && "sticky top-0 z-40",
        className,
      )}
      {...props}
    >
      {children}
    </nav>
  );
}

// 品牌段默认与两侧 NavbarContent 一样是 flex-1 basis-0：三段等分，justify="center"
// 才真的落在 nav 中心（品牌段定宽时居中段只居中在自己那一格，整体随品牌名长度左偏）。
// 内容仍靠 justify-start 贴左，flex 项默认 min-width:auto 不会被压小 → 视觉不变。
export function NavbarBrand({ grow = true, className, children, ...props }: NavbarBrandProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 font-semibold text-foreground",
        grow ? "flex-1 basis-0 justify-start" : "shrink-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

const justifyClass = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
} as const;

export function NavbarContent({
  justify = "start",
  className,
  children,
  ...props
}: NavbarContentProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLLIElement>(null);
  const prevRectRef = useRef<PillRect | null>(null);
  const prevActiveElRef = useRef<HTMLElement | null>(null);
  const animRef = useRef<Animation | null>(null);
  const activeChangedRef = useRef(false);
  const [pillRect, setPillRect] = useState<PillRect | null>(null);

  const measure = useCallback(() => {
    const ul = listRef.current;
    if (!ul) return;
    const activeEl = ul.querySelector<HTMLElement>('[aria-current="page"][data-navbar-variant="soft"]');
    if (!activeEl || activeEl.offsetWidth <= 0 || activeEl.offsetHeight <= 0) {
      prevActiveElRef.current = null;
      setPillRect((prev) => (prev === null ? prev : null));
      return;
    }
    if (prevActiveElRef.current && prevActiveElRef.current !== activeEl) {
      activeChangedRef.current = true;
    }
    prevActiveElRef.current = activeEl;
    const next: PillRect = {
      left: activeEl.offsetLeft,
      top: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
    };
    setPillRect((prev) =>
      prev &&
      prev.left === next.left &&
      prev.top === next.top &&
      prev.width === next.width &&
      prev.height === next.height
        ? prev
        : next,
    );
  }, []);

  useIsoLayoutEffect(() => {
    measure();
  });

  useEffect(() => {
    const ul = listRef.current;
    if (!ul || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(ul);
    return () => {
      ro.disconnect();
      animRef.current?.cancel();
      animRef.current = null;
    };
  }, [measure]);

  useIsoLayoutEffect(() => {
    if (!pillRect || pillRect.width <= 0 || pillRect.height <= 0) {
      prevRectRef.current = null;
      activeChangedRef.current = false;
      return;
    }
    const el = pillRef.current;
    if (!activeChangedRef.current || !prevRectRef.current || !el) {
      prevRectRef.current = pillRect;
      activeChangedRef.current = false;
      return;
    }
    const fromRect = resolveVisualRect(el, prevRectRef.current, animRef.current);
    prevRectRef.current = pillRect;
    activeChangedRef.current = false;
    animRef.current = animatePillFlip(el, fromRect, pillRect, {
      axis: "horizontal",
      compressCrossAxis: true,
      prevAnimation: animRef.current,
    });
  }, [pillRect]);

  const hasPill = Boolean(pillRect && pillRect.width > 0);

  return (
    <ul
      ref={listRef}
      data-has-pill={hasPill ? "" : undefined}
      className={cn("relative flex flex-1 items-center gap-2 sm:gap-4", justifyClass[justify], className)}
      {...props}
    >
      {hasPill && pillRect && (
        <li
          ref={pillRef}
          aria-hidden="true"
          data-slot="navbar-active-pill"
          className="pointer-events-none absolute left-0 top-0 z-0 rounded-[min(var(--radius),0.375rem)] bg-primary-subtle"
          style={{
            left: pillRect.left,
            top: pillRect.top,
            width: pillRect.width,
            height: pillRect.height,
          }}
        />
      )}
      {children}
    </ul>
  );
}

const ITEM_VARIANT = {
  text: {
    base: "px-2 py-1",
    active: "font-medium text-primary",
    idle: "text-muted-foreground hover:text-foreground",
  },
  // 浅底药丸：选中项铺一层主色浅底，悬停铺中性浅底。项里放链接时整块都是点击区 ——
  // 内距挪到链接身上（li 自己归零），否则点到 li 的内边距那一圈不会跳转。
  soft: {
    base: "px-3 py-1.5 has-[>a]:p-0 [&>a]:block [&>a]:rounded-[inherit] [&>a]:px-3 [&>a]:py-1.5",
    active: "bg-primary-subtle font-medium text-primary [[data-has-pill]_&]:bg-transparent",
    idle: "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
  },
} as const;

export function NavbarItem({
  isActive,
  variant = "text",
  className,
  children,
  ...props
}: NavbarItemProps) {
  const v = ITEM_VARIANT[variant];
  return (
    <li
      aria-current={isActive ? "page" : undefined}
      data-navbar-variant={variant}
      className={cn(
        "relative z-10 cursor-pointer rounded-[min(var(--radius),0.375rem)] text-sm transition-colors",
        v.base,
        isActive ? v.active : v.idle,
        className,
      )}
      {...props}
    >
      {children}
    </li>
  );
}

// 静态类表：Tailwind 只认得源码里完整出现的类名，拼接出来的 `${bp}:hidden` 不会生成规则。
const HIDE_AT: Record<NavbarBreakpoint, string> = {
  sm: "sm:hidden",
  md: "md:hidden",
  lg: "lg:hidden",
  xl: "xl:hidden",
};

export function NavbarMenuToggle({
  isOpen = false,
  onToggle,
  breakpoint = "sm",
  className,
  "aria-label": ariaLabel,
}: NavbarMenuToggleProps) {
  const labels = useComponentLocale().navbar ?? { openMenu: "打开菜单", closeMenu: "关闭菜单" };
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-label={ariaLabel ?? (isOpen ? labels.closeMenu : labels.openMenu)}
      className={cn(
        // size-11 = 44px：移动端专属控件（sm:hidden），满足触控目标 ≥44px
        "inline-flex size-11 shrink-0 items-center justify-center rounded-[min(var(--radius),0.375rem)] text-foreground outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring",
        HIDE_AT[breakpoint],
        className,
      )}
    >
      {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
    </button>
  );
}

// 窄屏折叠菜单：NavbarMenuToggle 展开后出现在顶栏下方的竖排导航项。
// 收起时不渲染（不是 display:none 藏着）：菜单里的链接不该在收起态被 Tab 到。
// breakpoint 与 NavbarMenuToggle 取同一档 —— 宽屏横排导航出现时菜单一起隐藏，
// 否则窄屏展开后拉宽窗口，横排与竖排会同时在屏上。
export function NavbarMenu({
  isOpen = false,
  breakpoint = "sm",
  className,
  children,
  ...props
}: NavbarMenuProps) {
  const listRef = useRef<HTMLUListElement>(null);

  useIsoLayoutEffect(() => {
    const el = listRef.current;
    if (!isOpen || !el || typeof el.animate !== "function") return;
    const anims: Animation[] = [];
    if (prefersReducedMotion()) {
      anims.push(
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: REDUCED_FADE_DURATION,
          easing: "ease-out",
        }),
      );
      return () => anims.forEach((a) => a.cancel());
    }

    const duration = isCoarsePointer() ? 380 : 280;
    anims.push(
      el.animate(
        [
          { transform: "translate3d(0, -10px, 0) scaleY(0.96)", opacity: 0 },
          { transform: "translate3d(0, 0, 0) scaleY(1)", opacity: 1 },
        ],
        { duration, easing: motionEaseCss.drawer },
      ),
    );
    const items = Array.from(el.children) as HTMLElement[];
    const baseDelay = Math.round(duration * 0.35);
    for (let i = 0; i < Math.min(items.length, 10); i++) {
      const item = items[i];
      if (typeof item.animate !== "function") continue;
      anims.push(
        item.animate(
          [
            { opacity: 0, transform: "translate3d(0, -4px, 0)" },
            // 结束帧不硬写 opacity: 1，由 WAAPI 隐式取元素底层计算值（避免禁用态条目动画期间闪亮再置灰）。
            { transform: "translate3d(0, 0, 0)" },
          ],
          {
            duration: 180,
            delay: baseDelay + i * POPUP_ITEM_STAGGER_MS,
            easing: motionEaseCss.out,
            fill: "backwards",
          },
        ),
      );
    }
    return () => anims.forEach((a) => a.cancel());
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <ul
      ref={listRef}
      className={cn(
        "flex origin-top flex-col gap-1 border-b border-border bg-bg p-2",
        HIDE_AT[breakpoint],
        className,
      )}
      {...props}
    >
      {children}
    </ul>
  );
}
