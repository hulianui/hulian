import React from "react";
import {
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
  type BarDiagramProps,
  type FishboneDiagramProps,
  type HeatmapDiagramProps,
  type LineDiagramProps,
  type LoopDiagramProps,
  type PacketStructureDiagramProps,
  type PolarDiagramProps,
  type PyramidDiagramProps,
  type RadarDiagramProps,
  type ScatterDiagramProps,
  type TreemapDiagramProps,
  type UnitGridDiagramProps,
  type VennDiagramProps,
  type WaterfallDiagramProps,
} from "./analytical-diagrams";
import {
  AxonometricPlanDiagram,
  ExplodedAxonometricDiagram,
  type AxonometricPlanDiagramProps,
  type ExplodedAxonometricDiagramProps,
} from "./axonometric-diagrams";
import {
  GanttDiagram,
  KanbanDiagram,
  SankeyDiagram,
  SequenceDiagram,
  StepsDiagram,
  TimelineDiagram,
  type GanttDiagramProps,
  type KanbanDiagramProps,
  type SankeyDiagramProps,
  type SequenceDiagramProps,
  type StepsDiagramProps,
  type TimelineDiagramProps,
} from "./flow-time-diagrams";
import {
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
  type ArchitectureDeltaDiagramProps,
  type ArchitectureDiagramProps,
  type DataFlowDiagramProps,
  type DependencyGraphDiagramProps,
  type DeploymentDiagramProps,
  type DpIntegrationDiagramProps,
  type EventModelingDiagramProps,
  type FlowchartDiagramProps,
  type HighLevelDiagramProps,
  type ItCurrentStateDiagramProps,
  type MedallionDiagramProps,
  type ProcedureChartDiagramProps,
  type ProcessDiagramProps,
  type SbgnDiagramProps,
  type ScheduleNetworkDiagramProps,
  type StateMachineDiagramProps,
  type SwimlaneDiagramProps,
} from "./graph-diagrams";
import {
  DatabaseSchemaDiagram,
  DiagramTree,
  ErDiagram,
  GitGraphDiagram,
  LayerStackDiagram,
  NestedDiagram,
  OrgChartDiagram,
  UmlClassDiagram,
  type DatabaseSchemaDiagramProps,
  type DiagramTreeProps,
  type ErDiagramProps,
  type GitGraphDiagramProps,
  type LayerStackDiagramProps,
  type NestedDiagramProps,
  type OrgChartDiagramProps,
  type UmlClassDiagramProps,
} from "./hierarchy-diagrams";
import {
  DpSecurityMatrixDiagram,
  QuadrantDiagram,
  RequirementTraceabilityDiagram,
  ServiceBlueprintDiagram,
  StoryMapDiagram,
  UserJourneyDiagram,
  WardleyMapDiagram,
  type DpSecurityMatrixDiagramProps,
  type QuadrantDiagramProps,
  type RequirementTraceabilityDiagramProps,
  type ServiceBlueprintDiagramProps,
  type StoryMapDiagramProps,
  type UserJourneyDiagramProps,
  type WardleyMapDiagramProps,
} from "./matrix-diagrams";

/**
 * 覆盖全部 54 种视觉类型的判别联合 Schema。
 * 既适合 React 组件直写，也适合后端下发 / AI 实时生成受约束 JSON 渲染。
 */
export type DiagramSpec =
  | ({ type: "architecture" } & ArchitectureDiagramProps)
  | ({ type: "architecture-delta" } & ArchitectureDeltaDiagramProps)
  | ({ type: "it-current-state" } & ItCurrentStateDiagramProps)
  | ({ type: "deployment" } & DeploymentDiagramProps)
  | ({ type: "high-level" } & HighLevelDiagramProps)
  | ({ type: "data-flow" } & DataFlowDiagramProps)
  | ({ type: "dp-integration" } & DpIntegrationDiagramProps)
  | ({ type: "medallion" } & MedallionDiagramProps)
  | ({ type: "flowchart" } & FlowchartDiagramProps)
  | ({ type: "state-machine" } & StateMachineDiagramProps)
  | ({ type: "swimlane" } & SwimlaneDiagramProps)
  | ({ type: "process" } & ProcessDiagramProps)
  | ({ type: "procedure-chart" } & ProcedureChartDiagramProps)
  | ({ type: "event-modeling" } & EventModelingDiagramProps)
  | ({ type: "dependency-graph" } & DependencyGraphDiagramProps)
  | ({ type: "schedule-network" } & ScheduleNetworkDiagramProps)
  | ({ type: "sbgn" } & SbgnDiagramProps)
  | ({ type: "tree" } & DiagramTreeProps)
  | ({ type: "org-chart" } & OrgChartDiagramProps)
  | ({ type: "nested" } & NestedDiagramProps)
  | ({ type: "layer-stack" } & LayerStackDiagramProps)
  | ({ type: "er" } & ErDiagramProps)
  | ({ type: "database-schema" } & DatabaseSchemaDiagramProps)
  | ({ type: "uml-class" } & UmlClassDiagramProps)
  | ({ type: "git-graph" } & GitGraphDiagramProps)
  | ({ type: "quadrant" } & QuadrantDiagramProps)
  | ({ type: "wardley-map" } & WardleyMapDiagramProps)
  | ({ type: "user-journey" } & UserJourneyDiagramProps)
  | ({ type: "service-blueprint" } & ServiceBlueprintDiagramProps)
  | ({ type: "story-map" } & StoryMapDiagramProps)
  | ({ type: "dp-security-matrix" } & DpSecurityMatrixDiagramProps)
  | ({ type: "requirement-traceability" } & RequirementTraceabilityDiagramProps)
  | ({ type: "bar" } & BarDiagramProps)
  | ({ type: "line" } & LineDiagramProps)
  | ({ type: "radar" } & RadarDiagramProps)
  | ({ type: "waterfall" } & WaterfallDiagramProps)
  | ({ type: "scatter" } & ScatterDiagramProps)
  | ({ type: "polar" } & PolarDiagramProps)
  | ({ type: "unit-grid" } & UnitGridDiagramProps)
  | ({ type: "venn" } & VennDiagramProps)
  | ({ type: "loop" } & LoopDiagramProps)
  | ({ type: "fishbone" } & FishboneDiagramProps)
  | ({ type: "packet-structure" } & PacketStructureDiagramProps)
  | ({ type: "heatmap" } & HeatmapDiagramProps)
  | ({ type: "treemap" } & TreemapDiagramProps)
  | ({ type: "pyramid" } & PyramidDiagramProps)
  | ({ type: "sequence" } & SequenceDiagramProps)
  | ({ type: "gantt" } & GanttDiagramProps)
  | ({ type: "sankey" } & SankeyDiagramProps)
  | ({ type: "kanban" } & KanbanDiagramProps)
  | ({ type: "timeline" } & TimelineDiagramProps)
  | ({ type: "steps" } & StepsDiagramProps)
  | ({ type: "exploded-axonometric" } & ExplodedAxonometricDiagramProps)
  | ({ type: "axonometric-plan" } & AxonometricPlanDiagramProps);

export type DiagramProps = { spec: DiagramSpec } | DiagramSpec;

/**
 * 统一声明式图示入口：支持全部 54 种视觉类型。
 */
export function Diagram(props: DiagramProps): React.JSX.Element {
  const spec: DiagramSpec = "spec" in props ? props.spec : props;
  switch (spec.type) {
    case "architecture":
      return <ArchitectureDiagram {...spec} />;
    case "architecture-delta":
      return <ArchitectureDeltaDiagram {...spec} />;
    case "it-current-state":
      return <ItCurrentStateDiagram {...spec} />;
    case "deployment":
      return <DeploymentDiagram {...spec} />;
    case "high-level":
      return <HighLevelDiagram {...spec} />;
    case "data-flow":
      return <DataFlowDiagram {...spec} />;
    case "dp-integration":
      return <DpIntegrationDiagram {...spec} />;
    case "medallion":
      return <MedallionDiagram {...spec} />;
    case "flowchart":
      return <FlowchartDiagram {...spec} />;
    case "state-machine":
      return <StateMachineDiagram {...spec} />;
    case "swimlane":
      return <SwimlaneDiagram {...spec} />;
    case "process":
      return <ProcessDiagram {...spec} />;
    case "procedure-chart":
      return <ProcedureChartDiagram {...spec} />;
    case "event-modeling":
      return <EventModelingDiagram {...spec} />;
    case "dependency-graph":
      return <DependencyGraphDiagram {...spec} />;
    case "schedule-network":
      return <ScheduleNetworkDiagram {...spec} />;
    case "sbgn":
      return <SbgnDiagram {...spec} />;
    case "tree":
      return <DiagramTree {...spec} />;
    case "org-chart":
      return <OrgChartDiagram {...spec} />;
    case "nested":
      return <NestedDiagram {...spec} />;
    case "layer-stack":
      return <LayerStackDiagram {...spec} />;
    case "er":
      return <ErDiagram {...spec} />;
    case "database-schema":
      return <DatabaseSchemaDiagram {...spec} />;
    case "uml-class":
      return <UmlClassDiagram {...spec} />;
    case "git-graph":
      return <GitGraphDiagram {...spec} />;
    case "quadrant":
      return <QuadrantDiagram {...spec} />;
    case "wardley-map":
      return <WardleyMapDiagram {...spec} />;
    case "user-journey":
      return <UserJourneyDiagram {...spec} />;
    case "service-blueprint":
      return <ServiceBlueprintDiagram {...spec} />;
    case "story-map":
      return <StoryMapDiagram {...spec} />;
    case "dp-security-matrix":
      return <DpSecurityMatrixDiagram {...spec} />;
    case "requirement-traceability":
      return <RequirementTraceabilityDiagram {...spec} />;
    case "bar":
      return <BarDiagram {...spec} />;
    case "line":
      return <LineDiagram {...spec} />;
    case "radar":
      return <RadarDiagram {...spec} />;
    case "waterfall":
      return <WaterfallDiagram {...spec} />;
    case "scatter":
      return <ScatterDiagram {...spec} />;
    case "polar":
      return <PolarDiagram {...spec} />;
    case "unit-grid":
      return <UnitGridDiagram {...spec} />;
    case "venn":
      return <VennDiagram {...spec} />;
    case "loop":
      return <LoopDiagram {...spec} />;
    case "fishbone":
      return <FishboneDiagram {...spec} />;
    case "packet-structure":
      return <PacketStructureDiagram {...spec} />;
    case "heatmap":
      return <HeatmapDiagram {...spec} />;
    case "treemap":
      return <TreemapDiagram {...spec} />;
    case "pyramid":
      return <PyramidDiagram {...spec} />;
    case "sequence":
      return <SequenceDiagram {...spec} />;
    case "gantt":
      return <GanttDiagram {...spec} />;
    case "sankey":
      return <SankeyDiagram {...spec} />;
    case "kanban":
      return <KanbanDiagram {...spec} />;
    case "timeline":
      return <TimelineDiagram {...spec} />;
    case "steps":
      return <StepsDiagram {...spec} />;
    case "exploded-axonometric":
      return <ExplodedAxonometricDiagram {...spec} />;
    case "axonometric-plan":
      return <AxonometricPlanDiagram {...spec} />;
  }
}
