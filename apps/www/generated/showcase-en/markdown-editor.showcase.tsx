"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { MarkdownEditor } from "../../../../packages/ui/src/markdown-editor/markdown-editor";
import type { MarkdownEditorMode } from "../../../../packages/ui/src/markdown-editor/markdown-editor.types";
import { Field } from "../../../../packages/ui/src/field";
const SAMPLE = "# Order remarks\n\nThis is a **key** explanation, including:\n\n- List item one\n- List item two\n\n> Quote block\n\n`Inline code`";
function ControlledDemo() {
    const [md, setMd] = useState("# Real-time echo\n\nThe current markdown is displayed below");
    return (<div className="w-[32rem] space-y-2">
      <MarkdownEditor value={md} onChange={setMd}/>
      <pre className="max-h-32 overflow-auto rounded bg-surface-hover p-2 text-xs text-muted-foreground">
        {md}
      </pre>
    </div>);
}
export const markdownEditorShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Uncontrolled writing method, use defaultValue to fill in the initial markdown, with its own toolbar.",
            code: `<MarkdownEditor defaultValue="# Title\\n\\nText Paragraph" className="w-[32rem]" />`,
            render: () => <MarkdownEditor defaultValue={SAMPLE} className="w-[32rem]"/>,
        },
        {
            title: "Placeholder + line height",
            description: "placeholder prompts empty state, minRows controls the minimum height of the content area.",
            code: `<MarkdownEditor placeholder="Write something..." minRows={3} className="w-[32rem]" />`,
            render: () => (<MarkdownEditor placeholder="Write something…" minRows={3} className="w-[32rem]"/>),
        },
        {
            title: "Edit modes & fullscreen",
            description: "Supports wysiwyg / split (live preview) / source modes; allowModeSwitch shows the mode switcher and allowFullscreen enables fullscreen editing.",
            code: `<MarkdownEditor
  defaultValue={sample}
  defaultMode="split"
  allowModeSwitch
  allowFullscreen
  className="w-[36rem] max-w-full"
/>`,
            render: () => (<MarkdownEditor defaultValue={SAMPLE} defaultMode="split" allowModeSwitch allowFullscreen className="w-[36rem] max-w-full"/>),
        },
        {
            title: "Image upload",
            description: "Passing onUploadImage adds an image button to the toolbar and supports pasting or dropping local images to auto-upload and insert Markdown syntax.",
            code: `<MarkdownEditor
  placeholder="Click the toolbar image button, or paste/drop a local image"
  onUploadImage={async (file) => ({ url: URL.createObjectURL(file) })}
  className="w-[32rem]"
/>`,
            render: () => (<MarkdownEditor placeholder="Click the toolbar image button, or paste/drop a local image" onUploadImage={async (file) => ({ url: URL.createObjectURL(file) })} className="w-[32rem]"/>),
        },
        {
            title: "Inside a Field",
            description: "Works with Field, invalid triggers the danger shell, and name bridges the native form.",
            code: `<Field label="Order details (required)" error="Details cannot be empty" className="w-[32rem]">
  <MarkdownEditor name="detail" invalid placeholder="Required" />
</Field>`,
            render: () => (<Field label="Order details (required)" error="Details are required" className="w-[32rem]">
          <MarkdownEditor name="detail" invalid placeholder="Required"/>
        </Field>),
        },
        {
            title: "Disabled",
            description: "disabled Hide the toolbar and lock editing, and reduce the overall transparency.",
            code: `<MarkdownEditor disabled defaultValue="# Read-only content" className="w-[32rem]" />`,
            render: () => <MarkdownEditor disabled defaultValue={SAMPLE} className="w-[32rem]"/>,
        },
    ],
    controls: [
        {
            prop: "mode",
            type: "select",
            options: ["wysiwyg", "split", "source"],
            defaultValue: "wysiwyg",
            label: "Edit mode",
        },
        { prop: "allowModeSwitch", type: "boolean", defaultValue: false, label: "Mode switcher" },
        { prop: "allowFullscreen", type: "boolean", defaultValue: false, label: "Fullscreen toggle" },
        { prop: "placeholder", type: "text", defaultValue: "Enter markdown...", label: "Placeholder" },
        { prop: "minRows", type: "number", defaultValue: 6, label: "Minimum number of lines" },
        { prop: "invalid", type: "boolean", defaultValue: false, label: "invalid" },
        { prop: "disabled", type: "boolean", defaultValue: false, label: "disabled" },
    ],
    states: [
        {
            name: "default",
            render: () => <MarkdownEditor defaultValue={SAMPLE} className="w-[32rem]"/>,
        },
        {
            name: "split + fullscreen",
            render: () => (<MarkdownEditor defaultValue={SAMPLE} defaultMode="split" allowModeSwitch allowFullscreen className="w-[36rem] max-w-full"/>),
        },
        {
            name: "inField",
            render: () => (<Field label="Order details (required)" error="Details are required" className="w-[32rem]">
          <MarkdownEditor name="detail" invalid placeholder="Required"/>
        </Field>),
        },
        {
            name: "controlled",
            render: () => <ControlledDemo />,
        },
        {
            name: "disabled",
            render: () => <MarkdownEditor disabled defaultValue={SAMPLE} className="w-[32rem]"/>,
        },
    ],
    renderWithProps: (p) => (<MarkdownEditor mode={(p.mode as MarkdownEditorMode) ?? "wysiwyg"} allowModeSwitch={p.allowModeSwitch as boolean} allowFullscreen={p.allowFullscreen as boolean} placeholder={p.placeholder as string} minRows={p.minRows as number} invalid={p.invalid as boolean} disabled={p.disabled as boolean} defaultValue={SAMPLE} className="w-[32rem]"/>),
    toCode: (p) => `<MarkdownEditor${p.mode && p.mode !== "wysiwyg" ? ` mode="${p.mode}"` : ""}${p.allowModeSwitch ? " allowModeSwitch" : ""}${p.allowFullscreen ? " allowFullscreen" : ""}${p.invalid ? " invalid" : ""}${p.disabled ? " disabled" : ""} placeholder="${p.placeholder}" minRows={${p.minRows}} />`,
};
