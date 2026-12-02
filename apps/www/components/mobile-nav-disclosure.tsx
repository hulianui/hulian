"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * 移动端文档导航折叠盘（模式 f）：
 * 取代原生 `<details>` 的瞬时闪现，展开时从顶栏下缘平滑滑入 + 淡入，箭头 180° 旋转；
 * 关闭时从 DOM 移除避免隐藏链接被 Tab 聚焦；reduced-motion 退化为 150ms 淡入。
 */
export function MobileNavDisclosure({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = panelRef.current;
    if (!open || !el || typeof el.animate !== "function") return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const anim = reduced
      ? el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease-out" })
      : el.animate(
          [
            { opacity: 0, transform: "translate3d(0, -10px, 0) scaleY(0.96)" },
            { opacity: 1, transform: "translate3d(0, 0, 0) scaleY(1)" },
          ],
          { duration: 340, easing: "cubic-bezier(0.32, 0.72, 0, 1)" },
        );
    return () => anim.cancel();
  }, [open]);

  return (
    <div className="border-b border-border md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span>{label}</span>
        <ChevronDown
          aria-hidden
          className={`size-4 shrink-0 transition-transform duration-[var(--hl-duration-base,200ms)] ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div id={panelId} ref={panelRef} className="origin-top space-y-4 p-3">
          {children}
        </div>
      )}
    </div>
  );
}
