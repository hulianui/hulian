import type { ReactNode } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { SafeArea } from "../../../../packages/ui/src/safe-area/safe-area";
import type { SafeAreaEdges } from "../../../../packages/ui/src/safe-area/safe-area.types";
function Demo({ edges, mode = "padding", min, }: {
    edges?: SafeAreaEdges;
    mode?: "padding" | "margin";
    min?: number;
}): ReactNode {
    return (<div className="flow-root w-full max-w-xs overflow-hidden rounded-[var(--radius)] border border-border bg-warning/15">
      <SafeArea edges={edges} mode={mode} min={min}>
        <div className="rounded-[var(--radius)] border border-dashed border-primary bg-surface p-4 text-center text-sm text-foreground">
          Content area (the outer circle is the safe area left blank)
        </div>
      </SafeArea>
    </div>);
}
export const safeAreaShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Full security zone",
            description: "The default is edges=\"all\", and all four sides are max(min, env(safe-area-inset-*)). The desktop env is always 0, so use min to open the demonstration.",
            code: `<SafeArea edges="all" min={16}>
  <Content />
</SafeArea>`,
            render: () => <Demo min={16}/>,
        },
        {
            title: "Bottom only",
            description: "The edge array transfer only takes effect on the specified edge, often used at the bottom Home Indicator to leave blank.",
            code: `<SafeArea edges={["bottom"]} min={24}>
  <BottomBar />
</SafeArea>`,
            render: () => <Demo edges={["bottom"]} min={24}/>,
        },
        {
            title: "Horizontal orientation",
            description: "The semantic alias horizontal is equal to left and right (vertical is up and down).",
            code: `<SafeArea edges="horizontal" min={20}>
  <Content />
</SafeArea>`,
            render: () => <Demo edges="horizontal" min={20}/>,
        },
        {
            title: "Margin Mode",
            description: "mode=\"margin\" offsets via margin instead of expanding with padding, ideal for cards or overlays whose background should not extend into the safe area.",
            code: `<SafeArea edges="all" mode="margin" min={16}>
  <Content />
</SafeArea>`,
            render: () => <Demo edges="all" mode="margin" min={16}/>,
        },
    ],
    controls: [
        {
            prop: "edges",
            type: "select",
            options: ["all", "vertical", "horizontal"],
            defaultValue: "all",
            label: "Active Edges",
        },
        {
            prop: "mode",
            type: "select",
            options: ["padding", "margin"],
            defaultValue: "padding",
            label: "Mode",
        },
        {
            prop: "min",
            type: "number",
            defaultValue: 16,
            label: "Minimum (px)",
        },
    ],
    states: [
        { name: "Full edge (min 16)", render: () => <Demo min={16}/> },
        { name: "Bottom only (min 24)", render: () => <Demo edges={["bottom"]} min={24}/> },
        { name: "Horizontal orientation (min 20)", render: () => <Demo edges="horizontal" min={20}/> },
        { name: "Margin Mode (mode=margin)", render: () => <Demo mode="margin" min={16}/> },
    ],
    renderWithProps: (p) => (<Demo edges={p.edges as SafeAreaEdges} mode={p.mode as "padding" | "margin"} min={Number(p.min ?? 16)}/>),
    toCode: (p) => {
        const attrs = [`edges="${p.edges}"`];
        if (p.mode && p.mode !== "padding")
            attrs.push(`mode="${p.mode}"`);
        attrs.push(`min={${Number(p.min ?? 16)}}`);
        return `<SafeArea ${attrs.join(" ")}>
  <Content />
</SafeArea>`;
    },
};
