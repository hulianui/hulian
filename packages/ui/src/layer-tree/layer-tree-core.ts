import type {
  FlattenedLayerNode,
  LayerNode,
  LayerTreeDropPosition,
} from "./layer-tree.types";

/**
 * 判断节点是否允许作为容器接受 `"inside"` 拖入。
 * `group` / `frame` 节点或显式拥有 `children` 数组的节点均可接受子节点。
 */
export function canAcceptChildren(node: LayerNode): boolean {
  return node.type === "group" || node.type === "frame" || Array.isArray(node.children);
}

/**
 * 判断 `candidateId` 是否为 `ancestorId` 的后代节点。
 */
export function isDescendantLayer(
  nodes: readonly LayerNode[],
  ancestorId: string,
  candidateId: string,
): boolean {
  const ancestor = findLayerNode(nodes, ancestorId);
  if (!ancestor?.children?.length) return false;
  return containsLayerId(ancestor.children, candidateId);
}

function findLayerNode(nodes: readonly LayerNode[], id: string): LayerNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children?.length) {
      const found = findLayerNode(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

function containsLayerId(nodes: readonly LayerNode[], id: string): boolean {
  for (const node of nodes) {
    if (node.id === id) return true;
    if (node.children?.length && containsLayerId(node.children, id)) {
      return true;
    }
  }
  return false;
}

/**
 * 按当前展开集合扁平化可见图层行，同时将祖先的隐藏/锁定状态向下传递为
 * `effectiveVisible` 与 `effectiveLocked`。
 */
export function flattenVisibleLayers(
  nodes: readonly LayerNode[],
  expandedIds: ReadonlySet<string> | readonly string[],
): FlattenedLayerNode[] {
  const expandedSet =
    expandedIds instanceof Set ? expandedIds : new Set<string>(expandedIds);
  const result: FlattenedLayerNode[] = [];

  const visit = (
    list: readonly LayerNode[],
    depth: number,
    parentId: string | null,
    parentVisible: boolean,
    parentLocked: boolean,
  ) => {
    for (const node of list) {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const effectiveVisible = parentVisible && node.visible !== false;
      const effectiveLocked = parentLocked || node.locked === true;
      result.push({
        node,
        depth,
        parentId,
        hasChildren,
        effectiveVisible,
        effectiveLocked,
      });
      if (hasChildren && expandedSet.has(node.id)) {
        visit(node.children!, depth + 1, node.id, effectiveVisible, effectiveLocked);
      }
    }
  };

  visit(nodes, 0, null, true, false);
  return result;
}

/**
 * 不可变更新树中指定 `id` 的节点（如重命名、切换显隐、切换锁定）。
 * 未命中时保持原引用不变。
 */
export function updateLayerNode(
  nodes: LayerNode[],
  id: string,
  updater: (node: LayerNode) => LayerNode,
): LayerNode[] {
  let changed = false;
  const next = nodes.map((node) => {
    if (node.id === id) {
      const updated = updater(node);
      if (updated !== node) {
        changed = true;
        return updated;
      }
      return node;
    }
    if (node.children?.length) {
      const nextChildren = updateLayerNode(node.children, id, updater);
      if (nextChildren !== node.children) {
        changed = true;
        return { ...node, children: nextChildren };
      }
    }
    return node;
  });
  return changed ? next : nodes;
}

function removeLayerNode(
  nodes: readonly LayerNode[],
  id: string,
): { next: LayerNode[]; removed: LayerNode | null } {
  let removed: LayerNode | null = null;
  let changed = false;
  const next: LayerNode[] = [];

  for (const node of nodes) {
    if (node.id === id) {
      removed = node;
      changed = true;
      continue;
    }
    if (node.children?.length) {
      const childRes = removeLayerNode(node.children, id);
      if (childRes.removed) {
        removed = childRes.removed;
        changed = true;
        next.push({ ...node, children: childRes.next });
        continue;
      }
    }
    next.push(node);
  }

  return { next: changed ? next : (nodes as LayerNode[]), removed };
}

function insertLayerNode(
  nodes: readonly LayerNode[],
  targetId: string,
  position: LayerTreeDropPosition,
  item: LayerNode,
): { next: LayerNode[]; inserted: boolean } {
  let inserted = false;
  const next: LayerNode[] = [];

  for (const node of nodes) {
    if (node.id === targetId) {
      inserted = true;
      if (position === "before") {
        next.push(item, node);
      } else if (position === "after") {
        next.push(node, item);
      } else {
        next.push({
          ...node,
          children: [...(node.children ?? []), item],
        });
      }
      continue;
    }
    if (!inserted && node.children?.length) {
      const childRes = insertLayerNode(node.children, targetId, position, item);
      if (childRes.inserted) {
        inserted = true;
        next.push({ ...node, children: childRes.next });
        continue;
      }
    }
    next.push(node);
  }

  return { next: inserted ? next : (nodes as LayerNode[]), inserted };
}

/**
 * 不可变移动图层节点到 `targetId` 的 `"before"` / `"inside"` / `"after"` 位置。
 * 自动阻止拖到自身或自身任意后代节点；`"inside"` 仅允许拖入可容纳子节点的容器（group / frame 或已有 children 数组）。
 */
export function moveLayerNode(
  nodes: LayerNode[],
  dragId: string,
  targetId: string,
  position: LayerTreeDropPosition,
): LayerNode[] {
  if (!dragId || !targetId || dragId === targetId) return nodes;

  const dragNode = findLayerNode(nodes, dragId);
  if (!dragNode) return nodes;

  // 阻止拖入自身后代形成环路
  if (dragNode.children?.length && containsLayerId(dragNode.children, targetId)) {
    return nodes;
  }

  const targetNode = findLayerNode(nodes, targetId);
  if (!targetNode) return nodes;

  if (position === "inside" && !canAcceptChildren(targetNode)) {
    return nodes;
  }

  const { next: withoutDrag, removed } = removeLayerNode(nodes, dragId);
  if (!removed) return nodes;

  const { next: withInserted, inserted } = insertLayerNode(
    withoutDrag,
    targetId,
    position,
    removed,
  );
  return inserted ? withInserted : nodes;
}

/**
 * 深度优先收集整棵图层树的所有节点 id（可用于区间选择与索引）。
 */
export function collectLayerIds(nodes: readonly LayerNode[]): string[] {
  const ids: string[] = [];
  const visit = (list: readonly LayerNode[]) => {
    for (const node of list) {
      ids.push(node.id);
      if (node.children?.length) {
        visit(node.children);
      }
    }
  };
  visit(nodes);
  return ids;
}

/**
 * 深度优先收集默认应展开的分组节点 id（`group` / `frame` 或拥有非空 `children` 的节点）。
 */
export function collectExpandableIds(nodes: readonly LayerNode[]): string[] {
  const ids: string[] = [];
  const visit = (list: readonly LayerNode[]) => {
    for (const node of list) {
      if (
        node.type === "group" ||
        node.type === "frame" ||
        Boolean(node.children && node.children.length > 0)
      ) {
        ids.push(node.id);
      }
      if (node.children?.length) {
        visit(node.children);
      }
    }
  };
  visit(nodes);
  return ids;
}
