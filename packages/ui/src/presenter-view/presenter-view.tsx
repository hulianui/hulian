"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  RefreshCw,
} from "../_icons";
import { FitScreen } from "../fit-screen";
import { cn } from "../lib/cn";
import { useComponentLocale } from "../config/locale-context";
import {
  clampSlideState,
  computeNextSlideState,
  computePrevSlideState,
} from "../slide-deck/slide-deck-core";
import { createSlideSyncChannel, type SlideSyncHandle } from "../slide-deck/slide-deck-sync";
import type { SlideDeckItem } from "../slide-deck/slide-deck.types";
import {
  NOTES_FONT_MAX,
  NOTES_FONT_MIN,
  clampNotesFontSize,
  computeNextPreview,
  formatClockTime,
  formatDuration,
} from "./presenter-view-core";
import type {
  PresenterTimerMode,
  PresenterViewLabels,
  PresenterViewProps,
} from "./presenter-view.types";

const FALLBACK_LABELS: PresenterViewLabels = {
  view: "演讲者控制台",
  currentSlide: "当前画面",
  nextSlide: "下一页预览",
  nextStep: "下一步预览",
  endOfDeck: "已是最后一页",
  speakerNotes: "演讲者备注",
  noNotes: "本页暂无演讲者备注",
  clock: "当前时间",
  elapsed: "正计时",
  countdown: "倒计时",
  start: "开始",
  pause: "暂停",
  reset: "重置",
  fontSmaller: "减小字号",
  fontLarger: "增大字号",
  prev: "上一页",
  next: "下一页",
  jumpTo: "跳转到指定页",
  synced: "双屏同步",
  slideOf: (current, total) => `第 ${current} / ${total} 页`,
  slideOption: (num, title) => `第 ${num} 页${title ? ` · ${title}` : ""}`,
};

function renderSlideContent(
  slide: SlideDeckItem | undefined,
  index: number,
  step: number,
  active: boolean,
) {
  if (!slide) return null;
  const stepsCount = Math.max(0, Math.floor(slide.stepsCount ?? 0));
  const content =
    typeof slide.content === "function"
      ? slide.content({ index, step, stepsCount, active })
      : slide.content;
  return (
    <div
      className="h-full w-full"
      style={slide.background ? { background: slide.background } : undefined}
    >
      {content}
    </div>
  );
}

export function PresenterView({
  slides,
  index,
  defaultIndex = 0,
  onIndexChange,
  step,
  defaultStep = 0,
  onStepChange,
  designWidth = 1920,
  designHeight = 1080,
  channelName,
  timerMode = "elapsed",
  countdownSeconds = 900,
  autoStartTimer = false,
  defaultNotesFontSize = 16,
  keyboard = true,
  headerExtra,
  footerExtra,
  labels,
  className,
}: PresenterViewProps) {
  const localeLabels = useComponentLocale().presenterView;
  const L = { ...FALLBACK_LABELS, ...localeLabels, ...labels };
  const syncRef = useRef<SlideSyncHandle | null>(null);

  // ─── 受控 / 非受控页码与分步 ─────────────────────────────────────────
  const [innerIndex, setInnerIndex] = useState(defaultIndex);
  const [innerStep, setInnerStep] = useState(defaultStep);

  const indexControlled = index !== undefined;
  const stepControlled = step !== undefined;

  const rawIndex = indexControlled ? index : innerIndex;
  const rawStep = stepControlled ? step : innerStep;
  const clamped = clampSlideState(slides, rawIndex, rawStep);
  const curIndex = clamped.index;
  const curStep = clamped.step;

  const currentSlide = slides[curIndex];
  const currentStepsCount = Math.max(0, Math.floor(currentSlide?.stepsCount ?? 0));

  const latest = useRef({
    slides,
    curIndex,
    curStep,
    indexControlled,
    stepControlled,
    onIndexChange,
    onStepChange,
  });
  latest.current = {
    slides,
    curIndex,
    curStep,
    indexControlled,
    stepControlled,
    onIndexChange,
    onStepChange,
  };

  // ─── 实时时钟、演讲计时器与备注字号 ───────────────────────────────────
  const [clockText, setClockText] = useState(() => formatClockTime(new Date()));
  const [activeTimerMode, setActiveTimerMode] = useState<PresenterTimerMode>(timerMode);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(autoStartTimer);
  const [notesFontSize, setNotesFontSize] = useState(() =>
    clampNotesFontSize(defaultNotesFontSize),
  );

  useEffect(() => {
    setActiveTimerMode(timerMode);
  }, [timerMode]);

  useEffect(() => {
    setNotesFontSize(clampNotesFontSize(defaultNotesFontSize));
  }, [defaultNotesFontSize]);

  useEffect(() => {
    const id = setInterval(() => {
      setClockText(formatClockTime(new Date()));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  // ─── 状态更新与跨窗口同步 ─────────────────────────────────────────────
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

  const handleNext = useCallback(() => {
    const l = latest.current;
    const pos = computeNextSlideState(l.slides, l.curIndex, l.curStep, false);
    applyPosition(pos.index, pos.step);
  }, [applyPosition]);

  const handlePrev = useCallback(() => {
    const l = latest.current;
    const pos = computePrevSlideState(l.slides, l.curIndex, l.curStep, false);
    applyPosition(pos.index, pos.step);
  }, [applyPosition]);

  const handleGoTo = useCallback(
    (targetIndex: number, targetStep = 0) => {
      applyPosition(targetIndex, targetStep);
    },
    [applyPosition],
  );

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
    handle?.requestSync();
    return () => {
      handle?.close();
      if (syncRef.current === handle) syncRef.current = null;
    };
  }, [channelName, applyPosition]);

  // ─── 键盘快捷键 ───────────────────────────────────────────────────────
  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!keyboard) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.isContentEditable ||
        target.closest('input,textarea,select,[contenteditable="true"],[contenteditable=""]'))
    ) {
      return;
    }

    switch (e.key) {
      case " ":
        if (target?.closest("button,a")) return;
        e.preventDefault();
        handleNext();
        break;
      case "ArrowRight":
      case "PageDown":
        e.preventDefault();
        handleNext();
        break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault();
        handlePrev();
        break;
      case "Home":
        e.preventDefault();
        handleGoTo(0, 0);
        break;
      case "End":
        e.preventDefault();
        if (slides.length > 0) handleGoTo(slides.length - 1, 0);
        break;
    }
  };

  // ─── 派生视图状态 ─────────────────────────────────────────────────────
  const nextPreview = useMemo(
    () => computeNextPreview(slides, curIndex, curStep),
    [slides, curIndex, curStep],
  );

  const safeCountdownTotal = Number.isFinite(countdownSeconds)
    ? Math.max(0, Math.floor(countdownSeconds))
    : 900;
  const displaySeconds =
    activeTimerMode === "countdown" ? safeCountdownTotal - elapsedSeconds : elapsedSeconds;

  const timerColorClass =
    activeTimerMode === "countdown"
      ? displaySeconds < 0
        ? "text-danger"
        : displaySeconds <= 60
          ? "text-warning"
          : "text-fg"
      : "text-fg";

  const hasSlides = slides.length > 0;
  const isAtStart = !hasSlides || (curIndex === 0 && curStep === 0);
  const isAtEnd = nextPreview.kind === "end";

  const nextPreviewSlide =
    nextPreview.kind === "end" ? undefined : slides[nextPreview.slideIndex];

  const nextPreviewHeading =
    nextPreview.kind === "step"
      ? `${L.nextStep} (${nextPreview.step}/${nextPreview.stepsCount})`
      : nextPreview.kind === "slide"
        ? `${L.nextSlide} · #${nextPreview.slideIndex + 1}${nextPreviewSlide?.title ? ` ${nextPreviewSlide.title}` : ""}`
        : L.nextSlide;

  const noteText = currentSlide?.notes?.trim();

  return (
    <div
      data-slot="presenter-view"
      role="region"
      aria-label={L.view}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cn(
        "flex flex-col gap-3 rounded-[var(--radius)] border border-border bg-bg p-3 text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {/* 顶栏：页码进度、墙钟、演讲计时器与双屏同步状态 */}
      <header
        data-slot="presenter-header"
        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius)] border border-border bg-surface px-3 py-2"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            data-slot="presenter-slide-badge"
            className="inline-flex items-center rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium tabular-nums text-primary"
          >
            {L.slideOf!(hasSlides ? curIndex + 1 : 0, slides.length)}
          </span>
          {currentStepsCount > 0 && (
            <span
              data-slot="presenter-step-badge"
              className="inline-flex items-center rounded-md border border-border bg-bg px-2 py-0.5 text-xs tabular-nums text-muted-foreground"
            >
              {curStep}/{currentStepsCount}
            </span>
          )}
          {channelName && (
            <span
              data-slot="presenter-sync-badge"
              className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
            >
              <span className="size-1.5 rounded-full bg-primary" aria-hidden />
              {L.synced}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* 当前墙钟 */}
          <div
            data-slot="presenter-clock"
            aria-label={L.clock}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <Clock className="size-3.5 shrink-0" aria-hidden />
            <time suppressHydrationWarning className="font-mono text-sm tabular-nums text-fg">
              {clockText}
            </time>
          </div>

          <span className="hidden h-4 w-px bg-border sm:inline-block" aria-hidden />

          {/* 演讲计时器 */}
          <div data-slot="presenter-timer" className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-slot="presenter-timer-mode"
              onClick={() =>
                setActiveTimerMode((m) => (m === "elapsed" ? "countdown" : "elapsed"))
              }
              className="rounded-md border border-border bg-bg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {activeTimerMode === "elapsed" ? L.elapsed : L.countdown}
            </button>

            <span
              data-slot="presenter-timer-value"
              data-mode={activeTimerMode}
              data-overtime={activeTimerMode === "countdown" && displaySeconds < 0 ? "true" : undefined}
              className={cn("min-w-[4.5rem] text-center font-mono text-sm font-semibold tabular-nums", timerColorClass)}
            >
              {formatDuration(displaySeconds)}
            </span>

            <button
              type="button"
              data-slot="presenter-timer-toggle"
              aria-label={timerRunning ? L.pause : L.start}
              aria-pressed={timerRunning}
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2 py-1 text-xs text-fg transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {timerRunning ? (
                <>
                  <Pause className="size-3" aria-hidden />
                  <span>{L.pause}</span>
                </>
              ) : (
                <>
                  <Play className="size-3" aria-hidden />
                  <span>{L.start}</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-slot="presenter-timer-reset"
              aria-label={L.reset}
              onClick={() => {
                setTimerRunning(false);
                setElapsedSeconds(0);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RefreshCw className="size-3" aria-hidden />
              <span>{L.reset}</span>
            </button>
          </div>

          {headerExtra}
        </div>
      </header>

      {/* 主工作区：左当前页大预览 + 右上下一页预览与演讲者备注 */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,1fr)]">
        {/* 左：当前页 */}
        <section
          data-slot="presenter-current"
          aria-label={L.currentSlide}
          className="flex min-w-0 flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-surface"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2 text-xs">
            <span className="font-medium text-fg">{L.currentSlide}</span>
            {currentSlide?.title && (
              <span className="truncate text-muted-foreground">{currentSlide.title}</span>
            )}
          </div>
          <div className="p-2.5">
            <div className="aspect-video w-full overflow-hidden rounded-md border border-border bg-bg">
              {hasSlides ? (
                <FitScreen
                  designWidth={designWidth}
                  designHeight={designHeight}
                  interactive={false}
                >
                  {renderSlideContent(currentSlide, curIndex, curStep, true)}
                </FitScreen>
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                  {L.endOfDeck}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 右侧栏：上为下一项预览，下为演讲者备注 */}
        <div className="flex min-w-0 flex-col gap-3">
          {/* 下一项预览 */}
          <section
            data-slot="presenter-next"
            aria-label={L.nextSlide}
            className="flex min-w-0 flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-surface"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2 text-xs">
              <span className="truncate font-medium text-muted-foreground">
                {nextPreviewHeading}
              </span>
            </div>
            <div className="p-2.5">
              <div className="aspect-video w-full overflow-hidden rounded-md border border-border bg-bg">
                {nextPreview.kind === "end" ? (
                  <div
                    data-slot="presenter-end"
                    className="flex h-full w-full items-center justify-center px-4 text-center text-sm text-muted-foreground"
                  >
                    {L.endOfDeck}
                  </div>
                ) : (
                  <FitScreen
                    designWidth={designWidth}
                    designHeight={designHeight}
                    interactive={false}
                  >
                    {renderSlideContent(
                      nextPreviewSlide,
                      nextPreview.slideIndex,
                      nextPreview.step,
                      false,
                    )}
                  </FitScreen>
                )}
              </div>
            </div>
          </section>

          {/* 演讲者备注 */}
          <section
            data-slot="presenter-notes"
            aria-label={L.speakerNotes}
            className="flex min-h-40 min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-surface"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2 text-xs">
              <span className="font-medium text-fg">{L.speakerNotes}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  data-slot="presenter-notes-smaller"
                  aria-label={L.fontSmaller}
                  disabled={notesFontSize <= NOTES_FONT_MIN}
                  onClick={() => setNotesFontSize((s) => clampNotesFontSize(s - 2))}
                  className="rounded border border-border bg-bg px-1.5 py-0.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
                >
                  A-
                </button>
                <span
                  data-slot="presenter-notes-size"
                  className="min-w-9 text-center text-[11px] tabular-nums text-muted-foreground"
                >
                  {notesFontSize}px
                </span>
                <button
                  type="button"
                  data-slot="presenter-notes-larger"
                  aria-label={L.fontLarger}
                  disabled={notesFontSize >= NOTES_FONT_MAX}
                  onClick={() => setNotesFontSize((s) => clampNotesFontSize(s + 2))}
                  className="rounded border border-border bg-bg px-1.5 py-0.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
                >
                  A+
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {noteText ? (
                <div
                  data-slot="presenter-notes-body"
                  className="whitespace-pre-wrap leading-relaxed text-fg"
                  style={{ fontSize: `${notesFontSize}px` }}
                >
                  {noteText}
                </div>
              ) : (
                <p
                  data-slot="presenter-notes-empty"
                  className="text-sm text-muted-foreground"
                >
                  {L.noNotes}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* 底栏：上一页 / 下一页与快速跳页选择器 */}
      <footer
        data-slot="presenter-footer"
        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius)] border border-border bg-surface px-3 py-2"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-slot="presenter-prev"
            disabled={isAtStart}
            onClick={handlePrev}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-3.5" aria-hidden />
            <span>{L.prev}</span>
          </button>

          <button
            type="button"
            data-slot="presenter-next-btn"
            disabled={isAtEnd}
            onClick={handleNext}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{L.next}</span>
            <ChevronRight className="size-3.5" aria-hidden />
          </button>

          <select
            data-slot="presenter-jump"
            aria-label={L.jumpTo}
            disabled={!hasSlides}
            value={hasSlides ? curIndex : ""}
            onChange={(e) => handleGoTo(Number(e.target.value), 0)}
            className="h-8 max-w-60 rounded-md border border-border bg-bg px-2 text-xs text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
          >
            {slides.map((slide, i) => (
              <option key={slide.id ?? i} value={i}>
                {L.slideOption!(i + 1, slide.title)}
              </option>
            ))}
          </select>
        </div>

        {footerExtra && <div className="flex items-center gap-2">{footerExtra}</div>}
      </footer>
    </div>
  );
}
PresenterView.displayName = "PresenterView";
