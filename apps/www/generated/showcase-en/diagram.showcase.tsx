"use client";
import { useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Alert } from "../../../../packages/ui/src/alert";
import { Button } from "../../../../packages/ui/src/button";
import { Markdown } from "../../../../packages/ui/src/markdown";
import { FigRef, Paper, PaperFigure, usePaperMode } from "../../../../packages/ui/src/paper";
import { Segmented } from "../../../../packages/ui/src/segmented";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { StageDraw } from "../../../../packages/ui/src/stage-draw";
import { Tabs, TabsList, TabsPanel, TabsTab } from "../../../../packages/ui/src/tabs";
import { Tag } from "../../../../packages/ui/src/tag";
import { Textarea } from "../../../../packages/ui/src/textarea";
import { DIAGRAM_DEMO_SPECS, IMPORTER_PRESETS } from "../../../../packages/ui/src/diagram/diagram.demo-specs";
import { ArchitectureDiagram, DIAGRAM_CATALOG, Diagram, SEMANTIC_PATTERN_CATALOG, createMarkdownDiagramRenderer, downloadBlob, exportDiagramToSvgString, importDiagram, type DiagramKernelFamily, type DiagramMotion, type DiagramSkin, type DiagramType, type DiagramVariant, } from "../../../../packages/ui/src/diagram/index";
const FAMILY_LABELS: Record<DiagramKernelFamily, string> = {
    "graph-zone": "Graph & Zone",
    hierarchy: "Hierarchy & Schema",
    matrix: "Matrix & Blueprint",
    analytical: "Analytical & Geometric",
    "flow-time": "Flow & Time",
    axonometric: "Axonometric",
};
const FAMILY_ORDER: DiagramKernelFamily[] = [
    "graph-zone",
    "hierarchy",
    "matrix",
    "analytical",
    "flow-time",
    "axonometric",
];
const SKIN_ITEMS = [
    { value: "editorial", label: "editorial" },
    { value: "light", label: "light" },
    { value: "dark", label: "dark" },
    { value: "terminal", label: "terminal" },
];
const VARIANT_ITEMS = [
    { value: "clean", label: "clean" },
    { value: "dots", label: "dots" },
    { value: "sketchy", label: "sketchy" },
];
const IMPORTER_FORMAT_ITEMS = [
    { value: "mermaid", label: "Mermaid" },
    { value: "drawio", label: "draw.io" },
    { value: "excalidraw", label: "Excalidraw" },
    { value: "plantuml", label: "PlantUML" },
];
type ImporterPresetKey = keyof typeof IMPORTER_PRESETS;
function DiagramGalleryDemo() {
    const [family, setFamily] = useState<DiagramKernelFamily>("graph-zone");
    const [selectedType, setSelectedType] = useState<DiagramType>("architecture");
    const [skin, setSkin] = useState<DiagramSkin>("editorial");
    const [variant, setVariant] = useState<DiagramVariant>("dots");
    const [tab, setTab] = useState("preview");
    const [importerPreset, setImporterPreset] = useState<ImporterPresetKey>("mermaid");
    const [importerSource, setImporterSource] = useState<string>(IMPORTER_PRESETS.mermaid);
    const stageRef = useRef<HTMLDivElement>(null);
    const familyItems = useMemo(() => DIAGRAM_CATALOG.filter((entry) => entry.family === family), [family]);
    const activeEntry = DIAGRAM_CATALOG.find((e) => e.type === selectedType) ?? DIAGRAM_CATALOG[0]!;
    const activeSpec = DIAGRAM_DEMO_SPECS[selectedType];
    const importPreview = useMemo(() => {
        try {
            return { ok: true as const, result: importDiagram(importerSource, { title: "Imported Preview" }) };
        }
        catch {
            return { ok: false as const };
        }
    }, [importerSource]);
    const handleFamilyChange = (nextFamily: string) => {
        const f = nextFamily as DiagramKernelFamily;
        setFamily(f);
        const first = DIAGRAM_CATALOG.find((e) => e.family === f);
        if (first)
            setSelectedType(first.type);
        setTab("preview");
    };
    const handleExportSvg = () => {
        const svg = stageRef.current?.querySelector("svg");
        if (!svg)
            return;
        const xml = exportDiagramToSvgString(svg);
        downloadBlob(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }), `${selectedType}.svg`);
    };
    return (<div className="w-full space-y-4">
      <Tabs value={tab} onValueChange={setTab}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTab value="preview">54 Diagram Gallery</TabsTab>
            <TabsTab value="patterns">9 Semantic Patterns</TabsTab>
            <TabsTab value="importer">4 Format Importers</TabsTab>
          </TabsList>
          {tab === "preview" ? (<div className="flex flex-wrap items-center gap-2">
              <Segmented size="sm" value={skin} onValueChange={(v) => setSkin(v as DiagramSkin)} items={SKIN_ITEMS}/>
              <Segmented size="sm" value={variant} onValueChange={(v) => setVariant(v as DiagramVariant)} items={VARIANT_ITEMS}/>
              <Button size="sm" variant="outline" onClick={handleExportSvg}>
                <Download className="mr-1.5 size-3.5"/>
                Export SVG
              </Button>
            </div>) : null}
        </div>

        <TabsPanel value="preview" className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {FAMILY_ORDER.map((f) => {
            const count = DIAGRAM_CATALOG.filter((e) => e.family === f).length;
            return (<Button key={f} size="sm" variant={family === f ? "solid" : "outline"} onClick={() => handleFamilyChange(f)}>
                  {FAMILY_LABELS[f]} ({count})
                </Button>);
        })}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {familyItems.map((item) => (<Button key={item.type} size="sm" variant={selectedType === item.type ? "soft" : "ghost"} onClick={() => setSelectedType(item.type)}>
                {item.name}
              </Button>))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{activeEntry.summary}</span>
            <Tag size="sm" variant="outline">
              {activeEntry.type} · ≤{activeEntry.maxNodesBudget}
            </Tag>
          </div>
          <div ref={stageRef} className="w-full overflow-x-auto">
            <Diagram spec={{ ...activeSpec, skin, variant }}/>
          </div>
        </TabsPanel>

        <TabsPanel value="patterns" className="mt-4">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {SEMANTIC_PATTERN_CATALOG.map((p) => (<button key={p.pattern} type="button" onClick={() => {
                const target = DIAGRAM_CATALOG.find((e) => e.type === p.nearestType);
                if (target)
                    setFamily(target.family);
                setSelectedType(p.nearestType);
                setTab("preview");
            }} className="flex flex-col items-start gap-1.5 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-primary/50">
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground">{p.name}</span>
                  <Tag size="sm" variant="soft">
                    {p.nearestType}
                  </Tag>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{p.trigger}</p>
              </button>))}
          </div>
        </TabsPanel>

        <TabsPanel value="importer" className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segmented size="sm" value={importerPreset} onValueChange={(v) => {
            const k = v as ImporterPresetKey;
            setImporterPreset(k);
            setImporterSource(IMPORTER_PRESETS[k]);
        }} items={IMPORTER_FORMAT_ITEMS}/>
            {importPreview.ok ? (<Tag size="sm" variant="soft" tone="success">
                {importPreview.result.digest.format} → {importPreview.result.digest.detectedType}
              </Tag>) : null}
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <Textarea rows={10} value={importerSource} onChange={(e) => setImporterSource(e.target.value)} className="font-mono text-xs"/>
            <div className="min-w-0 overflow-x-auto">
              {importPreview.ok ? (<Diagram spec={{ ...importPreview.result.spec, skin, variant }}/>) : (<Alert tone="danger" title="Parse Failed">
                  Please check the Mermaid, draw.io, Excalidraw, or PlantUML syntax.
                </Alert>)}
            </div>
          </div>
        </TabsPanel>
      </Tabs>
    </div>);
}
const PAPER_STATES = {
    overview: { focus: [] as string[], label: "Overview" },
    ingress: { focus: ["gw", "auth"], label: "Ingress & Auth" },
    commit: { focus: ["auth", "ledger"], label: "Ledger Commit" },
};
function PaperModeToggle() {
    const [mode, setMode] = usePaperMode();
    return (<div className="mb-3 flex items-center justify-end gap-2">
      <Button size="sm" variant={mode === "read" ? "solid" : "outline"} onClick={() => setMode("read")}>
        Read Mode
      </Button>
      <Button size="sm" variant={mode === "print" ? "solid" : "outline"} onClick={() => setMode("print")}>
        Print Mode
      </Button>
    </div>);
}
function DiagramWithPaperDemo() {
    return (<Paper defaultMode="read" className="w-full space-y-3 rounded-lg border border-border bg-surface p-4">
      <PaperModeToggle />
      <p className="text-sm leading-relaxed text-foreground">
        in <FigRef to="tx-arch" state="overview">the system overview</FigRef>, external traffic passes through {" "}
        <FigRef to="tx-arch" state="ingress">the gateway and auth guard</FigRef> before entering {" "}
        <FigRef to="tx-arch" state="commit">synchronous ledger persistence</FigRef>. Switching to print mode adapts the diagram to light paper and expands sub-figures.
      </p>
      <PaperFigure id="tx-arch" states={PAPER_STATES} caption="Core transaction pipeline with narrative focus">
        {(state) => (<ArchitectureDiagram title="Transaction Pipeline" showHeader={false} highlightNodes={state.focus} nodes={[
                { id: "gw", label: "API Gateway", sublabel: "TLS 1.3", tag: "EDGE", icon: "gateway" },
                { id: "auth", label: "Policy Guard", sublabel: "RBAC + mTLS", tag: "SEC", treatment: "security", icon: "lock" },
                { id: "ledger", label: "Ledger Store", sublabel: "Sync WAL", tag: "STORE", treatment: "focal", icon: "database" },
            ]} edges={[
                { from: "gw", to: "auth", label: "VERIFY" },
                { from: "auth", to: "ledger", label: "COMMIT", tone: "accent" },
            ]}/>)}
      </PaperFigure>
    </Paper>);
}
const MARKDOWN_DIAGRAM_SAMPLE = [
    "### Embedded Diagrams in Markdown",
    "",
    "Write fenced `mermaid` blocks directly in Markdown and let `createMarkdownDiagramRenderer()` redraw them in Hulian editorial style:",
    "",
    "```mermaid",
    "flowchart LR",
    "  Client[Web Client] -->|HTTPS| Edge[API Edge]",
    "  Edge -->|gRPC| Core[Order Core]",
    "  Core -->|SQL| DB[Postgres]",
    "```",
    "",
    "Regular language fences fall back to the default `CodeBlock`:",
    "",
    "```ts",
    "const renderCodeBlock = createMarkdownDiagramRenderer({ skin: \"editorial\" });",
    "```",
].join("\n");
const markdownDiagramRenderer = createMarkdownDiagramRenderer({ skin: "editorial", variant: "dots" });
function DiagramWithMarkdownDemo() {
    return (<div className="w-full rounded-lg border border-border bg-surface p-4">
      <Markdown renderCodeBlock={markdownDiagramRenderer}>{MARKDOWN_DIAGRAM_SAMPLE}</Markdown>
    </div>);
}
function DiagramWithStageDrawDemo() {
    const [step, setStep] = useState<number | null>(1);
    const [drawing, setDrawing] = useState(false);
    return (<div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant={step === 0 ? "solid" : "outline"} onClick={() => setStep(0)}>
            Step 1
          </Button>
          <Button size="sm" variant={step === 1 ? "solid" : "outline"} onClick={() => setStep(1)}>
            Step 2
          </Button>
          <Button size="sm" variant={step === null ? "solid" : "outline"} onClick={() => setStep(null)}>
            Show All
          </Button>
        </div>
        <Button size="sm" variant={drawing ? "solid" : "outline"} onClick={() => setDrawing((v) => !v)}>
          {drawing ? "Disable StageDraw" : "Enable StageDraw"}
        </Button>
      </div>
      <div className="relative overflow-hidden rounded-lg">
        <ArchitectureDiagram title="Slide Step Walkthrough" eyebrow="SLIDEDECK · STAGEDRAW" variant="dots" activeStep={step} onActiveStepChange={setStep} nodes={[
            { id: "ingest", label: "Event Ingest", tag: "INPUT", step: 0, icon: "queue" },
            { id: "router", label: "Rule Engine", tag: "CORE", treatment: "focal", step: 1, icon: "cpu" },
            { id: "sink", label: "Audit Sink", tag: "STORE", treatment: "store", step: 2, icon: "database" },
        ]} edges={[
            { from: "ingest", to: "router", label: "STREAM", step: 1 },
            { from: "router", to: "sink", label: "ARCHIVE", tone: "accent", step: 2 },
        ]}/>
        <StageDraw tool={drawing ? "pen" : "none"} toolbar={drawing}/>
      </div>
    </div>);
}
const GALLERY_CODE = `import { Diagram, importDiagram } from "@hulianui/ui/diagram";

export function ArchitectureCard() {
  return (
    <Diagram
      spec={{
        type: "architecture",
        title: "Payment Core Topology",
        skin: "editorial",
        variant: "dots",
        nodes: [
          { id: "gw", label: "API Gateway", tag: "EDGE", icon: "gateway" },
          { id: "ledger", label: "Ledger Core", tag: "CORE", treatment: "focal", icon: "database" },
        ],
        edges: [{ from: "gw", to: "ledger", label: "COMMIT", tone: "accent" }],
      }}
    />
  );
}`;
const PAPER_CODE = `import { FigRef, Paper, PaperFigure } from "@hulianui/ui";
import { ArchitectureDiagram } from "@hulianui/ui/diagram";

const states = {
  overview: { focus: [] as string[] },
  ingress: { focus: ["gw", "auth"] },
  commit: { focus: ["auth", "ledger"] },
};

export function PaperLinkedDiagram() {
  return (
    <Paper defaultMode="read">
      <p>
        Click <FigRef to="tx-arch" state="ingress">Gateway & Auth Guard</FigRef> to highlight the active nodes.
      </p>
      <PaperFigure id="tx-arch" states={states} caption="Core transaction pipeline with narrative focus">
        {(state) => (
          <ArchitectureDiagram
            title="Transaction Pipeline"
            showHeader={false}
            highlightNodes={state.focus}
            nodes={[
              { id: "gw", label: "API Gateway", tag: "EDGE" },
              { id: "auth", label: "Policy Guard", tag: "SEC", treatment: "security" },
              { id: "ledger", label: "Ledger Store", tag: "STORE", treatment: "focal" },
            ]}
            edges={[
              { from: "gw", to: "auth", label: "VERIFY" },
              { from: "auth", to: "ledger", label: "COMMIT", tone: "accent" },
            ]}
          />
        )}
      </PaperFigure>
    </Paper>
  );
}`;
const MARKDOWN_CODE = `import { Markdown } from "@hulianui/ui";
import { createMarkdownDiagramRenderer } from "@hulianui/ui/diagram";

const renderCodeBlock = createMarkdownDiagramRenderer({
  skin: "editorial",
  variant: "dots",
});

export function TechnicalDoc({ source }: { source: string }) {
  return <Markdown renderCodeBlock={renderCodeBlock}>{source}</Markdown>;
}`;
const STAGE_CODE = `import { useState } from "react";
import { StageDraw } from "@hulianui/ui";
import { ArchitectureDiagram } from "@hulianui/ui/diagram";

export function PresentationDiagram() {
  const [step, setStep] = useState<number | null>(1);
  return (
    <div className="relative">
      <ArchitectureDiagram
        title="Slide Step Walkthrough"
        activeStep={step}
        onActiveStepChange={setStep}
        nodes={[
          { id: "ingest", label: "Event Ingest", step: 0 },
          { id: "router", label: "Rule Engine", treatment: "focal", step: 1 },
          { id: "sink", label: "Audit Sink", treatment: "store", step: 2 },
        ]}
        edges={[
          { from: "ingest", to: "router", label: "STREAM", step: 1 },
          { from: "router", to: "sink", label: "ARCHIVE", tone: "accent", step: 2 },
        ]}
      />
      <StageDraw tool="pen" toolbar />
    </div>
  );
}`;
export const diagramShowcase: ShowcaseSpec = {
    controls: [
        { prop: "skin", type: "select", options: ["editorial", "light", "dark", "terminal"], defaultValue: "editorial", label: "Skin" },
        { prop: "variant", type: "select", options: ["clean", "dots", "sketchy"], defaultValue: "clean", label: "Surface" },
        { prop: "motion", type: "select", options: ["none", "reveal", "step", "loop"], defaultValue: "none", label: "Motion" },
        { prop: "showHeader", type: "boolean", defaultValue: true, label: "Show Header" },
    ],
    states: [
        {
            name: "editorial",
            render: () => <Diagram spec={{ ...DIAGRAM_DEMO_SPECS.architecture, skin: "editorial", variant: "dots" }}/>,
        },
        {
            name: "terminal",
            render: () => <Diagram spec={{ ...DIAGRAM_DEMO_SPECS.architecture, skin: "terminal", variant: "clean" }}/>,
        },
    ],
    examples: [
        {
            title: "54 Editorial Diagrams Gallery & Multi-Format Importers",
            description: "Browse all 54 visual types across 6 layout families, explore 9 semantic patterns, and redraw Mermaid, draw.io, Excalidraw, or PlantUML live into editorial SVG.",
            code: GALLERY_CODE,
            render: () => <DiagramGalleryDemo />,
        },
        {
            title: "With Paper (Dynamic Figures & Print Adaptation)",
            description: "Drive highlightNodes from prose FigRef clicks inside PaperFigure; switching to print mode adapts automatically to light paper and expands sub-figures.",
            code: PAPER_CODE,
            render: () => <DiagramWithPaperDemo />,
        },
        {
            title: "With Markdown (Automatic Fenced Diagram Rendering)",
            description: "Pass createMarkdownDiagramRenderer to Markdown.renderCodeBlock to redraw mermaid, plantuml, drawio, excalidraw, and diagram fences automatically.",
            code: MARKDOWN_CODE,
            render: () => <DiagramWithMarkdownDemo />,
        },
        {
            title: "With SlideDeck / StageDraw (Stepped Walkthrough & Live Ink)",
            description: "Sync controlled activeStep with slide progression and overlay StageDraw for live presentation annotations.",
            code: STAGE_CODE,
            render: () => <DiagramWithStageDrawDemo />,
        },
    ],
    renderWithProps: (props) => (<ArchitectureDiagram title="Payment Core Topology" eyebrow="ARCHITECTURE · HULIAN" skin={(props.skin as DiagramSkin) ?? "editorial"} variant={(props.variant as DiagramVariant) ?? "clean"} motion={(props.motion as DiagramMotion) ?? "none"} showHeader={props.showHeader !== false} nodes={[
            { id: "client", label: "Web Client", sublabel: "HTTPS", tag: "UI", step: 0, icon: "desktop" },
            { id: "gw", label: "API Gateway", sublabel: "TLS 1.3", tag: "EDGE", step: 1, icon: "gateway" },
            { id: "core", label: "Ledger Core", sublabel: "gRPC", tag: "CORE", treatment: "focal", step: 2, icon: "cpu" },
            { id: "db", label: "Postgres", sublabel: "Sync WAL", tag: "STORE", treatment: "store", step: 3, icon: "database" },
        ]} edges={[
            { from: "client", to: "gw", label: "REQUEST", step: 1 },
            { from: "gw", to: "core", label: "DISPATCH", tone: "accent", step: 2 },
            { from: "core", to: "db", label: "COMMIT", step: 3 },
        ]}/>),
    toCode: (props) => `<ArchitectureDiagram title="Payment Core Topology" skin="${props.skin}" variant="${props.variant}" motion="${props.motion}" showHeader={${props.showHeader}} nodes={nodes} edges={edges} />`,
};
