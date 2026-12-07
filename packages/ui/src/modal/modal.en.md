---
slug: modal
name: Modal
category: feedback
group: overlay
tags: []
exports: [modal, ModalProvider, hulianModalManager]
status: enriched
---

# Modal

> Opens imperative confirm, information, success, warning, or error dialogs through a shared API. · feedback/overlay

## When to use

Use Modal to display a confirmation or status message from application logic with one function call, such as confirming deletion or reporting an operation result. Use declarative [Dialog](../dialog/dialog.md) for complex custom content and forms, or [AlertDialog](../alert-dialog/alert-dialog.md) for a destructive decision that cannot be dismissed lightly.

## Import
```ts
import { modal, ModalProvider, hulianModalManager } from "@hulianui/ui"
```

## API / Options

Call `modal.confirm(opts)`, `modal.info`, `modal.success`, `modal.error`, or `modal.warning` to receive a `ModalInstance`, or `modal.prompt(opts)` to open a single-field input dialog returning `Promise<string | null>` (`null` on cancel, entered string on confirm). Mount `ModalProvider` once at the application root, following the Toast pattern.

`ModalOptions` Props:

| Name | Type | Default | Description |
|------|------|------|------|
| `type` | `"confirm" \| "info" \| "success" \| "error" \| "warning"` | - | Tone, normally implied by the imperative method. **It does not reach the confirm button**; it only changes the leading icon and the icon color. |
| `danger` | `boolean` | `false` | Destructive action: the confirm button switches to `tone="danger"` and the leading icon turns `text-danger`. Same name and meaning as `danger` on [Popconfirm](../popconfirm/popconfirm.md). |

`ModalOptions` Events:

| Event | Type | Description |
|------|------|------|
| `onOk` | `() => void \| Promise<unknown>` | Confirm handler. A returned Promise puts the button in loading state, closes on resolve, and stays open on reject. |
| `onCancel` | `() => void` | Called on Cancel, Escape, or overlay dismissal. |

`ModalOptions` Slots:

| Slot | Type | Description |
|------|------|------|
| `title` | `ReactNode` | Bold primary title. |
| `content` | `ReactNode` | Body content. |
| `okText` | `ReactNode` | Confirm-button copy. Defaults to built-in Chinese `"\u786e\u5b9a"`, meaning “Confirm.” |
| `cancelText` | `ReactNode` | Cancel-button copy. Defaults to built-in Chinese `"\u53d6\u6d88"`, meaning “Cancel”; rendered only for confirm dialogs. |

`ModalInstance` provides `destroy()` to close immediately and `update(next)` to change an open dialog.

### ModalPromptOptions

| Name | Type | Default | Description |
|------|------|------|------|
| `title` | `ReactNode` | - | Bold primary title. |
| `description` | `ReactNode` | - | Explanatory text shown above the input (takes precedence over `content`). |
| `content` | `ReactNode` | - | Fallback body text when `description` is omitted. |
| `placeholder` | `string` | - | Input placeholder text. |
| `defaultValue` | `string` | `""` | Initial input value. |
| `multiline` | `boolean` | `false` | Renders a multi-line `Textarea` when `true`, otherwise a single-line `Input`. |
| `rows` | `number` | `3` | Initial row count when `multiline` is `true`. |
| `required` | `boolean` | `false` | Blocks empty or whitespace-only submission with an inline validation message. |
| `requiredMessage` | `string` | `"\u8bf7\u8f93\u5165\u5185\u5bb9"` | Validation message shown when `required` fails (defaults to built-in Chinese meaning "Please enter content"). |
| `maxLength` | `number` | - | Maximum character length; automatically enables character counting when set. |
| `validate` | `(value: string) => string \| undefined \| null` | - | Custom validator returning a non-empty error message on failure. |
| `okText` | `ReactNode` | `"\u786e\u5b9a"` | Confirm-button copy (defaults to built-in Chinese meaning "Confirm"). |
| `cancelText` | `ReactNode` | `"\u53d6\u6d88"` | Cancel-button copy (defaults to built-in Chinese meaning "Cancel"). |
| `danger` | `boolean` | `false` | Destructive styling for the confirm button and leading icon. |
| `onConfirm` | `(value: string) => void \| Promise<unknown>` | - | Confirm callback; returning a Promise puts the confirm button in loading state and keeps the dialog open on reject. |

## Example
```tsx
// Mount once in the root layout
<ModalProvider />

modal.confirm({
  title: "Delete this record?",
  content: "This action cannot be undone.",
  onOk: () => {},
});

// The confirm button loads until the request resolves
modal.confirm({
  title: "Submit order?",
  content: "Confirming starts the request.",
  onOk: () => fetch("/api/order", { method: "POST" }),
});

// Deletion: the confirm button turns red, clearly unlike Save or Continue
modal.confirm({
  title: "Delete this record?",
  content: "This cannot be undone.",
  danger: true,
  onOk: () => remove(id),
});
```

## Usage guidelines

- Mount exactly one `ModalProvider` at the application root. Imperative calls have nowhere to render without it.
- When `onOk` returns a Promise, only resolve closes automatically. Rejection keeps the dialog open for caller-owned error handling; do not also destroy it in the rejection path.
- **Destructive confirmations need `danger`; `type="error"` is not a substitute.** `type` only drives the leading icon and its color, so `modal.error({ title: "Delete?" })` produces a red icon next to a brand-colored confirm button that looks exactly like Save or Continue. A button that matches Save under the words "this cannot be undone" is a button people misclick.
- `danger` changes the icon **color** but not the icon **glyph**: `modal.confirm({ danger: true })` keeps the question mark, because the glyph says "this is a question" while the color says "the result is irreversible." Pass `type: "error"` as well when you also want the cross glyph.

## Related
[Dialog](../dialog/dialog.md) · [AlertDialog](../alert-dialog/alert-dialog.md) · [Drawer](../drawer/drawer.md) · [Popover](../popover/popover.md) · [Tooltip](../tooltip/tooltip.md) · [HoverCard](../hover-card/hover-card.md)
