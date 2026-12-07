---
slug: markdown-editor
name: MarkdownEditor
category: forms
group: advanced
tags: []
exports: [MarkdownEditor]
status: enriched
---

# MarkdownEditor

> Edits Markdown through a WYSIWYG TipTap surface with Markdown input and output. · forms/advanced

## When to use

Use MarkdownEditor to edit long-form content such as order notes, articles, or formatted descriptions while storing the result as a Markdown string. Set `name` to bridge the value into a native form or [Field](../field/field.md). Use Input for short plain text, or [Mentions](../mentions/mentions.md) when the only advanced requirement is @-mentions.

## Import
```ts
import { MarkdownEditor } from "@hulianui/ui"
```

## Props

| Name | Type | Default | Description |
|------|------|------|------|
| value | `string` | - | Controlled markdown string |
| defaultValue | `string` | - | Initial value when uncontrolled. |
| name | `string` | - | Name of the hidden input used to bridge native forms and Field. |
| placeholder | `string` | - | Placeholder shown when the editor is empty. |
| invalid | `boolean` | `false` | Applies the danger style; an enclosing Field may also drive this through `data-invalid`. |
| disabled | `boolean` | `false` | Disables editing. |
| minRows | `number` | `6` | Content area minimum height (rows) |
| mode | `"wysiwyg" \| "split" \| "source"` | - | Controlled editor view mode: WYSIWYG, split live preview, or raw source. |
| defaultMode | `"wysiwyg" \| "split" \| "source"` | `"wysiwyg"` | Initial editor view mode when uncontrolled. |
| allowModeSwitch | `boolean` | `true` when mode props are provided | Shows mode-switch toolbar buttons (WYSIWYG / Split / Source). |
| allowFullscreen | `boolean` | `false` | Shows a fullscreen toggle button in the toolbar (`Escape` exits). |
| className | `string` | - | Additional class name for the editor shell. |
| aria-label | `string` | ConfigProvider locale | Accessible name for the editor. An explicit value takes precedence over the locale. |

## Events

| Event | Type | Description |
|-------|------|-------------|
| onChange | `(markdown: string) => void` | Content change callback, parameter is markdown string |
| onModeChange | `(mode: MarkdownEditorMode) => void` | Fired when switching between `wysiwyg`, `split`, and `source` modes. |
| onUploadImage | `(file: File) => Promise<{ url: string }>` | Image upload handler (same signature as `RichTextEditor`); enables toolbar upload, paste, and drag-and-drop image upload. |

## Localization

The editor and formatting-toolbar accessible names, every formatting action,
and the link URL prompt follow the nearest `ConfigProvider locale`. An explicit
`aria-label` takes precedence. A legacy custom locale without
`components.markdownEditor` keeps the original Chinese compatibility labels.

## Example
```tsx
// Controlled
const [md, setMd] = useState("# Title");
<MarkdownEditor value={md} onChange={setMd} />

// Field bridge: the hidden input carries form values and validation state
<Field label="Order details (required)" error="Details cannot be empty" className="w-[32rem]">
  <MarkdownEditor name="detail" invalid placeholder="Required" />
</Field>
```

## Usage guidelines

- Values enter and leave as Markdown strings, not TipTap document JSON. Do not pass TipTap's internal rich-text structure as `value`.
- Inside [Field](../field/field.md), either pass `invalid` directly or let the enclosing Field drive `data-invalid`; setting both is unnecessary.

## Related
[SecretField](../secret-field/secret-field.md) · [Combobox](../combobox/combobox.md) · [Listbox](../listbox/listbox.md) · [Mentions](../mentions/mentions.md) · [InputOTP](../input-otp/input-otp.md) · [Rating](../rating/rating.md)
