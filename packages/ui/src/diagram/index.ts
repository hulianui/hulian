export { Diagram } from "./diagrams/diagram";
export type { DiagramProps, DiagramSpec } from "./diagrams/diagram";

export { DIAGRAM_CATALOG, SEMANTIC_PATTERN_CATALOG } from "./diagrams/catalog";
export type {
  DiagramCatalogEntry,
  DiagramKernelFamily,
  SemanticPatternCatalogEntry,
} from "./diagrams/catalog";

export { SIZE_PRESETS } from "./types";
export type {
  ConnectorTone,
  DiagramCalloutItem,
  DiagramCommonProps,
  DiagramLegendItem,
  DiagramMotion,
  DiagramSizePreset,
  DiagramSkin,
  DiagramSummaryCard,
  DiagramType,
  DiagramVariant,
  NodeTreatment,
  SemanticPattern,
  SizePresetSpec,
} from "./types";

export {
  ceil4,
  chooseSides,
  computeConnectorLabelPlacement,
  computeFanOffsets,
  getPortPoint,
  layoutLayeredNodes,
  pointsToRoundedOrthogonalPath,
  polylineHitsAnyObstacle,
  routeOrthogonalPoints,
  segmentIntersectsRect,
  snap4,
} from "./core/geometry";
export type {
  AutoLayoutEdgeInput,
  AutoLayoutNodeInput,
  AutoLayoutResult,
  BoxSide,
  LabelBoxPlacement,
  Point,
  Rect,
} from "./core/geometry";

export {
  DARK_TOKENS,
  EDITORIAL_TOKENS,
  LIGHT_TOKENS,
  TERMINAL_TOKENS,
  containsWideScript,
  estimateTextWidth,
  isWideCodePoint,
  resolveConnectorColor,
  resolveNodeTreatment,
  resolveTokens,
  seriesColor,
  truncateLabel,
} from "./core/tokens";
export type { DiagramThemeTokens, ResolvedNodeTreatment } from "./core/tokens";

export { DIAGRAM_ICON_PATHS, DiagramIcon } from "./core/icons";
export type { DiagramIconName, DiagramIconProps } from "./core/icons";

export {
  DiagramCallout,
  DiagramConnectorEdge,
  DiagramFrame,
  DiagramLegend,
  DiagramNodeBox,
  DiagramZoneBox,
} from "./core/primitives";
export type {
  DiagramConnectorEdgeProps,
  DiagramFrameProps,
  DiagramNodeBoxProps,
  DiagramZoneBoxProps,
} from "./core/primitives";

export {
  downloadBlob,
  exportDiagramToPngBlob,
  exportDiagramToSvgString,
  serializeSvg,
} from "./core/export";
export type { ExportPngOptions, ExportSvgOptions } from "./core/export";

export { verifyDiagramSvg } from "./verify/verify-geometry";
export type { DiagramVerifyFinding, DiagramVerifyResult, VerifySeverity } from "./verify/verify-geometry";

export {
  GraphZoneKernel,
  computeGraphZoneLayout,
  computeSafeNodeWidth,
} from "./kernels/graph-zone";
export type {
  ComputedGraphLayout,
  GraphEdgeItem,
  GraphNodeItem,
  GraphZoneItem,
  GraphZoneKernelProps,
} from "./kernels/graph-zone";

export {
  ArchitectureDeltaDiagram,
  ArchitectureDiagram,
  DataFlowDiagram,
  DependencyGraphDiagram,
  DeploymentDiagram,
  DpIntegrationDiagram,
  EventModelingDiagram,
  FlowchartDiagram,
  HighLevelDiagram,
  ItCurrentStateDiagram,
  MedallionDiagram,
  ProcedureChartDiagram,
  ProcessDiagram,
  SbgnDiagram,
  ScheduleNetworkDiagram,
  StateMachineDiagram,
  SwimlaneDiagram,
} from "./diagrams/graph-diagrams";
export type {
  ArchitectureDeltaChange,
  ArchitectureDeltaDiagramProps,
  ArchitectureDiagramProps,
  DataFlowDiagramProps,
  DependencyGraphDiagramProps,
  DeploymentDiagramProps,
  DpIntegrationDiagramProps,
  EventModelingDiagramProps,
  EventModelingItem,
  FlowchartDiagramProps,
  FlowchartNodeItem,
  HighLevelDiagramProps,
  ItCurrentStateDiagramProps,
  MedallionDiagramProps,
  MedallionTier,
  ProcedureChartDiagramProps,
  ProcedureStepItem,
  ProcedureSymbolKind,
  ProcessDiagramProps,
  ProcessStageItem,
  SbgnArc,
  SbgnDiagramProps,
  SbgnNode,
  ScheduleNetworkDiagramProps,
  ScheduleTaskItem,
  StateMachineDiagramProps,
  StateMachineNode,
  StateMachineTransition,
  SwimlaneDiagramProps,
  SwimlaneLane,
  SwimlaneStep,
} from "./diagrams/graph-diagrams";

export {
  DatabaseSchemaDiagram,
  DiagramTree,
  ErDiagram,
  GitGraphDiagram,
  LayerStackDiagram,
  NestedDiagram,
  OrgChartDiagram,
  UmlClassDiagram,
} from "./diagrams/hierarchy-diagrams";
export type {
  DatabaseSchemaDiagramProps,
  DiagramTreeProps,
  EntityCardItem,
  EntityField,
  EntityRelationItem,
  ErDiagramProps,
  GitCommitNode,
  GitGraphDiagramProps,
  LayerStackDiagramProps,
  LayerStackItem,
  NestedDiagramProps,
  NestedScopeItem,
  OrgChartDiagramProps,
  OrgNodeItem,
  TreeNodeItem,
  UmlClassDiagramProps,
} from "./diagrams/hierarchy-diagrams";

export {
  DpSecurityMatrixDiagram,
  QuadrantDiagram,
  RequirementTraceabilityDiagram,
  ServiceBlueprintDiagram,
  StoryMapDiagram,
  UserJourneyDiagram,
  WardleyMapDiagram,
} from "./diagrams/matrix-diagrams";
export type {
  DpSecurityMatrixDiagramProps,
  QuadrantDiagramProps,
  QuadrantPointItem,
  RequirementTraceabilityDiagramProps,
  SecurityPermission,
  ServiceBlueprintColumn,
  ServiceBlueprintDiagramProps,
  StoryMapBackbone,
  StoryMapDiagramProps,
  TraceItem,
  UserJourneyDiagramProps,
  UserJourneyStage,
  WardleyLinkItem,
  WardleyMapDiagramProps,
  WardleyNodeItem,
} from "./diagrams/matrix-diagrams";

export {
  BarDiagram,
  FishboneDiagram,
  HeatmapDiagram,
  LineDiagram,
  LoopDiagram,
  PacketStructureDiagram,
  PolarDiagram,
  PyramidDiagram,
  RadarDiagram,
  ScatterDiagram,
  TreemapDiagram,
  UnitGridDiagram,
  VennDiagram,
  WaterfallDiagram,
} from "./diagrams/analytical-diagrams";
export type {
  BarDatum,
  BarDiagramProps,
  BoxPlotGroup,
  FishboneCategory,
  FishboneDiagramProps,
  HeatmapDiagramProps,
  LineDiagramProps,
  LineSeriesItem,
  LoopDiagramProps,
  LoopStepItem,
  PacketField,
  PacketStructureDiagramProps,
  PolarDatum,
  PolarDiagramProps,
  PyramidDiagramProps,
  PyramidStage,
  RadarDiagramProps,
  RadarSeriesItem,
  ScatterDiagramProps,
  ScatterPoint,
  TreemapDiagramProps,
  TreemapItem,
  UnitGridDiagramProps,
  UnitGridSegment,
  VennDiagramProps,
  VennSetItem,
  WaterfallDiagramProps,
  WaterfallStep,
} from "./diagrams/analytical-diagrams";

export {
  GanttDiagram,
  KanbanDiagram,
  SankeyDiagram,
  SequenceDiagram,
  StepsDiagram,
  TimelineDiagram,
} from "./diagrams/flow-time-diagrams";
export type {
  GanttDiagramProps,
  GanttTaskItem,
  KanbanCardItem,
  KanbanColumnItem,
  KanbanDiagramProps,
  SankeyDiagramProps,
  SankeyLinkItem,
  SankeyNodeItem,
  SequenceActor,
  SequenceDiagramProps,
  SequenceMessage,
  StepsCardItem,
  StepsDiagramProps,
  TimelineDiagramProps,
  TimelineEventItem,
} from "./diagrams/flow-time-diagrams";

export {
  AxonometricPlanDiagram,
  ExplodedAxonometricDiagram,
} from "./diagrams/axonometric-diagrams";
export type {
  AxonometricPlanDiagramProps,
  AxonometricZoneBlock,
  ExplodedAxonometricDiagramProps,
  ExplodedPartItem,
} from "./diagrams/axonometric-diagrams";

export {
  buildBudgetAndHubs,
  detectImportFormat,
  importDiagram,
  parseDrawio,
  parseExcalidraw,
  parseMermaid,
  parsePlantUml,
} from "./importers";
export type {
  DiagramImportDigest,
  DiagramImportResult,
  ImportSourceFormat,
  ImportedContainer,
  ImportedEdge,
  ImportedNode,
} from "./importers";

export { MarkdownDiagramBlock, createMarkdownDiagramRenderer } from "./markdown-bridge";
export type { MarkdownDiagramBlockProps, MarkdownDiagramOptions } from "./markdown-bridge";
