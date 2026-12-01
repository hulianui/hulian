"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { LayerTree } from "./layer-tree";
import type { LayerNode } from "./layer-tree.types";

const SLIDE_LAYERS: LayerNode[] = [
  {
    id: "slide-cover",
    name: "封面页画板",
    type: "frame",
    children: [
      { id: "aurora-bg", name: "Aurora 极光背景", type: "shape", locked: true },
      {
        id: "hero-group",
        name: "主视觉标题组",
        type: "group",
        children: [
          { id: "main-title", name: "年度产品发布主标题", type: "text" },
          { id: "sub-title", name: "副标题与发布日期", type: "text" },
          { id: "hero-image", name: "旗舰产品渲染图", type: "image" },
        ],
      },
      {
        id: "data-group",
        name: "核心数据卡片",
        type: "group",
        children: [
          { id: "rev-chart", name: "季度增长柱状图", type: "chart" },
          { id: "badge-vec", name: "认证矢量徽章", type: "vector" },
          { id: "draft-note", name: "内部演讲备注", type: "text", visible: false },
        ],
      },
      { id: "embed-html", name: "交互组件嵌入块", type: "html" },
      { id: "bg-video", name: "开场宣传短片", type: "media", visible: false },
    ],
  },
];

function PptLayerDemo() {
  const [layers, setLayers] = useState<LayerNode[]>(SLIDE_LAYERS);
  const [selectedIds, setSelectedIds] = useState<string[]>(["main-title"]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="w-full max-w-xs space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>已选：{selectedIds.length ? selectedIds.join("、") : "无"}</span>
        <span>悬停：{hoveredId ?? "无"}</span>
      </div>
      <LayerTree
        layers={layers}
        onLayersChange={setLayers}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        hoveredId={hoveredId}
        onHoverChange={setHoveredId}
      />
    </div>
  );
}

function CustomActionsDemo() {
  const [layers, setLayers] = useState<LayerNode[]>(SLIDE_LAYERS[0].children ?? []);
  return (
    <div className="w-full max-w-xs">
      <LayerTree
        layers={layers}
        onLayersChange={setLayers}
        defaultSelectedIds={["rev-chart"]}
        renderActions={(node) =>
          node.type === "chart" ? (
            <span className="rounded bg-primary/10 px-1 text-[10px] font-medium text-primary">
              动态
            </span>
          ) : null
        }
      />
    </div>
  );
}

function PlaygroundDemo({
  draggable,
  renameable,
  readOnly,
}: {
  draggable: boolean;
  renameable: boolean;
  readOnly: boolean;
}) {
  const [layers, setLayers] = useState<LayerNode[]>(SLIDE_LAYERS);
  return (
    <div className="w-full max-w-xs">
      <LayerTree
        layers={layers}
        onLayersChange={setLayers}
        defaultSelectedIds={["hero-group"]}
        draggable={draggable}
        renameable={renameable}
        readOnly={readOnly}
      />
    </div>
  );
}

export const layerTreeShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "幻灯片图层面板",
      description:
        "支持分组展开折叠、单击/⌘多选/Shift 区间选、拖拽排序入组、双击或 F2 重命名，以及显隐和锁定快捷切换。",
      code: `const [layers, setLayers] = useState<LayerNode[]>(slideLayers);
const [selectedIds, setSelectedIds] = useState<string[]>(["main-title"]);

<LayerTree
  layers={layers}
  onLayersChange={setLayers}
  selectedIds={selectedIds}
  onSelectionChange={setSelectedIds}
/>`,
      render: () => <PptLayerDemo />,
    },
    {
      title: "附加行操作与自定义标签",
      description: "通过 renderActions 在指定图层右侧挂载状态角标或快捷菜单入口。",
      code: `<LayerTree
  layers={layers}
  onLayersChange={setLayers}
  renderActions={(node) =>
    node.type === "chart" ? <span className="text-[10px] text-primary">动态</span> : null
  }
/>`,
      render: () => <CustomActionsDemo />,
    },
  ],
  controls: [
    { prop: "draggable", type: "boolean", defaultValue: true, label: "可拖拽" },
    { prop: "renameable", type: "boolean", defaultValue: true, label: "可重命名" },
    { prop: "readOnly", type: "boolean", defaultValue: false, label: "只读" },
  ],
  states: [
    {
      name: "默认",
      render: () => (
        <div className="w-full max-w-xs">
          <LayerTree layers={SLIDE_LAYERS} defaultSelectedIds={["main-title"]} />
        </div>
      ),
    },
    {
      name: "只读",
      render: () => (
        <div className="w-full max-w-xs">
          <LayerTree layers={SLIDE_LAYERS} defaultSelectedIds={["aurora-bg"]} readOnly />
        </div>
      ),
    },
    {
      name: "空态",
      render: () => (
        <div className="w-full max-w-xs">
          <LayerTree layers={[]} />
        </div>
      ),
    },
  ],
  renderWithProps: (p) => (
    <PlaygroundDemo
      draggable={p.draggable !== false}
      renameable={p.renameable !== false}
      readOnly={Boolean(p.readOnly)}
    />
  ),
  toCode: (p) => {
    const attrs: string[] = ["layers={layers}", "onLayersChange={setLayers}"];
    if (p.draggable === false) attrs.push("draggable={false}");
    if (p.renameable === false) attrs.push("renameable={false}");
    if (p.readOnly) attrs.push("readOnly");
    return `<LayerTree ${attrs.join(" ")} />`;
  },
};
