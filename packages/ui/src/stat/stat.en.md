---
slug: stat
name: Stat
category: data-display
group: stat
tags: []
exports: [Stat]
status: enriched
---

# Stat

> A lightweight KPI card with label, value, directional delta, icon, hint, and chart slot.

## When to use

Use Stat for a dashboard KPI card containing a label, formatted value, comparison trend, and optional icon or sparkline. Use [Statistic](../statistic/statistic.md) for number formatting or countdown without a card, [Chart](../chart/chart.md) for a full chart, or [Meter](../meter/meter.md) for a bounded quantity.

## Import
```ts
import { Stat } from "@hulianui/ui"
```

## Props

| Name | Type | Default | Description |
|------|------|------|------|
| delta | `number` | - | Percentage change; nonnegative is primary and negative is danger. Omission hides the trend. |
| deltaPlacement | `"below" \| "inline"` | `"below"` | Where the trend goes: `"below"` under the value (default), or `"inline"` beside the value with the chart taking the card bottom. Prefer `"inline"` when `chart` is set. |
| hintPlacement | `"below" \| "inline"` | `"below"` | Where the footnote goes: `"below"` at the card bottom (default), or `"inline"` beside the value (and inline trend) on the same baseline. |
| tone | `"neutral" \| "brand" \| "info" \| "success" \| "warning" \| "danger"` | `"neutral"` | Semantic color applied **only to the `icon` base** (subtle background plus semantic text). It never changes `value` or `delta` colors and has no effect without `icon`. |
| …HTMLAttributes | `HTMLAttributes<HTMLDivElement>` | - | Forwarded div attributes including className. |

## Slots

| Slot | Type | Description |
|------|------|------|
| label* | `ReactNode` | Metric label. |
| value* | `ReactNode` | Consumer-formatted metric value. |
| deltaLabel | `ReactNode` | Comparison label rendered only with `delta`. |
| hint | `ReactNode` | Independent footnote below the trend by default. |
| icon | `ReactNode` | Corner icon. |
| chart | `ReactNode` | Graphic such as a KPI sparkline between value and delta. |

## Examples
```tsx
// Positive trend
<Stat label="Monthly GMV" value="$128,400" delta={12.5} deltaLabel="vs last month" icon={<Activity className="size-4" />} className="w-64" />

// No trend
<Stat label="Registered users" value="8,021" icon={<Users className="size-4" />} className="w-64" />

// Independent footnote
<Stat label="Question basket" value="12" hint="Limit 200" className="w-64" />

// Trend and footnote together
<Stat label="Participants" value="38" delta={6.4} deltaLabel="vs previous session" hint="2 missing submissions" className="w-64" />

// Color the icon base per category so a row of identical cards stays scannable
<Stat label="Devices online" value="1,284" tone="success" icon={<Activity className="size-4" />} className="w-64" />
<Stat label="Failed nodes" value="2" tone="danger" icon={<AlertTriangle className="size-4" />} className="w-64" />

// With a chart, keep the trend beside the value it qualifies instead of below the chart
<Stat label="Weekly active" value="12,480" delta={8.2} deltaLabel="vs last week" deltaPlacement="inline" chart={<Sparkline data={[32, 38, 35, 44, 52, 58, 72]} variant="area" width={220} height={40} />} className="w-72" />
```

## Pitfalls
- **`deltaLabel` depends on `delta`** and is silently omitted without it. Use `hint` for independent context. Development builds also emit a Chinese console warning for this misuse.
- The exact warning is `"[hulian] Stat \u4f20\u4e86 deltaLabel \u4f46\u6ca1\u6709 delta\uff0c\u5b83\u4e0d\u4f1a\u88ab\u6e32\u67d3\uff1b\u82e5\u60f3\u8981\u4e0e\u8d8b\u52bf\u65e0\u5173\u7684\u6ce8\u811a\u8bf7\u7528 hint\u3002"` ("deltaLabel was supplied without delta; use hint for a trend-independent footnote").
- **`tone` colors only the `icon` base.** The `value` and the trend row keep their own colors (nonnegative delta stays primary, negative stays danger). Because the base is its only landing spot, `tone` does nothing when `icon` is omitted; development builds warn about that instead of leaving you to guess.
- **Do not wrap `label` in `<span className="text-foreground">` to make it stand out.** `label` already uses `text-foreground` as the card title, while `hint` and `deltaLabel` use `text-muted-foreground` as annotations. Dimming `label` by hand is equally wrong: it collapses the title back into the same tier as the footnote.
- Omitting `delta` hides the whole trend; its sign automatically determines direction and color.
- `value` is not formatted. Pass ready content or use [Statistic](../statistic/statistic.md) for grouping, precision, and affixes.

- The card ships with `shadow-sm` + `border-hairline` (no visible outline in light, a 1px outline in dark) — the library's shared tier for elevated containers. To go back to a flat surface, override with `className="shadow-none border-border"`.
- `value` renders at 30px and is truncated. That is **one step larger than earlier versions**, so long values are clipped sooner in narrow cards (< 200px). Give the card enough width, or move long values to `Statistic`'s tighter layout.
- The card has **no hover elevation**, because a Stat is not clickable on its own. When wrapping it in a link or button, put the hover feedback on that wrapper.
- The header row is always 32px tall (the size of the `icon` base), **with or without `icon`**. A row of KPI cards can freely mix cards with an icon and cards without one (for example when the top-right corner is reserved for an overlaid Sparkline); the value baseline and card height stay aligned.

## Related
[Statistic](../statistic/statistic.md) · [Chart](../chart/chart.md) · [Meter](../meter/meter.md) · [Timeline](../timeline/timeline.md) · [NumberTicker](../number-ticker/number-ticker.md) · [WorldMap](../world-map/world-map.md)
