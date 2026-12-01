"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { cn } from "../lib/cn";
import { useComponentLocale } from "../config/locale-context";
import { FitScreen } from "../fit-screen";
import type { FitScreenApi } from "../fit-screen";
import {
  clampSlideState,
  computeNextSlideState,
  computePrevSlideState,
  slideProgress,
} from "./slide-deck-core";
import { createSlideSyncChannel, type SlideSyncHandle } from "./slide-deck-sync";
import type {
  SlideDeckApi,
  SlideDeckLabels,
  SlideDeckProps,
  SlideDeckRenderContext,
  SlideDeckTransition,
  SlideFragmentProps,
} from "./slide-deck.types";

const FALLBACK_LABELS: SlideDeckLabels = {
  deck: "幻灯片放映器",
  prevSlide: "上一页",
  nextSlide: "下一页",
  overview: "网格总览",
  exitOverview: "退出总览",
  enterFullscreen: "进入全屏",
  exitFullscreen: "退出全屏",
  slideOf: (current, total) => `第 ${current} / ${total} 页`,
  stepOf: (step, total) => `步骤 ${step}/${total}`,
  empty: "暂无幻灯片",
};

const SlideStepContext = createContext<SlideDeckRenderContext>({
  index: 0,
  step: 0,
  stepsCount: 0,
  active: true,
});

/** 读取当前幻灯片的索引、分步步数与激活态（供页内自定义动效或分步逻辑使用）。 */
export function useSlideStep(): SlideDeckRenderContext {
  return useContext(SlideStepContext);
}

/** 页内分步揭示包裹器：当所在幻灯片的 step >= props.step 时渐显。 */
export function SlideFragment({
  step: revealStep,
  mode = "fade",
  children,
  className,
}: SlideFragmentProps) {
  const ctx = useSlideStep();
  const visible = !ctx.active || ctx.step >= revealStep;

  return (
    <div
      data-slot="slide-fragment"
      data-step={revealStep}
      data-visible={visible ? "true" : "false"}
      aria-hidden={!visible || undefined}
      className={cn(
        mode !== "none" && "transition-all duration-300 motion-reduce:transition-none",
        visible
          ? "opacity-100 translate-y-0"
          : cn(
              "pointer-events-none opacity-0",
              mode === "fade-up" && "translate-y-4 motion-reduce:translate-y-0",
            ),
        className,
      )}
    >
      {children}
    </div>
  );
}

function transitionClass(transition: SlideDeckTransition, dir: 1 | -1, entering: boolean): string {
  if (transition === "none") return "";
  if (entering) {
    switch (transition) {
      case "fade":
        return "opacity-100";
      case "slide":
        return "opacity-100 translate-x-0";
      case "zoom":
        return "opacity-100 scale-100";
      case "cube":
        return "opacity-100 [transform:perspective(1200px)_rotateY(0deg)]";
    }
  }
  switch (transition) {
    case "fade":
      return "opacity-0";
    case "slide":
      return dir > 0 ? "opacity-0 translate-x-8" : "opacity-0 -translate-x-8";
    case "zoom":
      return "opacity-0 scale-95";
    case "cube":
      return dir > 0
        ? "opacity-0 [transform:perspective(1200px)_rotateY(18deg)]"
        : "opacity-0 [transform:perspective(1200px)_rotateY(-18deg)]";
  }
}

export function SlideDeck({
  slides,
  index,
  defaultIndex = 0,
  onIndexChange,
  step,
  defaultStep = 0,
  onStepChange,
  designWidth = 1920,
  designHeight = 1080,
  mode = "fit",
  transition = "fade",
  overview,
  defaultOverview = false,
  onOverviewChange,
  keyboard = true,
  wheel = false,
  swipe = true,
  loop = false,
  controls = true,
  autoHideControlsMs = 3000,
  controlsExtra,
  overlay,
  channelName,
  background,
  apiRef,
  labels,
  className,
}: SlideDeckProps) {
  const localeLabels = useComponentLocale().slideDeck;
  const L = { ...FALLBACK_LABELS, ...localeLabels, ...labels };
  const rootRef = useRef<HTMLDivElement>(null);
  const fitApiRef = useRef<FitScreenApi | null>(null);
  const syncRef = useRef<SlideSyncHandle | null>(null);

  // ─── 受控 / 非受控页码、分步与总览 ─────────────────────────────────
  const [innerIndex, setInnerIndex] = useState(defaultIndex);
  const [innerStep, setInnerStep] = useState(defaultStep);
  const [innerOverview, setInnerOverview] = useState(defaultOverview);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [transitionDir, setTransitionDir] = useState<1 | -1>(1);
  const [entered, setEntered] = useState(true);

  const indexControlled = index !== undefined;
  const stepControlled = step !== undefined;
  const overviewControlled = overview !== undefined;

  const rawIndex = indexControlled ? index : innerIndex;
  const rawStep = stepControlled ? step : innerStep;
  const clamped = clampSlideState(slides, rawIndex, rawStep);
  const curIndex = clamped.index;
  const curStep = clamped.step;
  const isOverview = overviewControlled ? overview : innerOverview;

  const currentSlide = slides[curIndex];
  const currentStepsCount = Math.max(0, Math.floor(currentSlide?.stepsCount ?? 0));

  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wheelLockRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const latest = useRef({
    slides,
    curIndex,
    curStep,
    isOverview,
    indexControlled,
    stepControlled,
    overviewControlled,
    loop,
    onIndexChange,
    onStepChange,
    onOverviewChange,
  });
  latest.current = {
    slides,
    curIndex,
    curStep,
    isOverview,
    indexControlled,
    stepControlled,
    overviewControlled,
    loop,
    onIndexChange,
    onStepChange,
    onOverviewChange,
  };

  // 页间转场触发动画
  const prevIndexRef = useRef(curIndex);
  useEffect(() => {
    if (prevIndexRef.current === curIndex) return;
    setTransitionDir(curIndex >= prevIndexRef.current ? 1 : -1);
    prevIndexRef.current = curIndex;
    if (transition === "none") return;
    setEntered(false);
    const id =
      typeof requestAnimationFrame === "function"
        ? requestAnimationFrame(() => setEntered(true))
        : setTimeout(() => setEntered(true), 0);
    return () => {
      if (typeof cancelAnimationFrame === "function" && typeof id === "number") {
        cancelAnimationFrame(id);
      } else {
        clearTimeout(id as ReturnType<typeof setTimeout>);
      }
    };
  }, [curIndex, transition]);

  const applyPosition = useCallback((nextIndex: number, nextStep: number, fromSync = false) => {
    const l = latest.current;
    const next = clampSlideState(l.slides, nextIndex, nextStep);
    const indexChanged = next.index !== l.curIndex;
    const stepChanged = next.step !== l.curStep;
    if (!indexChanged && !stepChanged) return;

    if (indexChanged) {
      if (!l.indexControlled) setInnerIndex(next.index);
      l.onIndexChange?.(next.index);
    }
    if (stepChanged) {
      if (!l.stepControlled) setInnerStep(next.step);
      l.onStepChange?.(next.step);
    }
    if (!fromSync) {
      syncRef.current?.broadcast(next.index, next.step);
    }
  }, []);

  const setOverviewOpen = useCallback((next: boolean) => {
    const l = latest.current;
    if (l.isOverview === next) return;
    if (!l.overviewControlled) setInnerOverview(next);
    l.onOverviewChange?.(next);
  }, []);

  const next = useCallback(() => {
    const l = latest.current;
    const pos = computeNextSlideState(l.slides, l.curIndex, l.curStep, l.loop);
    applyPosition(pos.index, pos.step);
  }, [applyPosition]);

  const prev = useCallback(() => {
    const l = latest.current;
    const pos = computePrevSlideState(l.slides, l.curIndex, l.curStep, l.loop);
    applyPosition(pos.index, pos.step);
  }, [applyPosition]);

  const goTo = useCallback(
    (targetIndex: number, targetStep = 0) => {
      applyPosition(targetIndex, targetStep);
      setOverviewOpen(false);
    },
    [applyPosition, setOverviewOpen],
  );

  const enterFullscreen = useCallback(async () => {
    const el = rootRef.current;
    if (el && typeof el.requestFullscreen === "function") {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // 回落到 FitScreen API
      }
    }
    await fitApiRef.current?.enterFullscreen();
  }, []);

  const exitFullscreen = useCallback(async () => {
    if (typeof document !== "undefined" && document.fullscreenElement) {
      try {
        await document.exitFullscreen();
        return;
      } catch {
        // 忽略
      }
    }
    await fitApiRef.current?.exitFullscreen();
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document !== "undefined" && document.fullscreenElement) {
      await exitFullscreen();
    } else {
      await enterFullscreen();
    }
  }, [enterFullscreen, exitFullscreen]);

  // 同步浏览器全屏状态
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onFs = () => {
      const root = rootRef.current;
      const fsEl = document.fullscreenElement;
      setIsFullscreen(Boolean(root && fsEl && (fsEl === root || root.contains(fsEl))));
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // 跨窗口 BroadcastChannel 同步
  useEffect(() => {
    if (!channelName) {
      syncRef.current = null;
      return;
    }
    const handle = createSlideSyncChannel(channelName, {
      onSync: (idx, st) => applyPosition(idx, st, true),
      onRequest: () => ({ index: latest.current.curIndex, step: latest.current.curStep }),
    });
    syncRef.current = handle;
    return () => {
      handle?.close();
      if (syncRef.current === handle) syncRef.current = null;
    };
  }, [channelName, applyPosition]);

  // 自动隐藏控制条
  const bumpControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (autoHideControlsMs > 0) {
      hideTimerRef.current = setTimeout(() => {
        setControlsVisible(false);
      }, autoHideControlsMs);
    }
  }, [autoHideControlsMs]);

  useEffect(() => {
    bumpControls();
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [bumpControls]);

  // 命令式 apiRef
  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      next,
      prev,
      goTo,
      toggleOverview: (open) => setOverviewOpen(open ?? !latest.current.isOverview),
      enterFullscreen,
      exitFullscreen,
      toggleFullscreen,
    } satisfies SlideDeckApi;
    return () => {
      if (apiRef) apiRef.current = null;
    };
  }, [apiRef, next, prev, goTo, setOverviewOpen, enterFullscreen, exitFullscreen, toggleFullscreen]);

  // 键盘导航
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!keyboard) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('input,textarea,select,[contenteditable="true"]')) return;

    bumpControls();

    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
      case " ":
        if (isOverview) return;
        e.preventDefault();
        next();
        break;
      case "ArrowLeft":
      case "PageUp":
        if (isOverview) return;
        e.preventDefault();
        prev();
        break;
      case "Home":
        e.preventDefault();
        goTo(0, 0);
        break;
      case "End":
        e.preventDefault();
        if (slides.length > 0) goTo(slides.length - 1, 0);
        break;
      case "g":
      case "G":
        e.preventDefault();
        setOverviewOpen(!isOverview);
        break;
      case "f":
      case "F":
        e.preventDefault();
        void toggleFullscreen();
        break;
      case "Escape":
        if (isOverview) {
          e.preventDefault();
          setOverviewOpen(false);
        }
        break;
    }
  };

  // 可选滚轮翻页
  useEffect(() => {
    if (!wheel || isOverview) return;
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 16 && Math.abs(e.deltaX) < 16) return;
      const now = Date.now();
      if (now - wheelLockRef.current < 320) return;
      wheelLockRef.current = now;
      e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta > 0) next();
      else prev();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [wheel, isOverview, next, prev]);

  // 触摸左右滑动翻页
  const onTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (!swipe || isOverview || e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (!swipe || isOverview || !touchStartRef.current || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) next();
      else prev();
    }
  };

  const renderCtx = useMemo<SlideDeckRenderContext>(
    () => ({
      index: curIndex,
      step: curStep,
      stepsCount: currentStepsCount,
      active: true,
    }),
    [curIndex, curStep, currentStepsCount],
  );

  const progress = slideProgress(curIndex, slides.length);
  const canPrev = loop || curIndex > 0 || curStep > 0;
  const canNext = loop || curIndex < slides.length - 1 || curStep < currentStepsCount;

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="region"
      aria-roledescription="presentation"
      aria-label={L.deck}
      data-slot="slide-deck"
      data-index={curIndex}
      data-step={curStep}
      data-overview={isOverview ? "true" : "false"}
      data-fullscreen={isFullscreen ? "true" : undefined}
      onKeyDown={onKeyDown}
      onPointerMove={bumpControls}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={background ? { background } : undefined}
      className={cn(
        "relative flex h-full w-full flex-col overflow-hidden bg-bg text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {slides.length === 0 ? (
        <div className="grid h-full w-full place-items-center text-sm text-muted-foreground">
          {L.empty}
        </div>
      ) : isOverview ? (
        /* 网格总览视图（Overview Grid） */
        <div
          data-slot="slide-deck-overview"
          className="h-full w-full overflow-y-auto bg-bg p-6"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {slides.map((slide, i) => {
              const selected = i === curIndex;
              const thumbCtx: SlideDeckRenderContext = {
                index: i,
                step: slide.stepsCount ?? 0,
                stepsCount: slide.stepsCount ?? 0,
                active: false,
              };
              return (
                <button
                  key={slide.id ?? i}
                  type="button"
                  data-slot="slide-deck-thumb"
                  data-slide-index={i}
                  aria-current={selected ? "true" : undefined}
                  onClick={() => goTo(i, 0)}
                  className={cn(
                    "group flex flex-col overflow-hidden rounded-[var(--radius)] border text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-border hover:border-primary/60",
                  )}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-surface">
                    <SlideStepContext.Provider value={thumbCtx}>
                      <FitScreen
                        designWidth={designWidth}
                        designHeight={designHeight}
                        mode={mode}
                        interactive={false}
                        background={slide.background}
                      >
                        {typeof slide.content === "function"
                          ? slide.content(thumbCtx)
                          : slide.content}
                      </FitScreen>
                    </SlideStepContext.Provider>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-hairline bg-surface px-2.5 py-1.5 text-xs">
                    <span className="truncate font-medium text-fg">
                      {slide.title ?? L.slideOf(i + 1, slides.length)}
                    </span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">{i + 1}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* 单页放映舞台 */
        <div
          data-slot="slide-deck-stage"
          className="relative h-full w-full flex-1 overflow-hidden"
        >
          <div
            key={currentSlide.id ?? curIndex}
            data-slot="slide-deck-transition"
            data-transition={transition}
            className={cn(
              "h-full w-full",
              transition !== "none" &&
                "transition-all duration-300 ease-out motion-reduce:transition-none",
              transitionClass(transition, transitionDir, entered),
            )}
          >
            <SlideStepContext.Provider value={renderCtx}>
              <FitScreen
                apiRef={fitApiRef}
                designWidth={designWidth}
                designHeight={designHeight}
                mode={mode}
                background={currentSlide.background ?? background}
              >
                {typeof currentSlide.content === "function"
                  ? currentSlide.content(renderCtx)
                  : currentSlide.content}
              </FitScreen>
            </SlideStepContext.Provider>
          </div>
          {overlay && (
            <div data-slot="slide-deck-overlay" className="pointer-events-none absolute inset-0 z-10">
              {overlay}
            </div>
          )}
        </div>
      )}

      {/* 底部悬浮播放控制条 */}
      {controls && slides.length > 0 && (
        <div
          data-slot="slide-deck-controls"
          data-visible={controlsVisible || isOverview ? "true" : "false"}
          onFocus={bumpControls}
          onMouseEnter={bumpControls}
          className={cn(
            "absolute inset-x-0 bottom-3 z-20 mx-auto flex w-fit max-w-[calc(100%-1.5rem)] flex-col gap-1.5 rounded-[var(--radius)] border border-border bg-surface/92 px-3 py-2 shadow-md backdrop-blur-md transition-opacity duration-200 motion-reduce:transition-none",
            controlsVisible || isOverview ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <div className="flex items-center gap-1.5">
            <DeckControlBtn label={L.prevSlide} disabled={!canPrev} onClick={prev}>
              <path d="M12.5 5 7.5 10l5 5" strokeLinecap="round" strokeLinejoin="round" />
            </DeckControlBtn>

            <span
              data-slot="slide-deck-counter"
              className="min-w-14 select-none text-center text-xs font-medium tabular-nums text-fg"
              aria-live="polite"
            >
              {curIndex + 1} / {slides.length}
            </span>

            {currentStepsCount > 0 && (
              <span
                data-slot="slide-deck-step"
                className="rounded bg-surface-hover px-1.5 py-0.5 text-[11px] tabular-nums text-muted-foreground"
              >
                {L.stepOf(curStep, currentStepsCount)}
              </span>
            )}

            <DeckControlBtn label={L.nextSlide} disabled={!canNext} onClick={next}>
              <path d="M7.5 5 12.5 10l-5 5" strokeLinecap="round" strokeLinejoin="round" />
            </DeckControlBtn>

            <span className="mx-1 h-4 w-px bg-border" aria-hidden />

            <DeckControlBtn
              label={isOverview ? L.exitOverview : L.overview}
              active={isOverview}
              onClick={() => setOverviewOpen(!isOverview)}
            >
              <rect x="3.5" y="4" width="5" height="5" rx="1" />
              <rect x="11.5" y="4" width="5" height="5" rx="1" />
              <rect x="3.5" y="11" width="5" height="5" rx="1" />
              <rect x="11.5" y="11" width="5" height="5" rx="1" />
            </DeckControlBtn>

            <DeckControlBtn
              label={isFullscreen ? L.exitFullscreen : L.enterFullscreen}
              active={isFullscreen}
              onClick={() => void toggleFullscreen()}
            >
              {isFullscreen ? (
                <path
                  d="M8 3.5V8H3.5M12 3.5V8h4.5M8 16.5V12H3.5M12 16.5V12h4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                <path
                  d="M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </DeckControlBtn>

            {controlsExtra && (
              <>
                <span className="mx-1 h-4 w-px bg-border" aria-hidden />
                <div className="flex items-center gap-1">{controlsExtra}</div>
              </>
            )}
          </div>

          {/* 细进度条 */}
          <div
            data-slot="slide-deck-progress"
            className="h-1 w-full overflow-hidden rounded-full bg-border"
            aria-hidden
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-200 motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function DeckControlBtn({
  label,
  disabled,
  active,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-7 place-items-center rounded-[calc(var(--radius)-2px)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40",
        active
          ? "bg-primary/15 text-primary"
          : "text-muted-foreground hover:bg-surface-hover hover:text-fg",
      )}
    >
      <svg
        viewBox="0 0 20 20"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden
      >
        {children}
      </svg>
    </button>
  );
}
