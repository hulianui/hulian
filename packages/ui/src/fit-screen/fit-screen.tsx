"use client";
import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import type { FitInput, FitScale, FitScreenApi, FitScreenProps } from "./fit-screen.types";

// 大屏品类刚需：把固定设计尺寸(默认 1920×1080)等比缩放铺满父容器并居中。
// 几何全在纯函数 computeFit 里(可单测)；运行时只负责测量(ResizeObserver)+ 写 transform。
// transform: scale 下浏览器自动换算内部指针坐标，子元素点击/hover 不受影响。

/** 纯函数：由外层尺寸 + 设计尺寸 + 模式算缩放系数。SSR/测试安全。 */
export function computeFit({ outerW, outerH, designW, designH, mode }: FitInput): FitScale {
  if (designW <= 0 || designH <= 0 || outerW <= 0 || outerH <= 0) {
    return { scaleX: 1, scaleY: 1 };
  }
  const sx = outerW / designW;
  const sy = outerH / designH;
  if (mode === "stretch") return { scaleX: sx, scaleY: sy };
  const s = mode === "cover" ? Math.max(sx, sy) : Math.min(sx, sy);
  return { scaleX: s, scaleY: s };
}

function getFullscreenElement(): Element | null {
  if (typeof document === "undefined") return null;
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

async function requestElementFullscreen(el: HTMLElement): Promise<void> {
  const target = el as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
  try {
    if (typeof target.requestFullscreen === "function") {
      await target.requestFullscreen();
    } else if (typeof target.webkitRequestFullscreen === "function") {
      await target.webkitRequestFullscreen();
    }
  } catch {
    // 无用户手势或环境不支持 Fullscreen API 时静默降级
  }
}

async function exitDocumentFullscreen(): Promise<void> {
  if (typeof document === "undefined") return;
  const doc = document as Document & { webkitExitFullscreen?: () => Promise<void> | void };
  try {
    if (typeof doc.exitFullscreen === "function") {
      await doc.exitFullscreen();
    } else if (typeof doc.webkitExitFullscreen === "function") {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // 忽略退出异常
  }
}

export const FitScreen = forwardRef<HTMLDivElement, FitScreenProps>(function FitScreen(
  {
    children,
    designWidth = 1920,
    designHeight = 1080,
    mode = "fit",
    interactive = true,
    onScaleChange,
    fullscreen,
    onFullscreenChange,
    background,
    apiRef,
    className,
    style,
  },
  forwardedRef,
) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [fit, setFit] = useState<FitScale>({ scaleX: 1, scaleY: 1 });
  const [isFs, setIsFs] = useState(false);

  const fitRef = useRef<FitScale>(fit);
  fitRef.current = fit;

  const onScaleChangeRef = useRef(onScaleChange);
  onScaleChangeRef.current = onScaleChange;

  const onFullscreenChangeRef = useRef(onFullscreenChange);
  onFullscreenChangeRef.current = onFullscreenChange;

  const setOuterRef = useCallback(
    (node: HTMLDivElement | null) => {
      outerRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  // 同步 inert 属性到 DOM（兼容 React 18 / 19 与 jsdom）
  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    if (!interactive) {
      inner.setAttribute("inert", "");
      (inner as HTMLElement & { inert?: boolean }).inert = true;
    } else {
      inner.removeAttribute("inert");
      (inner as HTMLElement & { inert?: boolean }).inert = false;
    }
  }, [interactive]);

  // 测量外层尺寸并计算缩放系数
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const update = () => {
      // 优先读未变换的布局尺寸 clientWidth/Height，避免套在 transform: scale 祖先里被双重缩小；
      // jsdom 无布局引擎时 clientWidth 为 0，回退 getBoundingClientRect 保持单测兼容。
      const rect = el.clientWidth > 0 && el.clientHeight > 0 ? null : el.getBoundingClientRect();
      const outerW = el.clientWidth || rect?.width || 0;
      const outerH = el.clientHeight || rect?.height || 0;
      const next = computeFit({
        outerW,
        outerH,
        designW: designWidth,
        designH: designHeight,
        mode,
      });
      setFit((prev) => {
        if (prev.scaleX === next.scaleX && prev.scaleY === next.scaleY) return prev;
        fitRef.current = next;
        onScaleChangeRef.current?.(next);
        return next;
      });
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [designWidth, designHeight, mode]);

  const enterFullscreen = useCallback(async () => {
    const el = outerRef.current;
    if (!el || getFullscreenElement() === el) return;
    await requestElementFullscreen(el);
  }, []);

  const exitFullscreen = useCallback(async () => {
    const el = outerRef.current;
    if (!el || getFullscreenElement() !== el) return;
    await exitDocumentFullscreen();
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = outerRef.current;
    if (!el) return;
    if (getFullscreenElement() === el) {
      await exitDocumentFullscreen();
    } else {
      await requestElementFullscreen(el);
    }
  }, []);

  // 监听浏览器 fullscreenchange（含按 Esc 退出）
  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleFsChange = () => {
      const active = outerRef.current !== null && getFullscreenElement() === outerRef.current;
      setIsFs((prev) => {
        if (prev === active) return prev;
        onFullscreenChangeRef.current?.(active);
        return active;
      });
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
    };
  }, []);

  // 受控 fullscreen prop 驱动浏览器 Fullscreen API
  useEffect(() => {
    if (fullscreen === undefined) return;
    const el = outerRef.current;
    if (!el) return;
    const currentlyFs = getFullscreenElement() === el;
    if (fullscreen && !currentlyFs) {
      void requestElementFullscreen(el);
    } else if (!fullscreen && currentlyFs) {
      void exitDocumentFullscreen();
    }
  }, [fullscreen]);

  // 暴露命令式句柄
  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      enterFullscreen,
      exitFullscreen,
      toggleFullscreen,
      isFullscreen: () => outerRef.current !== null && getFullscreenElement() === outerRef.current,
      getScale: () => fitRef.current,
      get element() {
        return outerRef.current;
      },
    } satisfies FitScreenApi;
    return () => {
      if (apiRef) apiRef.current = null;
    };
  }, [apiRef, enterFullscreen, exitFullscreen, toggleFullscreen]);

  const outerStyle = background !== undefined ? { background, ...style } : style;

  return (
    <div
      ref={setOuterRef}
      data-slot="fit-screen"
      data-interactive={interactive ? "true" : "false"}
      data-fullscreen={isFs ? "true" : undefined}
      style={outerStyle}
      className={cn("relative h-full w-full overflow-hidden", className)}
    >
      <div
        ref={innerRef}
        data-slot="fit-screen-stage"
        className={cn(!interactive && "pointer-events-none select-none")}
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: designWidth,
          height: designHeight,
          transform: `translate(-50%, -50%) scale(${fit.scaleX}, ${fit.scaleY})`,
          transformOrigin: "center center",
        }}
      >
        {children}
      </div>
    </div>
  );
});
