---
slug: presenter-view
name: PresenterView
category: data-display
group: collection
tags: []
exports: [PresenterView, formatDuration, formatClockTime, computeNextPreview]
status: enriched
---

# PresenterView

> Dual-screen presenter console with live current slide, next step/slide preview, speaker notes, wall clock, elapsed/countdown timer, and cross-window sync · data-display/collection

## When to Use

Use `PresenterView` for keynotes, web slide decks, and classroom presentations where the audience screen and the presenter's laptop display different views. It reuses the exact same `slides` array as `SlideDeck` and syncs slide index and fragment steps bidirectionally across same-origin windows via native `BroadcastChannel` when `channelName` is set.

For standalone responsive stage scaling use [FitScreen](../fit-screen/fit-screen.en.md); for live stage annotations use [StageDraw](../stage-draw/stage-draw.en.md).

## Import
```ts
import { PresenterView, formatDuration, formatClockTime, computeNextPreview } from "@hulianui/ui"
```

## Props

| Name | Type | Default | Description |
|------|------|------|------|
| slides* | `SlideDeckItem[]` | — | Array of slides shared with `SlideDeck` |
| index | `number` | — | Controlled current slide index (0-based) |
| defaultIndex | `number` | `0` | Uncontrolled initial slide index |
| onIndexChange | `(index: number) => void` | — | Called when the active slide index changes |
| step | `number` | — | Controlled fragment reveal step for the current slide (0-based) |
| defaultStep | `number` | `0` | Uncontrolled initial fragment step |
| onStepChange | `(step: number) => void` | — | Called when the current fragment step changes |
| designWidth | `number` | `1920` | Design width (px) passed to internal `FitScreen` previews |
| designHeight | `number` | `1080` | Design height (px) passed to internal `FitScreen` previews |
| channelName | `string` | — | Optional `BroadcastChannel` name for bidirectional live sync with `SlideDeck`; requests current state on mount |
| timerMode | `"elapsed" \| "countdown"` | `"elapsed"` | Timer display mode (can also be toggled live in the header) |
| countdownSeconds | `number` | `900` | Countdown target in seconds (15 minutes by default); highlights warning at `<= 60s` and danger with negative overtime below `0` |
| autoStartTimer | `boolean` | `false` | Starts the presentation timer automatically on mount |
| defaultNotesFontSize | `number` | `16` | Initial speaker notes font size in px (clamped to `12..32`) |
| keyboard | `boolean` | `true` | Enables keyboard shortcuts (`ArrowRight`, `Space`, `PageDown`, `ArrowLeft`, `PageUp`, `Home`, `End`) |
| headerExtra | `ReactNode` | — | Extra slot rendered on the right side of the header |
| footerExtra | `ReactNode` | — | Extra slot rendered on the right side of the footer |
| labels | `Partial<PresenterViewLabels>` | Built-in defaults | Overrides UI strings and accessible labels |
| className | `string` | — | Custom class name on the root element |

### Exported Helpers

- `formatDuration(seconds: number): string` — Formats seconds as `MM:SS` or `HH:MM:SS`, including negative overtime (e.g. `-75 -> "-01:15"`).
- `formatClockTime(date: Date): string` — Formats a 24-hour wall clock string `HH:MM:SS`.
- `computeNextPreview(slides, index, step)` — Returns `{ kind: "step" | "slide" | "end", ... }` describing the next preview target.

## Examples
```tsx
// Presenter window synced with a main SlideDeck window
<PresenterView
  slides={slides}
  channelName="product-launch-2026"
  timerMode="countdown"
  countdownSeconds={900}
/>
```

## Pitfalls

- `BroadcastChannel` only delivers messages between same-origin browser tabs or windows. For cross-origin or multi-device setups, control `index` and `step` externally via WebSocket.
- Both preview panes render inside `<FitScreen interactive={false} />` so presenters cannot accidentally click interactive controls inside preview thumbnails.

## Related
[FitScreen](../fit-screen/fit-screen.en.md) · [StageDraw](../stage-draw/stage-draw.en.md)
