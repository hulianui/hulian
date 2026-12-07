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

> Layer hierarchy panel for design canvases and slide editors with zero-dependency HTML5 drag-and-drop reordering and nesting, multi-select (click, Ctrl/Cmd, Shift range), inline renaming, inherited visibility and lock states, and keyboard navigation · data-display/collection

## When to Use

Use `LayerTree` for the left-side layer panel in a design canvas, slide deck editor, or visual page builder alongside [DesignCanvas](../design-canvas/design-canvas.md) and [InspectorPanel](../inspector-panel/inspector-panel.md). It handles nested layer groups, multi-selection, hover highlight synchronization, drag-and-drop nesting, and visibility/lock toggles.

- For repository directories with Git status badges, use [FileTree](../file-tree/file-tree.md).
- For general hierarchical data trees or checkable trees, use [Tree](../tree/tree.md).
- For flat sortable lists, use [Sortable](../sortable/sortable.md).

## Import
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

| Name | Type | Default | Description |
|------|------|------|------|
| layers* | `LayerNode[]` | — | Layer tree data |
| selectedIds | `string[]` | — | Controlled list of selected layer IDs |
| defaultSelectedIds | `string[]` | `[]` | Initial selected layer IDs in uncontrolled mode |
| hoveredId | `string \| null` | — | Controlled hovered layer ID for bidirectional canvas highlight sync |
| expandedIds | `string[]` | — | Controlled list of expanded group IDs |
| defaultExpandedIds | `string[]` | All group IDs | Initial expanded group IDs in uncontrolled mode (expands all `group` and `frame` nodes by default) |
| draggable | `boolean` | `true` | Enables drag-and-drop reordering and nesting |
| renameable | `boolean` | `true` | Enables inline renaming via double-click or `F2` / `Enter` |
| readOnly | `boolean` | `false` | Disables drag, rename, visibility, and lock mutations while keeping selection and expand/collapse active |
| emptyText | `string` | `"No layers"` (zh-CN default in runtime) | Placeholder text shown when `layers` is empty |
| labels | `Partial<LayerTreeLabels>` | Built-in zh-CN labels | Overrides accessible and action button labels (`tree`, `expand`, `collapse`, `show`, `hide`, `lock`, `unlock`, `rename`) |
| className | `string` | — | Additional class name for the root tree container |

## Events

| Event | Type | Description |
|------|------|------|
| onLayersChange | `(layers: LayerNode[]) => void` | Emits the full updated immutable tree after drag-reorder, rename, visibility, or lock changes |
| onSelectionChange | `(ids: string[]) => void` | Emits updated selection IDs on single click, Ctrl/Cmd toggle, or Shift visible-row range select |
| onHoverChange | `(id: string \| null) => void` | Emits the hovered layer ID on pointer enter and `null` on pointer leave |
| onExpandedChange | `(ids: string[]) => void` | Emits updated expanded group IDs on expand/collapse |
| onRename | `(id: string, name: string) => void` | Called when an inline rename is confirmed (also triggers `onLayersChange` if provided) |
| onToggleVisible | `(id: string, visible: boolean) => void` | Called when visibility is toggled (also triggers `onLayersChange` if provided) |
| onToggleLocked | `(id: string, locked: boolean) => void` | Called when lock state is toggled (also triggers `onLayersChange` if provided) |
| onMove | `(info: LayerTreeMoveInfo) => void` | Called after a drag-and-drop move with `{ dragId, targetId, position, layers }` |

## Slots

| Slot | Type | Description |
|------|------|------|
| renderIcon | `(node: LayerNode) => ReactNode` | Custom icon renderer overriding built-in layer type icons and `node.icon` |
| renderActions | `(node: LayerNode) => ReactNode` | Optional extra row actions rendered to the left of the lock and visibility toggles |

## Data Structures

`LayerNode` (aliased as `LayerTreeItem`)

| Name | Type | Default | Description |
|------|------|------|------|
| id* | `string` | — | Unique layer identifier |
| name* | `string` | — | Display name of the layer |
| type | `"group" \| "text" \| "image" \| "shape" \| "chart" \| "html" \| "vector" \| "media" \| "frame"` | `"shape"` | Layer kind controlling the built-in icon and container nesting behavior |
| visible | `boolean` | `true` | Visibility flag; descendants inherit hidden state when an ancestor is hidden |
| locked | `boolean` | `false` | Lock flag; descendants inherit locked state when an ancestor is locked |
| children | `LayerNode[]` | — | Child layers for container nodes such as `group` or `frame` |
| icon | `ReactNode` | — | Optional per-node custom icon override |

`FlattenedLayerNode` (returned by `flattenVisibleLayers`)

| Name | Type | Default | Description |
|------|------|------|------|
| node* | `LayerNode` | — | Reference to the original layer node |
| depth* | `number` | — | Nesting depth (`0` for root layers) |
| parentId* | `string \| null` | — | Parent node ID (`null` for root layers) |
| hasChildren* | `boolean` | — | Whether the node has one or more child layers |
| effectiveVisible* | `boolean` | — | Computed visibility inheriting ancestor hidden state |
| effectiveLocked* | `boolean` | — | Computed lock state inheriting ancestor locked state |

`LayerTreeMoveInfo` (passed to `onMove`)

| Name | Type | Default | Description |
|------|------|------|------|
| dragId* | `string` | — | Dragged layer ID |
| targetId* | `string` | — | Drop target layer ID |
| position* | `"before" \| "inside" \| "after"` | — | Drop placement relative to the target |
| layers* | `LayerNode[]` | — | Resulting immutable layer tree after the move |

## Examples
```tsx
const [layers, setLayers] = useState<LayerNode[]>([
  {
    id: "frame-1",
    name: "Cover Frame",
    type: "frame",
    children: [
      { id: "bg", name: "Aurora Background", type: "shape", locked: true },
      {
        id: "title-group",
        name: "Title Group",
        type: "group",
        children: [
          { id: "title", name: "Hero Headline", type: "text" },
          { id: "chart", name: "Revenue Bar Chart", type: "chart" },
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

## Pitfalls

- **Handling updates without `onLayersChange`**: `LayerTree` does not keep an internal copy of `layers`. If you only pass `onToggleVisible`, `onToggleLocked`, or `onRename`, update your external `layers` state in those callbacks. When `onLayersChange` is provided, the component emits both the updated immutable tree and the specific callback.
- **Nesting drops**: Only nodes with `type` of `"group"` or `"frame"`, or nodes that already have a `children` array, accept `"inside"` drops. Dropping a group into itself or any of its descendants is automatically blocked.

## Related
[DesignCanvas](../design-canvas/design-canvas.md) · [InspectorPanel](../inspector-panel/inspector-panel.md) · [FileTree](../file-tree/file-tree.md) · [Tree](../tree/tree.md)
