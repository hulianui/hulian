---
slug: audio
name: Audio
category: data-display
group: collection
tags: []
exports: [Audio]
status: enriched
---

# Audio

> Lightweight theme-tokenized audio player for form previews and compact table cells · data-display/collection

## When to Use

Use it to preview uploaded audio in forms or play short audio clips inline inside admin table rows. It follows the design tokens consistently across light/dark modes and browsers, replacing raw `<audio controls />`.

For video playback use [Video](../video/video.md); for recording triggers use [VoiceRecord](../voice-record/voice-record.md).

## Import
```ts
import { Audio } from "@hulianui/ui"
```

## Props

| Name | Type | Default | Description |
|------|------|------|------|
| src* | `string` | — | Audio source URL (any format natively supported by the browser) |
| title | `string` | — | Optional track title shown above the progress bar in `size="md"`, also used as the accessible name fallback |
| size | `"sm" \| "md"` | `"md"` | `sm` is a 32px single-row compact bar for table cells; `md` is suited for form previews |
| preload | `"none" \| "metadata" \| "auto"` | `"metadata"` | Native `<audio preload>` strategy |
| loop | `boolean` | `false` | Loops playback when finished |
| autoPlay | `boolean` | `false` | Attempts automatic playback (subject to browser autoplay policies) |
| muted | `boolean` | `false` | Initial muted state |
| defaultDuration | `number` | — | Known duration in seconds shown before audio metadata loads |
| disabled | `boolean` | `false` | Disables playback and seeking controls |
| onPlay | `() => void` | — | Called when playback starts |
| onPause | `() => void` | — | Called when playback pauses |
| onEnded | `() => void` | — | Called when playback ends |
| onTimeUpdate | `(currentTime: number, duration: number) => void` | — | Called as playback time updates (current seconds, total seconds) |
| onError | `() => void` | — | Called when loading or decoding fails |

> Extends `HTMLAttributes<HTMLDivElement>` (except the media callbacks above and `title`).

## Examples
```tsx
// Form preview
<Audio src={audioUrl} title="campaign-bgm.mp3" defaultDuration={125} />

// Compact inline table playback
<Audio src={row.url} size="sm" defaultDuration={row.duration} />
```

## Pitfalls

- When rendering many players in a table, keep `preload="metadata"` or use `preload="none"` together with the API-provided `defaultDuration` to avoid fetching dozens of audio files up front.

## Related
[Video](../video/video.md) · [VoiceRecord](../voice-record/voice-record.md)
