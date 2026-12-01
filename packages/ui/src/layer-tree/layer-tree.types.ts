import type { ReactNode } from "react";

export type LayerNodeType =
  | "group"
  | "text"
  | "image"
  | "shape"
  | "chart"
  | "html"
  | "vector"
  | "media"
  | "frame";

export type LayerTreeDropPosition = "before" | "inside" | "after";

export interface LayerNode {
  id: string;
  name: string;
  type?: LayerNodeType;
  /** 是否可见。@default true */
  visible?: boolean;
  /** 是否锁定。@default false */
  locked?: boolean;
  /** 子图层（通常用于 group / frame 节点）。 */
  children?: LayerNode[];
  /** 可选自定义图标（覆盖内置类型图标）。 */
  icon?: ReactNode;
}

/** `LayerNode` 的语义别名。 */
export type LayerTreeItem = LayerNode;

export interface FlattenedLayerNode {
  node: LayerNode;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  /** 结合祖先隐藏态后的实际可见性。 */
  effectiveVisible: boolean;
  /** 结合祖先锁定态后的实际锁定状态。 */
  effectiveLocked: boolean;
}

export interface LayerTreeMoveInfo {
  dragId: string;
  targetId: string;
  position: LayerTreeDropPosition;
  layers: LayerNode[];
}

export interface LayerTreeLabels {
  tree: string;
  expand: string;
  collapse: string;
  show: string;
  hide: string;
  lock: string;
  unlock: string;
  rename: string;
}

export interface LayerTreeProps {
  /** 图层树数据（必填）。 */
  layers: LayerNode[];
  /** 拖拽排序、重命名、显隐或锁定变更后回吐完整新树。 */
  onLayersChange?: (layers: LayerNode[]) => void;

  /** 受控多选图层 id 列表。 */
  selectedIds?: string[];
  /** 非受控初始选中图层 id 列表。 */
  defaultSelectedIds?: string[];
  /** 选中变化回调（支持单击、Ctrl/⌘ 切换多选、Shift 连续区间选）。 */
  onSelectionChange?: (ids: string[]) => void;

  /** 受控悬停高亮图层 id（便于与 DesignCanvas 联动）。 */
  hoveredId?: string | null;
  /** 鼠标移入/移出图层行时的悬停回调。 */
  onHoverChange?: (id: string | null) => void;

  /** 受控展开的分组 id 列表。 */
  expandedIds?: string[];
  /** 非受控初始展开的分组 id 列表（缺省自动展开全部分组节点）。 */
  defaultExpandedIds?: string[];
  /** 分组展开/折叠变化回调。 */
  onExpandedChange?: (ids: string[]) => void;

  /** 图层行内重命名确认回调（若同时传入 onLayersChange 也会触发）。 */
  onRename?: (id: string, name: string) => void;
  /** 显隐切换回调（若同时传入 onLayersChange 也会触发）。 */
  onToggleVisible?: (id: string, visible: boolean) => void;
  /** 锁定切换回调（若同时传入 onLayersChange 也会触发）。 */
  onToggleLocked?: (id: string, locked: boolean) => void;
  /** 拖拽移动完成回调。 */
  onMove?: (info: LayerTreeMoveInfo) => void;

  /** 自定义图标渲染器（优先级高于内置类型图标）。 */
  renderIcon?: (node: LayerNode) => ReactNode;
  /** 可选右侧附加行操作插槽。 */
  renderActions?: (node: LayerNode) => ReactNode;

  /** 是否允许拖拽重排与入组。@default true */
  draggable?: boolean;
  /** 是否允许双击名称或按 F2/Enter 行内重命名。@default true */
  renameable?: boolean;
  /** 只读模式：禁用拖拽、重命名、显隐与锁定切换（仍支持展开/折叠与选择）。@default false */
  readOnly?: boolean;

  /** 图层列表为空时的占位文案。@default "暂无图层" */
  emptyText?: string;
  /** 覆盖内置无障碍与操作文案（默认简体中文）。 */
  labels?: Partial<LayerTreeLabels>;
  /** 容器外层类名。 */
  className?: string;
}
