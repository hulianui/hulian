"use client";
import { useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Alert } from "../alert";
import { Button } from "../button";
import { Markdown } from "../markdown";
import { FigRef, Paper, PaperFigure, usePaperMode } from "../paper";
import { Segmented } from "../segmented";
import type { ShowcaseSpec } from "../showcase/types";
import { StageDraw } from "../stage-draw";
import { Tabs, TabsList, TabsPanel, TabsTab } from "../tabs";
import { Tag } from "../tag";
import { Textarea } from "../textarea";
import { DIAGRAM_DEMO_SPECS, IMPORTER_PRESETS } from "./diagram.demo-specs";
import {
  ArchitectureDiagram,
  DIAGRAM_CATALOG,
  Diagram,
  SEMANTIC_PATTERN_CATALOG,
  createMarkdownDiagramRenderer,
  downloadBlob,
  exportDiagramToSvgString,
  importDiagram,
  type DiagramKernelFamily,
  type DiagramMotion,
  type DiagramSkin,
  type DiagramType,
  type DiagramVariant,
} from "./index";

const FAMILY_LABELS: Record<DiagramKernelFamily, string> = {
  "graph-zone": "有向图与分区",
  hierarchy: "层级与建模",
  matrix: "矩阵与蓝图",
  analytical: "统计与几何",
  "flow-time": "时序与流程",
  axonometric: "等距轴测",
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

  const familyItems = useMemo(
    () => DIAGRAM_CATALOG.filter((entry) => entry.family === family),
    [family],
  );
  const activeEntry =
    DIAGRAM_CATALOG.find((e) => e.type === selectedType) ?? DIAGRAM_CATALOG[0]!;
  const activeSpec = DIAGRAM_DEMO_SPECS[selectedType];

  const importPreview = useMemo(() => {
    try {
      return { ok: true as const, result: importDiagram(importerSource, { title: "Imported Preview" }) };
    } catch {
      return { ok: false as const };
    }
  }, [importerSource]);

  const handleFamilyChange = (nextFamily: string) => {
    const f = nextFamily as DiagramKernelFamily;
    setFamily(f);
    const first = DIAGRAM_CATALOG.find((e) => e.family === f);
    if (first) setSelectedType(first.type);
    setTab("preview");
  };

  const handleExportSvg = () => {
    const svg = stageRef.current?.querySelector("svg");
    if (!svg) return;
    const xml = exportDiagramToSvgString(svg);
    downloadBlob(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }), `${selectedType}.svg`);
  };

  return (
    <div className="w-full space-y-4">
      <Tabs value={tab} onValueChange={setTab}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTab value="preview">54 种图示画廊</TabsTab>
            <TabsTab value="patterns">9 种语义模式</TabsTab>
            <TabsTab value="importer">4 种格式导入器</TabsTab>
          </TabsList>
          {tab === "preview" ? (
            <div className="flex flex-wrap items-center gap-2">
              <Segmented size="sm" value={skin} onValueChange={(v) => setSkin(v as DiagramSkin)} items={SKIN_ITEMS} />
              <Segmented size="sm" value={variant} onValueChange={(v) => setVariant(v as DiagramVariant)} items={VARIANT_ITEMS} />
              <Button size="sm" variant="outline" onClick={handleExportSvg}>
                <Download className="mr-1.5 size-3.5" />
                导出 SVG
              </Button>
            </div>
          ) : null}
        </div>

        <TabsPanel value="preview" className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {FAMILY_ORDER.map((f) => {
              const count = DIAGRAM_CATALOG.filter((e) => e.family === f).length;
              return (
                <Button
                  key={f}
                  size="sm"
                  variant={family === f ? "solid" : "outline"}
                  onClick={() => handleFamilyChange(f)}
                >
                  {FAMILY_LABELS[f]} ({count})
                </Button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {familyItems.map((item) => (
              <Button
                key={item.type}
                size="sm"
                variant={selectedType === item.type ? "soft" : "ghost"}
                onClick={() => setSelectedType(item.type)}
              >
                {item.name}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{activeEntry.summary}</span>
            <Tag size="sm" variant="outline">
              {activeEntry.type} · ≤{activeEntry.maxNodesBudget}
            </Tag>
          </div>
          <div ref={stageRef} className="w-full overflow-x-auto">
            <Diagram spec={{ ...activeSpec, skin, variant }} />
          </div>
        </TabsPanel>

        <TabsPanel value="patterns" className="mt-4">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {SEMANTIC_PATTERN_CATALOG.map((p) => (
              <button
                key={p.pattern}
                type="button"
                onClick={() => {
                  const target = DIAGRAM_CATALOG.find((e) => e.type === p.nearestType);
                  if (target) setFamily(target.family);
                  setSelectedType(p.nearestType);
                  setTab("preview");
                }}
                className="flex flex-col items-start gap-1.5 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-primary/50"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground">{p.name}</span>
                  <Tag size="sm" variant="soft">
                    {p.nearestType}
                  </Tag>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{p.trigger}</p>
              </button>
            ))}
          </div>
        </TabsPanel>

        <TabsPanel value="importer" className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segmented
              size="sm"
              value={importerPreset}
              onValueChange={(v) => {
                const k = v as ImporterPresetKey;
                setImporterPreset(k);
                setImporterSource(IMPORTER_PRESETS[k]);
              }}
              items={IMPORTER_FORMAT_ITEMS}
            />
            {importPreview.ok ? (
              <Tag size="sm" variant="soft" tone="success">
                {importPreview.result.digest.format} → {importPreview.result.digest.detectedType}
              </Tag>
            ) : null}
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <Textarea
              rows={10}
              value={importerSource}
              onChange={(e) => setImporterSource(e.target.value)}
              className="font-mono text-xs"
            />
            <div className="min-w-0 overflow-x-auto">
              {importPreview.ok ? (
                <Diagram spec={{ ...importPreview.result.spec, skin, variant }} />
              ) : (
                <Alert tone="danger" title="解析失败">
                  请检查输入的 Mermaid / draw.io / Excalidraw / PlantUML 语法。
                </Alert>
              )}
            </div>
          </div>
        </TabsPanel>
      </Tabs>
    </div>
  );
}

const PAPER_STATES = {
  overview: { focus: [] as string[], label: "全链路" },
  ingress: { focus: ["gw", "auth"], label: "入口鉴权" },
  commit: { focus: ["auth", "ledger"], label: "账本落库" },
};

function PaperModeToggle() {
  const [mode, setMode] = usePaperMode();
  return (
    <div className="mb-3 flex items-center justify-end gap-2">
      <Button size="sm" variant={mode === "read" ? "solid" : "outline"} onClick={() => setMode("read")}>
        阅读形态
      </Button>
      <Button size="sm" variant={mode === "print" ? "solid" : "outline"} onClick={() => setMode("print")}>
        打印形态
      </Button>
    </div>
  );
}

function DiagramWithPaperDemo() {
  return (
    <Paper defaultMode="read" className="w-full space-y-3 rounded-lg border border-border bg-surface p-4">
      <PaperModeToggle />
      <p className="text-sm leading-relaxed text-foreground">
        在 <FigRef to="tx-arch" state="overview">系统总览</FigRef> 中，外部流量首先经过{" "}
        <FigRef to="tx-arch" state="ingress">网关与鉴权校验</FigRef>，再进入{" "}
        <FigRef to="tx-arch" state="commit">核心账本同步落库</FigRef>。切到打印形态后，图示自动转纸面浅色并展成分图。
      </p>
      <PaperFigure id="tx-arch" states={PAPER_STATES} caption="核心交易链路与聚焦高亮">
        {(state) => (
          <ArchitectureDiagram
            title="Transaction Pipeline"
            showHeader={false}
            highlightNodes={state.focus}
            nodes={[
              { id: "gw", label: "API Gateway", sublabel: "TLS 1.3", tag: "EDGE", icon: "gateway" },
              { id: "auth", label: "Policy Guard", sublabel: "RBAC + mTLS", tag: "SEC", treatment: "security", icon: "lock" },
              { id: "ledger", label: "Ledger Store", sublabel: "Sync WAL", tag: "STORE", treatment: "focal", icon: "database" },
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
}

const MARKDOWN_DIAGRAM_SAMPLE = [
  "### 文档内嵌图示",
  "",
  "在 Markdown 中直接写 `mermaid` 代码块，经 `createMarkdownDiagramRenderer()` 自动以瑚琏编辑风重绘：",
  "",
  "```mermaid",
  "flowchart LR",
  "  Client[Web Client] -->|HTTPS| Edge[API Edge]",
  "  Edge -->|gRPC| Core[Order Core]",
  "  Core -->|SQL| DB[Postgres]",
  "```",
  "",
  "普通语言代码块仍回落到默认 `CodeBlock`：",
  "",
  "```ts",
  "const renderCodeBlock = createMarkdownDiagramRenderer({ skin: \"editorial\" });",
  "```",
].join("\n");

const markdownDiagramRenderer = createMarkdownDiagramRenderer({ skin: "editorial", variant: "dots" });

function DiagramWithMarkdownDemo() {
  return (
    <div className="w-full rounded-lg border border-border bg-surface p-4">
      <Markdown renderCodeBlock={markdownDiagramRenderer}>{MARKDOWN_DIAGRAM_SAMPLE}</Markdown>
    </div>
  );
}

function DiagramWithStageDrawDemo() {
  const [step, setStep] = useState<number | null>(1);
  const [drawing, setDrawing] = useState(false);

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant={step === 0 ? "solid" : "outline"} onClick={() => setStep(0)}>
            第 1 步
          </Button>
          <Button size="sm" variant={step === 1 ? "solid" : "outline"} onClick={() => setStep(1)}>
            第 2 步
          </Button>
          <Button size="sm" variant={step === null ? "solid" : "outline"} onClick={() => setStep(null)}>
            全部展开
          </Button>
        </div>
        <Button size="sm" variant={drawing ? "solid" : "outline"} onClick={() => setDrawing((v) => !v)}>
          {drawing ? "关闭舞台画笔" : "开启舞台画笔"}
        </Button>
      </div>
      <div className="relative overflow-hidden rounded-lg">
        <ArchitectureDiagram
          title="Slide Step Walkthrough"
          eyebrow="SLIDEDECK · STAGEDRAW"
          variant="dots"
          activeStep={step}
          onActiveStepChange={setStep}
          nodes={[
            { id: "ingest", label: "Event Ingest", tag: "INPUT", step: 0, icon: "queue" },
            { id: "router", label: "Rule Engine", tag: "CORE", treatment: "focal", step: 1, icon: "cpu" },
            { id: "sink", label: "Audit Sink", tag: "STORE", treatment: "store", step: 2, icon: "database" },
          ]}
          edges={[
            { from: "ingest", to: "router", label: "STREAM", step: 1 },
            { from: "router", to: "sink", label: "ARCHIVE", tone: "accent", step: 2 },
          ]}
        />
        <StageDraw tool={drawing ? "pen" : "none"} toolbar={drawing} />
      </div>
    </div>
  );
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
        点击 <FigRef to="tx-arch" state="ingress">网关与鉴权校验</FigRef> 高亮对应节点。
      </p>
      <PaperFigure id="tx-arch" states={states} caption="核心交易链路与聚焦高亮">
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
    { prop: "skin", type: "select", options: ["editorial", "light", "dark", "terminal"], defaultValue: "editorial", label: "皮肤" },
    { prop: "variant", type: "select", options: ["clean", "dots", "sketchy"], defaultValue: "clean", label: "画布质感" },
    { prop: "motion", type: "select", options: ["none", "reveal", "step", "loop"], defaultValue: "none", label: "步进模式" },
    { prop: "showHeader", type: "boolean", defaultValue: true, label: "显示标题栏" },
  ],
  states: [
    {
      name: "editorial",
      render: () => <Diagram spec={{ ...DIAGRAM_DEMO_SPECS.architecture, skin: "editorial", variant: "dots" }} />,
    },
    {
      name: "terminal",
      render: () => <Diagram spec={{ ...DIAGRAM_DEMO_SPECS.architecture, skin: "terminal", variant: "clean" }} />,
    },
  ],
  examples: [
    {
      title: "54 种编辑风图示画廊与多格式导入器",
      description: "按 6 大布局家族浏览全部 54 种视觉类型、9 种语义行为模式，并在浏览器端实时将 Mermaid / draw.io / Excalidraw / PlantUML 重绘为编辑风 SVG。",
      code: GALLERY_CODE,
      render: () => <DiagramGalleryDemo />,
    },
    {
      title: "与 Paper 联动（动态论文插图 + 打印自适应）",
      description: "在 PaperFigure 内通过 highlightNodes 响应正文 FigRef 跳转；切到打印形态后自动切纸面浅色并展成分图。",
      code: PAPER_CODE,
      render: () => <DiagramWithPaperDemo />,
    },
    {
      title: "与 Markdown 联动（围栏代码块自动重绘）",
      description: "把 createMarkdownDiagramRenderer 传给 Markdown.renderCodeBlock，即可自动渲染 mermaid / plantuml / drawio / excalidraw / diagram 代码块。",
      code: MARKDOWN_CODE,
      render: () => <DiagramWithMarkdownDemo />,
    },
    {
      title: "与 SlideDeck / StageDraw 联动（演讲分步 + 舞台画笔）",
      description: "通过受控 activeStep 与幻灯片翻页同步，叠加 StageDraw 可在演示期实时圈画标注。",
      code: STAGE_CODE,
      render: () => <DiagramWithStageDrawDemo />,
    },
  ],
  renderWithProps: (props) => (
    <ArchitectureDiagram
      title="Payment Core Topology"
      eyebrow="ARCHITECTURE · HULIAN"
      skin={(props.skin as DiagramSkin) ?? "editorial"}
      variant={(props.variant as DiagramVariant) ?? "clean"}
      motion={(props.motion as DiagramMotion) ?? "none"}
      showHeader={props.showHeader !== false}
      nodes={[
        { id: "client", label: "Web Client", sublabel: "HTTPS", tag: "UI", step: 0, icon: "desktop" },
        { id: "gw", label: "API Gateway", sublabel: "TLS 1.3", tag: "EDGE", step: 1, icon: "gateway" },
        { id: "core", label: "Ledger Core", sublabel: "gRPC", tag: "CORE", treatment: "focal", step: 2, icon: "cpu" },
        { id: "db", label: "Postgres", sublabel: "Sync WAL", tag: "STORE", treatment: "store", step: 3, icon: "database" },
      ]}
      edges={[
        { from: "client", to: "gw", label: "REQUEST", step: 1 },
        { from: "gw", to: "core", label: "DISPATCH", tone: "accent", step: 2 },
        { from: "core", to: "db", label: "COMMIT", step: 3 },
      ]}
    />
  ),
  toCode: (props) =>
    `<ArchitectureDiagram title="Payment Core Topology" skin="${props.skin}" variant="${props.variant}" motion="${props.motion}" showHeader={${props.showHeader}} nodes={nodes} edges={edges} />`,
};
