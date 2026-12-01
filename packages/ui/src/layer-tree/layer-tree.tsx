"use client";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { cn } from "../lib/cn";
import { useComponentLocale } from "../config/locale-context";
import {
  canAcceptChildren,
  collectExpandableIds,
  flattenVisibleLayers,
  isDescendantLayer,
  moveLayerNode,
  updateLayerNode,
} from "./layer-tree-core";
import type {
  LayerNode,
  LayerNodeType,
  LayerTreeDropPosition,
  LayerTreeLabels,
  LayerTreeProps,
} from "./layer-tree.types";

const DEFAULT_LABELS: LayerTreeLabels = {
  tree: "图层列表",
  expand: "展开分组",
  collapse: "折叠分组",
  show: "显示图层",
  hide: "隐藏图层",
  lock: "锁定图层",
  unlock: "解锁图层",
  rename: "重命名图层",
};

function LayerTypeIcon({ type }: { type?: LayerNodeType }) {
  const props = {
    width: 14,
    height: 14,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "size-3.5 shrink-0",
    "aria-hidden": true as const,
  };

  switch (type) {
    case "group":
      return (
        <svg {...props}>
          <path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h3l1.3 1.5h4.7A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5v-7Z" />
        </svg>
      );
    case "frame":
      return (
        <svg {...props}>
          <path d="M5 2v12M11 2v12M2 5h12M2 11h12" />
        </svg>
      );
    case "text":
      return (
        <svg {...props}>
          <path d="M3.5 3.5h9M8 3.5v9M5.75 12.5h4.5" />
        </svg>
      );
    case "image":
      return (
        <svg {...props}>
          <rect x="2.25" y="3" width="11.5" height="10" rx="1.5" />
          <circle cx="5.75" cy="6.25" r="1" />
          <path d="m3 11.5 3.2-3.2 2.2 2.2 2-2 2.6 3" />
        </svg>
      );
    case "chart":
      return (
        <svg {...props}>
          <path d="M2.5 13h11M4.5 13V8.5M8 13V4.5M11.5 13V6.5" />
        </svg>
      );
    case "html":
      return (
        <svg {...props}>
          <path d="M5.5 4.5 2.5 8l3 3.5M10.5 4.5l3 3.5-3 3.5M9 3.5 7 12.5" />
        </svg>
      );
    case "vector":
      return (
        <svg {...props}>
          <path d="M8 2.5 13 7.5 9.5 11 4.5 6 8 2.5Z" />
          <path d="M4.5 6 3 13l7-1.5" />
          <circle cx="8" cy="7.5" r="1" />
        </svg>
      );
    case "media":
      return (
        <svg {...props}>
          <rect x="2.25" y="3" width="11.5" height="10" rx="1.5" />
          <path d="M6.75 5.75 10.75 8l-4 2.25v-4.5Z" />
        </svg>
      );
    case "shape":
    default:
      return (
        <svg {...props}>
          <rect x="2.75" y="2.75" width="10.5" height="10.5" rx="1.75" />
        </svg>
      );
  }
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-3 transition-transform duration-150", expanded && "rotate-90")}
    >
      <path d="M4.25 2.75 7.75 6l-3.5 3.25" />
    </svg>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg
        width={14}
        height={14}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="size-3.5"
      >
        <path d="M1.75 8s2.25-4 6.25-4 6.25 4 6.25 4-2.25 4-6.25 4-6.25-4-6.25-4Z" />
        <circle cx="8" cy="8" r="1.75" />
      </svg>
    );
  }
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-3.5"
    >
      <path d="M2.25 2.25 13.75 13.75" />
      <path d="M6.4 4.2A6.5 6.5 0 0 1 8 4c4 0 6.25 4 6.25 4a10.4 10.4 0 0 1-2.1 2.55" />
      <path d="M9.6 11.8A6.5 6.5 0 0 1 8 12c-4 0-6.25-4-6.25-4a10.4 10.4 0 0 1 2.4-2.8" />
    </svg>
  );
}

function LockIcon({ locked }: { locked: boolean }) {
  if (locked) {
    return (
      <svg
        width={14}
        height={14}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="size-3.5"
      >
        <rect x="3.25" y="7" width="9.5" height="6.5" rx="1.25" />
        <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
      </svg>
    );
  }
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-3.5"
    >
      <rect x="3.25" y="7" width="9.5" height="6.5" rx="1.25" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 4.7-1.15" />
    </svg>
  );
}

function computeDropPosition(
  e: DragEvent<HTMLDivElement>,
  node: LayerNode,
): LayerTreeDropPosition {
  const rect = e.currentTarget.getBoundingClientRect();
  const ratio =
    rect.height > 0 && Number.isFinite(e.clientY)
      ? (e.clientY - rect.top) / rect.height
      : 0.5;
  if (canAcceptChildren(node)) {
    if (ratio < 0.25) return "before";
    if (ratio > 0.75) return "after";
    return "inside";
  }
  return ratio < 0.5 ? "before" : "after";
}

function LayerTreeImpl({
  layers,
  onLayersChange,
  selectedIds: controlledSelectedIds,
  defaultSelectedIds,
  onSelectionChange,
  hoveredId: controlledHoveredId,
  onHoverChange,
  expandedIds: controlledExpandedIds,
  defaultExpandedIds,
  onExpandedChange,
  onRename,
  onToggleVisible,
  onToggleLocked,
  onMove,
  renderIcon,
  renderActions,
  draggable = true,
  renameable = true,
  readOnly = false,
  emptyText,
  labels,
  className,
}: LayerTreeProps) {
  const localeLabels = useComponentLocale().layerTree;
  const resolvedEmptyText = emptyText ?? localeLabels?.empty ?? "暂无图层";
  const mergedLabels = useMemo<LayerTreeLabels>(
    () => ({ ...DEFAULT_LABELS, ...localeLabels, ...labels }),
    [localeLabels, labels],
  );

  const [uncontrolledSelectedIds, setUncontrolledSelectedIds] = useState<string[]>(
    () => defaultSelectedIds ?? [],
  );
  const activeSelectedIds = controlledSelectedIds ?? uncontrolledSelectedIds;
  const selectedSet = useMemo(() => new Set(activeSelectedIds), [activeSelectedIds]);

  const [uncontrolledExpandedIds, setUncontrolledExpandedIds] = useState<string[]>(
    () => defaultExpandedIds ?? collectExpandableIds(layers),
  );
  const activeExpandedIds = controlledExpandedIds ?? uncontrolledExpandedIds;
  const expandedSet = useMemo(() => new Set(activeExpandedIds), [activeExpandedIds]);

  const [internalHoveredId, setInternalHoveredId] = useState<string | null>(null);
  const activeHoveredId =
    controlledHoveredId !== undefined ? controlledHoveredId : internalHoveredId;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState("");
  const renameSettledRef = useRef(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    targetId: string;
    position: LayerTreeDropPosition;
  } | null>(null);

  const anchorIdRef = useRef<string | null>(activeSelectedIds[0] ?? null);
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const flattened = useMemo(
    () => flattenVisibleLayers(layers, expandedSet),
    [layers, expandedSet],
  );

  const commitSelection = useCallback(
    (nextIds: string[]) => {
      if (controlledSelectedIds === undefined) {
        setUncontrolledSelectedIds(nextIds);
      }
      onSelectionChange?.(nextIds);
    },
    [controlledSelectedIds, onSelectionChange],
  );

  const commitExpanded = useCallback(
    (nextIds: string[]) => {
      if (controlledExpandedIds === undefined) {
        setUncontrolledExpandedIds(nextIds);
      }
      onExpandedChange?.(nextIds);
    },
    [controlledExpandedIds, onExpandedChange],
  );

  const focusRow = useCallback((id: string) => {
    rowRefs.current.get(id)?.focus();
  }, []);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const startRename = useCallback(
    (node: LayerNode) => {
      if (readOnly || !renameable) return;
      renameSettledRef.current = false;
      setEditingId(node.id);
      setEditingDraft(node.name);
    },
    [readOnly, renameable],
  );

  const finishRename = useCallback(
    (node: LayerNode, commit: boolean) => {
      if (renameSettledRef.current) return;
      renameSettledRef.current = true;
      setEditingId(null);

      if (commit) {
        const trimmed = editingDraft.trim();
        if (trimmed && trimmed !== node.name) {
          onRename?.(node.id, trimmed);
          if (onLayersChange) {
            onLayersChange(
              updateLayerNode(layers, node.id, (n) => ({ ...n, name: trimmed })),
            );
          }
        }
      }
      queueMicrotask(() => focusRow(node.id));
    },
    [editingDraft, focusRow, layers, onLayersChange, onRename],
  );

  const toggleExpand = useCallback(
    (id: string) => {
      if (expandedSet.has(id)) {
        commitExpanded(activeExpandedIds.filter((item) => item !== id));
      } else {
        commitExpanded([...activeExpandedIds, id]);
      }
    },
    [activeExpandedIds, commitExpanded, expandedSet],
  );

  const handleRowClick = useCallback(
    (e: MouseEvent<HTMLDivElement>, id: string) => {
      if (editingId === id) return;

      if (e.shiftKey) {
        const visibleIds = flattened.map((row) => row.node.id);
        const anchor =
          anchorIdRef.current ??
          activeSelectedIds[activeSelectedIds.length - 1] ??
          null;
        const anchorIdx = anchor ? visibleIds.indexOf(anchor) : -1;
        const targetIdx = visibleIds.indexOf(id);

        if (anchorIdx !== -1 && targetIdx !== -1) {
          const [start, end] =
            anchorIdx <= targetIdx ? [anchorIdx, targetIdx] : [targetIdx, anchorIdx];
          commitSelection(visibleIds.slice(start, end + 1));
          return;
        }
        anchorIdRef.current = id;
        commitSelection([id]);
        return;
      }

      if (e.metaKey || e.ctrlKey) {
        anchorIdRef.current = id;
        if (selectedSet.has(id)) {
          commitSelection(activeSelectedIds.filter((item) => item !== id));
        } else {
          commitSelection([...activeSelectedIds, id]);
        }
        return;
      }

      anchorIdRef.current = id;
      commitSelection([id]);
    },
    [activeSelectedIds, commitSelection, editingId, flattened, selectedSet],
  );

  const handleToggleVisible = useCallback(
    (node: LayerNode) => {
      if (readOnly) return;
      const nextVisible = node.visible === false;
      onToggleVisible?.(node.id, nextVisible);
      if (onLayersChange) {
        onLayersChange(
          updateLayerNode(layers, node.id, (n) => ({ ...n, visible: nextVisible })),
        );
      }
    },
    [layers, onLayersChange, onToggleVisible, readOnly],
  );

  const handleToggleLocked = useCallback(
    (node: LayerNode) => {
      if (readOnly) return;
      const nextLocked = !(node.locked === true);
      onToggleLocked?.(node.id, nextLocked);
      if (onLayersChange) {
        onLayersChange(
          updateLayerNode(layers, node.id, (n) => ({ ...n, locked: nextLocked })),
        );
      }
    },
    [layers, onLayersChange, onToggleLocked, readOnly],
  );

  const handleRowKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>, index: number) => {
      const row = flattened[index];
      if (!row || editingId === row.node.id) return;

      switch (e.key) {
        case "ArrowDown": {
          e.preventDefault();
          const next = flattened[index + 1];
          if (next) {
            anchorIdRef.current = next.node.id;
            commitSelection([next.node.id]);
            focusRow(next.node.id);
          }
          break;
        }
        case "ArrowUp": {
          e.preventDefault();
          const prev = flattened[index - 1];
          if (prev) {
            anchorIdRef.current = prev.node.id;
            commitSelection([prev.node.id]);
            focusRow(prev.node.id);
          }
          break;
        }
        case "ArrowRight": {
          if (row.hasChildren) {
            e.preventDefault();
            if (!expandedSet.has(row.node.id)) {
              commitExpanded([...activeExpandedIds, row.node.id]);
            } else {
              const firstChild = flattened[index + 1];
              if (firstChild && firstChild.parentId === row.node.id) {
                anchorIdRef.current = firstChild.node.id;
                commitSelection([firstChild.node.id]);
                focusRow(firstChild.node.id);
              }
            }
          }
          break;
        }
        case "ArrowLeft": {
          if (row.hasChildren && expandedSet.has(row.node.id)) {
            e.preventDefault();
            commitExpanded(activeExpandedIds.filter((id) => id !== row.node.id));
          } else if (row.parentId !== null) {
            e.preventDefault();
            anchorIdRef.current = row.parentId;
            commitSelection([row.parentId]);
            focusRow(row.parentId);
          }
          break;
        }
        case "Home": {
          e.preventDefault();
          const first = flattened[0];
          if (first) {
            anchorIdRef.current = first.node.id;
            commitSelection([first.node.id]);
            focusRow(first.node.id);
          }
          break;
        }
        case "End": {
          e.preventDefault();
          const last = flattened[flattened.length - 1];
          if (last) {
            anchorIdRef.current = last.node.id;
            commitSelection([last.node.id]);
            focusRow(last.node.id);
          }
          break;
        }
        case "F2":
        case "Enter": {
          if (!readOnly && renameable) {
            e.preventDefault();
            startRename(row.node);
          }
          break;
        }
        default:
          break;
      }
    },
    [
      activeExpandedIds,
      commitExpanded,
      commitSelection,
      editingId,
      expandedSet,
      flattened,
      focusRow,
      readOnly,
      renameable,
      startRename,
    ],
  );

  const canDrag = draggable && !readOnly;

  const handleDragStart = useCallback(
    (e: DragEvent<HTMLDivElement>, id: string) => {
      if (!canDrag || editingId === id) {
        e.preventDefault();
        return;
      }
      dragIdRef.current = id;
      setDraggingId(id);
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        try {
          e.dataTransfer.setData("text/plain", id);
        } catch {
          // 某些测试环境或浏览器限制自定义 setData 时忽略
        }
      }
    },
    [canDrag, editingId],
  );

  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>, node: LayerNode) => {
      if (!canDrag) return;
      const activeDragId =
        dragIdRef.current ?? e.dataTransfer?.getData("text/plain") ?? null;
      if (
        !activeDragId ||
        activeDragId === node.id ||
        isDescendantLayer(layers, activeDragId, node.id)
      ) {
        if (dropTarget !== null) setDropTarget(null);
        return;
      }

      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = "move";
      }

      const position = computeDropPosition(e, node);
      if (
        !dropTarget ||
        dropTarget.targetId !== node.id ||
        dropTarget.position !== position
      ) {
        setDropTarget({ targetId: node.id, position });
      }
    },
    [canDrag, dropTarget, layers],
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>, node: LayerNode) => {
      e.preventDefault();
      const activeDragId =
        dragIdRef.current ?? e.dataTransfer?.getData("text/plain") ?? null;
      const position =
        dropTarget?.targetId === node.id
          ? dropTarget.position
          : computeDropPosition(e, node);

      dragIdRef.current = null;
      setDraggingId(null);
      setDropTarget(null);

      if (!canDrag || !activeDragId || activeDragId === node.id) return;

      const nextLayers = moveLayerNode(layers, activeDragId, node.id, position);
      if (nextLayers === layers) return;

      if (position === "inside" && !expandedSet.has(node.id)) {
        commitExpanded([...activeExpandedIds, node.id]);
      }

      onLayersChange?.(nextLayers);
      onMove?.({
        dragId: activeDragId,
        targetId: node.id,
        position,
        layers: nextLayers,
      });
    },
    [
      activeExpandedIds,
      canDrag,
      commitExpanded,
      dropTarget,
      expandedSet,
      layers,
      onLayersChange,
      onMove,
    ],
  );

  const handleDragEnd = useCallback(() => {
    dragIdRef.current = null;
    setDraggingId(null);
    setDropTarget(null);
  }, []);

  const focusableId = useMemo(() => {
    const firstSelectedVisible = flattened.find((r) => selectedSet.has(r.node.id));
    return firstSelectedVisible?.node.id ?? flattened[0]?.node.id ?? null;
  }, [flattened, selectedSet]);

  return (
    <div
      role="tree"
      aria-label={mergedLabels.tree}
      aria-multiselectable="true"
      data-slot="layer-tree"
      data-readonly={readOnly ? "" : undefined}
      onMouseLeave={() => {
        if (controlledHoveredId === undefined) setInternalHoveredId(null);
        onHoverChange?.(null);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setDropTarget(null);
        }
      }}
      className={cn(
        "flex w-full flex-col overflow-y-auto rounded-[var(--radius)] border border-border bg-surface py-1 text-xs text-fg select-none",
        className,
      )}
    >
      {flattened.length === 0 ? (
        <div
          data-slot="layer-tree-empty"
          className="px-3 py-6 text-center text-xs text-muted-foreground"
        >
          {resolvedEmptyText}
        </div>
      ) : (
        flattened.map((row, index) => {
          const {
            node,
            depth,
            hasChildren,
            effectiveVisible,
            effectiveLocked,
          } = row;
          const isSelected = selectedSet.has(node.id);
          const isHovered = activeHoveredId === node.id;
          const isExpanded = expandedSet.has(node.id);
          const isEditing = editingId === node.id;
          const isDragging = draggingId === node.id;
          const rowDropPosition =
            dropTarget?.targetId === node.id ? dropTarget.position : undefined;
          const isExplicitlyHidden = node.visible === false;
          const isExplicitlyLocked = node.locked === true;

          return (
            <div
              key={node.id}
              ref={(el) => {
                if (el) rowRefs.current.set(node.id, el);
                else rowRefs.current.delete(node.id);
              }}
              role="treeitem"
              tabIndex={focusableId === node.id ? 0 : -1}
              aria-selected={isSelected}
              aria-expanded={hasChildren ? isExpanded : undefined}
              aria-level={depth + 1}
              data-slot="layer-tree-item"
              data-layer-id={node.id}
              data-selected={isSelected ? "" : undefined}
              data-hovered={isHovered ? "" : undefined}
              data-hidden={!effectiveVisible ? "" : undefined}
              data-locked={effectiveLocked ? "" : undefined}
              data-drop-position={rowDropPosition}
              draggable={canDrag && !isEditing}
              onClick={(e) => handleRowClick(e, node.id)}
              onKeyDown={(e) => handleRowKeyDown(e, index)}
              onMouseEnter={() => {
                if (controlledHoveredId === undefined) setInternalHoveredId(node.id);
                onHoverChange?.(node.id);
              }}
              onDragStart={(e) => handleDragStart(e, node.id)}
              onDragOver={(e) => handleDragOver(e, node)}
              onDrop={(e) => handleDrop(e, node)}
              onDragEnd={handleDragEnd}
              style={{ paddingLeft: `${depth * 16 + 8}px` }}
              className={cn(
                "group/layer relative flex h-7 cursor-default items-center gap-1 pr-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                isSelected
                  ? "bg-primary/10 text-fg"
                  : isHovered
                    ? "bg-surface-hover text-fg"
                    : "hover:bg-surface-hover",
                rowDropPosition === "inside" &&
                  "bg-primary/10 ring-1 ring-inset ring-primary",
                isDragging && "opacity-40",
              )}
            >
              {/* 层级缩进引导线 */}
              {depth > 0 &&
                Array.from({ length: depth }).map((_, levelIdx) => (
                  <span
                    key={levelIdx}
                    aria-hidden
                    style={{ left: `${levelIdx * 16 + 15}px` }}
                    className="pointer-events-none absolute top-0 bottom-0 w-px bg-hairline"
                  />
                ))}

              {/* 拖拽落点指示线（before / after） */}
              {(rowDropPosition === "before" || rowDropPosition === "after") && (
                <span
                  aria-hidden
                  data-slot="layer-tree-drop-indicator"
                  style={{ left: `${depth * 16 + 8}px` }}
                  className={cn(
                    "pointer-events-none absolute right-2 z-10 h-0.5 bg-primary",
                    rowDropPosition === "before" ? "top-0" : "bottom-0",
                  )}
                >
                  <span className="absolute -top-[3px] -left-1 size-2 rounded-full bg-primary" />
                </span>
              )}

              {/* 展开/折叠切换 */}
              {hasChildren ? (
                <button
                  type="button"
                  tabIndex={-1}
                  data-slot="layer-tree-toggle"
                  aria-label={
                    isExpanded ? mergedLabels.collapse : mergedLabels.expand
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(node.id);
                  }}
                  className="inline-flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-surface-hover hover:text-fg"
                >
                  <ChevronIcon expanded={isExpanded} />
                </button>
              ) : (
                <span aria-hidden className="size-4 shrink-0" />
              )}

              {/* 图层类型图标 */}
              <span
                data-slot="layer-tree-icon"
                className={cn(
                  "inline-flex size-4 shrink-0 items-center justify-center",
                  isSelected ? "text-primary" : "text-muted-foreground",
                  !effectiveVisible && "opacity-45",
                )}
              >
                {renderIcon
                  ? renderIcon(node)
                  : node.icon !== undefined
                    ? node.icon
                    : <LayerTypeIcon type={node.type} />}
              </span>

              {/* 名称 / 行内重命名输入 */}
              {isEditing ? (
                <input
                  ref={inputRef}
                  type="text"
                  data-slot="layer-tree-rename-input"
                  aria-label={mergedLabels.rename}
                  value={editingDraft}
                  onChange={(e) => setEditingDraft(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onBlur={() => finishRename(node, true)}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === "Enter") {
                      e.preventDefault();
                      finishRename(node, true);
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      finishRename(node, false);
                    }
                  }}
                  className="h-5 min-w-0 flex-1 rounded-[var(--radius)] border border-primary bg-bg px-1.5 text-xs text-fg outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              ) : (
                <span
                  data-slot="layer-tree-name"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    startRename(node);
                  }}
                  className={cn(
                    "min-w-0 flex-1 truncate leading-5",
                    isSelected && "font-medium",
                    !effectiveVisible && "text-muted-foreground opacity-50",
                  )}
                >
                  {node.name}
                </span>
              )}

              {/* 右侧快速操作区：自定义操作 + 锁定 + 显隐 */}
              <div
                data-slot="layer-tree-actions"
                className="ml-1 flex shrink-0 items-center gap-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                {renderActions?.(node)}

                <button
                  type="button"
                  tabIndex={-1}
                  disabled={readOnly}
                  data-slot="layer-tree-lock"
                  aria-label={
                    isExplicitlyLocked ? mergedLabels.unlock : mergedLabels.lock
                  }
                  aria-pressed={isExplicitlyLocked}
                  onClick={() => handleToggleLocked(node)}
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded text-muted-foreground transition-opacity hover:bg-surface-hover hover:text-fg focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40",
                    isExplicitlyLocked || effectiveLocked
                      ? "opacity-100"
                      : "opacity-0 group-hover/layer:opacity-100 group-focus-within/layer:opacity-100",
                    isExplicitlyLocked && "text-fg",
                  )}
                >
                  <LockIcon locked={effectiveLocked} />
                </button>

                <button
                  type="button"
                  tabIndex={-1}
                  disabled={readOnly}
                  data-slot="layer-tree-visible"
                  aria-label={
                    isExplicitlyHidden ? mergedLabels.show : mergedLabels.hide
                  }
                  aria-pressed={isExplicitlyHidden}
                  onClick={() => handleToggleVisible(node)}
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded text-muted-foreground transition-opacity hover:bg-surface-hover hover:text-fg focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40",
                    isExplicitlyHidden || !effectiveVisible
                      ? "opacity-100"
                      : "opacity-0 group-hover/layer:opacity-100 group-focus-within/layer:opacity-100",
                    isExplicitlyHidden && "text-fg",
                  )}
                >
                  <EyeIcon visible={effectiveVisible} />
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
LayerTreeImpl.displayName = "LayerTree";

export const LayerTree = memo(LayerTreeImpl);
LayerTree.displayName = "LayerTree";
