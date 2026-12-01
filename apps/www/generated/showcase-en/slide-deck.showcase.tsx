"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { SlideDeck, SlideFragment } from "../../../../packages/ui/src/slide-deck/slide-deck";
import type { SlideDeckItem, SlideDeckTransition } from "../../../../packages/ui/src/slide-deck/slide-deck.types";
const demoSlides: SlideDeckItem[] = [
    {
        id: "cover",
        title: "Cover: 2026 Annual Product Keynote",
        notes: "Welcome to the annual keynote; spend 30 seconds introducing this year's core theme.",
        content: (<div className="flex h-full w-full flex-col justify-between bg-surface p-24 text-fg">
        <div className="text-[28px] font-medium tracking-wide text-primary">HULIAN PRESENTATIONS</div>
        <div className="space-y-6">
          <h1 className="text-[84px] font-bold leading-tight">Online HTML Enhanced Slide Engine</h1>
          <p className="text-[36px] text-muted-foreground">
            Aspect Scaling · Fragments · Overview Grid · Dual-Screen Sync
          </p>
        </div>
        <div className="text-[26px] text-muted-foreground">Arrow / Space to navigate · Press G for overview</div>
      </div>),
    },
    {
        id: "fragments",
        title: "Incremental Fragments",
        stepsCount: 3,
        notes: "Advance three times to reveal the three highlights and emphasize live interactive components.",
        content: (<div className="flex h-full w-full flex-col justify-center gap-12 bg-surface p-24 text-fg">
        <h2 className="text-[64px] font-bold">Incremental Reveal Demo</h2>
        <div className="grid grid-cols-3 gap-10">
          <SlideFragment step={1} mode="fade-up">
            <div className="rounded-3xl border border-border bg-bg p-12">
              <div className="text-[28px] text-muted-foreground">Step 1</div>
              <div className="mt-4 text-[68px] font-bold text-primary">16:9</div>
              <div className="mt-2 text-[28px] text-muted-foreground">Aspect-ratio scaling</div>
            </div>
          </SlideFragment>
          <SlideFragment step={2} mode="fade-up">
            <div className="rounded-3xl border border-border bg-bg p-12">
              <div className="text-[28px] text-muted-foreground">Step 2</div>
              <div className="mt-4 text-[68px] font-bold text-success">5 Modes</div>
              <div className="mt-2 text-[28px] text-muted-foreground">Configurable transitions</div>
            </div>
          </SlideFragment>
          <SlideFragment step={3} mode="fade-up">
            <div className="rounded-3xl border border-border bg-bg p-12">
              <div className="text-[28px] text-muted-foreground">Step 3</div>
              <div className="mt-4 text-[68px] font-bold text-warning">Dual-Screen</div>
              <div className="mt-2 text-[28px] text-muted-foreground">Live presenter sync</div>
            </div>
          </SlideFragment>
        </div>
      </div>),
    },
    {
        id: "summary",
        title: "Summary & Q&A",
        notes: "Leave 5 minutes at the end for audience Q&A.",
        content: (<div className="flex h-full w-full flex-col items-center justify-center gap-8 bg-surface p-24 text-center text-fg">
        <div className="text-[80px] font-bold">Thank You</div>
        <div className="text-[34px] text-muted-foreground">Press G to toggle the overview grid and jump to any slide</div>
      </div>),
    },
];
function BasicDeckDemo({ transition = "fade" }: {
    transition?: SlideDeckTransition;
}) {
    return (<div className="aspect-video w-full max-w-3xl overflow-hidden rounded-[var(--radius)] border border-border">
      <SlideDeck slides={demoSlides} transition={transition} autoHideControlsMs={0}/>
    </div>);
}
function OverviewDemo() {
    const [overview, setOverview] = useState(true);
    return (<div className="aspect-video w-full max-w-3xl overflow-hidden rounded-[var(--radius)] border border-border">
      <SlideDeck slides={demoSlides} overview={overview} onOverviewChange={setOverview} autoHideControlsMs={0}/>
    </div>);
}
export const slideDeckShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic Playback & Fragments",
            description: "Reuses FitScreen for 16:9 scaling; slide 2 includes a 3-step SlideFragment reveal with keyboard navigation and floating controls.",
            code: `<div className="aspect-video w-full overflow-hidden rounded border border-border">
  <SlideDeck
    slides={[
      { id: "cover", title: "Cover", content: <CoverSlide /> },
      {
        id: "agenda",
        title: "Agenda",
        stepsCount: 2,
        content: (
          <div>
            <SlideFragment step={1}>First item</SlideFragment>
            <SlideFragment step={2}>Second item</SlideFragment>
          </div>
        ),
      },
    ]}
    transition="fade"
  />
</div>`,
            render: () => <BasicDeckDemo />,
        },
        {
            title: "Overview Grid Quick Jump",
            description: "Press G or click the overview button to tile all slide thumbnails and jump directly.",
            code: `<SlideDeck slides={slides} defaultOverview />`,
            render: () => <OverviewDemo />,
        },
    ],
    controls: [
        {
            prop: "transition",
            type: "select",
            options: ["none", "fade", "slide", "zoom", "cube"],
            defaultValue: "fade",
            label: "Transition",
        },
    ],
    states: [
        { name: "Playback (fade)", render: () => <BasicDeckDemo transition="fade"/> },
        { name: "Overview Grid", render: () => <OverviewDemo /> },
    ],
    renderWithProps: (p) => <BasicDeckDemo transition={(p.transition as SlideDeckTransition) ?? "fade"}/>,
    toCode: (p) => `<SlideDeck slides={slides} transition="${p.transition ?? "fade"}" />`,
};
