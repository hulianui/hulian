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

> 轻量、吃主题 token 的纯音频播放器，适配表单试听与表格行内紧凑播放 · data-display/collection

## 何时用

后台表单上传音频后的试听、活动背景音乐/语音消息在表格行内的紧凑播放。直接吃设计令牌，明暗主题与各浏览器下外观一致，替代原生 `<audio controls />`。

播放视频用 [Video](../video/video.md)；录音触发器用 [VoiceRecord](../voice-record/voice-record.md)。

## 导入
```ts
import { Audio } from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| src* | `string` | — | 音频源地址（浏览器原生支持的格式） |
| title | `string` | — | 可选曲目标题（`size="md"` 时显示在进度条上方，同时作无障碍名回退） |
| size | `"sm" \| "md"` | `"md"` | `sm` 为 32px 单行紧凑形态（适配表格行内），`md` 为表单试听形态 |
| preload | `"none" \| "metadata" \| "auto"` | `"metadata"` | 原生 `<audio preload>` 策略 |
| loop | `boolean` | `false` | 是否循环播放 |
| autoPlay | `boolean` | `false` | 是否自动播放（受浏览器策略约束） |
| muted | `boolean` | `false` | 初始静音状态 |
| defaultDuration | `number` | — | 已知总时长（秒），在音频元数据到达前先行显示总时长 |
| disabled | `boolean` | `false` | 禁用播放与进度拖动 |
| onPlay | `() => void` | — | 开始播放回调 |
| onPause | `() => void` | — | 暂停播放回调 |
| onEnded | `() => void` | — | 播放结束回调 |
| onTimeUpdate | `(currentTime: number, duration: number) => void` | — | 进度更新回调（当前秒数、总秒数） |
| onError | `() => void` | — | 加载或解码失败回调 |

> 继承 `HTMLAttributes<HTMLDivElement>`（除上述媒体事件与 `title`）。

## 示例
```tsx
// 表单试听
<Audio src={audioUrl} title="活动背景音乐.mp3" defaultDuration={125} />

// 表格行内紧凑播放
<Audio src={row.url} size="sm" defaultDuration={row.duration} />
```

## 禁忌 / 坑

- 表格中一次展示多条音频时建议保持默认 `preload="metadata"` 或改为 `preload="none"` + 传入接口返回的 `defaultDuration`，避免并发拉取几十份音频文件。

## 相关
[Video](../video/video.md) · [VoiceRecord](../voice-record/voice-record.md)
