"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { RippleButton } from "../../../../packages/ui/src/ripple-button/ripple-button";
export const rippleButtonShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "After clicking, Material Feng Shui ripples will spread in a circle from the landing point, and will be automatically removed when the animation ends.",
            code: `<RippleButton>Click here to see the ripples</RippleButton>`,
            render: () => <RippleButton>Click here to see the ripples</RippleButton>,
        },
        {
            title: "Variants & Semantic Tones",
            description: "variant supports solid / soft / outline / ghost, and tone supports brand / neutral / success / warning / danger. The default ripple color automatically adapts to the combination.",
            code: `<RippleButton variant="solid">Solid</RippleButton>
<RippleButton variant="soft">Soft</RippleButton>
<RippleButton variant="outline">Outline</RippleButton>
<RippleButton variant="ghost">Ghost</RippleButton>
<RippleButton tone="success">Approve</RippleButton>
<RippleButton tone="warning">Reject</RippleButton>
<RippleButton tone="danger">Delete</RippleButton>
<RippleButton tone="neutral">Skip</RippleButton>`,
            render: () => (<div className="flex flex-wrap items-center gap-2">
          <RippleButton variant="solid">Solid</RippleButton>
          <RippleButton variant="soft">Soft</RippleButton>
          <RippleButton variant="outline">Stroke</RippleButton>
          <RippleButton variant="ghost">Ghost</RippleButton>
          <RippleButton tone="success">Passed</RippleButton>
          <RippleButton tone="warning">Reject</RippleButton>
          <RippleButton tone="danger">Delete</RippleButton>
          <RippleButton tone="neutral">Skip</RippleButton>
        </div>),
        },
        {
            title: "Ripple speed",
            description: "duration Controls the duration of a single ripple diffusion.",
            code: `<RippleButton duration="400ms">Fast</RippleButton>
<RippleButton duration="900ms">Slow</RippleButton>`,
            render: () => (<>
          <RippleButton duration="400ms">Fast</RippleButton>
          <RippleButton duration="900ms">Slow</RippleButton>
        </>),
        },
        {
            title: "Customized ripple color",
            description: "rippleColor specifies the ripple color; by default it adapts to variant and tone (solid uses the tone's foreground color; outline, ghost, and soft use the tone's base color).",
            code: `<RippleButton rippleColor="rgba(255,255,255,0.7)">High contrast ripple</RippleButton>`,
            render: () => <RippleButton rippleColor="rgba(255,255,255,0.7)">High contrast ripple</RippleButton>,
        },
    ],
    controls: [
        { prop: "variant", type: "select", options: ["solid", "soft", "outline", "ghost"], defaultValue: "solid" },
        {
            prop: "tone",
            type: "select",
            options: ["brand", "neutral", "success", "warning", "danger"],
            defaultValue: "brand",
        },
        { prop: "duration", type: "select", options: ["400ms", "600ms", "900ms"], defaultValue: "600ms" },
    ],
    states: [{ name: "default (Click the drop point to diffuse ripples)", render: () => <RippleButton>Click here to see the ripples</RippleButton> }],
    renderWithProps: (p) => (<RippleButton variant={p.variant as "solid" | "soft" | "outline" | "ghost"} tone={p.tone as "brand" | "neutral" | "success" | "warning" | "danger"} duration={p.duration as string}>
      Click here to see the ripples
    </RippleButton>),
    toCode: (p) => `<RippleButton variant="${p.variant}" tone="${p.tone}" duration="${p.duration}">Click here to see the ripples</RippleButton>`,
};
