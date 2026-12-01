"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { LayerTree } from "../../../../packages/ui/src/layer-tree/layer-tree";
import type { LayerNode } from "../../../../packages/ui/src/layer-tree/layer-tree.types";
const SLIDE_LAYERS: LayerNode[] = [
    {
        id: "slide-cover",
        name: "Cover Slide Frame",
        type: "frame",
        children: [
            { id: "aurora-bg", name: "Aurora Backdrop", type: "shape", locked: true },
            {
                id: "hero-group",
                name: "Hero Title Group",
                type: "group",
                children: [
                    { id: "main-title", name: "Annual Keynote Headline", type: "text" },
                    { id: "sub-title", name: "Subtitle & Release Date", type: "text" },
                    { id: "hero-image", name: "Flagship Product Render", type: "image" },
                ],
            },
            {
                id: "data-group",
                name: "Core Metrics Card",
                type: "group",
                children: [
                    { id: "rev-chart", name: "Quarterly Growth Bar Chart", type: "chart" },
                    { id: "badge-vec", name: "Verified Vector Badge", type: "vector" },
                    { id: "draft-note", name: "Internal Speaker Note", type: "text", visible: false },
                ],
            },
            { id: "embed-html", name: "Interactive HTML Embed", type: "html" },
            { id: "bg-video", name: "Opening Promo Video", type: "media", visible: false },
        ],
    },
];
function PptLayerDemo() {
    const [layers, setLayers] = useState<LayerNode[]>(SLIDE_LAYERS);
    const [selectedIds, setSelectedIds] = useState<string[]>(["main-title"]);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    return (<div className="w-full max-w-xs space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Selected: {selectedIds.length ? selectedIds.join(", ") : "None"}</span>
        <span>Hovered: {hoveredId ?? "None"}</span>
      </div>
      <LayerTree layers={layers} onLayersChange={setLayers} selectedIds={selectedIds} onSelectionChange={setSelectedIds} hoveredId={hoveredId} onHoverChange={setHoveredId}/>
    </div>);
}
function CustomActionsDemo() {
    const [layers, setLayers] = useState<LayerNode[]>(SLIDE_LAYERS[0].children ?? []);
    return (<div className="w-full max-w-xs">
      <LayerTree layers={layers} onLayersChange={setLayers} defaultSelectedIds={["rev-chart"]} renderActions={(node) => node.type === "chart" ? (<span className="rounded bg-primary/10 px-1 text-[10px] font-medium text-primary">
              Live
            </span>) : null}/>
    </div>);
}
function PlaygroundDemo({ draggable, renameable, readOnly, }: {
    draggable: boolean;
    renameable: boolean;
    readOnly: boolean;
}) {
    const [layers, setLayers] = useState<LayerNode[]>(SLIDE_LAYERS);
    return (<div className="w-full max-w-xs">
      <LayerTree layers={layers} onLayersChange={setLayers} defaultSelectedIds={["hero-group"]} draggable={draggable} renameable={renameable} readOnly={readOnly}/>
    </div>);
}
export const layerTreeShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Slide Layer Panel",
            description: "Supports group expand/collapse, click / Cmd multi-select / Shift range select, drag reordering into groups, double-click or F2 rename, and quick visibility/lock toggles.",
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
            title: "Extra Row Actions & Badges",
            description: "Mount status badges or quick action triggers on specific layers via renderActions.",
            code: `<LayerTree
  layers={layers}
  onLayersChange={setLayers}
  renderActions={(node) =>
    node.type === "chart" ? <span className="text-[10px] text-primary">Live</span> : null
  }
/>`,
            render: () => <CustomActionsDemo />,
        },
    ],
    controls: [
        { prop: "draggable", type: "boolean", defaultValue: true, label: "Draggable" },
        { prop: "renameable", type: "boolean", defaultValue: true, label: "Renameable" },
        { prop: "readOnly", type: "boolean", defaultValue: false, label: "Read-only" },
    ],
    states: [
        {
            name: "Default",
            render: () => (<div className="w-full max-w-xs">
          <LayerTree layers={SLIDE_LAYERS} defaultSelectedIds={["main-title"]}/>
        </div>),
        },
        {
            name: "Read-only",
            render: () => (<div className="w-full max-w-xs">
          <LayerTree layers={SLIDE_LAYERS} defaultSelectedIds={["aurora-bg"]} readOnly/>
        </div>),
        },
        {
            name: "Empty",
            render: () => (<div className="w-full max-w-xs">
          <LayerTree layers={[]}/>
        </div>),
        },
    ],
    renderWithProps: (p) => (<PlaygroundDemo draggable={p.draggable !== false} renameable={p.renameable !== false} readOnly={Boolean(p.readOnly)}/>),
    toCode: (p) => {
        const attrs: string[] = ["layers={layers}", "onLayersChange={setLayers}"];
        if (p.draggable === false)
            attrs.push("draggable={false}");
        if (p.renameable === false)
            attrs.push("renameable={false}");
        if (p.readOnly)
            attrs.push("readOnly");
        return `<LayerTree ${attrs.join(" ")} />`;
    },
};
