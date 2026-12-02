"use client";

import { useMemo, useRef, useState } from "react";
import { Download, Search } from "lucide-react";
import { useIntlayer } from "next-intlayer";
import {
  DIAGRAM_CATALOG,
  Diagram,
  SEMANTIC_PATTERN_CATALOG,
  downloadBlob,
  exportDiagramToSvgString,
  importDiagram,
  type DiagramKernelFamily,
  type DiagramSkin,
  type DiagramType,
  type DiagramVariant,
} from "@hulianui/diagrams";
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  Code,
  CodeBlock,
  Empty,
  Grid,
  Heading,
  PageHeader,
  Segmented,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  Snippet,
  Stack,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Tag,
  Text,
  Textarea,
} from "@hulianui/ui";
import { HulianMascot } from "../../components/hulian-mascot";
import { DIAGRAM_DEMO_SPECS, IMPORTER_PRESETS } from "./demo-specs";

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
type StageTab = "preview" | "code" | "patterns" | "importer";

export function DiagramsGalleryClient() {
  const content = useIntlayer("diagrams");
  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState<DiagramType>("architecture");
  const [activeTab, setActiveTab] = useState<StageTab>("preview");
  const [skin, setSkin] = useState<DiagramSkin>("editorial");
  const [variant, setVariant] = useState<DiagramVariant>("dots");
  const stageRef = useRef<HTMLDivElement>(null);

  const [importerPreset, setImporterPreset] = useState<ImporterPresetKey>("mermaid");
  const [importerSource, setImporterSource] = useState<string>(IMPORTER_PRESETS.mermaid);

  const groupedCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAMILY_ORDER.map((family) => ({
      family,
      items: DIAGRAM_CATALOG.filter((entry) => {
        if (entry.family !== family) return false;
        if (!q) return true;
        return (
          entry.type.toLowerCase().includes(q) ||
          entry.name.toLowerCase().includes(q) ||
          entry.summary.toLowerCase().includes(q)
        );
      }),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  const activeEntry =
    DIAGRAM_CATALOG.find((e) => e.type === selectedType) ?? DIAGRAM_CATALOG[0]!;
  const activeSpec = DIAGRAM_DEMO_SPECS[selectedType];

  const usageCode = useMemo(() => {
    const specJson = JSON.stringify({ ...activeSpec, skin, variant }, null, 2);
    return `import { Diagram } from "@hulianui/diagrams";\n\nexport function Example() {\n  return <Diagram spec={${specJson}} />;\n}`;
  }, [activeSpec, skin, variant]);

  const importPreview = useMemo(() => {
    try {
      return {
        ok: true as const,
        result: importDiagram(importerSource, { title: "Imported Preview" }),
      };
    } catch {
      return { ok: false as const };
    }
  }, [importerSource]);

  const handleExportSvg = () => {
    const svg = stageRef.current?.querySelector("svg");
    if (!svg) return;
    const xml = exportDiagramToSvgString(svg);
    downloadBlob(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }), `${selectedType}.svg`);
  };

  const handleImporterPresetChange = (val: string) => {
    const key = val as ImporterPresetKey;
    setImporterPreset(key);
    setImporterSource(IMPORTER_PRESETS[key]);
  };

  const selectDiagram = (type: DiagramType) => {
    setSelectedType(type);
    if (activeTab === "patterns" || activeTab === "importer") {
      setActiveTab("preview");
    }
  };

  return (
    <div className="mx-auto max-w-[1760px] md:h-[calc(100dvh-4rem)] md:overflow-hidden">
      <SidebarProvider
        fitViewport={false}
        width="304px"
        mobileBreakpoint="md"
        className="md:h-full md:min-h-0"
      >
        {/* 左侧常驻 54 种图示目录侧栏（独立滚动，与右侧预览同屏；移动端自动切换为抽屉） */}
        <Sidebar
          collapsible="none"
          mobileTitle={content.sidebarTitle}
          mobileDescription={content.sidebarDescription}
        >
          <SidebarHeader>
            <SidebarInput
              size="sm"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={String(content.searchPlaceholder)}
              aria-label={String(content.searchPlaceholder)}
              prefix={<Search className="size-3.5" aria-hidden />}
            />
          </SidebarHeader>

          <SidebarContent>
            {groupedCatalog.length === 0 ? (
              <Empty
                size="sm"
                icon={<HulianMascot mood="idle" tight />}
                title={content.emptyTitle}
                description={content.emptyDescription}
              >
                <Button size="sm" variant="outline" onClick={() => setQuery("")}>
                  {content.clearFilters}
                </Button>
              </Empty>
            ) : (
              groupedCatalog.map(({ family, items }) => (
                <SidebarGroup key={family}>
                  <SidebarGroupLabel>{content.families[family]}</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {items.map((entry) => (
                        <SidebarMenuItem key={entry.type}>
                          <SidebarMenuButton
                            size="sm"
                            isActive={entry.type === selectedType}
                            onClick={() => selectDiagram(entry.type)}
                          >
                            <span className="truncate">{entry.name}</span>
                          </SidebarMenuButton>
                          <SidebarMenuBadge>{entry.type}</SidebarMenuBadge>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              ))
            )}
          </SidebarContent>
        </Sidebar>

        {/* 右侧独立滚动主舞台：点左侧任意图示，右侧即刻同屏切换 */}
        <SidebarInset className="min-w-0 md:h-full md:overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            <Stack gap={6}>
              <PageHeader
                title={
                  <Stack direction="row" gap={2} align="center">
                    <SidebarTrigger className="md:hidden" />
                    <span>{content.title}</span>
                  </Stack>
                }
                subTitle={content.description}
                bordered
                tags={
                  <Tag variant="soft" tone="brand" size="sm">
                    {content.packageBadge}
                  </Tag>
                }
                meta={[content.metaCount, content.metaPatterns, content.metaImporters]}
                extra={
                  <Snippet size="sm" lang="bash">
                    pnpm add @hulianui/diagrams @hulianui/tokens
                  </Snippet>
                }
              />

              <Card variant="outline">
                <CardHeader
                  title={
                    <Stack direction="row" gap={2} align="center" wrap>
                      <Heading level={2} size="lg">
                        {activeEntry.name}
                      </Heading>
                      <Tag variant="soft" tone="brand" size="sm">
                        {activeEntry.type}
                      </Tag>
                      <Tag variant="outline" tone="neutral" size="sm">
                        {content.budgetPrefix} {activeEntry.maxNodesBudget} {content.nodesUnit}
                      </Tag>
                    </Stack>
                  }
                  description={activeEntry.summary}
                  extra={
                    <Stack direction="row" gap={3} align="center" wrap>
                      <Stack direction="row" gap={2} align="center">
                        <Text size="xs" tone="muted">
                          {content.skinLabel}
                        </Text>
                        <Segmented
                          size="sm"
                          equalWidth={false}
                          aria-label={String(content.skinLabel)}
                          items={SKIN_ITEMS}
                          value={skin}
                          onValueChange={(v) => setSkin(v as DiagramSkin)}
                        />
                      </Stack>
                      <Stack direction="row" gap={2} align="center">
                        <Text size="xs" tone="muted">
                          {content.variantLabel}
                        </Text>
                        <Segmented
                          size="sm"
                          equalWidth={false}
                          aria-label={String(content.variantLabel)}
                          items={VARIANT_ITEMS}
                          value={variant}
                          onValueChange={(v) => setVariant(v as DiagramVariant)}
                        />
                      </Stack>
                      <Button size="sm" variant="outline" onClick={handleExportSvg}>
                        <Download className="size-3.5" aria-hidden />
                        {content.exportSvg}
                      </Button>
                    </Stack>
                  }
                />

                <CardBody>
                  <Tabs
                    value={activeTab}
                    onValueChange={(v) => setActiveTab(v as StageTab)}
                  >
                    <TabsList size="sm" variant="underline" className="mb-4">
                      <TabsTab value="preview">{content.tabPreview}</TabsTab>
                      <TabsTab value="code">{content.tabUsage}</TabsTab>
                      <TabsTab value="patterns">{content.tabPatterns}</TabsTab>
                      <TabsTab value="importer">{content.tabImporter}</TabsTab>
                    </TabsList>

                    <TabsPanel value="preview">
                      <div ref={stageRef}>
                        <Diagram spec={{ ...activeSpec, skin, variant }} />
                      </div>
                    </TabsPanel>

                    <TabsPanel value="code">
                      <CodeBlock code={usageCode} lang="tsx" maxLines={24} />
                    </TabsPanel>

                    <TabsPanel value="patterns">
                      <Stack gap={4}>
                        <Text tone="muted" size="sm">
                          {content.patternsDesc}
                        </Text>
                        <Grid cols={{ base: 1, sm: 2, lg: 3 }} gap={3}>
                          {SEMANTIC_PATTERN_CATALOG.map((p) => (
                            <Card
                              key={p.pattern}
                              variant="outline"
                              size="sm"
                              divided={false}
                              interactive
                              onClick={() => selectDiagram(p.nearestType)}
                            >
                              <CardHeader
                                title={p.name}
                                extra={
                                  <Tag variant="soft" tone="neutral" size="sm">
                                    {p.nearestType}
                                  </Tag>
                                }
                              />
                              <CardBody>
                                <Text tone="muted" size="sm">
                                  {p.trigger}
                                </Text>
                              </CardBody>
                            </Card>
                          ))}
                        </Grid>
                      </Stack>
                    </TabsPanel>

                    <TabsPanel value="importer">
                      <Stack gap={4}>
                        <Stack
                          direction={{ base: "column", sm: "row" }}
                          gap={3}
                          justify="between"
                          align="start"
                        >
                          <Text tone="muted" size="sm">
                            {content.importerDesc}
                          </Text>
                          <Segmented
                            size="sm"
                            equalWidth={false}
                            aria-label={String(content.importerHeading)}
                            items={IMPORTER_FORMAT_ITEMS}
                            value={importerPreset}
                            onValueChange={handleImporterPresetChange}
                          />
                        </Stack>

                        <Grid cols={{ base: 1, xl: 2 }} gap={4}>
                          <Textarea
                            value={importerSource}
                            onChange={(e) => setImporterSource(e.target.value)}
                            rows={12}
                            className="font-mono text-xs"
                            aria-label="Diagram import source"
                          />
                          {importPreview.ok ? (
                            <Stack gap={3}>
                              <Stack direction="row" gap={2} align="center" wrap>
                                <Text size="xs" tone="muted">
                                  {content.detectedLabel}
                                </Text>
                                <Tag variant="soft" tone="brand" size="sm">
                                  {importPreview.result.digest.format} →{" "}
                                  {importPreview.result.digest.detectedType}
                                </Tag>
                                <Code>
                                  {importPreview.result.digest.nodes.length} nodes ·{" "}
                                  {importPreview.result.digest.edges.length} edges
                                </Code>
                              </Stack>
                              <Diagram spec={{ ...importPreview.result.spec, skin, variant }} />
                            </Stack>
                          ) : (
                            <Alert tone="danger" variant="soft" title={content.parseErrorTitle}>
                              {content.parseError}
                            </Alert>
                          )}
                        </Grid>
                      </Stack>
                    </TabsPanel>
                  </Tabs>
                </CardBody>
              </Card>
            </Stack>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
