"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { GridPattern } from "../grid-pattern";
import { hasInteractiveAncestorWithin } from "../lib/drag-guard";
import { fitViewport, screenToCanvas, zoomAtPoint } from "../flow/flow-geometry";
import { useComponentLocale } from "../config/locale-context";
import {
  alignItems,
  canvasToScreen,
  computeResizeSmartGuides,
  computeRotation,
  computeRulerTicks,
  computeSmartGuides,
  distributeItems,
  itemsBounds,
  moveRect,
  rectFromPoints,
  rectsIntersect,
  resizeRect,
} from "./design-canvas-geometry";
import type {
  DesignCanvasAlignment,
  DesignCanvasApi,
  DesignCanvasDistribution,
  DesignCanvasItem,
  DesignCanvasLabels,
  DesignCanvasPoint,
  DesignCanvasProps,
  DesignCanvasRect,
  DesignCanvasResizeDirection,
  DesignCanvasSmartGuide,
  DesignCanvasViewport,
} from "./design-canvas.types";

// 视觉设计画布（"use client" · 零额外依赖 · 原生 Pointer Events）：
//  · 与 Flow 的分工：Flow 编排「节点 + 连线」的拓扑，DesignCanvas 编排「矩形在平面上的自由摆放」。
//    两者共用同一套视口数学（见 design-canvas-geometry 顶部注释），但语义与交互完全不同。
//  · 子元素识别走 **data 属性 + 事件委托**（closest("[data-canvas-item]")），消费方不必给每个子元素塞 ref。
//  · items 与 children 不是两套互斥 API：items 是「画布托管几何」的元素（可拖可 resize/旋转），
//    children 是自绘图层；两者都能被选中，区别只在画布认不认识它的矩形。
//  · 拖动 / resize / 旋转中途只改本地草稿，指针抬起才回吐 onItemsChange —— 与 Flow / Kanban 的受控范式一致。

const ZOOM_STEP = 1.2;
const FIT_PADDING = 48;
const DEFAULT_GRID = 40;
/** 网格线密到这个屏幕间距以下就不画了，否则缩小时整片糊成实色。 */
const MIN_GRID_SCREEN_GAP = 4;
const RULER_SIZE = 20;

// 内置兜底：没包 ConfigProvider 时 useComponentLocale() 取不到字典，仍要有可用的中文文案。
const FALLBACK_LABELS: DesignCanvasLabels = {
  canvas: "设计画布",
  item: "画布元素",
  zoomIn: "放大",
  zoomOut: "缩小",
  fitView: "适配视图",
  resetView: "复位视图",
};

const HANDLES: DesignCanvasResizeDirection[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

// 手柄定位：锚在选框的边 / 角上再各自回退半个身位，八个方位共用同一套 -translate-1/2。
const HANDLE_CLASS: Record<DesignCanvasResizeDirection, string> = {
  nw: "left-0 top-0 cursor-nwse-resize",
  n: "left-1/2 top-0 cursor-ns-resize",
  ne: "left-full top-0 cursor-nesw-resize",
  e: "left-full top-1/2 cursor-ew-resize",
  se: "left-full top-full cursor-nwse-resize",
  s: "left-1/2 top-full cursor-ns-resize",
  sw: "left-0 top-full cursor-nesw-resize",
  w: "left-0 top-1/2 cursor-ew-resize",
};

const ARROW_DELTA: Record<string, DesignCanvasPoint> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

type Gesture =
  | { kind: "pan"; startX: number; startY: number; pan: DesignCanvasPoint }
  | {
      kind: "marquee";
      startCanvas: DesignCanvasPoint;
      baseSelection: string[];
      additive: boolean;
    }
  | {
      kind: "move";
      ids: string[];
      clickedId: string;
      collapseOnClick: boolean;
      startX: number;
      startY: number;
      initialRects: Record<string, DesignCanvasRect>;
      groupBounds: DesignCanvasRect;
    }
  | {
      kind: "resize";
      id: string;
      dir: DesignCanvasResizeDirection;
      startX: number;
      startY: number;
      rect: DesignCanvasRect;
    }
  | {
      kind: "rotate";
      id: string;
      centerScreen: DesignCanvasPoint;
      startPointer: DesignCanvasPoint;
      initialRotation: number;
    };

interface DraftState {
  rects: Record<string, DesignCanvasRect>;
  rotations?: Record<string, number>;
}

const EMPTY_ITEMS: DesignCanvasItem[] = [];

function sameIds(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function dedupeIds(ids: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of ids) {
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function DesignCanvas({
  items = EMPTY_ITEMS,
  renderItem,
  onItemsChange,
  onItemDelete,
  onItemsDelete,
  children,
  zoom,
  defaultZoom = 1,
  onZoomChange,
  pan,
  defaultPan,
  onPanChange,
  selectedElement,
  defaultSelectedElement = null,
  onSelect,
  selectedElements,
  defaultSelectedElements,
  onSelectionChange,
  multiSelect,
  marquee,
  rotatable = true,
  rotationSnap = 15,
  smartGuides = false,
  smartGuideThreshold = 6,
  artboard,
  rulers = false,
  minZoom = 0.1,
  maxZoom = 4,
  grid = true,
  snap = 0,
  minItemSize = 8,
  wheelBehavior = "pan",
  controls = true,
  readOnly = false,
  className,
  labels,
  apiRef,
}: DesignCanvasProps) {
  // 优先级：labels prop > ConfigProvider 的 locale > 内置中文兜底。
  const localeLabels = useComponentLocale().designCanvas ?? FALLBACK_LABELS;
  const L = { ...localeLabels, ...labels };
  const containerRef = useRef<HTMLDivElement>(null);

  // ─── 受控 / 非受控视口 ────────────────────────────────────────────
  const [innerZoom, setInnerZoom] = useState(defaultZoom);
  const [innerPan, setInnerPan] = useState<DesignCanvasPoint>(defaultPan ?? { x: 0, y: 0 });
  const zoomControlled = zoom !== undefined;
  const panControlled = pan !== undefined;
  const curZoom = zoomControlled ? zoom : innerZoom;
  const curPan = panControlled ? pan : innerPan;
  const vp: DesignCanvasViewport = { x: curPan.x, y: curPan.y, zoom: curZoom };

  // ─── 受控 / 非受控单选与多选 ──────────────────────────────────────
  const isMultiEnabled = Boolean(
    multiSelect ||
      selectedElements !== undefined ||
      defaultSelectedElements !== undefined ||
      onSelectionChange !== undefined,
  );
  const marqueeEnabled = marquee ?? isMultiEnabled;

  const [innerSelIds, setInnerSelIds] = useState<string[]>(() => {
    if (defaultSelectedElements !== undefined) return dedupeIds(defaultSelectedElements);
    return defaultSelectedElement ? [defaultSelectedElement] : [];
  });

  const multiControlled = selectedElements !== undefined;
  const singleControlled = !multiControlled && selectedElement !== undefined;
  const selIds: string[] = useMemo(() => {
    if (multiControlled) return dedupeIds(selectedElements);
    if (singleControlled) return selectedElement ? [selectedElement] : [];
    return innerSelIds;
  }, [multiControlled, selectedElements, singleControlled, selectedElement, innerSelIds]);

  const sel: string | null = selIds[0] ?? null;
  const selSet = useMemo(() => new Set(selIds), [selIds]);

  const [draft, setDraft] = useState<DraftState | null>(null);
  const [activeGesture, setActiveGesture] = useState<Gesture["kind"] | null>(null);
  const [spaceDown, setSpaceDown] = useState(false);
  const [activeGuides, setActiveGuides] = useState<DesignCanvasSmartGuide[]>([]);
  const [marqueeRect, setMarqueeRect] = useState<DesignCanvasRect | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });

  const gesture = useRef<Gesture | null>(null);
  const moved = useRef(false);
  const suppressContextMenu = useRef(false);

  const itemById = useMemo(() => {
    const m = new Map<string, DesignCanvasItem>();
    for (const it of items) m.set(it.id, it);
    return m;
  }, [items]);

  const artboardRect: DesignCanvasRect | undefined = useMemo(
    () => (artboard ? { x: 0, y: 0, width: artboard.width, height: artboard.height } : undefined),
    [artboard],
  );

  // 标尺开启时测量容器尺寸
  useEffect(() => {
    if (!rulers) return;
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth || el.getBoundingClientRect().width;
      const h = el.clientHeight || el.getBoundingClientRect().height;
      if (w > 0 && h > 0) {
        setContainerSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rulers]);

  // 最新值快照：window 监听是一次性稳定函数，靠它读到最新 props/state，杜绝过期闭包（照 Flow）。
  const latest = useRef({
    vp,
    sel,
    selIds,
    items,
    draft,
    snap,
    minItemSize,
    minZoom,
    maxZoom,
    wheelBehavior,
    zoomControlled,
    panControlled,
    multiControlled,
    singleControlled,
    isMultiEnabled,
    smartGuides,
    smartGuideThreshold,
    rotationSnap,
    artboardRect,
    onZoomChange,
    onPanChange,
    onSelect,
    onSelectionChange,
    onItemsChange,
    onItemDelete,
    onItemsDelete,
  });
  latest.current = {
    vp,
    sel,
    selIds,
    items,
    draft,
    snap,
    minItemSize,
    minZoom,
    maxZoom,
    wheelBehavior,
    zoomControlled,
    panControlled,
    multiControlled,
    singleControlled,
    isMultiEnabled,
    smartGuides,
    smartGuideThreshold,
    rotationSnap,
    artboardRect,
    onZoomChange,
    onPanChange,
    onSelect,
    onSelectionChange,
    onItemsChange,
    onItemDelete,
    onItemsDelete,
  };

  /** 写视口：zoom / pan 各自判断是否受控，只回吐真正变了的那一半。 */
  const applyViewport = useCallback((next: DesignCanvasViewport) => {
    const l = latest.current;
    if (next.zoom !== l.vp.zoom) {
      if (!l.zoomControlled) setInnerZoom(next.zoom);
      l.onZoomChange?.(next.zoom);
    }
    if (next.x !== l.vp.x || next.y !== l.vp.y) {
      const p = { x: next.x, y: next.y };
      if (!l.panControlled) setInnerPan(p);
      l.onPanChange?.(p);
    }
  }, []);

  const setSelection = useCallback((rawIds: string[]) => {
    const l = latest.current;
    const nextIds = dedupeIds(rawIds);
    if (sameIds(l.selIds, nextIds)) return;
    if (!l.multiControlled && !l.singleControlled) {
      setInnerSelIds(nextIds);
    }
    l.onSelectionChange?.(nextIds);
    const prevPrimary = l.selIds[0] ?? null;
    const nextPrimary = nextIds[0] ?? null;
    if (prevPrimary !== nextPrimary) {
      l.onSelect?.(nextPrimary);
    }
  }, []);

  const select = useCallback(
    (id: string | null) => {
      setSelection(id ? [id] : []);
    },
    [setSelection],
  );

  const commitDraft = useCallback((d: DraftState) => {
    const l = latest.current;
    if (!l.onItemsChange) return;
    l.onItemsChange(
      l.items.map((it) => {
        const nextRect = d.rects[it.id];
        const nextRot = d.rotations?.[it.id];
        if (!nextRect && nextRot === undefined) return it;
        return {
          ...it,
          ...(nextRect ?? {}),
          ...(nextRot !== undefined ? { rotation: nextRot } : {}),
        };
      }),
    );
  }, []);

  const commitRect = useCallback(
    (id: string, rect: DesignCanvasRect) => {
      commitDraft({ rects: { [id]: rect } });
    },
    [commitDraft],
  );

  const deleteIds = useCallback((ids: string[]) => {
    const l = latest.current;
    if (ids.length === 0) return;
    if (l.onItemsDelete) {
      l.onItemsDelete(ids);
      return;
    }
    if (l.onItemDelete) {
      for (const id of ids) l.onItemDelete(id);
    }
  }, []);

  // ─── 指针手势 ────────────────────────────────────────────────────
  // 一次性创建、互相引用以便彼此解绑（稳定身份，全程不重建）。
  const handlers = useRef<{
    move: (e: PointerEvent) => void;
    up: (e: PointerEvent) => void;
    cancel: (e: PointerEvent) => void;
  } | null>(null);
  if (!handlers.current) {
    const move = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g) return;
      const l = latest.current;
      moved.current = true;
      if (g.kind === "pan") {
        applyViewport({
          zoom: l.vp.zoom,
          x: g.pan.x + (e.clientX - g.startX),
          y: g.pan.y + (e.clientY - g.startY),
        });
        return;
      }

      if (g.kind === "marquee") {
        const containerRect = containerRef.current?.getBoundingClientRect();
        const sx = e.clientX - (containerRect?.left ?? 0);
        const sy = e.clientY - (containerRect?.top ?? 0);
        const currentCanvas = screenToCanvas(sx, sy, l.vp);
        const box = rectFromPoints(g.startCanvas, currentCanvas);
        setMarqueeRect(box);
        const hitIds = l.items.filter((it) => rectsIntersect(rectOf(it), box)).map((it) => it.id);
        setSelection(g.additive ? [...g.baseSelection, ...hitIds] : hitIds);
        return;
      }

      if (g.kind === "rotate") {
        const containerRect = containerRef.current?.getBoundingClientRect();
        const pointer: DesignCanvasPoint = {
          x: e.clientX - (containerRect?.left ?? 0),
          y: e.clientY - (containerRect?.top ?? 0),
        };
        const snapStep = e.shiftKey ? l.rotationSnap : 0;
        const rot = computeRotation(
          g.centerScreen,
          pointer,
          g.startPointer,
          g.initialRotation,
          snapStep,
        );
        setDraft({ rects: {}, rotations: { [g.id]: rot } });
        return;
      }

      const dx = (e.clientX - g.startX) / l.vp.zoom;
      const dy = (e.clientY - g.startY) / l.vp.zoom;

      if (g.kind === "move") {
        let finalDx = dx;
        let finalDy = dy;
        let guides: DesignCanvasSmartGuide[] = [];

        if (l.snap > 0) {
          const snappedGroup = moveRect(g.groupBounds, dx, dy, l.snap);
          finalDx = snappedGroup.x - g.groupBounds.x;
          finalDy = snappedGroup.y - g.groupBounds.y;
        }

        if (l.smartGuides) {
          const movingGroup: DesignCanvasRect = {
            x: g.groupBounds.x + finalDx,
            y: g.groupBounds.y + finalDy,
            width: g.groupBounds.width,
            height: g.groupBounds.height,
          };
          const movingSet = new Set(g.ids);
          const targets: DesignCanvasRect[] = l.items
            .filter((it) => !movingSet.has(it.id))
            .map(rectOf);
          if (l.artboardRect) targets.push(l.artboardRect);
          const thresholdWorld = l.smartGuideThreshold / l.vp.zoom;
          const sg = computeSmartGuides(movingGroup, targets, thresholdWorld);
          finalDx = sg.x - g.groupBounds.x;
          finalDy = sg.y - g.groupBounds.y;
          guides = sg.guides;
        }

        const nextRects: Record<string, DesignCanvasRect> = {};
        for (const id of g.ids) {
          const orig = g.initialRects[id];
          if (!orig) continue;
          nextRects[id] = {
            x: orig.x + finalDx,
            y: orig.y + finalDy,
            width: orig.width,
            height: orig.height,
          };
        }
        setActiveGuides(guides);
        setDraft({ rects: nextRects });
        return;
      }

      // resize
      let resized = resizeRect(g.rect, g.dir, dx, dy, {
        minWidth: l.minItemSize,
        minHeight: l.minItemSize,
        snap: l.snap,
      });
      let guides: DesignCanvasSmartGuide[] = [];
      if (l.smartGuides) {
        const targets: DesignCanvasRect[] = l.items.filter((it) => it.id !== g.id).map(rectOf);
        if (l.artboardRect) targets.push(l.artboardRect);
        const sg = computeResizeSmartGuides(
          resized,
          g.dir,
          targets,
          l.smartGuideThreshold / l.vp.zoom,
          l.minItemSize,
          l.minItemSize,
        );
        resized = sg.rect;
        guides = sg.guides;
      }
      setActiveGuides(guides);
      setDraft({ rects: { [g.id]: resized } });
    };

    const disarm = () => {
      gesture.current = null;
      setDraft(null);
      setActiveGesture(null);
      setActiveGuides([]);
      setMarqueeRect(null);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };

    const up = () => {
      const g = gesture.current;
      const l = latest.current;
      if (g) {
        if (g.kind === "move" && !moved.current && g.collapseOnClick) {
          setSelection([g.clickedId]);
        } else if (
          (g.kind === "move" || g.kind === "resize" || g.kind === "rotate") &&
          l.draft &&
          moved.current
        ) {
          commitDraft(l.draft);
        }
      }
      disarm();
    };

    // pointercancel = 浏览器抢走了这次指针（触摸被滚动接管、系统手势介入…）。
    // 用户并没有「放手确认」，所以丢弃草稿而不是提交 —— 提交会把一次被打断的误触写成真实编辑。
    // 平移是即时生效的，无草稿可丢，取消即停在当前位置。
    const cancel = () => disarm();
    handlers.current = { move, up, cancel };
  }

  useEffect(() => {
    return () => {
      const h = handlers.current;
      if (!h) return;
      window.removeEventListener("pointermove", h.move);
      window.removeEventListener("pointerup", h.up);
      window.removeEventListener("pointercancel", h.cancel);
    };
  }, []);

  const arm = (g: Gesture, e: ReactPointerEvent) => {
    gesture.current = g;
    moved.current = false;
    setActiveGesture(g.kind);
    // best-effort：捕获失败（jsdom / 指针已释放 / 非可捕获设备）不影响手势 ——
    // 真正驱动手势的是下面的 window 监听，捕获只是让光标与 hover 态在拖出元素后仍然跟手。
    try {
      (e.currentTarget as Element | null)?.setPointerCapture?.(e.pointerId);
    } catch {
      /* 忽略：捕获是锦上添花，不是手势的前提 */
    }
    const h = handlers.current!;
    window.addEventListener("pointermove", h.move);
    window.addEventListener("pointerup", h.up);
    window.addEventListener("pointercancel", h.cancel);
  };

  const onCanvasPointerDown = (e: ReactPointerEvent) => {
    if (e.button === 2) suppressContextMenu.current = true;
    const wantsPan = e.button === 1 || e.button === 2 || (e.button === 0 && spaceDown);
    if (wantsPan) {
      arm({ kind: "pan", startX: e.clientX, startY: e.clientY, pan: { x: vp.x, y: vp.y } }, e);
      return;
    }
    if (e.button !== 0) return;

    const target = e.target instanceof Element ? e.target : null;
    const itemEl = target?.closest<HTMLElement>("[data-canvas-item]") ?? null;
    if (!itemEl) {
      const additive = isMultiEnabled && (e.shiftKey || e.metaKey || e.ctrlKey);
      if (!additive) {
        setSelection([]);
      }
      if (marqueeEnabled) {
        const rect = containerRef.current?.getBoundingClientRect();
        const startCanvas = screenToCanvas(
          e.clientX - (rect?.left ?? 0),
          e.clientY - (rect?.top ?? 0),
          vp,
        );
        arm(
          {
            kind: "marquee",
            startCanvas,
            baseSelection: additive ? selIds : [],
            additive,
          },
          e,
        );
      } else {
        arm({ kind: "pan", startX: e.clientX, startY: e.clientY, pan: { x: vp.x, y: vp.y } }, e);
      }
      return;
    }

    const id = itemEl.dataset.canvasItem;
    if (!id) return;

    const toggleModifier = isMultiEnabled && (e.shiftKey || e.metaKey || e.ctrlKey);
    let nextSelectedIds: string[];
    let collapseOnClick = false;

    if (toggleModifier) {
      if (selSet.has(id)) {
        nextSelectedIds = selIds.filter((s) => s !== id);
        setSelection(nextSelectedIds);
        return;
      } else {
        nextSelectedIds = [...selIds, id];
        setSelection(nextSelectedIds);
      }
    } else if (isMultiEnabled && selSet.has(id) && selIds.length > 1) {
      nextSelectedIds = selIds;
      collapseOnClick = true;
    } else {
      nextSelectedIds = [id];
      setSelection(nextSelectedIds);
    }

    if (readOnly) return;
    const item = itemById.get(id);
    // children 里的自绘元素（不在 items 中）画布不认识它的矩形 → 只选中，不起拖。
    if (!item || item.locked) return;
    // 落在按钮 / 输入框等控件上：让控件自己吃事件，不劫持成拖拽（与 Kanban / Sortable 同一口径）。
    if (hasInteractiveAncestorWithin(e.target, itemEl)) return;

    const movableIds = nextSelectedIds.filter((mid) => {
      const it = itemById.get(mid);
      return it && !it.locked;
    });
    if (movableIds.length === 0) return;

    const initialRects: Record<string, DesignCanvasRect> = {};
    const rectsForBounds: DesignCanvasRect[] = [];
    for (const mid of movableIds) {
      const it = itemById.get(mid)!;
      const r = rectOf(it);
      initialRects[mid] = r;
      rectsForBounds.push(r);
    }
    const b = itemsBounds(rectsForBounds)!;
    const groupBounds: DesignCanvasRect = {
      x: b.minX,
      y: b.minY,
      width: b.maxX - b.minX,
      height: b.maxY - b.minY,
    };

    arm(
      {
        kind: "move",
        ids: movableIds,
        clickedId: id,
        collapseOnClick,
        startX: e.clientX,
        startY: e.clientY,
        initialRects,
        groupBounds,
      },
      e,
    );
  };

  const onHandlePointerDown = (e: ReactPointerEvent, dir: DesignCanvasResizeDirection) => {
    if (e.button !== 0 || readOnly || !sel || selIds.length !== 1) return;
    const item = itemById.get(sel);
    if (!item || item.locked) return;
    e.stopPropagation();
    arm({ kind: "resize", id: sel, dir, startX: e.clientX, startY: e.clientY, rect: rectOf(item) }, e);
  };

  const onRotateHandlePointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0 || readOnly || !sel || selIds.length !== 1) return;
    const item = itemById.get(sel);
    if (!item || item.locked) return;
    e.stopPropagation();
    const containerRect = containerRef.current?.getBoundingClientRect();
    const centerWorld = { x: item.x + item.width / 2, y: item.y + item.height / 2 };
    const centerScreen = canvasToScreen(centerWorld, vp);
    const startPointer: DesignCanvasPoint = {
      x: e.clientX - (containerRect?.left ?? 0),
      y: e.clientY - (containerRect?.top ?? 0),
    };
    arm(
      {
        kind: "rotate",
        id: sel,
        centerScreen,
        startPointer,
        initialRotation: item.rotation ?? 0,
      },
      e,
    );
  };

  const onContextMenu = (e: { preventDefault: () => void }) => {
    if (!suppressContextMenu.current) return;
    // 右键在设计画布里是「拖拽平移」手势的一部分，弹出系统菜单会打断它。
    suppressContextMenu.current = false;
    e.preventDefault();
  };

  // ─── 滚轮 ────────────────────────────────────────────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const l = latest.current;
      const rect = el.getBoundingClientRect();
      // 触控板捏合被浏览器合成为 ctrlKey + wheel，捏合永远是缩放意图 —— 所以 ctrlKey 直接判缩放，
      // 不参与「反转」（参与就会把捏合反转成平移）。⌘ 在 macOS 不是缩放修饰键，不纳入判断。
      const wantZoom = e.ctrlKey || l.wheelBehavior === "zoom";
      if (wantZoom) {
        // 归一 deltaMode：行模式(×~16)/页模式(×容器高)折算成像素，跨鼠标/触控板手感一致。
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rect.height : 1;
        const factor = Math.exp(-e.deltaY * unit * 0.0012);
        applyViewport(
          zoomAtPoint(
            l.vp,
            factor,
            e.clientX - rect.left,
            e.clientY - rect.top,
            l.minZoom,
            l.maxZoom,
          ),
        );
      } else {
        applyViewport({ zoom: l.vp.zoom, x: l.vp.x - e.deltaX, y: l.vp.y - e.deltaY });
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [applyViewport]);

  // ─── 视口与编辑命令 ──────────────────────────────────────────────
  const zoomBy = useCallback(
    (factor: number) => {
      const el = containerRef.current;
      const l = latest.current;
      const w = el?.clientWidth ?? 0;
      const h = el?.clientHeight ?? 0;
      applyViewport(zoomAtPoint(l.vp, factor, w / 2, h / 2, l.minZoom, l.maxZoom));
    },
    [applyViewport],
  );

  const fitView = useCallback(() => {
    const el = containerRef.current;
    const l = latest.current;
    const b = l.artboardRect
      ? {
          minX: l.artboardRect.x,
          minY: l.artboardRect.y,
          maxX: l.artboardRect.x + l.artboardRect.width,
          maxY: l.artboardRect.y + l.artboardRect.height,
        }
      : itemsBounds(l.items);
    if (!el || !b) return;
    applyViewport(
      fitViewport(
        b,
        { width: el.clientWidth, height: el.clientHeight },
        FIT_PADDING,
        l.minZoom,
        l.maxZoom,
      ),
    );
  }, [applyViewport]);

  const reset = useCallback(() => applyViewport({ x: 0, y: 0, zoom: 1 }), [applyViewport]);

  const alignSelection = useCallback((alignment: DesignCanvasAlignment) => {
    const l = latest.current;
    if (!l.onItemsChange || l.selIds.length === 0) return;
    const next = alignItems(l.items, l.selIds, alignment, l.artboardRect);
    if (next !== l.items) l.onItemsChange(next);
  }, []);

  const distributeSelection = useCallback((axis: DesignCanvasDistribution) => {
    const l = latest.current;
    if (!l.onItemsChange || l.selIds.length < 3) return;
    const next = distributeItems(l.items, l.selIds, axis);
    if (next !== l.items) l.onItemsChange(next);
  }, []);

  const selectAll = useCallback(() => {
    const l = latest.current;
    if (!l.isMultiEnabled) return;
    setSelection(l.items.map((it) => it.id));
  }, [setSelection]);

  const clearSelection = useCallback(() => setSelection([]), [setSelection]);

  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      zoomIn: () => zoomBy(ZOOM_STEP),
      zoomOut: () => zoomBy(1 / ZOOM_STEP),
      reset,
      fitView,
      screenToCanvas: (x, y) => screenToCanvas(x, y, latest.current.vp),
      alignSelection,
      distributeSelection,
      selectAll,
      clearSelection,
    } satisfies DesignCanvasApi;
  }, [apiRef, zoomBy, reset, fitView, alignSelection, distributeSelection, selectAll, clearSelection]);

  // ─── 键盘 ────────────────────────────────────────────────────────
  const onCanvasKeyDown = (e: ReactKeyboardEvent) => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.closest('input,textarea,[contenteditable="true"]')) {
      return;
    }

    if (e.code === "Space" && !spaceDown) {
      e.preventDefault(); // 防止空格滚动页面 / 激活聚焦的按钮
      setSpaceDown(true);
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a" && isMultiEnabled) {
      e.preventDefault();
      selectAll();
      return;
    }

    if ((e.key === "Delete" || e.key === "Backspace") && e.target === containerRef.current) {
      if (readOnly || selIds.length === 0 || (!onItemsDelete && !onItemDelete)) return;
      e.preventDefault();
      deleteIds(selIds);
    }
  };

  const onCanvasKeyUp = (e: ReactKeyboardEvent) => {
    if (e.code === "Space") setSpaceDown(false);
  };

  const onItemKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>, item: DesignCanvasItem) => {
    if (hasInteractiveAncestorWithin(e.target, e.currentTarget)) return;

    if (e.key === "Delete" || e.key === "Backspace") {
      if (readOnly || (!onItemDelete && !onItemsDelete)) return;
      e.preventDefault();
      const targetIds = selSet.has(item.id) && selIds.length > 1 ? selIds : [item.id];
      deleteIds(targetIds);
      return;
    }
    const d = ARROW_DELTA[e.key];
    if (!d) return;
    if (readOnly || !onItemsChange) return;

    const targetIds = selSet.has(item.id) && selIds.length > 1 ? selIds : [item.id];
    const unlocked = targetIds
      .map((id) => itemById.get(id))
      .filter((it): it is DesignCanvasItem => Boolean(it && !it.locked));
    if (unlocked.length === 0) return;

    e.preventDefault();
    // 步长跟随吸附网格（未开吸附则 1 世界单位），Shift 放大十倍作粗调。
    const step = (snap > 0 ? snap : 1) * (e.shiftKey ? 10 : 1);
    if (e.altKey && unlocked.length === 1) {
      // Alt + 方向键 = 改尺寸（右/下边），让 resize 也有纯键盘通路，手柄因此可以纯装饰。
      const single = unlocked[0];
      const dir: DesignCanvasResizeDirection = d.x !== 0 ? "e" : "s";
      commitRect(
        single.id,
        resizeRect(rectOf(single), dir, d.x * step, d.y * step, {
          minWidth: minItemSize,
          minHeight: minItemSize,
          snap,
        }),
      );
    } else {
      const nextRects: Record<string, DesignCanvasRect> = {};
      for (const it of unlocked) {
        nextRects[it.id] = moveRect(rectOf(it), d.x * step, d.y * step, snap);
      }
      commitDraft({ rects: nextRects });
    }
  };

  // ─── 渲染 ────────────────────────────────────────────────────────
  const worldStyle = {
    transform: `translate(${vp.x}px, ${vp.y}px) scale(${vp.zoom})`,
    transformOrigin: "0 0" as const,
  };

  const gridSize = grid === false ? 0 : grid === true ? DEFAULT_GRID : grid;
  const gridGap = gridSize * vp.zoom;
  const showGrid = gridSize > 0 && gridGap >= MIN_GRID_SCREEN_GAP;

  const displayRect = (item: DesignCanvasItem): DesignCanvasRect =>
    draft?.rects[item.id] ?? rectOf(item);

  const displayRotation = (item: DesignCanvasItem): number =>
    draft?.rotations?.[item.id] ?? item.rotation ?? 0;

  const managedSelectedItems = selIds
    .map((id) => itemById.get(id))
    .filter((it): it is DesignCanvasItem => Boolean(it));

  const singleSelItem = managedSelectedItems.length === 1 ? managedSelectedItems[0] : undefined;
  const multiSelBounds =
    managedSelectedItems.length > 1
      ? itemsBounds(managedSelectedItems.map((it) => displayRect(it)))
      : null;

  const selRect = singleSelItem
    ? displayRect(singleSelItem)
    : multiSelBounds
      ? {
          x: multiSelBounds.minX,
          y: multiSelBounds.minY,
          width: multiSelBounds.maxX - multiSelBounds.minX,
          height: multiSelBounds.maxY - multiSelBounds.minY,
        }
      : null;
  const selRotation = singleSelItem ? displayRotation(singleSelItem) : 0;
  const selScreen = selRect ? canvasToScreen({ x: selRect.x, y: selRect.y }, vp) : null;
  const showHandles = !!singleSelItem && !singleSelItem.locked && !readOnly;

  const marqueeScreen = useMemo(() => {
    if (!marqueeRect) return null;
    const tl = canvasToScreen({ x: marqueeRect.x, y: marqueeRect.y }, vp);
    return {
      x: tl.x,
      y: tl.y,
      width: marqueeRect.width * vp.zoom,
      height: marqueeRect.height * vp.zoom,
    };
  }, [marqueeRect, vp]);

  const hTicks = useMemo(
    () => (rulers ? computeRulerTicks(vp.x, vp.zoom, containerSize.width).ticks : []),
    [rulers, vp.x, vp.zoom, containerSize.width],
  );
  const vTicks = useMemo(
    () => (rulers ? computeRulerTicks(vp.y, vp.zoom, containerSize.height).ticks : []),
    [rulers, vp.y, vp.zoom, containerSize.height],
  );

  const renderedItems = items.map((item) => {
    const r = displayRect(item);
    const rot = displayRotation(item);
    const selected = selSet.has(item.id);
    const dragging = activeGesture === "move" && Boolean(draft?.rects[item.id]);
    const resizing = activeGesture === "resize" && Boolean(draft?.rects[item.id]);
    const rotating = activeGesture === "rotate" && draft?.rotations?.[item.id] !== undefined;
    const transform =
      rot !== 0 ? `translate(${r.x}px, ${r.y}px) rotate(${rot}deg)` : `translate(${r.x}px, ${r.y}px)`;
    return (
      <div
        key={item.id}
        data-canvas-item={item.id}
        data-selected={selected ? "" : undefined}
        data-locked={item.locked ? "" : undefined}
        data-group-id={item.groupId}
        tabIndex={0}
        role="group"
        aria-label={item.label ?? item.id}
        aria-current={selected ? "true" : undefined}
        onFocus={() => {
          if (!selSet.has(item.id)) select(item.id);
        }}
        onKeyDown={(e) => onItemKeyDown(e, item)}
        style={{
          transform,
          transformOrigin: rot !== 0 ? "center center" : undefined,
          width: r.width,
          height: r.height,
          zIndex: item.zIndex,
        }}
        className={cn(
          "absolute left-0 top-0 outline-none focus-visible:ring-2 focus-visible:ring-ring",
          !readOnly && !item.locked && "cursor-move",
        )}
      >
        {renderItem ? (
          renderItem(item, { selected, dragging, resizing, rotating })
        ) : (
          <div className="h-full w-full rounded-[var(--radius)] border border-hairline bg-surface" />
        )}
      </div>
    );
  });

  // 画板外溢出透显遮罩（clip === false 时，把画板外区域轻微压暗，让溢出部分呈半透明透显感）
  const artboardScreenBounds = useMemo(() => {
    if (!artboard) return null;
    const tl = canvasToScreen({ x: 0, y: 0 }, vp);
    return {
      left: tl.x,
      top: tl.y,
      width: artboard.width * vp.zoom,
      height: artboard.height * vp.zoom,
    };
  }, [artboard, vp]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="application"
      aria-label={L.canvas}
      data-design-canvas=""
      data-artboard={artboard ? "" : undefined}
      onPointerDown={onCanvasPointerDown}
      onContextMenu={onContextMenu}
      onKeyDown={onCanvasKeyDown}
      onKeyUp={onCanvasKeyUp}
      onBlur={() => setSpaceDown(false)}
      className={cn(
        // select-none：画布上的点选/拖动本不该建立文本选区（指针被 setPointerCapture 捕获后，
        // 浏览器「新 mousedown 重置选区」的兜底也失效，选区会从上一个元素一路蔓延过来）。
        // 后面三条是逃生口：消费方经 renderItem 塞进来的真实可编辑内容仍然可选可编辑。
        "relative h-full w-full select-none overflow-hidden bg-bg outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "[&_[contenteditable]]:select-text [&_input]:select-text [&_textarea]:select-text",
        activeGesture === "pan" ? "cursor-grabbing" : spaceDown && "cursor-grab",
        className,
      )}
    >
      {showGrid && (
        <GridPattern
          className="text-border"
          width={gridGap}
          height={gridGap}
          x={vp.x}
          y={vp.y}
        />
      )}

      {/* 世界坐标层：所有内容共享同一个 transform，子元素只写自己的世界坐标 */}
      <div className="absolute left-0 top-0 h-0 w-0" style={worldStyle}>
        {artboard && (
          <>
            {artboard.label && (
              <div
                data-canvas-artboard-label=""
                className="pointer-events-none absolute left-0 whitespace-nowrap font-medium text-muted-foreground"
                style={{
                  top: -24 / vp.zoom,
                  fontSize: 12 / vp.zoom,
                }}
              >
                {artboard.label}
              </div>
            )}
            <div
              data-canvas-artboard=""
              data-artboard-clip={artboard.clip ? "true" : "false"}
              className="pointer-events-none absolute left-0 top-0 border border-border shadow-md"
              style={{
                width: artboard.width,
                height: artboard.height,
                background: artboard.background ?? "var(--color-surface)",
              }}
            />
          </>
        )}

        {artboard?.clip ? (
          <div
            data-canvas-artboard-clip=""
            className="absolute left-0 top-0 overflow-hidden"
            style={{ width: artboard.width, height: artboard.height }}
          >
            {renderedItems}
            {children}
          </div>
        ) : (
          <>
            {renderedItems}
            {children}
          </>
        )}
      </div>

      {/* 非裁切画板模式：半透明外框透显层，帮助清晰区分画板内外边界 */}
      {artboard && !artboard.clip && artboardScreenBounds && (
        <div
          aria-hidden
          data-canvas-artboard-overflow-veil=""
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute"
            style={{
              left: artboardScreenBounds.left,
              top: artboardScreenBounds.top,
              width: artboardScreenBounds.width,
              height: artboardScreenBounds.height,
              boxShadow: "0 0 0 99999px color-mix(in oklab, var(--color-bg) 45%, transparent)",
            }}
          />
        </div>
      )}

      {/* 智能对齐参考线（屏幕空间绘制，线宽恒为 1px 不随缩放变粗） */}
      {activeGuides.length > 0 && (
        <div aria-hidden data-canvas-smart-guides="" className="pointer-events-none absolute inset-0">
          {activeGuides.map((g, idx) => {
            if (g.orientation === "vertical") {
              const p1 = canvasToScreen({ x: g.position, y: g.start }, vp);
              const p2 = canvasToScreen({ x: g.position, y: g.end }, vp);
              return (
                <div
                  key={`v-${idx}-${g.position}`}
                  data-smart-guide="vertical"
                  className="absolute w-px bg-primary"
                  style={{
                    left: p1.x,
                    top: Math.min(p1.y, p2.y),
                    height: Math.max(1, Math.abs(p2.y - p1.y)),
                  }}
                />
              );
            }
            const p1 = canvasToScreen({ x: g.start, y: g.position }, vp);
            const p2 = canvasToScreen({ x: g.end, y: g.position }, vp);
            return (
              <div
                key={`h-${idx}-${g.position}`}
                data-smart-guide="horizontal"
                className="absolute h-px bg-primary"
                style={{
                  top: p1.y,
                  left: Math.min(p1.x, p2.x),
                  width: Math.max(1, Math.abs(p2.x - p1.x)),
                }}
              />
            );
          })}
        </div>
      )}

      {/* 多选单元素细框 */}
      {managedSelectedItems.length > 1 &&
        managedSelectedItems.map((it) => {
          const r = displayRect(it);
          const rot = displayRotation(it);
          const pos = canvasToScreen({ x: r.x, y: r.y }, vp);
          return (
            <div
              key={`sel-ring-${it.id}`}
              aria-hidden
              data-canvas-multi-item={it.id}
              className="pointer-events-none absolute left-0 top-0 border border-primary/70"
              style={{
                transform:
                  rot !== 0
                    ? `translate(${pos.x}px, ${pos.y}px) rotate(${rot}deg)`
                    : `translate(${pos.x}px, ${pos.y}px)`,
                transformOrigin: rot !== 0 ? "center center" : undefined,
                width: r.width * vp.zoom,
                height: r.height * vp.zoom,
              }}
            />
          );
        })}

      {/* 选择框：画在**屏幕空间**而非世界层，手柄与描边才不会跟着 zoom 变粗变大 */}
      {selRect && selScreen && (
        <div
          data-canvas-selection={managedSelectedItems.length > 1 ? selIds.join(",") : (sel ?? "")}
          className="pointer-events-none absolute left-0 top-0"
          style={{
            transform:
              selRotation !== 0
                ? `translate(${selScreen.x}px, ${selScreen.y}px) rotate(${selRotation}deg)`
                : `translate(${selScreen.x}px, ${selScreen.y}px)`,
            transformOrigin: selRotation !== 0 ? "center center" : undefined,
            width: selRect.width * vp.zoom,
            height: selRect.height * vp.zoom,
          }}
        >
          <div className="absolute inset-0 border-2 border-primary" aria-hidden />
          {showHandles &&
            HANDLES.map((dir) => (
              <span
                key={dir}
                aria-hidden
                data-resize-handle={dir}
                onPointerDown={(e) => onHandlePointerDown(e, dir)}
                className={cn(
                  "pointer-events-auto absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-[2px] border border-primary bg-bg",
                  HANDLE_CLASS[dir],
                )}
              />
            ))}
          {showHandles && rotatable && (
            <>
              <span
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-0 h-5 w-px -translate-x-1/2 -translate-y-full bg-primary"
              />
              <span
                aria-hidden
                data-rotate-handle=""
                onPointerDown={onRotateHandlePointerDown}
                className="pointer-events-auto absolute -top-6 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-primary bg-bg active:cursor-grabbing"
              />
            </>
          )}
        </div>
      )}

      {/* 框选矩形（Marquee） */}
      {marqueeScreen && (
        <div
          aria-hidden
          data-canvas-marquee=""
          className="pointer-events-none absolute border border-primary bg-primary/10"
          style={{
            left: marqueeScreen.x,
            top: marqueeScreen.y,
            width: marqueeScreen.width,
            height: marqueeScreen.height,
          }}
        />
      )}

      {/* 世界坐标标尺（顶部 + 左侧） */}
      {rulers && (
        <>
          <div
            aria-hidden
            data-canvas-ruler="corner"
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-0 top-0 z-20 border-b border-r border-border bg-surface/95"
            style={{ width: RULER_SIZE, height: RULER_SIZE }}
          />
          <div
            aria-hidden
            data-canvas-ruler="horizontal"
            onPointerDown={(e) => e.stopPropagation()}
            className="pointer-events-none absolute left-0 right-0 top-0 z-10 overflow-hidden border-b border-border bg-surface/95 text-[9px] text-muted-foreground"
            style={{ height: RULER_SIZE }}
          >
            {hTicks.map((t, i) => (
              <div
                key={`ht-${i}`}
                className="absolute bottom-0 border-l border-border"
                style={{ left: t.screen, height: t.major ? 10 : 5 }}
              >
                {t.major && t.label !== undefined && (
                  <span className="absolute -top-2.5 left-1 select-none leading-none">
                    {t.label}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div
            aria-hidden
            data-canvas-ruler="vertical"
            onPointerDown={(e) => e.stopPropagation()}
            className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 overflow-hidden border-r border-border bg-surface/95 text-[9px] text-muted-foreground"
            style={{ width: RULER_SIZE }}
          >
            {vTicks.map((t, i) => (
              <div
                key={`vt-${i}`}
                className="absolute right-0 border-t border-border"
                style={{ top: t.screen, width: t.major ? 10 : 5 }}
              >
                {t.major && t.label !== undefined && (
                  <span
                    className="absolute left-0.5 top-0.5 select-none leading-none"
                    style={{ writingMode: "vertical-rl" }}
                  >
                    {t.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {controls && (
        <div className="absolute bottom-3 right-3 z-20 flex flex-col overflow-hidden rounded-[var(--radius)] border border-hairline bg-surface shadow-sm">
          <ControlBtn label={L.zoomIn} onClick={() => zoomBy(ZOOM_STEP)}>
            <path d="M10 5v10M5 10h10" strokeLinecap="round" />
          </ControlBtn>
          <ControlBtn label={L.zoomOut} onClick={() => zoomBy(1 / ZOOM_STEP)}>
            <path d="M5 10h10" strokeLinecap="round" />
          </ControlBtn>
          <ControlBtn label={L.fitView} onClick={fitView}>
            <path
              d="M4 7V4h3M16 7V4h-3M4 13v3h3M16 13v3h-3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </ControlBtn>
          <ControlBtn label={L.resetView} onClick={reset}>
            <path
              d="M10 4a6 6 0 1 1-5.2 3M4 4v3.5h3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </ControlBtn>
        </div>
      )}
    </div>
  );
}

function rectOf(item: DesignCanvasItem): DesignCanvasRect {
  return { x: item.x, y: item.y, width: item.width, height: item.height };
}

function ControlBtn({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      onPointerDown={(e) => e.stopPropagation()}
      className="grid size-8 place-items-center text-muted-foreground transition-colors hover:bg-surface-hover hover:text-fg [&+button]:border-t [&+button]:border-border"
    >
      <svg
        viewBox="0 0 20 20"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden
      >
        {children}
      </svg>
    </button>
  );
}
