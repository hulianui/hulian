"use client";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { useComponentLocale } from "../config/locale-context";
import {
  createStrokeId,
  hitTestStroke,
  normalizePoint,
  pruneLaserPoints,
  strokeToSvgPath,
} from "./stage-draw-core";
import type {
  StageDrawLabels,
  StageDrawLaserPoint,
  StageDrawProps,
  StageDrawRect,
  StageDrawStroke,
  StageDrawTool,
} from "./stage-draw.types";

const DEFAULT_SIZE = { width: 1000, height: 562.5 };
const DEFAULT_COLOR = "#ef4444";
const DEFAULT_LASER_COLOR = "#ef4444";
const DEFAULT_PRESET_COLORS = [
  "#ef4444",
  "#f59e0b",
  "#22c55e",
  "#3b82f6",
  "#8b5cf6",
];
const MAX_HISTORY = 100;
const MIN_POINT_DELTA_SQ = 0.0005 * 0.0005;

const FALLBACK_LABELS: StageDrawLabels = {
  stage: "演示标注画布",
  none: "穿透模式",
  pen: "画笔",
  highlighter: "荧光笔",
  laser: "激光笔",
  eraser: "橡皮擦",
  undo: "撤销",
  redo: "重做",
  clear: "清空",
};

const EMPTY_STROKES: StageDrawStroke[] = [];

const TOOLS: StageDrawTool[] = ["none", "pen", "highlighter", "laser", "eraser"];

function nowMs(): number {
  return typeof performance !== "undefined" && typeof performance.now === "function"
    ? performance.now()
    : Date.now();
}

function StageDrawImpl({
  tool,
  strokes,
  defaultStrokes,
  onStrokesChange,
  color,
  strokeWidth = 3,
  highlighterOpacity = 0.35,
  laserColor = DEFAULT_LASER_COLOR,
  laserDecayMs = 750,
  eraserRadius = 0.025,
  toolbar = false,
  onToolChange,
  onColorChange,
  presetColors = DEFAULT_PRESET_COLORS,
  disabled = false,
  apiRef,
  labels,
  className,
}: StageDrawProps) {
  const localeLabels = useComponentLocale().stageDraw;
  const L = useMemo(
    () => ({ ...FALLBACK_LABELS, ...localeLabels, ...labels }),
    [localeLabels, labels],
  );

  // Tool & color support controlled or uncontrolled (useful when `toolbar` is enabled standalone).
  const isToolControlled = tool !== undefined;
  const [innerTool, setInnerTool] = useState<StageDrawTool>("none");
  const activeTool: StageDrawTool = isToolControlled ? tool : innerTool;

  const isColorControlled = color !== undefined;
  const [innerColor, setInnerColor] = useState<string>(DEFAULT_COLOR);
  const activeColor: string = isColorControlled ? color : innerColor;

  // Strokes controlled vs uncontrolled.
  const isStrokesControlled = strokes !== undefined;
  const [innerStrokes, setInnerStrokes] = useState<StageDrawStroke[]>(
    () => defaultStrokes ?? EMPTY_STROKES,
  );
  const currentStrokes = isStrokesControlled ? strokes : innerStrokes;

  const currentStrokesRef = useRef<StageDrawStroke[]>(currentStrokes);
  currentStrokesRef.current = currentStrokes;

  const isStrokesControlledRef = useRef(isStrokesControlled);
  isStrokesControlledRef.current = isStrokesControlled;

  const onStrokesChangeRef = useRef(onStrokesChange);
  onStrokesChangeRef.current = onStrokesChange;

  // Undo / Redo history stack.
  const historyRef = useRef<{ past: StageDrawStroke[][]; future: StageDrawStroke[][] }>({
    past: [],
    future: [],
  });
  const [historyFlags, setHistoryFlags] = useState({ canUndo: false, canRedo: false });

  const syncHistoryFlags = useCallback(() => {
    const nextCanUndo = historyRef.current.past.length > 0;
    const nextCanRedo = historyRef.current.future.length > 0;
    setHistoryFlags((prev) =>
      prev.canUndo === nextCanUndo && prev.canRedo === nextCanRedo
        ? prev
        : { canUndo: nextCanUndo, canRedo: nextCanRedo },
    );
  }, []);

  const commitStrokes = useCallback(
    (next: StageDrawStroke[], snapshotBefore?: StageDrawStroke[]) => {
      const prev = snapshotBefore ?? currentStrokesRef.current;
      const past = [...historyRef.current.past, prev];
      if (past.length > MAX_HISTORY) {
        past.splice(0, past.length - MAX_HISTORY);
      }
      historyRef.current = { past, future: [] };
      currentStrokesRef.current = next;
      if (!isStrokesControlledRef.current) {
        setInnerStrokes(next);
      }
      syncHistoryFlags();
      onStrokesChangeRef.current?.(next);
    },
    [syncHistoryFlags],
  );

  const undo = useCallback(() => {
    const { past, future } = historyRef.current;
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    historyRef.current = {
      past: past.slice(0, -1),
      future: [currentStrokesRef.current, ...future],
    };
    currentStrokesRef.current = previous;
    if (!isStrokesControlledRef.current) {
      setInnerStrokes(previous);
    }
    syncHistoryFlags();
    onStrokesChangeRef.current?.(previous);
  }, [syncHistoryFlags]);

  const redo = useCallback(() => {
    const { past, future } = historyRef.current;
    if (future.length === 0) return;
    const [next, ...restFuture] = future;
    historyRef.current = {
      past: [...past, currentStrokesRef.current],
      future: restFuture,
    };
    currentStrokesRef.current = next;
    if (!isStrokesControlledRef.current) {
      setInnerStrokes(next);
    }
    syncHistoryFlags();
    onStrokesChangeRef.current?.(next);
  }, [syncHistoryFlags]);

  const clear = useCallback(() => {
    if (currentStrokesRef.current.length === 0) return;
    commitStrokes([]);
  }, [commitStrokes]);

  const canUndo = useCallback(() => historyRef.current.past.length > 0, []);
  const canRedo = useCallback(() => historyRef.current.future.length > 0, []);

  // Expose imperative API handle.
  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = { undo, redo, clear, canUndo, canRedo };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, undo, redo, clear, canUndo, canRedo]);

  // Responsive container measurement via ResizeObserver (defaults to 1000x562.5 in SSR/jsdom).
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState(DEFAULT_SIZE);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const update = (w: number, h: number) => {
      if (w > 0 && h > 0) {
        setSize((prev) =>
          Math.abs(prev.width - w) < 0.5 && Math.abs(prev.height - h) < 0.5
            ? prev
            : { width: w, height: h },
        );
      }
    };

    const rect = el.getBoundingClientRect();
    update(rect.width, rect.height);

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const box = entry.contentRect;
        update(box.width, box.height);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Active freehand draft stroke.
  const [draftStroke, setDraftStroke] = useState<StageDrawStroke | null>(null);
  const draftStrokeRef = useRef<StageDrawStroke | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  // Active eraser gesture state (hides erased strokes live, commits as 1 undoable step on pointerUp).
  const [erasedIds, setErasedIds] = useState<Set<string> | null>(null);
  const erasingRef = useRef<{
    pointerId: number;
    snapshot: StageDrawStroke[];
    erased: Set<string>;
  } | null>(null);

  // Ephemeral laser pointer trail driven by requestAnimationFrame (stops immediately when empty).
  const laserPointsRef = useRef<StageDrawLaserPoint[]>([]);
  const rafRef = useRef<number | null>(null);
  const [laserFrame, setLaserFrame] = useState<{
    points: StageDrawLaserPoint[];
    now: number;
  }>({ points: [], now: 0 });

  const stopLaserLoop = useCallback(() => {
    if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const laserDecayRef = useRef(laserDecayMs);
  laserDecayRef.current = laserDecayMs;

  const startLaserLoop = useCallback(() => {
    if (rafRef.current !== null || typeof requestAnimationFrame !== "function") return;
    const tick = () => {
      const now = nowMs();
      const pruned = pruneLaserPoints(laserPointsRef.current, now, laserDecayRef.current);
      laserPointsRef.current = pruned;
      setLaserFrame({ points: pruned, now });
      if (pruned.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  // Cancel active gestures & laser loop when tool switches or disabled changes or on unmount.
  useEffect(() => {
    draftStrokeRef.current = null;
    setDraftStroke(null);
    activePointerIdRef.current = null;
    erasingRef.current = null;
    setErasedIds(null);
    if (activeTool !== "laser" || disabled) {
      stopLaserLoop();
      if (laserPointsRef.current.length > 0) {
        laserPointsRef.current = [];
        setLaserFrame({ points: [], now: 0 });
      }
    }
  }, [activeTool, disabled, stopLaserLoop]);

  useEffect(() => {
    return () => {
      stopLaserLoop();
    };
  }, [stopLaserLoop]);

  const getEffectiveRect = useCallback((el: HTMLDivElement): StageDrawRect => {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    }
    return { left: rect.left, top: rect.top, width: size.width, height: size.height };
  }, [size.height, size.width]);

  const pushLaserPoint = useCallback(
    (x: number, y: number) => {
      const now = nowMs();
      const next = pruneLaserPoints(
        [...laserPointsRef.current, { x, y, t: now }],
        now,
        laserDecayRef.current,
      );
      laserPointsRef.current = next;
      setLaserFrame({ points: next, now });
      startLaserLoop();
    },
    [startLaserLoop],
  );

  const eraseAtPoint = useCallback(
    (x: number, y: number) => {
      const session = erasingRef.current;
      if (!session) return;
      let changed = false;
      for (const stroke of session.snapshot) {
        if (session.erased.has(stroke.id)) continue;
        if (hitTestStroke(stroke, { x, y }, eraserRadius)) {
          session.erased.add(stroke.id);
          changed = true;
        }
      }
      if (changed) {
        setErasedIds(new Set(session.erased));
      }
    },
    [eraserRadius],
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || activeTool === "none") return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (target?.closest?.('[data-slot="stage-draw-toolbar"]')) return;

    const rect = getEffectiveRect(e.currentTarget);
    const pt = normalizePoint(
      e.clientX,
      e.clientY,
      rect,
      typeof e.pressure === "number" && e.pressure > 0 ? e.pressure : undefined,
    );

    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // jsdom or synthetic events may not support pointer capture
    }

    if (activeTool === "laser") {
      activePointerIdRef.current = e.pointerId;
      pushLaserPoint(pt.x, pt.y);
      return;
    }

    if (activeTool === "eraser") {
      erasingRef.current = {
        pointerId: e.pointerId,
        snapshot: currentStrokesRef.current,
        erased: new Set(),
      };
      eraseAtPoint(pt.x, pt.y);
      return;
    }

    if (activeTool === "pen" || activeTool === "highlighter") {
      const nextStroke: StageDrawStroke = {
        id: createStrokeId(),
        tool: activeTool,
        color: activeColor,
        width: activeTool === "highlighter" ? strokeWidth * 5 : strokeWidth,
        opacity: activeTool === "highlighter" ? highlighterOpacity : 1,
        points: [pt],
      };
      activePointerIdRef.current = e.pointerId;
      draftStrokeRef.current = nextStroke;
      setDraftStroke(nextStroke);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || activeTool === "none") return;

    const target = e.target as HTMLElement | null;
    if (
      activePointerIdRef.current === null &&
      erasingRef.current === null &&
      target?.closest?.('[data-slot="stage-draw-toolbar"]')
    ) {
      return;
    }

    const rect = getEffectiveRect(e.currentTarget);
    const pt = normalizePoint(
      e.clientX,
      e.clientY,
      rect,
      typeof e.pressure === "number" && e.pressure > 0 ? e.pressure : undefined,
    );

    if (activeTool === "laser") {
      pushLaserPoint(pt.x, pt.y);
      return;
    }

    if (activeTool === "eraser") {
      if (erasingRef.current && erasingRef.current.pointerId === e.pointerId) {
        eraseAtPoint(pt.x, pt.y);
      }
      return;
    }

    if (
      (activeTool === "pen" || activeTool === "highlighter") &&
      draftStrokeRef.current &&
      activePointerIdRef.current === e.pointerId
    ) {
      const prevPoints = draftStrokeRef.current.points;
      const last = prevPoints[prevPoints.length - 1];
      if (last) {
        const dx = pt.x - last.x;
        const dy = pt.y - last.y;
        if (dx * dx + dy * dy < MIN_POINT_DELTA_SQ) return;
      }
      const updated: StageDrawStroke = {
        ...draftStrokeRef.current,
        points: [...prevPoints, pt],
      };
      draftStrokeRef.current = updated;
      setDraftStroke(updated);
    }
  };

  const finishGesture = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture?.(e.pointerId);
      }
    } catch {
      // ignore synthetic events
    }

    if (activeTool === "laser") {
      if (activePointerIdRef.current === e.pointerId) {
        activePointerIdRef.current = null;
      }
      return;
    }

    if (erasingRef.current && erasingRef.current.pointerId === e.pointerId) {
      const session = erasingRef.current;
      erasingRef.current = null;
      setErasedIds(null);
      if (!cancelled && session.erased.size > 0) {
        const remaining = session.snapshot.filter((s) => !session.erased.has(s.id));
        commitStrokes(remaining, session.snapshot);
      }
      return;
    }

    if (draftStrokeRef.current && activePointerIdRef.current === e.pointerId) {
      const finished = draftStrokeRef.current;
      draftStrokeRef.current = null;
      activePointerIdRef.current = null;
      setDraftStroke(null);
      if (!cancelled) {
        commitStrokes([...currentStrokesRef.current, finished]);
      }
    }
  };

  const selectTool = (next: StageDrawTool) => {
    if (disabled) return;
    if (!isToolControlled) setInnerTool(next);
    onToolChange?.(next);
  };

  const selectColor = (next: string) => {
    if (disabled) return;
    if (!isColorControlled) setInnerColor(next);
    onColorChange?.(next);
  };

  const passThrough = disabled || activeTool === "none";

  const visibleStrokes = useMemo(() => {
    if (!erasedIds || erasedIds.size === 0) return currentStrokes;
    return currentStrokes.filter((s) => !erasedIds.has(s.id));
  }, [currentStrokes, erasedIds]);

  const cursorClass =
    passThrough
      ? undefined
      : activeTool === "eraser"
        ? "cursor-cell"
        : "cursor-crosshair";

  return (
    <div
      ref={rootRef}
      data-slot="stage-draw"
      data-tool={activeTool}
      data-disabled={disabled ? "" : undefined}
      aria-label={L.stage}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishGesture(e, false)}
      onPointerCancel={(e) => finishGesture(e, true)}
      className={cn(
        "absolute inset-0 select-none overflow-hidden",
        passThrough ? "pointer-events-none" : "pointer-events-auto touch-none",
        cursorClass,
        className,
      )}
    >
      <svg
        data-slot="stage-draw-canvas"
        viewBox={`0 0 ${size.width} ${size.height}`}
        className="pointer-events-none block h-full w-full"
        aria-hidden
      >
        {visibleStrokes.map((stroke) => {
          const d = strokeToSvgPath(stroke.points, size.width, size.height);
          if (!d) return null;
          const opacity =
            stroke.opacity ?? (stroke.tool === "highlighter" ? highlighterOpacity : 1);
          return (
            <path
              key={stroke.id}
              data-slot="stage-draw-stroke"
              data-stroke-id={stroke.id}
              data-stroke-tool={stroke.tool}
              d={d}
              fill="none"
              stroke={stroke.color}
              strokeWidth={stroke.width}
              strokeOpacity={opacity}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}

        {draftStroke && (
          <path
            data-slot="stage-draw-draft"
            data-stroke-tool={draftStroke.tool}
            d={strokeToSvgPath(draftStroke.points, size.width, size.height)}
            fill="none"
            stroke={draftStroke.color}
            strokeWidth={draftStroke.width}
            strokeOpacity={
              draftStroke.opacity ??
              (draftStroke.tool === "highlighter" ? highlighterOpacity : 1)
            }
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {laserFrame.points.length > 0 && (
          <g data-slot="stage-draw-laser">
            {laserFrame.points.map((pt, idx) => {
              if (idx === 0) return null;
              const prev = laserFrame.points[idx - 1];
              const age = Math.max(0, laserFrame.now - pt.t);
              const life = Math.max(0, Math.min(1, 1 - age / Math.max(1, laserDecayMs)));
              if (life <= 0) return null;
              const x1 = prev.x * size.width;
              const y1 = prev.y * size.height;
              const x2 = pt.x * size.width;
              const y2 = pt.y * size.height;
              return (
                <g key={idx}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={laserColor}
                    strokeWidth={Math.max(2, life * 10)}
                    strokeOpacity={life * 0.28}
                    strokeLinecap="round"
                  />
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={laserColor}
                    strokeWidth={Math.max(1, life * 4)}
                    strokeOpacity={life * 0.9}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
            {(() => {
              const head = laserFrame.points[laserFrame.points.length - 1];
              const age = Math.max(0, laserFrame.now - head.t);
              const life = Math.max(0, Math.min(1, 1 - age / Math.max(1, laserDecayMs)));
              if (life <= 0) return null;
              const cx = head.x * size.width;
              const cy = head.y * size.height;
              return (
                <>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={4 + life * 10}
                    fill={laserColor}
                    fillOpacity={life * 0.24}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={1.5 + life * 4.5}
                    fill={laserColor}
                    fillOpacity={life * 0.95}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={0.8 + life * 2}
                    fill="#ffffff"
                    fillOpacity={life * 0.9}
                  />
                </>
              );
            })()}
          </g>
        )}
      </svg>

      {toolbar && (
        <div
          role="toolbar"
          aria-label={L.stage}
          data-slot="stage-draw-toolbar"
          onPointerDown={(e) => e.stopPropagation()}
          className={cn(
            "pointer-events-auto absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-hairline bg-surface/95 px-2 py-1.5 text-fg shadow-md backdrop-blur-sm",
            disabled && "opacity-[var(--hl-opacity-disabled,0.5)]",
          )}
        >
          {TOOLS.map((t) => (
            <ToolbarBtn
              key={t}
              data-slot="stage-draw-tool"
              data-tool={t}
              label={L[t]}
              active={activeTool === t}
              disabled={disabled}
              onClick={() => selectTool(t)}
            >
              <ToolIcon tool={t} />
            </ToolbarBtn>
          ))}

          {presetColors.length > 0 && (
            <>
              <span aria-hidden className="mx-0.5 h-4 w-px bg-border" />
              <div className="flex items-center gap-1 px-0.5">
                {presetColors.map((c) => {
                  const selected = activeColor === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      data-slot="stage-draw-color"
                      data-color={c}
                      disabled={disabled}
                      aria-label={c}
                      aria-pressed={selected}
                      title={c}
                      onClick={() => selectColor(c)}
                      onPointerDown={(e) => e.stopPropagation()}
                      className={cn(
                        "inline-flex size-5 items-center justify-center rounded-full outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed",
                        selected && "ring-2 ring-primary ring-offset-1 ring-offset-surface",
                      )}
                    >
                      <span
                        className="size-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: c }}
                      />
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <span aria-hidden className="mx-0.5 h-4 w-px bg-border" />

          <ToolbarBtn
            data-slot="stage-draw-undo"
            label={L.undo}
            disabled={disabled || !historyFlags.canUndo}
            onClick={undo}
          >
            <path d="M7 6L3 10l4 4M4 10h8a4 4 0 1 1 0 8h-2" strokeLinecap="round" strokeLinejoin="round" />
          </ToolbarBtn>
          <ToolbarBtn
            data-slot="stage-draw-redo"
            label={L.redo}
            disabled={disabled || !historyFlags.canRedo}
            onClick={redo}
          >
            <path d="M13 6l4 4-4 4M16 10H8a4 4 0 1 0 0 8h2" strokeLinecap="round" strokeLinejoin="round" />
          </ToolbarBtn>
          <ToolbarBtn
            data-slot="stage-draw-clear"
            label={L.clear}
            disabled={disabled || currentStrokes.length === 0}
            onClick={clear}
          >
            <path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10" strokeLinecap="round" strokeLinejoin="round" />
          </ToolbarBtn>
        </div>
      )}
    </div>
  );
}
StageDrawImpl.displayName = "StageDraw";

export const StageDraw = memo(StageDrawImpl);
StageDraw.displayName = "StageDraw";

function ToolbarBtn({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
  ...rest
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
  "data-slot"?: string;
  "data-tool"?: StageDrawTool;
}) {
  return (
    <button
      {...rest}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={rest["data-tool"] ? active : undefined}
      disabled={disabled}
      onClick={onClick}
      onPointerDown={(e) => e.stopPropagation()}
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-surface-hover hover:text-fg",
      )}
    >
      <svg
        viewBox="0 0 20 20"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        aria-hidden
      >
        {children}
      </svg>
    </button>
  );
}

function ToolIcon({ tool }: { tool: StageDrawTool }) {
  switch (tool) {
    case "none":
      return (
        <path
          d="M5 3.5L15 10l-4.5 1.2L8.8 15.5 5 3.5Z"
          strokeLinejoin="round"
        />
      );
    case "pen":
      return (
        <path
          d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case "highlighter":
      return (
        <>
          <path
            d="M11.5 3.5l5 5-7 7H5.5l-1-1 7-11Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M4 17h12" strokeLinecap="round" />
        </>
      );
    case "laser":
      return (
        <>
          <circle cx="10" cy="10" r="2.2" fill="currentColor" stroke="none" />
          <path
            d="M10 3v2.5M10 14.5V17M3 10h2.5M14.5 10H17M5.1 5.1l1.8 1.8M13.1 13.1l1.8 1.8M14.9 5.1l-1.8 1.8M6.9 13.1l-1.8 1.8"
            strokeLinecap="round"
          />
        </>
      );
    case "eraser":
      return (
        <path
          d="M8.5 15.5h7M4.5 11.5l6.5-6.5a1.5 1.5 0 0 1 2.1 0l2.9 2.9a1.5 1.5 0 0 1 0 2.1l-5 5H7.2l-2.7-2.7a.6.6 0 0 1 0-.8Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
  }
}
