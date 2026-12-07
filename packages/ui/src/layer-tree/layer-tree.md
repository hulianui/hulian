---
slug: layer-tree
name: LayerTree
category: data-display
group: collection
tags: []
exports: [LayerTree, canAcceptChildren, collectExpandableIds, collectLayerIds, flattenVisibleLayers, isDescendantLayer, moveLayerNode, updateLayerNode]
status: enriched
---

# LayerTree

> 设计画布与幻灯片编辑器专用图层面板 · 零依赖原生 HTML5 拖拽重排/入组 + 多选（单击 / Ctrl·⌘ / Shift 区间）+ 行内重命名 + 显隐/锁定级联状态 + 键盘导航 · data-display/collection

## 何时用

设计画布、PPT / 海报编辑器或低代码可视化搭建器左侧的**图层树面板**，与 [DesignCanvas](../design-canvas/design-canvas.md) 及 [InspectorPanel](../inspector-panel/inspector-panel.md) 配合，提供图层层级管理、多选联动、悬停高亮同步、拖拽入组与显隐/锁定控制。

- 需要展示代码目录与 Git 变更状态用 [FileTree](../file-tree/file-tree.md)。
- 需要通用业务数据树或勾选树用 [Tree](../tree/tree.md)。
- 需要扁平列表拖拽排序用 [Sortable](../sortable/sortable.md)。

## 导入
```ts
import {
  LayerTree,
  canAcceptChildren,
  collectExpandableIds,
  collectLayerIds,
  flattenVisibleLayers,
  isDescendantLayer,
  moveLayerNode,
  updateLayerNode,
} from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| layers* | `LayerNode[]` | — | 图层树数据 |
| selectedIds | `string[]` | — | 受控多选图层 id 列表 |
| defaultSelectedIds | `string[]` | `[]` | 非受控初始选中图层 id 列表 |
| hoveredId | `string \| null` | — | 受控悬停高亮图层 id，用于与画布双向高亮同步 |
| expandedIds | `string[]` | — | 受控展开的分组 id 列表 |
| defaultExpandedIds | `string[]` | 全部分组 id | 非受控初始展开的分组 id 列表（默认展开所有 `group` / `frame` 节点） |
| draggable | `boolean` | `true` | 是否允许拖拽排序与拖入分组 |
| renameable | `boolean` | `true` | 是否允许双击名称或按 `F2` / `Enter` 行内重命名 |
| readOnly | `boolean` | `false` | 只读模式：禁用拖拽、重命名、显隐与锁定切换（保留展开与选中） |
| emptyText | `string` | `"暂无图层"` | 图层树为空时的占位文案 |
| labels | `Partial<LayerTreeLabels>` | 内置简体中文 | 覆盖无障碍与操作按钮文案（`tree` / `expand` / `collapse` / `show` / `hide` / `lock` / `unlock` / `rename`） |
| className | `string` | — | 外层容器自定义类名 |

## Events

| 事件 | 类型 | 说明 |
|------|------|------|
| onLayersChange | `(layers: LayerNode[]) => void` | 拖拽移动、重命名、显隐或锁定变更后回吐完整新图层树 |
| onSelectionChange | `(ids: string[]) => void` | 选中集合变化回调（单击、Ctrl/⌘ 切换多选、Shift 可见行区间选） |
| onHoverChange | `(id: string \| null) => void` | 鼠标移入行或离开图层树容器时的悬停 id 回调 |
| onExpandedChange | `(ids: string[]) => void` | 分组展开/折叠变化回调 |
| onRename | `(id: string, name: string) => void` | 行内重命名确认回调（若同时传入 `onLayersChange` 也会同步触发） |
| onToggleVisible | `(id: string, visible: boolean) => void` | 显隐切换回调（若同时传入 `onLayersChange` 也会同步触发） |
| onToggleLocked | `(id: string, locked: boolean) => void` | 锁定切换回调（若同时传入 `onLayersChange` 也会同步触发） |
| onMove | `(info: LayerTreeMoveInfo) => void` | 拖拽完成回调，返回 `{ dragId, targetId, position, layers }` |

## Slots

| 插槽 | 类型 | 说明 |
|------|------|------|
| renderIcon | `(node: LayerNode) => ReactNode` | 自定义图标渲染器，覆盖内置 9 种图层类型图标与 `node.icon` |
| renderActions | `(node: LayerNode) => ReactNode` | 右侧附加行操作插槽，渲染在锁定与显隐按钮左侧 |

## 数据结构

`LayerNode`（别名 `LayerTreeItem`）

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| id* | `string` | — | 图层唯一标识 |
| name* | `string` | — | 图层显示名称 |
| type | `"group" \| "text" \| "image" \| "shape" \| "chart" \| "html" \| "vector" \| "media" \| "frame"` | `"shape"` | 图层类型，决定内置图标及是否允许拖入子节点 |
| visible | `boolean` | `true` | 是否可见；父分组隐藏时子图层自动继承不可见态 |
| locked | `boolean` | `false` | 是否锁定；父分组锁定时子图层自动继承锁定态 |
| children | `LayerNode[]` | — | 子图层数组（用于 `group` / `frame` 等容器节点） |
| icon | `ReactNode` | — | 单节点自定义图标覆盖 |

`FlattenedLayerNode`（`flattenVisibleLayers` 返回项）

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| node* | `LayerNode` | — | 原始图层节点引用 |
| depth* | `number` | — | 层级深度（根节点为 `0`） |
| parentId* | `string \| null` | — | 父节点 id（根节点为 `null`） |
| hasChildren* | `boolean` | — | 是否拥有非空子图层 |
| effectiveVisible* | `boolean` | — | 结合祖先隐藏状态计算后的实际可见性 |
| effectiveLocked* | `boolean` | — | 结合祖先锁定状态计算后的实际锁定状态 |

`LayerTreeMoveInfo`（`onMove` 参数）

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| dragId* | `string` | — | 被拖拽图层 id |
| targetId* | `string` | — | 目标图层 id |
| position* | `"before" \| "inside" \| "after"` | — | 放置位置 |
| layers* | `LayerNode[]` | — | 移动后的新图层树 |

## 示例
```tsx
const [layers, setLayers] = useState<LayerNode[]>([
  {
    id: "frame-1",
    name: "封面画板",
    type: "frame",
    children: [
      { id: "bg", name: "Aurora 极光背景", type: "shape", locked: true },
      {
        id: "title-group",
        name: "标题组",
        type: "group",
        children: [
          { id: "title", name: "主标题", type: "text" },
          { id: "chart", name: "营收柱状图", type: "chart" },
        ],
      },
    ],
  },
]);
const [selectedIds, setSelectedIds] = useState<string[]>(["title"]);

<LayerTree
  layers={layers}
  onLayersChange={setLayers}
  selectedIds={selectedIds}
  onSelectionChange={setSelectedIds}
/>
```

## 禁忌 / 坑

- **只传 `onToggleVisible` / `onRename` 但不传 `onLayersChange`**：组件本身不持有 `layers` 内部副本，消费方需在对应回调中自行更新外部 `layers` 状态；若传入 `onLayersChange`，组件会同时回吐不可变新树与单项回调。
- **拖拽入组判定**：只有 `type` 为 `"group"` / `"frame"` 或已声明 `children` 数组的节点才接受 `"inside"` 拖入，且会自动拦截将父分组拖入自身后代节点。

## 相关
[DesignCanvas](../design-canvas/design-canvas.md) · [InspectorPanel](../inspector-panel/inspector-panel.md) · [FileTree](../file-tree/file-tree.md) · [Tree](../tree/tree.md)
