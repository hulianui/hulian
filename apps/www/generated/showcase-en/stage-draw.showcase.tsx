"use client";
import { useRef, useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { StageDraw } from "../../../../packages/ui/src/stage-draw/stage-draw";
import type { StageDrawApi, StageDrawStroke, StageDrawTool } from "../../../../packages/ui/src/stage-draw/stage-draw.types";
const SAMPLE_STROKES: StageDrawStroke[] = [
    {
        id: "demo-hl",
        tool: "highlighter",
        color: "#f59e0b",
        width: 18,
        opacity: 0.35,
        points: [
            { x: 0.08, y: 0.28 },
            { x: 0.28, y: 0.27 },
            { x: 0.48, y: 0.28 },
        ],
    },
    {
        id: "demo-pen",
        tool: "pen",
        color: "#ef4444",
        width: 3,
        opacity: 1,
        points: [
            { x: 0.62, y: 0.48 },
            { x: 0.72, y: 0.38 },
            { x: 0.86, y: 0.45 },
            { x: 0.84, y: 0.64 },
            { x: 0.66, y: 0.62 },
            { x: 0.62, y: 0.48 },
        ],
    },
];
function MockSlide({ clicks, onSlideClick, }: {
    clicks: number;
    onSlideClick: () => void;
}) {
    return (<div className="flex h-full w-full flex-col justify-between bg-surface p-6 text-fg">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-muted-foreground">
          Q4 Product Growth Review
        </span>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          Slide 3 / 12
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 py-2">
        <div className="rounded-[var(--radius)] border border-hairline bg-bg p-3">
          <div className="text-xs text-muted-foreground">Monthly Active Users</div>
          <div className="mt-1 text-lg font-semibold tabular-nums">128.4k</div>
          <div className="text-xs text-success">+24.6%</div>
        </div>
        <div className="rounded-[var(--radius)] border border-hairline bg-bg p-3">
          <div className="text-xs text-muted-foreground">Paid Conversion</div>
          <div className="mt-1 text-lg font-semibold tabular-nums">6.8%</div>
          <div className="text-xs text-success">+1.2pt</div>
        </div>
        <div className="rounded-[var(--radius)] border border-hairline bg-bg p-3">
          <div className="text-xs text-muted-foreground">Net Retention</div>
          <div className="mt-1 text-lg font-semibold tabular-nums">118%</div>
          <div className="text-xs text-primary">Key Metric</div>
        </div>
      </div>

      <div className="flex items-center justify-between pb-10">
        <span className="text-xs text-muted-foreground">
          Switch to Pass-through mode to click the slide button below
        </span>
        <button type="button" onClick={onSlideClick} className="rounded-[var(--radius)] bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90">
          Underlying Slide Button (clicked {clicks} times)
        </button>
      </div>
    </div>);
}
function InteractiveSlideDemo() {
    const [tool, setTool] = useState<StageDrawTool>("pen");
    const [color, setColor] = useState("#ef4444");
    const [strokes, setStrokes] = useState<StageDrawStroke[]>(SAMPLE_STROKES);
    const [clicks, setClicks] = useState(0);
    return (<div className="relative h-[300px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
      <MockSlide clicks={clicks} onSlideClick={() => setClicks((c) => c + 1)}/>
      <StageDraw tool={tool} onToolChange={setTool} color={color} onColorChange={setColor} strokes={strokes} onStrokesChange={setStrokes} toolbar/>
    </div>);
}
function ExternalApiDemo() {
    const apiRef = useRef<StageDrawApi | null>(null);
    const [tool, setTool] = useState<StageDrawTool>("laser");
    const [clicks, setClicks] = useState(0);
    return (<div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {([
            ["none", "Pass-through"],
            ["laser", "Laser"],
            ["pen", "Pen"],
            ["highlighter", "Highlighter"],
            ["eraser", "Eraser"],
        ] as const).map(([t, label]) => (<button key={t} type="button" onClick={() => setTool(t)} className={`rounded-[var(--radius)] border px-2.5 py-1 transition-colors ${tool === t
                ? "border-primary bg-primary text-primary-foreground" : "border-hairline bg-surface text-fg hover:bg-surface-hover"}`}>
            {label}
          </button>))}
        <button type="button" onClick={() => apiRef.current?.undo()} className="ml-auto rounded-[var(--radius)] border border-hairline bg-surface px-2.5 py-1 text-fg hover:bg-surface-hover">
          Undo
        </button>
        <button type="button" onClick={() => apiRef.current?.clear()} className="rounded-[var(--radius)] border border-hairline bg-surface px-2.5 py-1 text-fg hover:bg-surface-hover">
          Clear
        </button>
      </div>
      <div className="relative h-[260px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
        <MockSlide clicks={clicks} onSlideClick={() => setClicks((c) => c + 1)}/>
        <StageDraw tool={tool} apiRef={apiRef}/>
      </div>
    </div>);
}
export const stageDrawShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Floating Toolbar & Click-Through Verification",
            description: "Mount StageDraw over a slide: sketch with pen/highlighter, guide focus with laser, erase strokes, and switch back to pass-through to click buttons underneath.",
            code: `<div className="relative h-[300px]">
  <SlideContent />
  <StageDraw tool={tool} onToolChange={setTool} toolbar />
</div>`,
            render: () => <InteractiveSlideDemo />,
        },
        {
            title: "External Controls & Laser Pointer Demo",
            description: "Disable the built-in toolbar and drive StageDraw with controlled tool and apiRef; the laser leaves a glowing trail that fades out over 750ms without persisting strokes.",
            code: `<StageDraw tool={tool} apiRef={apiRef} laserDecayMs={750} />`,
            render: () => <ExternalApiDemo />,
        },
    ],
    controls: [
        {
            prop: "tool",
            type: "select",
            options: ["none", "pen", "highlighter", "laser", "eraser"],
            defaultValue: "none",
            label: "Active Tool",
        },
        {
            prop: "strokeWidth",
            type: "number",
            defaultValue: 3,
            label: "Stroke Width",
        },
        {
            prop: "toolbar",
            type: "boolean",
            defaultValue: false,
            label: "Show Toolbar",
        },
        {
            prop: "disabled",
            type: "boolean",
            defaultValue: false,
            label: "Disabled",
        },
    ],
    states: [
        {
            name: "Pen Annotations (Preset Strokes)",
            render: () => (<div className="relative h-[220px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
          <MockSlide clicks={0} onSlideClick={() => { }}/>
          <StageDraw tool="pen" defaultStrokes={SAMPLE_STROKES} toolbar/>
        </div>),
        },
        {
            name: "Pass-through Mode (tool=none)",
            render: () => (<div className="relative h-[220px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
          <MockSlide clicks={0} onSlideClick={() => { }}/>
          <StageDraw tool="none" defaultStrokes={SAMPLE_STROKES} toolbar/>
        </div>),
        },
        {
            name: "Laser",
            render: () => (<div className="relative h-[220px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
          <MockSlide clicks={0} onSlideClick={() => { }}/>
          <StageDraw tool="laser"/>
        </div>),
        },
    ],
    renderWithProps: (p) => (<div className="relative h-[260px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
      <MockSlide clicks={0} onSlideClick={() => { }}/>
      <StageDraw tool={p.tool as StageDrawTool} strokeWidth={Number(p.strokeWidth) || 3} toolbar={Boolean(p.toolbar)} disabled={Boolean(p.disabled)} defaultStrokes={SAMPLE_STROKES}/>
    </div>),
    toCode: (p) => `<StageDraw tool="${p.tool}" strokeWidth={${p.strokeWidth}}${p.toolbar ? " toolbar" : ""}${p.disabled ? " disabled" : ""} />`,
};
