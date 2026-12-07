"use client";
import { useRef, useState, type ReactNode } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { DesignCanvas } from "./design-canvas";
import type { DesignCanvasApi, DesignCanvasItem } from "./design-canvas.types";

const initial: DesignCanvasItem[] = [
  { id: "hero", x: 40, y: 32, width: 260, height: 120, label: "首屏横幅" },
  { id: "card", x: 40, y: 176, width: 120, height: 96, label: "特性卡片" },
  { id: "cta", x: 180, y: 176, width: 120, height: 96, label: "行动按钮" },
];

const swatch = ["bg-primary/15", "bg-success/15", "bg-warning/15"];

function Block({
  item,
  index,
  selected,
}: {
  item: DesignCanvasItem;
  index: number;
  selected: boolean;
}) {
  return (
    <div
      className={`grid h-full w-full place-items-center rounded-[var(--radius)] border ${
        selected ? "border-primary" : "border-hairline"
      } ${swatch[index % swatch.length]} text-xs text-fg`}
    >
      {item.label ?? item.id}
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="h-[360px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
      {children}
    </div>
  );
}

function BasicDemo() {
  const [items, setItems] = useState(initial);
  const [selected, setSelected] = useState<string | null>("hero");
  return (
    <Shell>
      <DesignCanvas
        items={items}
        onItemsChange={setItems}
        selectedElement={selected}
        onSelect={setSelected}
        onItemDelete={(id) => setItems((p) => p.filter((i) => i.id !== id))}
        renderItem={(item, s) => (
          <Block item={item} index={initial.findIndex((i) => i.id === item.id)} selected={s.selected} />
        )}
      />
    </Shell>
  );
}

function SnapDemo() {
  const [items, setItems] = useState(initial);
  return (
    <Shell>
      <DesignCanvas
        items={items}
        onItemsChange={setItems}
        grid={20}
        snap={20}
        renderItem={(item, s) => (
          <Block item={item} index={initial.findIndex((i) => i.id === item.id)} selected={s.selected} />
        )}
      />
    </Shell>
  );
}

function LockedDemo() {
  const [items, setItems] = useState<DesignCanvasItem[]>([
    { ...initial[0], locked: true, label: "锁定的画板" },
    initial[1],
    initial[2],
  ]);
  return (
    <Shell>
      <DesignCanvas
        items={items}
        onItemsChange={setItems}
        renderItem={(item, s) => (
          <Block item={item} index={initial.findIndex((i) => i.id === item.id)} selected={s.selected} />
        )}
      />
    </Shell>
  );
}

function ViewportDemo() {
  const [zoom, setZoom] = useState(0.8);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [items, setItems] = useState(initial);
  return (
    <div className="w-full space-y-2">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>缩放 {Math.round(zoom * 100)}%</span>
        <span>
          平移 {Math.round(pan.x)} / {Math.round(pan.y)}
        </span>
      </div>
      <Shell>
        <DesignCanvas
          items={items}
          onItemsChange={setItems}
          zoom={zoom}
          onZoomChange={setZoom}
          pan={pan}
          onPanChange={setPan}
          renderItem={(item, s) => (
            <Block
              item={item}
              index={initial.findIndex((i) => i.id === item.id)}
              selected={s.selected}
            />
          )}
        >
          {/* children：自绘图层，跟随平移缩放但几何自持 */}
          <div className="pointer-events-none absolute left-[40px] top-[8px] text-[10px] text-muted-foreground">
            画板 A · 320×280
          </div>
        </DesignCanvas>
      </Shell>
    </div>
  );
}

function ArtboardRulersDemo() {
  const [items, setItems] = useState<DesignCanvasItem[]>([
    { id: "title", x: 36, y: 28, width: 220, height: 64, label: "主标题" },
    { id: "badge", x: 284, y: 36, width: 112, height: 48, label: "旋转标签", rotation: -8 },
    { id: "body", x: 36, y: 116, width: 360, height: 112, label: "内容卡片" },
  ]);
  const [selected, setSelected] = useState<string | null>("badge");

  return (
    <Shell>
      <DesignCanvas
        items={items}
        onItemsChange={setItems}
        selectedElement={selected}
        onSelect={setSelected}
        artboard={{ width: 440, height: 260, label: "Slide 1 · 440×260" }}
        rulers
        smartGuides
        rotatable
        defaultPan={{ x: 48, y: 40 }}
        renderItem={(item, s) => (
          <Block
            item={item}
            index={items.findIndex((i) => i.id === item.id)}
            selected={s.selected}
          />
        )}
      />
    </Shell>
  );
}

function MultiSelectAlignDemo() {
  const apiRef = useRef<DesignCanvasApi | null>(null);
  const [items, setItems] = useState<DesignCanvasItem[]>([
    { id: "a", x: 40, y: 44, width: 110, height: 76, label: "卡片 A" },
    { id: "b", x: 184, y: 92, width: 110, height: 76, label: "卡片 B" },
    { id: "c", x: 320, y: 56, width: 110, height: 76, label: "卡片 C" },
  ]);
  const [selectedIds, setSelectedIds] = useState<string[]>(["a", "b", "c"]);

  const btnCls =
    "rounded-[var(--radius)] border border-border bg-surface px-2 py-1 text-xs text-fg hover:bg-subtle transition-colors";

  return (
    <div className="w-full space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className={btnCls} onClick={() => apiRef.current?.alignSelection("left")}>
          左对齐
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.alignSelection("center")}>
          水平居中
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.alignSelection("top")}>
          顶对齐
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.distributeSelection("horizontal")}>
          水平等距分布
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.distributeSelection("vertical")}>
          垂直等距分布
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.selectAll()}>
          全选
        </button>
        <button type="button" className={btnCls} onClick={() => apiRef.current?.fitView()}>
          适配视图
        </button>
        <span className="ml-auto text-xs text-muted-foreground">
          已选 {selectedIds.length} 项（可拖空白框选或 Shift 加选）
        </span>
      </div>
      <Shell>
        <DesignCanvas
          apiRef={apiRef}
          items={items}
          onItemsChange={setItems}
          selectedElements={selectedIds}
          onSelectionChange={setSelectedIds}
          multiSelect
          marquee
          smartGuides
          renderItem={(item, s) => (
            <Block
              item={item}
              index={items.findIndex((i) => i.id === item.id)}
              selected={s.selected}
            />
          )}
        />
      </Shell>
    </div>
  );
}

function PlaygroundDemo({
  grid = true,
  rulers = false,
  smartGuides = false,
  rotatable = true,
  multiSelect = false,
  controls = true,
  readOnly = false,
}: {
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

  return (
    <Shell>
      <DesignCanvas
        items={items}
        onItemsChange={setItems}
        selectedElement={multiSelect ? undefined : selected}
        onSelect={multiSelect ? undefined : setSelected}
        selectedElements={multiSelect ? selectedIds : undefined}
        onSelectionChange={multiSelect ? setSelectedIds : undefined}
        multiSelect={multiSelect}
        marquee={multiSelect}
        grid={grid}
        rulers={rulers}
        smartGuides={smartGuides}
        rotatable={rotatable}
        controls={controls}
        readOnly={readOnly}
        renderItem={(item, s) => (
          <Block item={item} index={initial.findIndex((i) => i.id === item.id)} selected={s.selected} />
        )}
      />
    </Shell>
  );
}

export const designCanvasShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description:
        "受控 items：拖元素移动、拖八向手柄改尺寸、点空白取消选中；Tab 在元素间走、方向键微调、Delete 删除。",
      code: `const [items, setItems] = useState(initial);
const [selected, setSelected] = useState<string | null>("hero");

<div className="h-[360px] w-full overflow-hidden rounded border border-border">
  <DesignCanvas
    items={items}
    onItemsChange={setItems}
    selectedElement={selected}
    onSelect={setSelected}
    onItemDelete={(id) => setItems((p) => p.filter((i) => i.id !== id))}
    renderItem={(item) => <div className="h-full w-full …">{item.label}</div>}
  />
</div>`,
      render: () => <BasicDemo />,
    },
    {
      title: "网格吸附",
      description: "grid 画底纹、snap 定步长；两者独立，可以只画不吸附，也可以吸附到比底纹更细的步长。",
      code: `<DesignCanvas items={items} onItemsChange={setItems} grid={20} snap={20} … />`,
      render: () => <SnapDemo />,
    },
    {
      title: "锁定元素",
      description: "locked 的元素仍可选中、仍能 Tab 到，但拖不动也不出 resize 手柄。",
      code: `<DesignCanvas
  items={[{ id: "hero", x: 40, y: 32, width: 260, height: 120, locked: true }, …]}
  onItemsChange={setItems}
/>`,
      render: () => <LockedDemo />,
    },
    {
      title: "受控视口 + 自绘图层",
      description:
        "zoom / pan 受控后可与外部工具条联动；children 直接挂进世界坐标层，跟随平移缩放但几何自持。",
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
    画板 A · 320×280
  </div>
</DesignCanvas>`,
      render: () => <ViewportDemo />,
    },
    {
      title: "固定画板、标尺与旋转对齐",
      description:
        "配置 artboard 渲染固定画板外框，开启 rulers 显示动态世界坐标标尺，smartGuides 在拖动/缩放时自动吸附并绘制参考线；选中元素顶部手柄可拖动旋转（按住 Shift 步进吸附）。",
      code: `<DesignCanvas
  items={[
    { id: "title", x: 36, y: 28, width: 220, height: 64, label: "主标题" },
    { id: "badge", x: 284, y: 36, width: 112, height: 48, label: "旋转标签", rotation: -8 },
    { id: "body", x: 36, y: 116, width: 360, height: 112, label: "内容卡片" },
  ]}
  onItemsChange={setItems}
  artboard={{ width: 440, height: 260, label: "Slide 1 · 440×260" }}
  rulers
  smartGuides
  rotatable
/>`,
      render: () => <ArtboardRulersDemo />,
    },
    {
      title: "多选框选与对齐分布（apiRef）",
      description:
        "开启 multiSelect / marquee 后支持空白区拖框多选与 Shift 加选；通过 apiRef 调用 alignSelection、distributeSelection、selectAll 与 fitView 编排选中元素。",
      code: `const apiRef = useRef<DesignCanvasApi | null>(null);
const [selectedIds, setSelectedIds] = useState<string[]>(["a", "b", "c"]);

<div className="flex gap-2">
  <button onClick={() => apiRef.current?.alignSelection("left")}>左对齐</button>
  <button onClick={() => apiRef.current?.distributeSelection("horizontal")}>水平等距分布</button>
  <button onClick={() => apiRef.current?.selectAll()}>全选</button>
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
    { prop: "grid", type: "boolean", defaultValue: true, label: "网格底纹" },
    { prop: "rulers", type: "boolean", defaultValue: false, label: "坐标标尺" },
    { prop: "smartGuides", type: "boolean", defaultValue: false, label: "智能对齐线" },
    { prop: "rotatable", type: "boolean", defaultValue: true, label: "允许旋转" },
    { prop: "multiSelect", type: "boolean", defaultValue: false, label: "多选框选" },
    { prop: "controls", type: "boolean", defaultValue: true, label: "缩放控制条" },
    { prop: "readOnly", type: "boolean", defaultValue: false, label: "只读" },
  ],
  states: [
    { name: "自由排列（默认）", render: () => <BasicDemo /> },
    { name: "网格吸附", render: () => <SnapDemo /> },
    { name: "固定画板 + 标尺 + 智能对齐", render: () => <ArtboardRulersDemo /> },
    { name: "多选框选 + 对齐分布", render: () => <MultiSelectAlignDemo /> },
    { name: "含锁定元素", render: () => <LockedDemo /> },
    { name: "受控视口", render: () => <ViewportDemo /> },
  ],
  renderWithProps: (p) => (
    <PlaygroundDemo
      grid={p.grid !== false}
      rulers={Boolean(p.rulers)}
      smartGuides={Boolean(p.smartGuides)}
      rotatable={p.rotatable !== false}
      multiSelect={Boolean(p.multiSelect)}
      controls={p.controls !== false}
      readOnly={Boolean(p.readOnly)}
    />
  ),
  toCode: (p) => {
    const props: string[] = ["items={items}", "onItemsChange={setItems}"];
    if (p.multiSelect) {
      props.push("selectedElements={selectedIds}", "onSelectionChange={setSelectedIds}", "multiSelect", "marquee");
    } else {
      props.push("selectedElement={selected}", "onSelect={setSelected}");
    }
    if (p.grid === false) props.push("grid={false}");
    if (p.rulers) props.push("rulers");
    if (p.smartGuides) props.push("smartGuides");
    if (p.rotatable === false) props.push("rotatable={false}");
    if (p.controls === false) props.push("controls={false}");
    if (p.readOnly) props.push("readOnly");
    return `<DesignCanvas\n  ${props.join("\n  ")}\n/>`;
  },
};
