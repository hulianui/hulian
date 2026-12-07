---
slug: voice-record
name: VoiceRecord
category: forms
group: advanced
tags: []
exports: [VoiceRecord]
status: enriched
---

> Voice recording trigger: circular record button with a pulsing halo and waveform animation

# VoiceRecord

Voice recording trigger whose `status` drives its visual feedback.

## Import

```ts
import { VoiceRecord } from "@hulianui/ui"
```

## States

| Status | Effect | Interaction behavior |
|--------|------|---------|
| idle | Default microphone icon | Calls `onPress` (when `pressAndHold=true`) and `onToggle("idle")` to start recording. |
| recording | Pulsing halo, waveform, and compact danger button | Calls `onRelease` (when `pressAndHold=true`) and `onToggle("recording")` to stop. |
| processing | Spinner | No response. |
| disabled | Muted and noninteractive | No response. |

## Props

| Prop | Type | Default | Description |
|------|------|------|------|
| status | `"idle" \| "recording" \| "processing" \| "disabled"` | `"idle"` | Current status. |
| onToggle | `(status: VoiceRecordStatus) => void` | - | Status toggle callback. Fires in both `pressAndHold=true` and `pressAndHold=false` modes (passes `"idle"` on press/idle click and `"recording"` on release/recording click). |
| levels | `number[]` | `[]` | Waveform levels from 0-1; an empty array hides the waveform. |
| size | `"sm" \| "md" \| "lg"` | `"md"` | Button size. |
| labelIdle | `string` | `"\u6309\u4f4f\u8bf4\u8bdd"` | Idle-state label; the built-in Chinese copy means “Hold to speak.” |
| labelRecording | `string` | `"\u677e\u5f00\u7ed3\u675f"` | Recording-state label; the built-in Chinese copy means “Release to finish.” |
| labelProcessing | `string` | `"\u5904\u7406\u4e2d\u2026"` | Processing-state label; the built-in Chinese copy means “Processing…”. |
| pressAndHold | `boolean` | `true` | Press-and-hold mode: when `true`, pressing fires `onPress` and `onToggle("idle")`, while release, pointer-leave, and iOS `pointercancel` all fire `onRelease` and `onToggle("recording")` so a hold never gets stuck. When `false`, the button toggles on click and only fires `onToggle`. |
| onPress | `() => void` | - | Fires when an idle button is pressed (only while `pressAndHold` is true). |
| onRelease | `() => void` | - | Fires when a recording button is released (only while `pressAndHold` is true). |
| disabled | `boolean` | - | Disables the button (equivalent to `status="disabled"`). |
| className | `string` | - | Additional class name for the outer container. |

## Examples

```tsx
<VoiceRecord
  status={phase === "recording" ? "recording" : phase === "processing" ? "processing" : "idle"}
  levels={audioLevels}
  onToggle={(s) => s === "idle" ? onStart() : onStop()}
/>
```
