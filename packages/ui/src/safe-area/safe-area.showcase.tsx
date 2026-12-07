import type { ReactNode } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { SafeArea } from "./safe-area";
import type { SafeAreaEdges } from "./safe-area.types";

// 桌面端 env(safe-area-inset-*) 恒为 0，demo 用 min 让安全区留白可见（橙色带即被撑开的安全区）。
// 外层用 flow-root 防止 mode="margin" 时垂直外边距折叠出容器外。
function Demo({
  edges,
  mode = "padding",
  min,
}: {
  edges?: SafeAreaEdges;
  mode?: "padding" | "margin";
  min?: number;
}): ReactNode {
  return (
    <div className="flow-root w-full max-w-xs overflow-hidden rounded-[var(--radius)] border border-border bg-warning/15">
      <SafeArea edges={edges} mode={mode} min={min}>
        <div className="rounded-[var(--radius)] border border-dashed border-primary bg-surface p-4 text-center text-sm text-foreground">
          内容区（外圈即安全区留白）
        </div>
      </SafeArea>
    </div>
  );
}

export const safeAreaShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "全边安全区",
      description: "默认 edges=\"all\"，四边都取 max(min, env(safe-area-inset-*))。桌面 env 恒为 0，故用 min 撑开演示。",
      code: `<SafeArea edges="all" min={16}>
  <Content />
</SafeArea>`,
      render: () => <Demo min={16} />,
    },
    {
      title: "仅底部",
      description: "传边数组只对指定边生效，常用于底部 Home Indicator 留白。",
      code: `<SafeArea edges={["bottom"]} min={24}>
  <BottomBar />
</SafeArea>`,
      render: () => <Demo edges={["bottom"]} min={24} />,
    },
    {
      title: "水平方向",
      description: "语义别名 horizontal 等于左右两边（vertical 为上下）。",
      code: `<SafeArea edges="horizontal" min={20}>
  <Content />
</SafeArea>`,
      render: () => <Demo edges="horizontal" min={20} />,
    },
    {
      title: "外边距模式",
      description: "mode=\"margin\" 以 margin 外推而非 padding 撑开自身，适合背景不延伸到安全区的卡片或浮层。",
      code: `<SafeArea edges="all" mode="margin" min={16}>
  <Content />
</SafeArea>`,
      render: () => <Demo edges="all" mode="margin" min={16} />,
    },
  ],
  controls: [
    {
      prop: "edges",
      type: "select",
      options: ["all", "vertical", "horizontal"],
      defaultValue: "all",
      label: "生效边",
    },
    {
      prop: "mode",
      type: "select",
      options: ["padding", "margin"],
      defaultValue: "padding",
      label: "模式",
    },
    {
      prop: "min",
      type: "number",
      defaultValue: 16,
      label: "最小值 (px)",
    },
  ],
  states: [
    { name: "全边（min 16）", render: () => <Demo min={16} /> },
    { name: "仅底部（min 24）", render: () => <Demo edges={["bottom"]} min={24} /> },
    { name: "水平方向（min 20）", render: () => <Demo edges="horizontal" min={20} /> },
    { name: "外边距模式（mode=margin）", render: () => <Demo mode="margin" min={16} /> },
  ],
  renderWithProps: (p) => (
    <Demo
      edges={p.edges as SafeAreaEdges}
      mode={p.mode as "padding" | "margin"}
      min={Number(p.min ?? 16)}
    />
  ),
  toCode: (p) => {
    const attrs = [`edges="${p.edges}"`];
    if (p.mode && p.mode !== "padding") attrs.push(`mode="${p.mode}"`);
    attrs.push(`min={${Number(p.min ?? 16)}}`);
    return `<SafeArea ${attrs.join(" ")}>\n  <Content />\n</SafeArea>`;
  },
};
