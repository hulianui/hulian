"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { ScrollArea } from "../../../../packages/ui/src/scroll-area/scroll-area";
const paragraphs = Array.from({ length: 12 }, (_, i) => i + 1);
function Vertical() {
    return (<ScrollArea className="h-48 w-72 border border-border bg-surface p-4">
      <h4 className="mb-2 font-medium text-foreground">Update log</h4>
      <div className="space-y-2 text-sm text-muted-foreground">
        {paragraphs.map((n) => (<p key={n}>No. {n} Article: Hulian's abstract aggregation component library absorbs the best implementations from various React libraries and unifies them into a set of API and light and dark token.</p>))}
      </div>
    </ScrollArea>);
}
function Horizontal() {
    return (<ScrollArea orientation="horizontal" className="w-72 border border-border bg-surface p-4">
      <div className="flex gap-3">
        {paragraphs.map((n) => (<div key={n} className="flex h-20 w-28 shrink-0 items-center justify-center rounded-[var(--radius)] bg-surface-hover text-sm text-muted-foreground">
            Card {n}
          </div>))}
      </div>
    </ScrollArea>);
}
function Both() {
    return (<ScrollArea orientation="both" className="h-48 w-72 border border-border bg-surface p-4">
      <div className="space-y-3">
        {paragraphs.map((n) => (<p key={n} className="whitespace-nowrap text-sm text-muted-foreground">
            No. {n} Line: This is a long text that does not wrap into new lines. It is used to simultaneously support the horizontal and vertical scroll bars and the lower right corner.
          </p>))}
      </div>
    </ScrollArea>);
}
function Capped() {
    return (<div className="flex flex-wrap gap-4">
      <ScrollArea className="max-h-40 w-56 border border-border bg-surface p-4">
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>Short content shows no scrollbar, and the container is only as tall as it needs to be.</p>
          <p>A fixed height would leave empty space below.</p>
        </div>
      </ScrollArea>
      <ScrollArea className="max-h-40 w-56 border border-border bg-surface p-4">
        <div className="space-y-2 text-sm text-muted-foreground">
          {paragraphs.map((n) => (<p key={n}>No. {n} : scrolls here once past the cap, and hugs the content below it.</p>))}
        </div>
      </ScrollArea>
    </div>);
}
export const scrollAreaShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Vertical scroll",
            description: "Default orientation=vertical, a thin scroll bar is displayed when the content exceeds the height of the container.",
            code: `<ScrollArea className="h-48 w-72 border border-border p-4">
  {/* Content that exceeds the height of the container */}
</ScrollArea>`,
            render: () => <Vertical />,
        },
        {
            title: "Horizontal scrolling",
            description: "orientation=horizontal, with a row of flex cards for horizontal browsing.",
            code: `<ScrollArea orientation="horizontal" className="w-72 border border-border p-4">
  <div className="flex gap-3">{/* Cards */}</div>
</ScrollArea>`,
            render: () => <Horizontal />,
        },
        {
            title: "Capped scrolling",
            description: "Use max-h-* for grow-then-scroll: short content shows no scrollbar and leaves none of the empty space below that a fixed height would.",
            code: `<ScrollArea className="max-h-40 w-56 border border-border p-4">
  {/* Scrolls only past 40; below that the container is as tall as its content */}
</ScrollArea>`,
            render: () => <Capped />,
        },
        {
            title: "Bi-directional scrolling",
            description: "orientation=both, horizontal and vertical scroll bars appear at the same time and corner is added in the lower right corner.",
            code: `<ScrollArea orientation="both" className="h-48 w-72 border border-border p-4">
  {/* wide and tall content */}
</ScrollArea>`,
            render: () => <Both />,
        },
    ],
    controls: [{ prop: "orientation", type: "select", options: ["vertical", "horizontal", "both"], defaultValue: "vertical" }],
    states: [
        { name: "vertical", render: () => <Vertical /> },
        { name: "horizontal", render: () => <Horizontal /> },
        { name: "both", render: () => <Both /> },
    ],
    renderWithProps: (p) => p.orientation === "horizontal" ? <Horizontal /> : p.orientation === "both" ? <Both /> : <Vertical />,
    toCode: (p) => `<ScrollArea${p.orientation && p.orientation !== "vertical" ? ` orientation="${p.orientation}"` : ""} className="h-48 w-72">
  {/* Content */}
</ScrollArea>`,
};
