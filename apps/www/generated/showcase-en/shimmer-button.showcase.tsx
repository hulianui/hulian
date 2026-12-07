import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { ShimmerButton } from "../../../../packages/ui/src/shimmer-button/shimmer-button";
export const shimmerButtonShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Default primary background color, with a circle of high-gloss sparkles on the edge, suitable for the first screen owner CTA.",
            code: `<ShimmerButton>Start using Hulian</ShimmerButton>`,
            render: () => <ShimmerButton>Start using Hulian</ShimmerButton>,
        },
        {
            title: "Customized background color",
            description: "Set background to any color (including a CSS token); the shimmer color follows foreground by default (primary-foreground if omitted).",
            code: `<ShimmerButton background="var(--color-danger)">Delete account</ShimmerButton>`,
            render: () => <ShimmerButton background="var(--color-danger)">Delete account</ShimmerButton>,
        },
        {
            title: "Fixed Gradient Background + Foreground",
            description: "When passing a theme-independent fixed gradient background, pair it with foreground to lock text and shimmer colors and preserve contrast in dark mode.",
            code: `<ShimmerButton
  background="linear-gradient(135deg, #0f172a, #1d4ed8)"
  foreground="#ffffff"
>
  Upgrade now
</ShimmerButton>`,
            render: () => (<ShimmerButton background="linear-gradient(135deg, #0f172a, #1d4ed8)" foreground="#ffffff">
          Upgrade now
        </ShimmerButton>),
        },
        {
            title: "Size",
            description: "size provides three levels of sm / md (default) / lg.",
            code: `<ShimmerButton size="sm">Small</ShimmerButton>
<ShimmerButton size="md">Medium</ShimmerButton>
<ShimmerButton size="lg">Large</ShimmerButton>`,
            render: () => (<>
          <ShimmerButton size="sm">Small</ShimmerButton>
          <ShimmerButton size="md">Medium</ShimmerButton>
          <ShimmerButton size="lg">Large size</ShimmerButton>
        </>),
        },
        {
            title: "Spark Speed",
            description: "shimmerDuration Controls the duration of a round of spark wandering, the smaller the faster it is.",
            code: `<ShimmerButton shimmerDuration="2s">Rapid</ShimmerButton>
<ShimmerButton shimmerDuration="5s">Soothing</ShimmerButton>`,
            render: () => (<>
          <ShimmerButton shimmerDuration="2s">Rapid</ShimmerButton>
          <ShimmerButton shimmerDuration="5s">Soothing</ShimmerButton>
        </>),
        },
    ],
    controls: [
        { prop: "size", type: "select", options: ["sm", "md", "lg"], defaultValue: "md" },
        { prop: "shimmerDuration", type: "select", options: ["2s", "3s", "5s"], defaultValue: "3s" },
    ],
    states: [
        {
            name: "default (primary bottom + spark wander)",
            render: () => <ShimmerButton>Start using Hulian</ShimmerButton>,
        },
        {
            name: "danger Bottom",
            render: () => <ShimmerButton background="var(--color-danger)">Delete</ShimmerButton>,
        },
    ],
    renderWithProps: (p) => (<ShimmerButton size={p.size as "sm" | "md" | "lg"} shimmerDuration={p.shimmerDuration as string}>
      Start using Hulian
    </ShimmerButton>),
    toCode: (p) => `<ShimmerButton size="${p.size}" shimmerDuration="${p.shimmerDuration}">Get started</ShimmerButton>`,
};
