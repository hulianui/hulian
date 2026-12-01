---
slug: slide-deck
name: SlideDeck
category: data-display
group: collection
tags: []
exports: [SlideDeck, SlideFragment, useSlideStep, clampSlideState, computeNextSlideState, computePrevSlideState, slideProgress, createSlideSyncChannel]
status: enriched
---

# SlideDeck

> 全屏幻灯片放映器 · 复用 FitScreen 等比缩放 · 键盘/滚轮/触控翻页 · 5 种转场动效（遵循 prefers-reduced-motion）· 页内分步揭示（SlideFragment）· 网格总览跳页 · 自动隐藏悬浮控制条 · BroadcastChannel 跨窗同步 · data-display/collection

## 何时用

在线 PPT 演示平台、HTML 增强幻灯片放映、产品发布会或课堂课件全屏演示。内部复用 [FitScreen](../fit-screen/fit-screen.md) 锁定 16:9 / 4:3 画幅比例，并可通过 `channelName` 与 [PresenterView](../presenter-view/presenter-view.md) 双屏双向同步，通过 `overlay` 叠放 [StageDraw](../stage-draw/stage-draw.md) 批注与激光笔层。

- 仅做电商/营销卡片轮播用 [Carousel](../carousel/carousel.md)。
- 仅做单屏大屏驾驶舱缩放用 [FitScreen](../fit-screen/fit-screen.md)。

## 导入
```ts
import { SlideDeck, SlideFragment, useSlideStep } from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| slides* | `SlideDeckItem[]` | — | 幻灯片数组 |
| index | `number` | — | 受控当前页索引（0 起） |
| defaultIndex | `number` | `0` | 非受控初始页索引 |
| step | `number` | — | 受控当前页分步揭示步数（0 起） |
| defaultStep | `number` | `0` | 非受控初始分步 |
| designWidth | `number` | `1920` | 内部 FitScreen 设计稿宽度 |
| designHeight | `number` | `1080` | 内部 FitScreen 设计稿高度 |
| mode | `"fit" \| "cover" \| "stretch"` | `"fit"` | 内部 FitScreen 缩放模式 |
| transition | `"none" \| "fade" \| "slide" \| "zoom" \| "cube"` | `"fade"` | 页间转场动效（自动尊重 `prefers-reduced-motion`） |
| overview | `boolean` | — | 受控网格总览开关 |
| defaultOverview | `boolean` | `false` | 非受控初始网格总览开关 |
| keyboard | `boolean` | `true` | 是否启用键盘快捷键（`ArrowLeft`/`ArrowRight`/`Space`/`Home`/`End`/`F`/`G`/`Esc`） |
| wheel | `boolean` | `false` | 是否启用滚轮翻页（带节流防连跳） |
| swipe | `boolean` | `true` | 是否启用移动端左右滑动翻页 |
| loop | `boolean` | `false` | 末页继续翻页时是否循环回到首页 |
| controls | `boolean` | `true` | 是否显示底部自动隐藏的悬浮播放控制条 |
| autoHideControlsMs | `number` | `3000` | 指针静止后自动隐藏控制条的毫秒数（`0` 为常显） |
| channelName | `string` | — | 可选 `BroadcastChannel` 频道名，与 `PresenterView` 跨窗口实时同步页码与分步 |
| background | `string` | — | 舞台底色（默认随主题背景 token） |
| apiRef | `MutableRefObject<SlideDeckApi \| null>` | — | 命令式句柄（`next`/`prev`/`goTo`/`toggleOverview`/`enterFullscreen`/`exitFullscreen`/`toggleFullscreen`） |
| labels | `Partial<SlideDeckLabels>` | — | 覆盖内置无障碍与控制条文案 |
| className | `string` | — | 外层容器类名 |

`SlideDeckItem`

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| id | `string` | 索引 | 可选唯一标识 |
| title | `string` | — | 幻灯片标题（用于总览缩略图与无障碍名） |
| content* | `ReactNode \| ((ctx: SlideDeckRenderContext) => ReactNode)` | — | 幻灯片渲染内容 |
| stepsCount | `number` | `0` | 页内分步揭示（Fragments）总步数 |
| notes | `string` | — | 可选演讲者备注（供 `PresenterView` 直接读取） |
| background | `string` | — | 可选单页背景色 |

`SlideFragmentProps`

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| step* | `number` | — | 第几步显现（1 起；当所在页 `step >= props.step` 时可见） |
| mode | `"fade" \| "fade-up" \| "none"` | `"fade"` | 显现动效模式 |
| children* | `ReactNode` | — | 需分步揭示的子节点 |
| className | `string` | — | 附加类名 |

## Events

| 事件 | 类型 | 说明 |
|------|------|------|
| onIndexChange | `(index: number) => void` | 页码变化回调 |
| onStepChange | `(step: number) => void` | 分步步数变化回调 |
| onOverviewChange | `(open: boolean) => void` | 网格总览开关变化回调 |

## Slots

| 插槽 | 类型 | 说明 |
|------|------|------|
| controlsExtra | `ReactNode` | 底部控制条右侧扩展槽（如演讲者模式、画笔开关入口） |
| overlay | `ReactNode` | 舞台上方覆盖层槽（如叠放 `<StageDraw />`） |

## 示例
```tsx
<div className="aspect-video w-full overflow-hidden rounded border border-border">
  <SlideDeck
    slides={[
      { id: "s1", title: "封面", content: <CoverSlide /> },
      {
        id: "s2",
        title: "核心亮点",
        stepsCount: 2,
        content: (
          <div className="p-20">
            <SlideFragment step={1}>第一条亮点</SlideFragment>
            <SlideFragment step={2} mode="fade-up">第二条亮点</SlideFragment>
          </div>
        ),
      },
    ]}
    channelName="q4-keynote"
    transition="slide"
    overlay={<StageDraw tool={tool} />}
  />
</div>
```

## 禁忌 / 坑

- 外层容器需要有确定宽高（如 `h-screen w-screen` 或 `aspect-video`），否则内部 `FitScreen` 无法测出外框尺寸。
- 焦点位于幻灯片内部的 `input` / `textarea` / `select` / `contenteditable` 时，快捷键会自动让渡给表单控件，不会误翻页。
- 网格总览中的缩略图已开启 `FitScreen interactive={false}`，保证缩略图内部按钮不抢焦点且点击卡片直接跳页。

## 相关
[PresenterView](../presenter-view/presenter-view.md) · [StageDraw](../stage-draw/stage-draw.md) · [FitScreen](../fit-screen/fit-screen.md) · [DesignCanvas](../design-canvas/design-canvas.md)
