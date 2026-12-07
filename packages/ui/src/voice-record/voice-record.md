---
slug: voice-record
name: VoiceRecord
category: forms
group: advanced
tags: []
exports: [VoiceRecord]
status: enriched
---

> 语音录制触发器 — 带光环脉动 + 波形动画的圆形录音按钮

# VoiceRecord

语音录制触发器，通过 `status` 驱动视觉反馈。

## 导入

```ts
import { VoiceRecord } from "@hulianui/ui"
```

## 状态

| status | 效果 | 交互行为 |
|--------|------|---------|
| idle | 默认 mic 图标 | 触发 `onPress`（`pressAndHold=true`）与 `onToggle("idle")` → 开始录音 |
| recording | 脉动光环 + 波形条 + 按钮缩小红色 | 触发 `onRelease`（`pressAndHold=true`）与 `onToggle("recording")` → 停止 |
| processing | 旋转加载态 | 无点击响应 |
| disabled | 灰色不可交互 | 无 |

## Props

| Prop | 类型 | 默认 | 说明 |
|------|------|------|------|
| status | `"idle" \| "recording" \| "processing" \| "disabled"` | `"idle"` | 当前状态 |
| onToggle | `(status: VoiceRecordStatus) => void` | - | 状态切换回调：无论 `pressAndHold` 为 `true` 或 `false` 均会触发（按下/空闲点击传 `"idle"`，松开/录音点击传 `"recording"`） |
| levels | `number[]` | `[]` | 波形级别(0-1)；空数组=无波形 |
| size | `"sm" \| "md" \| "lg"` | `"md"` | 按钮尺寸 |
| labelIdle | `string` | `"按住说话"` | idle 态文案 |
| labelRecording | `string` | `"松开结束"` | recording 态文案 |
| labelProcessing | `string` | `"处理中…"` | processing 态文案 |
| pressAndHold | `boolean` | `true` | 按住说话模式（GPT-Live 风格）：`true` 时按下触发 `onPress` 与 `onToggle("idle")`，松开、指针移出或 iOS `pointercancel` 时触发 `onRelease` 与 `onToggle("recording")`（避免卡在录音态）；`false` 时改为点击切换，仅走 `onToggle` |
| onPress | `() => void` | - | idle 态按下回调（仅 `pressAndHold` 为真时） |
| onRelease | `() => void` | - | recording 态松开回调（仅 `pressAndHold` 为真时） |
| disabled | `boolean` | - | 禁用按钮（与 `status="disabled"` 等效） |
| className | `string` | - | 外层容器类名 |

## 用法

```tsx
<VoiceRecord
  status={phase === "recording" ? "recording" : phase === "processing" ? "processing" : "idle"}
  levels={audioLevels}
  onToggle={(s) => s === "idle" ? onStart() : onStop()}
/>
```
