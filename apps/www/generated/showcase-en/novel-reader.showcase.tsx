"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { NovelReader } from "../../../../packages/ui/src/novel-reader/novel-reader";
import type { NovelFontSize, NovelLineHeight, NovelMeasure, NovelPaper, NovelTurn, } from "../../../../packages/ui/src/novel-reader/novel-reader.types";
const chapters = [
    {
        id: "c1",
        title: "Night crossing",
        content: [
            "The river grew dark. Shen Wan hung the lantern on the mast as a breeze drifted upstream, carrying the faint scent of damp reeds.",
            "The last ferry had not yet departed; two travelers waiting on the stone steps by the pier quietly counted the distant channel beacons.",
            "She untied the mooring rope and pushed off gently with a wooden oar, and the boat glided into the quiet dark current. The lantern light stretched into a thin, warm line across the water.",
        ].join("\n\n"),
    },
    {
        id: "c2",
        title: "The way back",
        content: [
            "The return trip felt lighter. She relit the flame, reefed half the sail with the wind, and let the boat ease along the shallow shoals of the north bank.",
            "Most lights in the distant town had gone out, leaving only the old lamp beneath the teahouse eaves still glowing, as if keeping a door open for those returning late.",
        ].join("\n\n"),
    },
];
function Demo({ turn = "scroll", paper = "default", fontSize = "md", lineHeight = "relaxed", measure = "normal", defaultChromeOpen = false, withSlots = false, persistKey, }: {
    turn?: NovelTurn;
    paper?: NovelPaper;
    fontSize?: NovelFontSize;
    lineHeight?: NovelLineHeight;
    measure?: NovelMeasure;
    defaultChromeOpen?: boolean;
    withSlots?: boolean;
    persistKey?: string;
}) {
    return (<NovelReader className="h-[28rem] w-full max-w-3xl overflow-hidden rounded-[var(--radius)] border border-border" title="The Ferry Light" author="Shen Wan" chapters={chapters} turn={turn} paper={paper} fontSize={fontSize} lineHeight={lineHeight} measure={measure} defaultChromeOpen={defaultChromeOpen} persistKey={persistKey} leading={withSlots ? (<button type="button" className="rounded px-2 py-1 text-xs text-muted-foreground hover:bg-surface-hover hover:text-foreground">
            ← Back to Bookshelf
          </button>) : undefined} trailing={withSlots ? (<button type="button" className="rounded px-2 py-1 text-xs text-muted-foreground hover:bg-surface-hover hover:text-foreground">
            Add to Favorites
          </button>) : undefined}/>);
}
export const novelReaderShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic Usage (Immersive Reading + Local Progress)",
            description: "Menus are collapsed by default so content opens immediately; pass persistKey to automatically save reading progress by (chapterId, charOffset). Tap the center of the page to open the table of contents and reading settings.",
            code: `<NovelReader
  className="h-[28rem]"
  title="The Ferry Light"
  author="Shen Wan"
  chapters={chapters}
  persistKey="ferry-light"
/>`,
            render: () => <Demo persistKey="hulian-showcase-novel-basic"/>,
        },
        {
            title: "Slide Page Turn \u00B7 Eye-Care Paper Tones & Typography Presets",
            description: "Use turn to switch between scroll, slide, and curl page modes, paper for five paper tones, and fontSize / lineHeight / measure to control body typography.",
            code: `<NovelReader
  className="h-[28rem]"
  title="The Ferry Light"
  author="Shen Wan"
  chapters={chapters}
  turn="cover"
  paper="eye"
  fontSize="lg"
  lineHeight="loose"
  measure="narrow"
/>`,
            render: () => (<Demo turn="cover" paper="eye" fontSize="lg" lineHeight="loose" measure="narrow"/>),
        },
        {
            title: "Initially Expanded Menu & Header Slots",
            description: "defaultChromeOpen={true} expands the top and bottom bars on initial load; leading and trailing place back, bookshelf, or favorite actions on either side of the top bar.",
            code: `<NovelReader
  className="h-[28rem]"
  title="The Ferry Light"
  author="Shen Wan"
  chapters={chapters}
  defaultChromeOpen
  leading={<button type="button">\u2190 Back to Bookshelf</button>}
  trailing={<button type="button">Add to Favorites</button>}
/>`,
            render: () => <Demo defaultChromeOpen withSlots/>,
        },
    ],
    controls: [
        {
            prop: "turn",
            type: "select",
            options: ["scroll", "cover", "simulation"],
            defaultValue: "scroll",
            label: "Page Turn",
        },
        {
            prop: "paper",
            type: "select",
            options: ["default", "day", "eye", "night", "oled"],
            defaultValue: "default",
            label: "Paper Tone",
        },
        {
            prop: "fontSize",
            type: "select",
            options: ["sm", "md", "lg", "xl"],
            defaultValue: "md",
            label: "Font size",
        },
        {
            prop: "lineHeight",
            type: "select",
            options: ["snug", "normal", "relaxed", "loose"],
            defaultValue: "relaxed",
            label: "Line Height",
        },
        {
            prop: "measure",
            type: "select",
            options: ["narrow", "normal", "wide"],
            defaultValue: "normal",
            label: "Line Width",
        },
        {
            prop: "defaultChromeOpen",
            type: "boolean",
            defaultValue: false,
            label: "Open Menu by Default",
        },
    ],
    states: [
        { name: "Continuous Scroll (Default Paper)", render: () => <Demo /> },
        {
            name: "Slide Turn \u00B7 Eye-Care Paper",
            render: () => <Demo turn="cover" paper="eye" fontSize="lg"/>,
        },
        {
            name: "Default Open Top / Bottom Bars + Slots",
            render: () => <Demo defaultChromeOpen withSlots/>,
        },
    ],
    renderWithProps: (p) => {
        const defaultChromeOpen = Boolean(p.defaultChromeOpen);
        return (<Demo key={String(defaultChromeOpen)} turn={(p.turn as NovelTurn) ?? "scroll"} paper={(p.paper as NovelPaper) ?? "default"} fontSize={(p.fontSize as NovelFontSize) ?? "md"} lineHeight={(p.lineHeight as NovelLineHeight) ?? "relaxed"} measure={(p.measure as NovelMeasure) ?? "normal"} defaultChromeOpen={defaultChromeOpen}/>);
    },
    toCode: (p) => {
        const turn = (p.turn as string) ?? "scroll";
        const paper = (p.paper as string) ?? "default";
        const fontSize = (p.fontSize as string) ?? "md";
        const lineHeight = (p.lineHeight as string) ?? "relaxed";
        const measure = (p.measure as string) ?? "normal";
        const defaultChromeOpen = Boolean(p.defaultChromeOpen);
        const lines = [
            "<NovelReader",
            "  className=\"h-[28rem]\"",
            "  title=\"The Ferry Light\"",
            "  author=\"Shen Wan\"",
            "  chapters={chapters}",
        ];
        if (turn !== "scroll")
            lines.push(`  turn="${turn}"`);
        if (paper !== "default")
            lines.push(`  paper="${paper}"`);
        if (fontSize !== "md")
            lines.push(`  fontSize="${fontSize}"`);
        if (lineHeight !== "relaxed")
            lines.push(`  lineHeight="${lineHeight}"`);
        if (measure !== "normal")
            lines.push(`  measure="${measure}"`);
        if (defaultChromeOpen)
            lines.push("  defaultChromeOpen");
        lines.push("/>");
        return lines.join("\n");
    },
};
