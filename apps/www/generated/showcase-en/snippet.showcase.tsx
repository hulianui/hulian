"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { BorderBeam } from "../../../../packages/ui/src/border-beam";
import { Snippet, SnippetGroup } from "../../../../packages/ui/src/snippet/snippet";
function PlainCompactDemo() {
    const [lastCopied, setLastCopied] = useState<string | null>(null);
    return (<div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>Order ID</span>
        <Snippet variant="plain" size="sm" onCopy={(v) => setLastCopied(v)}>
          ORD-20261202-001
        </Snippet>
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>OpenID</span>
        <Snippet variant="plain" size="sm" onCopy={(v) => setLastCopied(v)}>
          o6_bmjrPTlm6_2sgVt7hMZOPfL2M
        </Snippet>
      </div>
      {lastCopied && (<span className="text-xs text-primary">onCopy triggered: {lastCopied}</span>)}
    </div>);
}
export const snippetShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Single-line copyable command, with $ prompt and copy button on the right by default.",
            code: `<Snippet>pnpm add @hulianui/ui</Snippet>`,
            render: () => <Snippet>pnpm add @hulianui/ui</Snippet>,
        },
        {
            title: "No prompt (code snippet)",
            description: "symbol={null} removes the prompt and colors according to JS rules, suitable for pasting code snippets.",
            code: `<Snippet symbol={null}>const theme = useTheme()</Snippet>`,
            render: () => <Snippet symbol={null}>const theme = useTheme()</Snippet>,
        },
        {
            title: "Custom copy text",
            description: "text Specifies the actual copy content, which can be different from the display text.",
            code: `<Snippet text="pnpm --filter @hulianui/ui build">
  pnpm --filter ... build
</Snippet>`,
            render: () => (<Snippet text="pnpm --filter @hulianui/ui build">pnpm --filter ... build</Snippet>),
        },
        {
            title: "Compact Inline Field (plain + sm + onCopy)",
            description: "variant=\"plain\" removes borders, background, and the default prompt; pair with size=\"sm\" and onCopy for inline copyable fields like order ID or OpenID in table cells and Descriptions.",
            code: `<Snippet
  variant="plain"
  size="sm"
  onCopy={(v) => console.log("copied:", v)}
>
  ORD-20261202-001
</Snippet>`,
            render: () => <PlainCompactDemo />,
        },
        {
            title: "A set of getting-started steps (SnippetGroup)",
            description: "SnippetGroup stacks several commands in one card and draws the frame and separators; muted marks a secondary row; overlay holds a decorative layer such as BorderBeam.",
            code: `<SnippetGroup overlay={<BorderBeam size={120} duration={9} />}>
  <Snippet>pnpm add @hulianui/ui @hulianui/tokens</Snippet>
  <Snippet>npx @hulianui/mcp init-agent</Snippet>
  <Snippet symbol={null} highlight={false} muted>https://hulian.dev/start</Snippet>
</SnippetGroup>`,
            render: () => (<SnippetGroup overlay={<BorderBeam size={120} duration={9}/>} className="w-full max-w-md">
          <Snippet>pnpm add @hulianui/ui @hulianui/tokens</Snippet>
          <Snippet>npx @hulianui/mcp init-agent</Snippet>
          <Snippet symbol={null} highlight={false} muted>
            https://hulian.dev/start
          </Snippet>
        </SnippetGroup>),
        },
    ],
    controls: [
        {
            prop: "variant",
            type: "select",
            options: ["outline", "plain"],
            defaultValue: "outline",
            label: "Variants",
        },
        {
            prop: "size",
            type: "select",
            options: ["md", "sm"],
            defaultValue: "md",
            label: "Size",
        },
        { prop: "muted", type: "boolean", defaultValue: false, label: "Secondary Style" },
    ],
    states: [
        { name: "command", render: () => <Snippet>pnpm add @hulianui/ui</Snippet> },
        { name: "no-symbol", render: () => <Snippet symbol={null}>const theme = useTheme()</Snippet> },
        {
            name: "plain-sm",
            render: () => (<Snippet variant="plain" size="sm">
          ORD-20261202-001
        </Snippet>),
        },
        { name: "long", render: () => <Snippet>pnpm --filter @hulianui/ui build</Snippet> },
    ],
    renderWithProps: (p) => (<Snippet variant={p.variant === "plain" ? "plain" : "outline"} size={p.size === "sm" ? "sm" : "md"} muted={p.muted === true}>
      {p.variant === "plain" ? "ORD-20261202-001" : "pnpm add @hulianui/ui"}
    </Snippet>),
    toCode: (p) => {
        const attrs = [
            p.variant === "plain" ? "variant=\"plain\"" : "",
            p.size === "sm" ? "size=\"sm\"" : "",
            p.muted === true ? "muted" : "",
        ]
            .filter(Boolean)
            .join(" ");
        const text = p.variant === "plain" ? "ORD-20261202-001" : "pnpm add @hulianui/ui";
        return `<Snippet${attrs ? ` ${attrs}` : ""}>${text}</Snippet>`;
    },
};
