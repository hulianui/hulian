"use client";
import { useRef, useState, type ReactNode } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { DesignCanvas } from "../../../../packages/ui/src/design-canvas/design-canvas";
import type { DesignCanvasApi, DesignCanvasItem } from "../../../../packages/ui/src/design-canvas/design-canvas.types";
const initial: DesignCanvasItem[] = [
    { id: "hero", x: 40, y: 32, width: 260, height: 120, label: "Hero banner" },
    { id: "card", x: 40, y: 176, width: 120, height: 96, label: "Feature card" },
    { id: "cta", x: 180, y: 176, width: 120, height: 96, label: "Call to action" },
];
const swatch = ["bg-primary/15", "bg-success/15", "bg-warning/15"];
function Block({ item, index, selected, }: {
    item: DesignCanvasItem;
    index: number;
    selected: boolean;
}) {
    return (<div className={`grid h-full w-full place-items-center rounded-[var(--radius)] border ${selected ? "border-primary" : "border-hairline"} ${swatch[index % swatch.length]} text-xs text-fg`}>
      {item.label ?? item.id}
    </div>);
}
function Shell({ children }: {
    children: ReactNode;
}) {
    return (<div className="h-[360px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
      {children}
    </div>);
}
function BasicDemo() {
    const [items, setItems] = useState(initial);
    const [selected, setSelected] = useState<string | null>("hero");
    return (<Shell>
      <DesignCanvas items={items} onItemsChange={setItems} selectedElement={selected} onSelect={setSelected} onItemDelete={(id) => setItems((p) => p.filter((i) => i.id !== id))} renderItem={(item, s) => (<Block item={item} index={initial.findIndex((i) => i.id === item.id)} selected={s.selected}/>)}/>
    </Shell>);
}
function SnapDemo() {
    const [items, setItems] = useState(initial);
    return (<Shell>
      <DesignCanvas items={items} onItemsChange={setItems} grid={20} snap={20} renderItem={(item, s) => (<Block item={item} index={initial.findIndex((i) => i.id === item.id)} selected={s.selected}/>)}/>
    </Shell>);
}
function LockedDemo() {
    const [items, setItems] = useState<DesignCanvasItem[]>([
        { ...initial[0], locked: true, label: "Locked board" },
        initial[1],
        initial[2],
    ]);
    return (<Shell>
      <DesignCanvas items={items} onItemsChange={setItems} renderItem={(item, s) => (<Block item={item} index={initial.findIndex((i) => i.id === item.id)} selected={s.selected}/>)}/>
    </Shell>);
}
function ViewportDemo() {
    const [zoom, setZoom] = useState(0.8);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [items, setItems] = useState(initial);
    return (<div className="w-full space-y-2">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>Zoom {Math.round(zoom * 100)}%</span>
        <span>
          Pan {Math.round(pan.x)} / {Math.round(pan.y)}
        </span>
      </div>
      <Shell>
        <DesignCanvas items={items} onItemsChange={setItems} zoom={zoom} onZoomChange={setZoom} pan={pan} onPanChange={setPan} renderItem={(item, s) => (<Block item={item} index={initial.findIndex((i) => i.id === item.id)} selected={s.selected}/>)}>

          <div className="pointer-events-none absolute left-[40px] top-[8px] text-[10px] text-muted-foreground">
            Board A · 320×280
          </div>
        </DesignCanvas>
      </Shell>
    </div>);
}
function ArtboardRulersDemo() {
    const [items, setItems] = useState<DesignCanvasItem[]>([
        { id: "title", x: 36, y: 28, width: 220, height: 64, label: "Title" },
        { id: "badge", x: 284, y: 36, width: 112, height: 48, label: "Rotated Badge", rotation: -8 },
        { id: "body", x: 36, y: 116, width: 360, height: 112, label: "Content Card" },
    ]);
    const [selected, setSelected] = useState<string | null>("badge");
    return (<Shell>
      <DesignCanvas items={items} onItemsChange={setItems} selectedElement={selected} onSelect={setSelected} artboard={{ width: 440, height: 260, label: "Slide 1 \u00B7 440\u00D7260" }} rulers smartGuides rotatable defaultPan={{ x: 48, y: 40 }} renderItem={(item, s) => (<Block item={item} index={items.findIndex((i) => i.id === item.id)} selected={s.selected}/>)}/>
    </Shell>);
}
function MultiSelectAlignDemo() {
    const apiRef = useRef<DesignCanvasApi | null>(null);
    const [items, setItems] = useState<DesignCanvasItem[]>([
        { id: "a", x: 40, y: 44, width: 110, height: 76, label: "Card A" },
        { id: "b", x: 184, y: 92, width: 110, height: 76, label: "Card B" },
        { id: "c", x: 320, y: 56, width: 110, height: 76, label: "Card C" },
    ]);
    const [selectedIds, setSelectedIds] = useState<string[]>(["a", "b", "c"]);
    const btnCls = "rounded-[var(--radius)] border border-border bg-surface px-2 py-1 text-xs text-fg hover:bg-subtle transition-colors";
    return (<div className="w-full space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className={btnCls} onClick={() => apiRef.current?.alignSelection("left")}>
          Align left
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.alignSelection("center")}>
          Center Horizontal
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.alignSelection("top")}>
          Align Top
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.distributeSelection("horizontal")}>
          Distribute Horizontally
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.distributeSelection("vertical")}>
          Distribute Vertically
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.selectAll()}>
          Select All
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.fitView()}>
          Fit View
        </button>
        <span className="ml-auto text-xs text-muted-foreground">
          Selected {selectedIds.length} items (drag empty space to marquee-select, or hold Shift to add)
        </span>
      </div>
      <Shell>
        <DesignCanvas apiRef={apiRef} items={items} onItemsChange={setItems} selectedElements={selectedIds} onSelectionChange={setSelectedIds} multiSelect marquee smartGuides renderItem={(item, s) => (<Block item={item} index={items.findIndex((i) => i.id === item.id)} selected={s.selected}/>)}/>
      </Shell>
    </div>);
}
function PlaygroundDemo({ grid = true, rulers = false, smartGuides = false, rotatable = true, multiSelect = false, controls = true, readOnly = false, }: {
    grid?: boolean;
    rulers?: boolean;
    smartGuides?: boolean;
    rotatable?: boolean;
    multiSelect?: boolean;
    controls?: boolean;
    readOnly?: boolean;
}) {
    const [items, setItems] = useState(initial);
    const [selected, setSelected] = useState<string | null>("hero");
    const [selectedIds, setSelectedIds] = useState<string[]>(["hero"]);
    return (<Shell>
      <DesignCanvas items={items} onItemsChange={setItems} selectedElement={multiSelect ? undefined : selected} onSelect={multiSelect ? undefined : setSelected} selectedElements={multiSelect ? selectedIds : undefined} onSelectionChange={multiSelect ? setSelectedIds : undefined} multiSelect={multiSelect} marquee={multiSelect} grid={grid} rulers={rulers} smartGuides={smartGuides} rotatable={rotatable} controls={controls} readOnly={readOnly} renderItem={(item, s) => (<Block item={item} index={initial.findIndex((i) => i.id === item.id)} selected={s.selected}/>)}/>
    </Shell>);
}
export const designCanvasShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Controlled items: drag to move, drag any of the eight handles to resize, click empty space to deselect; Tab walks between elements, arrow keys nudge, Delete removes.",
            code: `const [items, setItems] = useState(initial);
const [selected, setSelected] = useState<string | null>("hero");

<div className="h-[360px] w-full overflow-hidden rounded border border-border">
  <DesignCanvas
    items={items}
    onItemsChange={setItems}
    selectedElement={selected}
    onSelect={setSelected}
    onItemDelete={(id) => setItems((p) => p.filter((i) => i.id !== id))}
    renderItem={(item) => <div className="h-full w-full \u2026">{item.label}</div>}
  />
</div>`,
            render: () => <BasicDemo />,
        },
        {
            title: "Grid snapping",
            description: "grid draws the backdrop and snap sets the step; they are independent, so you can draw without snapping, or snap to a step finer than the backdrop.",
            code: `<DesignCanvas items={items} onItemsChange={setItems} grid={20} snap={20} \u2026 />`,
            render: () => <SnapDemo />,
        },
        {
            title: "Locked element",
            description: "A locked element can still be selected and reached with Tab, but it cannot be dragged and shows no resize handles.",
            code: `<DesignCanvas
  items={[{ id: "hero", x: 40, y: 32, width: 260, height: 120, locked: true }, \u2026]}
  onItemsChange={setItems}
/>`,
            render: () => <LockedDemo />,
        },
        {
            title: "Controlled viewport + custom layer",
            description: "Controlling zoom / pan lets an external toolbar drive the canvas; children mount straight into the world layer, following pan and zoom while owning their own geometry.",
            code: `const [zoom, setZoom] = useState(0.8);
const [pan, setPan] = useState({ x: 0, y: 0 });

<DesignCanvas
  items={items}
  onItemsChange={setItems}
  zoom={zoom}
  onZoomChange={setZoom}
  pan={pan}
  onPanChange={setPan}
>
  <div className="pointer-events-none absolute left-[40px] top-[8px] text-[10px] text-muted-foreground">
    Board A \u00B7 320\u00D7280
  </div>
</DesignCanvas>`,
            render: () => <ViewportDemo />,
        },
        {
            title: "Fixed Artboard, Rulers & Rotation Snapping",
            description: "Configure artboard to render a fixed artboard frame, enable rulers for dynamic world-coordinate rulers, and smartGuides to snap and draw guide lines while dragging or resizing; drag the top handle of a selected element to rotate (hold Shift for step snapping).",
            code: `<DesignCanvas
  items={[
    { id: "title", x: 36, y: 28, width: 220, height: 64, label: "Main Title" },
    { id: "badge", x: 284, y: 36, width: 112, height: 48, label: "Rotated Badge", rotation: -8 },
    { id: "body", x: 36, y: 116, width: 360, height: 112, label: "Content Card" },
  ]}
  onItemsChange={setItems}
  artboard={{ width: 440, height: 260, label: "Slide 1 \u00B7 440\u00D7260" }}
  rulers
  smartGuides
  rotatable
/>`,
            render: () => <ArtboardRulersDemo />,
        },
        {
            title: "Marquee Multi-Select & Align / Distribute (apiRef)",
            description: "Enable multiSelect / marquee for drag-box selection on empty space and Shift multi-select; use apiRef to call alignSelection, distributeSelection, selectAll, and fitView to arrange selected elements.",
            code: `const apiRef = useRef<DesignCanvasApi | null>(null);
const [selectedIds, setSelectedIds] = useState<string[]>(["a", "b", "c"]);

<div className="flex gap-2">
  <button onClick={() => apiRef.current?.alignSelection("left")}>Align Left</button>
  <button onClick={() => apiRef.current?.distributeSelection("horizontal")}>Distribute Horizontally</button>
  <button onClick={() => apiRef.current?.selectAll()}>Select All</button>
</div>
<DesignCanvas
  apiRef={apiRef}
  items={items}
  onItemsChange={setItems}
  selectedElements={selectedIds}
  onSelectionChange={setSelectedIds}
  multiSelect
  marquee
  smartGuides
/>`,
            render: () => <MultiSelectAlignDemo />,
        },
    ],
    controls: [
        { prop: "grid", type: "boolean", defaultValue: true, label: "Grid Background" },
        { prop: "rulers", type: "boolean", defaultValue: false, label: "Rulers" },
        { prop: "smartGuides", type: "boolean", defaultValue: false, label: "Smart Guides" },
        { prop: "rotatable", type: "boolean", defaultValue: true, label: "Allow Rotation" },
        { prop: "multiSelect", type: "boolean", defaultValue: false, label: "Marquee Select" },
        { prop: "controls", type: "boolean", defaultValue: true, label: "Zoom control bar" },
        { prop: "readOnly", type: "boolean", defaultValue: false, label: "Read only" },
    ],
    states: [
        { name: "Free arrangement (default)", render: () => <BasicDemo /> },
        { name: "Grid snapping", render: () => <SnapDemo /> },
        { name: "Fixed Artboard + Rulers + Smart Guides", render: () => <ArtboardRulersDemo /> },
        { name: "Marquee Select + Align & Distribute", render: () => <MultiSelectAlignDemo /> },
        { name: "With a locked element", render: () => <LockedDemo /> },
        { name: "Controlled viewport", render: () => <ViewportDemo /> },
    ],
    renderWithProps: (p) => (<PlaygroundDemo grid={p.grid !== false} rulers={Boolean(p.rulers)} smartGuides={Boolean(p.smartGuides)} rotatable={p.rotatable !== false} multiSelect={Boolean(p.multiSelect)} controls={p.controls !== false} readOnly={Boolean(p.readOnly)}/>),
    toCode: (p) => {
        const props: string[] = ["items={items}", "onItemsChange={setItems}"];
        if (p.multiSelect) {
            props.push("selectedElements={selectedIds}", "onSelectionChange={setSelectedIds}", "multiSelect", "marquee");
        }
        else {
            props.push("selectedElement={selected}", "onSelect={setSelected}");
        }
        if (p.grid === false)
            props.push("grid={false}");
        if (p.rulers)
            props.push("rulers");
        if (p.smartGuides)
            props.push("smartGuides");
        if (p.rotatable === false)
            props.push("rotatable={false}");
        if (p.controls === false)
            props.push("controls={false}");
        if (p.readOnly)
            props.push("readOnly");
        return `<DesignCanvas
  ${props.join("\n  ")}
/>`;
    },
};
