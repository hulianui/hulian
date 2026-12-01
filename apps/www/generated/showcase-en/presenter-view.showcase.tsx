"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import type { SlideDeckItem } from "../../../../packages/ui/src/slide-deck/slide-deck.types";
import { PresenterView } from "../../../../packages/ui/src/presenter-view/presenter-view";
import type { PresenterTimerMode } from "../../../../packages/ui/src/presenter-view/presenter-view.types";
const DEMO_SLIDES: SlideDeckItem[] = [
    {
        id: "opening",
        title: "Quarterly Release Overview",
        stepsCount: 2,
        notes: "Keep the opening under 2 minutes:\n1. Recap the top three user pain points from last quarter.\n2. Press Enter to reveal the two flagship upgrades.",
        content: ({ step }) => (<div className="flex h-full w-full flex-col justify-between bg-surface p-20 text-fg">
        <div className="text-3xl font-medium text-primary">2026 Q4 Product Review</div>
        <div className="space-y-8">
          <h2 className="text-7xl font-bold tracking-tight">Dual-Screen Presentation & Live Collaboration</h2>
          <div className="flex gap-6 text-3xl">
            <span className={step >= 1
                ? "rounded-xl border border-primary/40 bg-primary/10 px-6 py-3 text-primary" : "rounded-xl border border-border px-6 py-3 text-muted-foreground opacity-35"}>
              01 · Adaptive Scaled Stage
            </span>
            <span className={step >= 2
                ? "rounded-xl border border-primary/40 bg-primary/10 px-6 py-3 text-primary" : "rounded-xl border border-border px-6 py-3 text-muted-foreground opacity-35"}>
              02 · Cross-Window Synced Prompting
            </span>
          </div>
        </div>
        <div className="text-2xl text-muted-foreground">Speaker: Product Design Team</div>
      </div>),
    },
    {
        id: "metrics",
        title: "Key Performance & Delivery Metrics",
        notes: "Highlight zero external dependencies and 60fps rendering.\nIf asked about offline projection, note that previews sync locally via BroadcastChannel.",
        content: (<div className="flex h-full w-full flex-col justify-between bg-surface p-20 text-fg">
        <div className="text-3xl font-medium text-primary">Core Metrics</div>
        <div className="grid grid-cols-3 gap-10">
          <div className="rounded-2xl border border-border bg-bg p-10">
            <div className="text-2xl text-muted-foreground">First Paint</div>
            <div className="mt-4 text-7xl font-bold text-primary">42ms</div>
          </div>
          <div className="rounded-2xl border border-border bg-bg p-10">
            <div className="text-2xl text-muted-foreground">External Deps</div>
            <div className="mt-4 text-7xl font-bold text-primary">0</div>
          </div>
          <div className="rounded-2xl border border-border bg-bg p-10">
            <div className="text-2xl text-muted-foreground">Sync Latency</div>
            <div className="mt-4 text-7xl font-bold text-primary">&lt;5ms</div>
          </div>
        </div>
        <div className="text-2xl text-muted-foreground">Source: Internal Benchmark Suite</div>
      </div>),
    },
    {
        id: "closing",
        title: "Roadmap & Live Q&A",
        notes: "Reserve 5 minutes for Q&A and remind attendees to grab the handout afterward.",
        content: (<div className="flex h-full w-full flex-col items-center justify-center gap-8 bg-surface p-20 text-center text-fg">
        <div className="text-7xl font-bold">Thank You · Q&A</div>
        <div className="text-3xl text-muted-foreground">Next phase introduces annotation replay and multilingual prompting</div>
      </div>),
    },
];
export const presenterViewShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Standard Presenter Console",
            description: "Shows the live current slide on the left, next step/slide preview and resizable speaker notes on the right, and quick jump controls along the bottom.",
            code: `<PresenterView slides={slides} channelName="q4-keynote" />`,
            render: () => <PresenterView slides={DEMO_SLIDES} channelName="showcase-keynote"/>,
        },
        {
            title: "Countdown Mode & Overtime Alert",
            description: "In countdown mode, time highlights with a warning color under 1 minute and turns negative with danger styling on overtime.",
            code: `<PresenterView slides={slides} timerMode="countdown" countdownSeconds={900} />`,
            render: () => (<PresenterView slides={DEMO_SLIDES} defaultIndex={1} timerMode="countdown" countdownSeconds={900}/>),
        },
    ],
    controls: [
        {
            prop: "timerMode",
            type: "select",
            options: ["elapsed", "countdown"],
            defaultValue: "elapsed",
            label: "Timer Mode",
        },
        {
            prop: "keyboard",
            type: "boolean",
            defaultValue: true,
            label: "Keyboard Shortcuts",
        },
    ],
    states: [
        {
            name: "Elapsed (Default)",
            render: () => <PresenterView slides={DEMO_SLIDES} timerMode="elapsed"/>,
        },
        {
            name: "Countdown (15 min)",
            render: () => (<PresenterView slides={DEMO_SLIDES} timerMode="countdown" countdownSeconds={900}/>),
        },
    ],
    renderWithProps: (p) => (<PresenterView slides={DEMO_SLIDES} timerMode={(p.timerMode as PresenterTimerMode) ?? "elapsed"} keyboard={Boolean(p.keyboard ?? true)} countdownSeconds={900}/>),
    toCode: (p) => `<PresenterView slides={slides} timerMode="${p.timerMode}"${p.keyboard === false ? " keyboard={false}" : ""} />`,
};
