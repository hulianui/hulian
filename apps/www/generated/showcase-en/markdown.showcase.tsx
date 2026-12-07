import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import type { ProseSize } from "../../../../packages/ui/src/prose/prose.types";
import { Markdown } from "../../../../packages/ui/src/markdown/markdown";
const CODE_BLOCK_OPTIONS = { lineNumbers: true, maxLines: 5 };
const HEADING_IDS_SAMPLE = `## Installation

### One-line setup

## Core rules`;
const CUSTOM_FENCE_SAMPLE = `Below is a custom fenced block:

\`\`\`callout
When renderCodeBlock returns a non-empty node, it takes over rendering; returning null falls back to the default CodeBlock.
\`\`\``;
const SAMPLE = `## Quick sort

Here is a concise implementation:

\`\`\`js
function quickSort(arr) {
  if (arr.length <= 1) return arr;
  const [pivot, ...rest] = arr;
  return [
    ...quickSort(rest.filter((x) => x < pivot)),
    pivot,
    ...quickSort(rest.filter((x) => x >= pivot)),
  ];
}
\`\`\`

Average complexity **O(n log n)**, worst O(n\u00B2). Key points:

- Randomly select *pivot* to avoid the worst case scenario
- Inline \`code\` and [external link](https://developer.mozilla.org) render normally

> Reference blocks are also supported, and the overall typesetting is Prose semantics token.`;
const TABLE_SAMPLE = `## Component comparison

| Component | Purpose | Editable |
| --- | --- | --- |
| Markdown | Read-only rendering | No |
| MarkdownEditor | Rich text editing | Yes |

Inline \`code\` and **bold** render normally outside the table.`;
export const markdownShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Pass in the Markdown source text as children, zero-dependency read-only rendering, and typesetting Prose semantics token.",
            code: `<Markdown>{\`## Quick sort

Average complexity **O(n log n)**, key points:

- Randomly select *pivot* to avoid the worst case scenario
- Inline \\\`code\\\` and [external link](https://mdn.io) render normally

> Quote blocks are also supported. \`}</Markdown>`,
            render: () => (<div className="max-w-2xl">
          <Markdown>{SAMPLE}</Markdown>
        </div>),
        },
        {
            title: "Form",
            description: "Supports the GFM style table, which is rendered as a stroke container + shallow bottom table header + row zebra pattern.",
            code: `<Markdown>{\`## Component comparison

| Component | Purpose | Editable |
| --- | --- | --- |
| Markdown | Read-only rendering | No |
| MarkdownEditor | Rich text editing | Yes |
\`}</Markdown>`,
            render: () => (<div className="max-w-2xl">
          <Markdown>{TABLE_SAMPLE}</Markdown>
        </div>),
        },
        {
            title: "Compact size",
            description: "size=\"sm\" is passed to the internal Prose, reducing the typography baseline to text-sm.",
            code: `<Markdown size="sm">{markdownSource}</Markdown>`,
            render: () => (<div className="max-w-2xl">
          <Markdown size="sm">{SAMPLE}</Markdown>
        </div>),
        },
        {
            title: "Inherit parent typography",
            description: "inheritTypography makes font size and line height follow the outer container (e.g. reader presets), disabling size.",
            code: `<div className="text-lg leading-9">
  <Markdown inheritTypography>{"Outer container controls font size and line height; **bold** and \`code\` inherit them."}</Markdown>
</div>`,
            render: () => (<div className="max-w-2xl text-lg leading-9">
          <Markdown inheritTypography>{"Outer container controls font size and line height; **bold** and `code` inherit them."}</Markdown>
        </div>),
        },
        {
            title: "Heading anchor ID",
            description: "headingIds generates an anchor id for each heading (pass a string to add a namespace prefix), pairing with extractHeadings to build a table of contents.",
            code: `<Markdown headingIds="doc-">{source}</Markdown>`,
            render: () => (<div className="max-w-2xl">
          <Markdown headingIds="doc-">{HEADING_IDS_SAMPLE}</Markdown>
        </div>),
        },
        {
            title: "Code block options",
            description: "codeBlock forwards options to the inner CodeBlock (e.g. line numbers, max-line collapse); hoist to a module-level constant to preserve memo.",
            code: `const CODE_BLOCK_OPTIONS = { lineNumbers: true, maxLines: 5 };

<Markdown codeBlock={CODE_BLOCK_OPTIONS}>{markdownSource}</Markdown>`,
            render: () => (<div className="max-w-2xl">
          <Markdown codeBlock={CODE_BLOCK_OPTIONS}>{SAMPLE}</Markdown>
        </div>),
        },
        {
            title: "Custom fenced code rendering",
            description: "renderCodeBlock intercepts fenced code blocks for specified languages; returning null/undefined falls back to the default CodeBlock.",
            code: `<Markdown
  renderCodeBlock={({ lang, code }) =>
    lang === "callout" ? (
      <div className="rounded-lg border border-primary/30 bg-primary-subtle px-3.5 py-2.5 text-sm">
        {code}
      </div>
    ) : null
  }
>
  {source}
</Markdown>`,
            render: () => (<div className="max-w-2xl">
          <Markdown renderCodeBlock={({ lang, code }) => lang === "callout" ? (<div className="rounded-lg border border-primary/30 bg-primary-subtle px-3.5 py-2.5 text-sm text-foreground">
                  {code}
                </div>) : null}>
            {CUSTOM_FENCE_SAMPLE}
          </Markdown>
        </div>),
        },
    ],
    controls: [
        {
            prop: "size",
            type: "select",
            options: ["base", "sm", "inherit"],
            defaultValue: "base",
            label: "Layout size",
        },
    ],
    states: [
        {
            name: "Full rich text (title/block/list/inline/quote)",
            render: () => (<div className="max-w-2xl">
          <Markdown>{SAMPLE}</Markdown>
        </div>),
        },
    ],
    renderWithProps: (p) => (<div className="max-w-2xl">
      <Markdown size={(p.size as ProseSize) ?? "base"}>{SAMPLE}</Markdown>
    </div>),
    toCode: (p) => [
        `<Markdown size="${(p.size as string) ?? "base"}">{\``,
        `## Title`,
        ``,
        `Text **bold** and \\\`code\\\``,
        `\`}</Markdown>`,
    ].join("\n"),
};
