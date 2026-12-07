"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Funnel } from "../../../../packages/ui/src/funnel/funnel";
import type { FunnelConversionBase, FunnelScale, FunnelShape, FunnelStage, } from "../../../../packages/ui/src/funnel/funnel.types";
const taskStages: FunnelStage[] = [
    { id: "in", label: "Influx", value: 1240, tone: "brand" },
    { id: "route", label: "Routing", value: 1080, tone: "brand" },
    { id: "exec", label: "Execute", value: 860, tone: "warning" },
    { id: "done", label: "Complete", value: 720, tone: "success" },
];
const conversionStages: FunnelStage[] = [
    { id: "visit", label: "Visit", value: 8600, tone: "brand" },
    { id: "signup", label: "Register", value: 4200, tone: "brand" },
    { id: "trial", label: "Trial", value: 1900, tone: "warning" },
    { id: "pay", label: "Paid", value: 640, tone: "success" },
];
const steepStages: FunnelStage[] = [
    { id: "expose", label: "Impressions", value: 100000, tone: "brand" },
    { id: "click", label: "Clicks", value: 12000, tone: "brand" },
    { id: "cart", label: "Add to Cart", value: 2400, tone: "warning" },
    { id: "order", label: "Purchases", value: 420, tone: "success" },
];
function VerticalDemo({ showConversion = true, shape = "bar", scale = "proportional", minSize, conversionBase = "previous", stages = taskStages, }: {
    showConversion?: boolean;
    shape?: FunnelShape;
    scale?: FunnelScale;
    minSize?: number;
    conversionBase?: FunnelConversionBase;
    stages?: FunnelStage[];
}) {
    return (<div className="w-full max-w-md">
      <Funnel stages={stages} orientation="vertical" shape={shape} scale={scale} minSize={minSize} conversionBase={conversionBase} showConversion={showConversion} ariaLabel="Funnel chart" conversionLabel="Conversion"/>
    </div>);
}
function HorizontalDemo() {
    return (<div className="w-full max-w-lg">
      <Funnel stages={conversionStages} orientation="horizontal" ariaLabel="Funnel chart" conversionLabel="Conversion"/>
    </div>);
}
export const funnelShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage (vertical)",
            description: "One line per level, the center bar scales the width according to the value ratio, and the conversion rate logo is displayed by default between levels. per-stage tone Eat token.",
            code: `<Funnel
  stages={[
    { id: "in", label: "Influx", value: 1240, tone: "brand" },
    { id: "route", label: "Routing", value: 1080, tone: "brand" },
    { id: "exec", label: "Execute", value: 860, tone: "warning" },
    { id: "done", label: "Complete", value: 720, tone: "success" },
  ]}
  ariaLabel="Funnel chart"
  conversionLabel="Conversion"
/>`,
            render: () => <VerticalDemo />,
        },
        {
            title: "Horizontal (horizontal)",
            description: "One stage per column, scaling the height according to value, suitable for conversion funnels.",
            code: `<Funnel
  stages={[
    { id: "visit", label: "Access", value: 8600, tone: "brand" },
    { id: "signup", label: "Registration", value: 4200, tone: "brand" },
    { id: "trial", label: "Trial", value: 1900, tone: "warning" },
    { id: "pay", label: "Payment", value: 640, tone: "success" },
  ]}
  orientation="horizontal"
  ariaLabel="Funnel chart"
  conversionLabel="Conversion"
/>`,
            render: () => <HorizontalDemo />,
        },
        {
            title: "Hide conversion rate logo",
            description: "showConversion={false} Turn off the inter-stage conversion rate and only look at the volume.",
            code: `<Funnel
  stages={stages}
  showConversion={false}
  ariaLabel="Funnel chart"
  conversionLabel="Conversion"
/>`,
            render: () => <VerticalDemo showConversion={false}/>,
        },
        {
            title: "Continuous Trapezoid & First-Step Conversion",
            description: "shape=\"trapezoid\" connects continuous trapezoids by top and bottom widths (vertical only); conversionBase=\"first\" calculates conversion relative to the first step.",
            code: `<Funnel
  stages={stages}
  shape="trapezoid"
  conversionBase="first"
  ariaLabel="Funnel chart"
  conversionLabel="Overall Conversion"
/>`,
            render: () => (<div className="w-full max-w-md">
          <Funnel stages={conversionStages} shape="trapezoid" conversionBase="first" ariaLabel="Funnel chart" conversionLabel="Overall Conversion"/>
        </div>),
        },
        {
            title: "Uniform Taper & Minimum Size (scale / minSize)",
            description: "For exponentially decaying funnels, use scale=\"uniform\" to narrow evenly by stage, or pair with minSize (0-1) to set a floor width so bottom-stage labels aren't squished.",
            code: `<Funnel
  stages={[
    { id: "expose", label: "Impressions", value: 100000, tone: "brand" },
    { id: "click", label: "Clicks", value: 12000, tone: "brand" },
    { id: "cart", label: "Add to Cart", value: 2400, tone: "warning" },
    { id: "order", label: "Orders", value: 420, tone: "success" },
  ]}
  shape="trapezoid"
  scale="uniform"
  minSize={0.35}
/>`,
            render: () => (<VerticalDemo stages={steepStages} shape="trapezoid" scale="uniform" minSize={0.35}/>),
        },
        {
            title: "Click to drill down",
            description: "After passing onStageClick, the bar changes to a button. Click on the takeback stage to drill down.",
            code: `<Funnel
  stages={stages}
  ariaLabel="Funnel chart"
  conversionLabel="Conversion"
  onStageClick={(s) => console.log(s.id)}
/>`,
            render: () => (<div className="w-full max-w-md">
          <Funnel stages={taskStages} ariaLabel="Funnel chart" conversionLabel="Conversion" onStageClick={() => { }}/>
        </div>),
        },
    ],
    controls: [
        {
            prop: "orientation",
            type: "select",
            options: ["vertical", "horizontal"],
            defaultValue: "vertical",
            label: "Direction",
        },
        {
            prop: "shape",
            type: "select",
            options: ["bar", "trapezoid"],
            defaultValue: "bar",
            label: "Shape",
        },
        {
            prop: "scale",
            type: "select",
            options: ["proportional", "uniform"],
            defaultValue: "proportional",
            label: "Scale mode",
        },
        {
            prop: "minSize",
            type: "number",
            defaultValue: 0,
            label: "Min size ratio (0 = default)",
        },
        {
            prop: "conversionBase",
            type: "select",
            options: ["previous", "first"],
            defaultValue: "previous",
            label: "Conversion baseline",
        },
        { prop: "showConversion", type: "boolean", defaultValue: true, label: "Inter-level conversion rate" },
    ],
    states: [
        {
            name: "Task Funnel (vertical \u00B7 Influx \u2192 Route \u2192 Execute \u2192 Complete)",
            render: () => <VerticalDemo />,
        },
        {
            name: "Conversion Funnel (horizontal \u00B7 Visit \u2192 Register \u2192 Trial \u2192 Pay)",
            render: () => <HorizontalDemo />,
        },
        {
            name: "Continuous trapezoid + uniform narrowing (trapezoid \u00B7 uniform \u00B7 minSize=0.35)",
            render: () => (<VerticalDemo stages={steepStages} shape="trapezoid" scale="uniform" minSize={0.35} conversionBase="first"/>),
        },
        {
            name: "Hide conversion rate logo",
            render: () => <VerticalDemo showConversion={false}/>,
        },
    ],
    renderWithProps: (p) => {
        const orientation = (p.orientation as "vertical" | "horizontal") ?? "vertical";
        const shape = (p.shape as FunnelShape) ?? "bar";
        const scale = (p.scale as FunnelScale) ?? "proportional";
        const rawMin = Number(p.minSize);
        const minSize = Number.isFinite(rawMin) && rawMin > 0 ? Math.min(1, rawMin) : undefined;
        const conversionBase = (p.conversionBase as FunnelConversionBase) ?? "previous";
        const stages = orientation === "horizontal" ? conversionStages : taskStages;
        return (<div className="w-full max-w-lg">
        <Funnel stages={stages} orientation={orientation} shape={shape} scale={scale} minSize={minSize} conversionBase={conversionBase} showConversion={p.showConversion as boolean} ariaLabel="Funnel chart" conversionLabel="Conversion"/>
      </div>);
    },
    toCode: (p) => {
        const orientation = (p.orientation as string) ?? "vertical";
        const shape = (p.shape as string) ?? "bar";
        const scale = (p.scale as string) ?? "proportional";
        const rawMin = Number(p.minSize);
        const minSize = Number.isFinite(rawMin) && rawMin > 0 ? Math.min(1, rawMin) : undefined;
        const conversionBase = (p.conversionBase as string) ?? "previous";
        const showConversion = p.showConversion ?? true;
        const lines = [
            "<Funnel",
            "  stages={[",
            "    { id: \"in\", label: \"Influx\", value: 1240, tone: \"brand\" },",
            "    { id: \"route\", label: \"Routing\", value: 1080, tone: \"brand\" },",
            "    { id: \"exec\", label: \"Execute\", value: 860, tone: \"warning\" },",
            "    { id: \"done\", label: \"Complete\", value: 720, tone: \"success\" },",
            "  ]}",
            `  orientation="${orientation}"`,
        ];
        if (shape !== "bar")
            lines.push(`  shape="${shape}"`);
        if (scale !== "proportional")
            lines.push(`  scale="${scale}"`);
        if (minSize !== undefined)
            lines.push(`  minSize={${minSize}}`);
        if (conversionBase !== "previous")
            lines.push(`  conversionBase="${conversionBase}"`);
        lines.push(`  showConversion={${showConversion}}`);
        lines.push("  ariaLabel=\"Funnel chart\"");
        lines.push("  conversionLabel=\"Conversion\"");
        lines.push("  onStageClick={(s) => console.log(s.id)}");
        lines.push("/>");
        return lines.join("\n");
    },
};
