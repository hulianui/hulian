"use client";
import type { ShowcaseSpec } from "../showcase/types";
import { Funnel } from "./funnel";
import type {
  FunnelConversionBase,
  FunnelScale,
  FunnelShape,
  FunnelStage,
} from "./funnel.types";

const taskStages: FunnelStage[] = [
  { id: "in", label: "涌入", value: 1240, tone: "brand" },
  { id: "route", label: "路由", value: 1080, tone: "brand" },
  { id: "exec", label: "执行", value: 860, tone: "warning" },
  { id: "done", label: "完成", value: 720, tone: "success" },
];

const conversionStages: FunnelStage[] = [
  { id: "visit", label: "访问", value: 8600, tone: "brand" },
  { id: "signup", label: "注册", value: 4200, tone: "brand" },
  { id: "trial", label: "试用", value: 1900, tone: "warning" },
  { id: "pay", label: "付费", value: 640, tone: "success" },
];

const steepStages: FunnelStage[] = [
  { id: "expose", label: "曝光", value: 100000, tone: "brand" },
  { id: "click", label: "点击", value: 12000, tone: "brand" },
  { id: "cart", label: "加购", value: 2400, tone: "warning" },
  { id: "order", label: "成交", value: 420, tone: "success" },
];

function VerticalDemo({
  showConversion = true,
  shape = "bar",
  scale = "proportional",
  minSize,
  conversionBase = "previous",
  stages = taskStages,
}: {
  showConversion?: boolean;
  shape?: FunnelShape;
  scale?: FunnelScale;
  minSize?: number;
  conversionBase?: FunnelConversionBase;
  stages?: FunnelStage[];
}) {
  return (
    <div className="w-full max-w-md">
      <Funnel
        stages={stages}
        orientation="vertical"
        shape={shape}
        scale={scale}
        minSize={minSize}
        conversionBase={conversionBase}
        showConversion={showConversion}
        ariaLabel="漏斗图"
        conversionLabel="转化"
      />
    </div>
  );
}

function HorizontalDemo() {
  return (
    <div className="w-full max-w-lg">
      <Funnel
        stages={conversionStages}
        orientation="horizontal"
        ariaLabel="漏斗图"
        conversionLabel="转化"
      />
    </div>
  );
}

export const funnelShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法（vertical）",
      description:
        "每级一行，居中条按 value 比例缩放宽度，级间默认显示转化率徽标。per-stage tone 吃 token。",
      code: `<Funnel
  stages={[
    { id: "in", label: "涌入", value: 1240, tone: "brand" },
    { id: "route", label: "路由", value: 1080, tone: "brand" },
    { id: "exec", label: "执行", value: 860, tone: "warning" },
    { id: "done", label: "完成", value: 720, tone: "success" },
  ]}
  ariaLabel="漏斗图"
  conversionLabel="转化"
/>`,
      render: () => <VerticalDemo />,
    },
    {
      title: "横向（horizontal）",
      description: "每列一阶段，按 value 比例缩放高度，适合转化漏斗。",
      code: `<Funnel
  stages={[
    { id: "visit", label: "访问", value: 8600, tone: "brand" },
    { id: "signup", label: "注册", value: 4200, tone: "brand" },
    { id: "trial", label: "试用", value: 1900, tone: "warning" },
    { id: "pay", label: "付费", value: 640, tone: "success" },
  ]}
  orientation="horizontal"
  ariaLabel="漏斗图"
  conversionLabel="转化"
/>`,
      render: () => <HorizontalDemo />,
    },
    {
      title: "隐藏转化率徽标",
      description: "showConversion={false} 关闭级间转化率，只看体量。",
      code: `<Funnel
  stages={stages}
  showConversion={false}
  ariaLabel="漏斗图"
  conversionLabel="转化"
/>`,
      render: () => <VerticalDemo showConversion={false} />,
    },
    {
      title: "连续梯形与相对首层转化",
      description:
        "shape=\"trapezoid\" 按上下底宽衔接连续梯形（vertical 生效）；conversionBase=\"first\" 将转化率基准改为相对首层。",
      code: `<Funnel
  stages={stages}
  shape="trapezoid"
  conversionBase="first"
  ariaLabel="漏斗图"
  conversionLabel="总转化"
/>`,
      render: () => (
        <div className="w-full max-w-md">
          <Funnel
            stages={conversionStages}
            shape="trapezoid"
            conversionBase="first"
            ariaLabel="漏斗图"
            conversionLabel="总转化"
          />
        </div>
      ),
    },
    {
      title: "均匀收窄与最小占比（scale / minSize）",
      description:
        "指数衰减漏斗用 scale=\"uniform\" 按层级均匀收窄，或配合 minSize（0–1）保底宽度，避免末级文字被挤裂。",
      code: `<Funnel
  stages={[
    { id: "expose", label: "曝光", value: 100000, tone: "brand" },
    { id: "click", label: "点击", value: 12000, tone: "brand" },
    { id: "cart", label: "加购", value: 2400, tone: "warning" },
    { id: "order", label: "成交", value: 420, tone: "success" },
  ]}
  shape="trapezoid"
  scale="uniform"
  minSize={0.35}
/>`,
      render: () => (
        <VerticalDemo
          stages={steepStages}
          shape="trapezoid"
          scale="uniform"
          minSize={0.35}
        />
      ),
    },
    {
      title: "可点击下钻",
      description: "传 onStageClick 后条变为按钮，点击回吐该阶段用于下钻。",
      code: `<Funnel
  stages={stages}
  ariaLabel="漏斗图"
  conversionLabel="转化"
  onStageClick={(s) => console.log(s.id)}
/>`,
      render: () => (
        <div className="w-full max-w-md">
          <Funnel
            stages={taskStages}
            ariaLabel="漏斗图"
            conversionLabel="转化"
            onStageClick={() => {}}
          />
        </div>
      ),
    },
  ],
  controls: [
    {
      prop: "orientation",
      type: "select",
      options: ["vertical", "horizontal"],
      defaultValue: "vertical",
      label: "方向",
    },
    {
      prop: "shape",
      type: "select",
      options: ["bar", "trapezoid"],
      defaultValue: "bar",
      label: "形状",
    },
    {
      prop: "scale",
      type: "select",
      options: ["proportional", "uniform"],
      defaultValue: "proportional",
      label: "缩放口径",
    },
    {
      prop: "minSize",
      type: "number",
      defaultValue: 0,
      label: "最小占比（0=默认）",
    },
    {
      prop: "conversionBase",
      type: "select",
      options: ["previous", "first"],
      defaultValue: "previous",
      label: "转化率基准",
    },
    { prop: "showConversion", type: "boolean", defaultValue: true, label: "级间转化率" },
  ],
  states: [
    {
      name: "任务漏斗（vertical · 涌入 → 路由 → 执行 → 完成）",
      render: () => <VerticalDemo />,
    },
    {
      name: "转化漏斗（horizontal · 访问 → 注册 → 试用 → 付费）",
      render: () => <HorizontalDemo />,
    },
    {
      name: "连续梯形 + 均匀收窄（trapezoid · uniform · minSize=0.35）",
      render: () => (
        <VerticalDemo
          stages={steepStages}
          shape="trapezoid"
          scale="uniform"
          minSize={0.35}
          conversionBase="first"
        />
      ),
    },
    {
      name: "隐藏转化率徽标",
      render: () => <VerticalDemo showConversion={false} />,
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
    return (
      <div className="w-full max-w-lg">
        <Funnel
          stages={stages}
          orientation={orientation}
          shape={shape}
          scale={scale}
          minSize={minSize}
          conversionBase={conversionBase}
          showConversion={p.showConversion as boolean}
          ariaLabel="漏斗图"
          conversionLabel="转化"
        />
      </div>
    );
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
      '    { id: "in", label: "涌入", value: 1240, tone: "brand" },',
      '    { id: "route", label: "路由", value: 1080, tone: "brand" },',
      '    { id: "exec", label: "执行", value: 860, tone: "warning" },',
      '    { id: "done", label: "完成", value: 720, tone: "success" },',
      "  ]}",
      `  orientation="${orientation}"`,
    ];
    if (shape !== "bar") lines.push(`  shape="${shape}"`);
    if (scale !== "proportional") lines.push(`  scale="${scale}"`);
    if (minSize !== undefined) lines.push(`  minSize={${minSize}}`);
    if (conversionBase !== "previous") lines.push(`  conversionBase="${conversionBase}"`);
    lines.push(`  showConversion={${showConversion}}`);
    lines.push('  ariaLabel="漏斗图"');
    lines.push('  conversionLabel="转化"');
    lines.push("  onStageClick={(s) => console.log(s.id)}");
    lines.push("/>");
    return lines.join("\n");
  },
};
