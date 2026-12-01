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

> 双屏演讲者控制台：当前页、下一步/下一页预览、演讲者备注、实时时钟、正/倒计时器与跨窗口实时同步 · data-display/collection

## 何时用

在线 PPT、产品发布会、教学课件等需要「投屏主舞台 + 本机演讲者副屏」分离的场景。直接复用 `SlideDeck` 的同一份 `slides` 数组，通过 `channelName` 与 `SlideDeck` 在同源双窗口间基于原生 `BroadcastChannel` 实时双向同步页码与分步揭示状态。

单屏自适应等比缩放画布用 [FitScreen](../fit-screen/fit-screen.md)；舞台实时批注画笔用 [StageDraw](../stage-draw/stage-draw.md)。

## 导入
```ts
import { PresenterView, formatDuration, formatClockTime, computeNextPreview } from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| slides* | `SlideDeckItem[]` | — | 幻灯片数组，与 `SlideDeck` 共用同一数据结构 |
| index | `number` | — | 受控当前页索引（0 起） |
| defaultIndex | `number` | `0` | 非受控初始页索引 |
| onIndexChange | `(index: number) => void` | — | 页码变化回调 |
| step | `number` | — | 受控当前页分步揭示步数（0 起） |
| defaultStep | `number` | `0` | 非受控初始分步 |
| onStepChange | `(step: number) => void` | — | 分步变化回调 |
| designWidth | `number` | `1920` | 内部 `FitScreen` 预览设计宽度（px） |
| designHeight | `number` | `1080` | 内部 `FitScreen` 预览设计高度（px） |
| channelName | `string` | — | 可选 `BroadcastChannel` 频道名；配置后挂载即主动拉取主屏进度，并与 `SlideDeck` 双向同步 |
| timerMode | `"elapsed" \| "countdown"` | `"elapsed"` | 演讲计时器模式：正计时或倒计时（顶栏可实时切换） |
| countdownSeconds | `number` | `900` | 倒计时总时长（秒），默认 15 分钟；剩余 `<= 60s` 高亮警示，超时显示负值 |
| autoStartTimer | `boolean` | `false` | 挂载后是否自动开始计时 |
| defaultNotesFontSize | `number` | `16` | 演讲者备注初始字号（px），自动钳制在 `12..32` |
| keyboard | `boolean` | `true` | 是否启用键盘翻页快捷键（`ArrowRight`/`Space`/`PageDown`/`ArrowLeft`/`PageUp`/`Home`/`End`） |
| headerExtra | `ReactNode` | — | 顶栏右侧自定义插槽 |
| footerExtra | `ReactNode` | — | 底栏右侧自定义插槽 |
| labels | `Partial<PresenterViewLabels>` | 中文默认 | 覆盖内置界面文案与无障碍标签 |
| className | `string` | — | 根节点自定义类名 |

### 导出工具函数

- `formatDuration(seconds: number): string`：将秒数格式化为 `MM:SS` 或 `HH:MM:SS`，支持负超时（如 `-75 -> "-01:15"`）。
- `formatClockTime(date: Date): string`：格式化 24 小时制墙钟 `HH:MM:SS`。
- `computeNextPreview(slides, index, step)`：返回 `{ kind: "step" | "slide" | "end", ... }`，用于计算右侧下一项预览目标。

## 示例
```tsx
// 演讲者副屏窗口：与主屏 SlideDeck 共享同一 slides 和 channelName
<PresenterView
  slides={slides}
  channelName="product-launch-2026"
  timerMode="countdown"
  countdownSeconds={900}
/>
```

## 禁忌 / 坑

- `BroadcastChannel` 仅在同源（相同协议、域名、端口）的浏览器标签页或窗口间生效；跨域窗口需由业务层改为受控 `index` / `step` 配合 WebSocket 同步。
- 内部预览画布均以 `<FitScreen interactive={false} />` 渲染，避免在提词副屏误触幻灯片内的按钮或链接。

## 相关
[FitScreen](../fit-screen/fit-screen.md) · [StageDraw](../stage-draw/stage-draw.md)
