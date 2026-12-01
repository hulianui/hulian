---
slug: segmented
name: Segmented
category: forms
group: basic
tags: []
exports: [Segmented]
status: enriched
---

# Segmented

> Selects one option from a compact segmented control with a moving indicator. · forms/basic

## When to use

Use Segmented for two to five mutually exclusive horizontal choices, such as Day/Week/Month, Grid/List/Map, or Monthly/Annual. An indicator highlights the active item, and the selected value is a single string. Use [Radio](../radio/radio.md) for vertically arranged form choices, Tabs for switching page-level panels, or [Select](../select/select.md) for a larger collapsed set.

## Import
```ts
import { Segmented } from "@hulianui/ui"
```

## Props

`Segmented`

| Name | Type | Default | Description |
|------|------|------|------|
| items * | `SegmentedItem[]` | - | Definitions for the available segments. |
| value | `string` | - | Selected value in controlled mode. |
| defaultValue | `string` | First non-disabled segment | Initial selected value in uncontrolled mode. |
| disabled | `boolean` | `false` | Whether to disable the entire control. |
| size | `"sm"\|"md"` | `"md"` | Visual size. |
| shape | `"rounded"\|"pill"` | `"rounded"` | `rounded` matches the control radius; `pill` makes the track, slider, and segments fully rounded (navbars, marketing pages). |
| tone | `"brand"\|"success"\|"warning"\|"danger"\|"neutral"` | `"brand"` | Semantic colour of the selected segment. Tints the active label under `indicator="text"` or the leading 6px dot under `indicator="dot"`; the slider stays a white pill. The default is `brand`, matching `TabsList` in [Tabs](../tabs/tabs.md). Pass `neutral` for the earlier neutral selected state (`text-foreground`). |
| indicator | `"text"\|"dot"` | `"text"` | Active indicator mode shared with [Tabs](../tabs/tabs.md) (#434). `text` tints the active label; `dot` keeps the active label high-contrast (`text-foreground font-semibold`) with a leading 6px `tone` dot and dims inactive labels to `text-muted-foreground`. |
| equalWidth | `boolean` | `true` | Whether segments share equal width via grid tracks. Set `false` for content-sized segments (`inline-flex`), useful when short and long labels sit inline next to a search input (#434). |
| className | `string` | - | Additional class name for the root element. |
| aria-label | `string` | - | Accessible label for the control when no visible title is present. |

`SegmentedItem`

| Name | Type | Default | Description |
|------|------|------|------|
| value * | `string` | - | Unique value that identifies the segment and its selected state. |
| ariaLabel | `string` | - | Accessible label for non-text content such as an icon or logo; otherwise screen readers fall back to `value`. |
| disabled | `boolean` | `false` | Whether to disable this segment. |
| render | `ReactElement` | - | Renders this segment as a custom element (usually `<a href>` or a framework router link), with `label` as its content. If any segment sets it, the group is treated as a set of links: `role="group"`, the selected segment gets `aria-current="page"`, and arrow-key roving is off. The element's own `onClick` still fires. |

## Events

`Segmented`

| Event | Type | Description |
|------|------|------|
| onValueChange | `(value: string) => void` | Called with the newly selected value; selection is mutually exclusive. |

## Slots

`SegmentedItem`

| Slot | Type | Description |
|------|------|------|
| label * | `ReactNode` | Segment content, such as text or an icon. |

## Example
```tsx
<Segmented
  items={[
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
  ]}
  defaultValue="week"
  aria-label="Period"
/>
```

Icon-only segments, each with its own `ariaLabel`:
```tsx
<Segmented
  items={[
    { value: "grid", ariaLabel: "Grid view", label: <LayoutGrid className="size-4" /> },
    { value: "list", ariaLabel: "List view", label: <List className="size-4" /> },
  ]}
  defaultValue="grid"
  aria-label="View"
/>
```

Link segments (switching language or version, where the selected item is the current page), pill-shaped:
```tsx
<Segmented
  shape="pill"
  size="sm"
  value="en"
  aria-label="Language"
  items={[
    { value: "zh", label: "ZH", render: <a href="/zh" hrefLang="zh" /> },
    { value: "en", label: "EN", render: <a href="/en" hrefLang="en" /> },
  ]}
/>
```

## Usage guidelines

- **When space runs out, segments shrink and truncate; they never disappear.** Each segment is `min-w-0 flex-1 truncate`, so every option stays visible and clickable at any width. Before 0.27.0 the missing `min-w-0` combined with `whitespace-nowrap` made segments incompressible, the root grew to the sum of all segment labels, and the overflow was clipped by the parent, leaving **options that exist but cannot be reached** (#114).
- Compressible is not the same as usable: four CJK segments in 150px are all ellipsis. In narrow containers use [Select](../select/select.md), or degrade by container width the way [InspectorPanel](../inspector-panel/inspector-panel.md) does.

- When `label` is an icon, logo, or other non-text node, provide `ariaLabel`; otherwise screen readers fall back to the raw `value`.
- Controlled usage requires `value` and `onValueChange`. For uncontrolled state, provide only `defaultValue`.
- Segmented is single-select only. Use [ToggleGroup](../toggle/toggle.md) when several items may remain active.
- Only the selected segment uses `font-medium`; the others use the regular weight (up to 0.74.1 every segment was `font-medium`).

## Related
[Input](../input/input.md) · [Textarea](../textarea/textarea.md) · [Select](../select/select.md) · [Checkbox](../checkbox/checkbox.md) · [CheckboxGroup](../checkbox-group/checkbox-group.md) · [Radio](../radio/radio.md)
