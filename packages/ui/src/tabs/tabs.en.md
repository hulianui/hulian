---
slug: tabs
name: Tabs
category: navigation
group: inpage
tags: []
exports: [Tabs, TabsList, TabsTab, TabsPanel, tabsListVariants]
status: enriched
---

# Tabs

> Switches between labeled content panels with underline or solid indicators. · navigation/inpage

## When to use

Use Tabs to switch among peer content panels such as Account, Password, and Team within one region. Panels are mutually exclusive and have no hierarchy. Use [Breadcrumb](../breadcrumb/breadcrumb.md) to show a page's place in the site, [Anchor](../anchor/anchor.md) for a long-form table of contents that tracks reading progress, or [Stepper](../stepper/stepper.md) for an ordered workflow.

## Import
```ts
import { Tabs, TabsList, TabsTab, TabsPanel, tabsListVariants } from "@hulianui/ui"
```

## Props

`Tabs` forwards Base UI `Tabs.Root` props including `value`, `defaultValue`, `onValueChange`, and `orientation`, and is uncontrolled by default. Visual variants belong on `TabsList`.

### Tabs (root)
| Name | Type | Default | Description |
|------|------|------|------|
| value | `any` | - | Controlled active tab value. |
| defaultValue | `any` | - | Initially active tab when uncontrolled. |
| orientation | `"horizontal" \| "vertical"` | `"horizontal"` | Tab-list orientation. |
| autoPlay | `number` | - | Auto-advance interval in milliseconds. While nobody interacts, it moves to the next tab at this pace, and a progress bar along the bottom of the selected tab switches tabs when it fills. Pauses while hovered, while focus is inside, or when off screen; disabled when the system asks for reduced motion; stops for good once the visitor picks a tab. Auto-advance also calls `onValueChange` (`reason` is `"none"`, `trigger` is empty). Only for showcase tabs. |

### TabsList
| Name | Type | Default | Description |
|------|------|------|------|
| variant | `"underline" \| "solid" \| "pill" \| "card"` | `"underline"` | Underline slider, solid pill track, trackless floating `pill`, or `card` styling. `pill` removes the recessed track and floats a crisp `bg-surface` surface behind the active tab, fitting both horizontal switchers and vertical category sidebars (#434). With `card`, each tab is a card with a description and the selected card gets the accent's subtle background. |
| size | `"sm" \| "md"` | `"md"` | Size step, passed down to `TabsTab` so it never has to be repeated. `md` is page-level tab navigation; `sm` is for an inline switcher sitting on the same row as a heading or a search box. See Size. |
| tone | `"brand" \| "success" \| "warning" \| "danger" \| "neutral"` | `"brand"` | Semantic colour of the selected state, passed down to `TabsTab` so it never has to be repeated. See Semantic tone. |
| shape | `"rounded" \| "pill"` | `"rounded"` | Corner shape passed down to `TabsTab`. `pill` renders a fully rounded capsule (`rounded-full`) on the track, slider, and tabs; `variant="pill"` defaults to `rounded-xl` under `rounded` (#434). |
| indicator | `"text" \| "dot"` | `"text"` | Active indicator mode passed down to `TabsTab`. `text` tints the selected label with `tone`; `dot` keeps the selected label high-contrast (`text-foreground font-semibold`) and places a 6px `tone`-coloured dot before the label (#434). |
| className | `string` | - | Additional class name. |

`TabsTab` accepts required `value`, plus `disabled` and `className`; `TabsPanel` accepts `value`, `focusable` (`boolean`, default `false`; when `true`, the panel container itself enters the tab order with a focus ring, useful for read-only panels without focusable children), and `className`.

## Events

### Tabs (root)
| Event | Type | Description |
|------|------|------|
| onValueChange | `(value) => void` | Called when the active value changes; forwarded to Base UI `Tabs.Root`. |

## Example
```tsx
<Tabs defaultValue="account" className="w-80">
  <TabsList variant="underline">
    <TabsTab value="account">Account</TabsTab>
    <TabsTab value="password">Password</TabsTab>
    <TabsTab value="team" disabled>Team</TabsTab>
  </TabsList>
  <TabsPanel value="account">Manage your profile and preferences.</TabsPanel>
  <TabsPanel value="password">Change your sign-in password.</TabsPanel>
  <TabsPanel value="team">Invite members and assign roles.</TabsPanel>
</Tabs>
```

Showcase tabs: vertical cards with auto-advance (every 5 seconds, paused on hover, stops once the visitor picks one):
```tsx
const [tab, setTab] = useState("components");
<Tabs value={tab} onValueChange={setTab} orientation="vertical" autoPlay={5000}>
  <TabsList variant="card" aria-label="Product lines">
    <TabsTab value="components">
      <IconTile tone={tab === "components" ? "brand" : "neutral"} variant={tab === "components" ? "solid" : "soft"}>
        <Component />
      </IconTile>
      <span>
        <Text weight="semibold">Components</Text>
        <Text size="sm" tone="muted">Accessible, themeable building blocks</Text>
      </span>
    </TabsTab>
    …
  </TabsList>
  <TabsPanel value="components">…</TabsPanel>
</Tabs>
```

## Semantic tone

`tone` on `TabsList` describes **what being selected means**. Its values are a subset of the semantic tone SSOT (see `tone` on [Button](../button/button.md)): `brand`, `success`, `warning`, `danger`, and `neutral`. `current` is deliberately left out: that step means "set no colour, inherit from the container", and a tab bar does not sit inside a coloured container.

| Variant | Selected label | Slider |
|---|---|---|
| `solid` | Text colour of that tone | Pill keeps `bg-surface`, so a white pill carries semantic text |
| `underline` | Text colour of that tone | Underline follows the tone |

```tsx
<TabsList variant="solid" tone="brand">…</TabsList>
```

- **The default is `brand`.** The selected label takes the brand colour (a white pill with a brand-blue label on `solid`), and the `underline` indicator matches it. A neutral foreground is only one grey step away from the muted unselected labels, which makes the current tab hard to spot on a white pill.
- **Pass `tone="neutral"` for the earlier look.** The selected label is `text-foreground` and the indicator is `bg-primary`, byte for byte what they were before this prop existed.
- **Only the selected state is coloured.** Unselected tabs are unaffected and stay `text-muted-foreground`, moving to `text-foreground` on hover.
- **The solid pill does not follow `tone`.** Filling the pill with a semantic colour would drown out the semantics of the label itself. A soft semantic fill, matching `soft` on Button, is left for later.
- `Segmented` takes a `tone` with the same name and the same values, because it shares this visual language and its selected colour has to match.

## Size

`md` (the default) is sized for **page-level tab navigation**. A tab bar is often not navigation though, but a switcher on the same row as a heading and a search box, and that row is already 28-32px tall, which `md` does not fit into:

| | Track (solid) | Tab |
|---|---|---|
| `md`, text only | 40 | 32 |
| `md`, text plus a count `Tag` | 44 | 36 |
| `sm`, text only | **28** | **24** |
| `sm`, text plus `Tag size="sm"` | 32 | 28 |

```tsx
// Inline switcher on the same row as a heading
<div className="flex items-center gap-2">
  <span className="text-sm font-semibold">Reports by title group</span>
  <Tabs defaultValue="a">
    <TabsList variant="solid" size="sm">
      <TabsTab value="a">Title orders<Tag size="sm" className="ml-1.5">2</Tag></TabsTab>
      <TabsTab value="b">Paper orders<Tag size="sm" className="ml-1.5">7</Tag></TabsTab>
    </TabsList>
    <TabsPanel value="a">…</TabsPanel>
  </Tabs>
</div>
```

A count `Tag` inside a `sm` tab **needs its own `size="sm"`**: `Tag` defaults to `md`, which is 24px, and a single one pushes the tab back to 32px. The component does not override a size the child declared explicitly. Reaching in from the outside to restyle an inner component is exactly what product code is told not to do here.

## Usage guidelines

- **Do not squeeze the height of `TabsList` from product code** (`<TabsList className="h-7">`). It is an `inline-flex items-center`, so the tabs merely overflow while staying centred, and the solid pill sticks out 4px above and below the track (measured). Use `size="sm"` instead: the `py` of the tab and the `p` of the track have to shrink together, and squeezing only one layer always leaves the pill sticking out.

- [[base-ui-tabs-indicator-slider-via-active-tab-css-vars]]: the slider uses `--active-tab-*` variables written by Base UI on the indicator and a CSS transition, with no animation library. The active hook is `data-active`, not `data-selected`; using the wrong attribute leaves the style inactive. jsdom tests can run without ResizeObserver, although they do not render the indicator's actual geometry.

## Related
[Breadcrumb](../breadcrumb/breadcrumb.md) · [Pagination](../pagination/pagination.md) · [Anchor](../anchor/anchor.md) · [Affix](../affix/affix.md) · [BackTop](../back-top/back-top.md) · [Stepper](../stepper/stepper.md)
