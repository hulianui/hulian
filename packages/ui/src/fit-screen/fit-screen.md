---
slug: fit-screen
name: FitScreen
category: layout
group: container
tags: []
exports: [FitScreen, computeFit]
status: enriched
---

# FitScreen

> 把固定尺寸的设计稿等比缩放，铺满任意大小的屏幕，支持缩略图非交互预览与 Fullscreen API 封装 · layout/container

## 何时用

按固定设计稿（如 1920×1080）画好的大屏或幻灯片内容，要整体等比缩放铺满任意父容器并居中时用——典型是数据可视化驾驶舱、全屏幻灯片放映、以及侧边栏幻灯片缩略图预览。它缩放的是「固定设计尺寸」；要按容器宽度重排（不缩放、内容自适应）用 [Viewport](../viewport/viewport.md)，只锁单元素宽高比用 [AspectRatio](../aspect-ratio/aspect-ratio.md)。

## 导入
```ts
import { FitScreen, computeFit } from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| designWidth | `number` | `1920` | 设计稿宽。 |
| designHeight | `number` | `1080` | 设计稿高。 |
| mode | `"fit" \| "cover" \| "stretch"` | `"fit"` | fit=取 min(等比不裁切，四周可能留黑边)；cover=取 max(等比铺满，可能裁切)；stretch=非等比拉满(可能变形)。 |
| interactive | `boolean` | `true` | 内部画布是否可交互。设为 `false` 时自动加 `inert`、`pointer-events-none` 与 `select-none`，适配缩略图静态预览，杜绝焦点泄漏和误触发内部控件。 |
| onScaleChange | `(scale: FitScale) => void` | - | 缩放系数 `{ scaleX, scaleY }` 变化时回调，便于外层叠放批注画笔或浮层同步缩放比。 |
| fullscreen | `boolean` | - | 受控全屏态：置 `true` 时请求外层容器进入浏览器 Fullscreen，置 `false` 时退出。 |
| onFullscreenChange | `(fullscreen: boolean) => void` | - | 浏览器全屏状态变化回调（含按 `Esc` 退出同步）。 |
| background | `string` | - | 可选外层容器背景色（如全屏放映时的黑边底色）。 |
| apiRef | `MutableRefObject<FitScreenApi \| null>` | - | 命令式句柄（`enterFullscreen` / `exitFullscreen` / `toggleFullscreen` / `isFullscreen` / `getScale` / `element`）。 |
| className | `string` | - | 外层容器类名。 |
| style | `CSSProperties` | - | 外层容器行内样式。 |

> 组件已通过 `forwardRef` 将 `ref` 透传到外层 `<div>` 容器。

`computeFit(input: FitInput)`：纯函数（`{ outerW, outerH, designW, designH, mode }` → 缩放结果），可单测，组件内部据 ResizeObserver 测量后调用它。

## Slots

| 插槽 | 类型 | 说明 |
|------|------|------|
| children* | `ReactNode` | 你的固定设计尺寸大屏或幻灯片内容。 |

## 示例
```tsx
// 1920×1080 驾驶舱，等比不裁切铺满父容器
<FitScreen designWidth={1920} designHeight={1080} mode="fit">
  {/* 你的大屏内容，按 1920×1080 绝对布局 */}
</FitScreen>
```

```tsx
// 幻灯片缩略图静态预览（内部按钮不抢焦点、不拦截外层点击切页）
<FitScreen designWidth={1920} designHeight={1080} interactive={false}>
  <SlideContent />
</FitScreen>
```

```tsx
// 放映态受控 / 命令式全屏 + 缩放系数同步
const apiRef = useRef<FitScreenApi | null>(null);
<FitScreen
  apiRef={apiRef}
  background="#000"
  onScaleChange={({ scaleX }) => setScale(scaleX)}
  onFullscreenChange={setIsFs}
>
  <SlideStage />
</FitScreen>
```

## 禁忌 / 坑

- **内部用 transform: scale 缩放**：headless/CDP 截图工具下，缩放后的几何坐标可能与真实点击错位，验证视觉/交互需注意（参见 [[recharts-headless-screenshot-blank-clippath-animation-starved]]、[[turbopack-dev-cold-route-blank-cdp-screenshot-warm-first]] 这类 headless 验证坑），FitScreen 下真实 click 失准时改用 `dispatchEvent`。
- **ref + style 写入的脱档崩溃**：组件在 effect 里向 ref 写 transform，遇 StrictMode 双挂载/`<Activity>`/Offscreen 重连时 `ref.current` 可能 truthy 但 `.style` 已脱档而崩 —— 见 [[react-offscreen-reconnect-detached-ref-style-crash]]，写前应 `if (!el?.style) return` 把守。
- 设计稿尺寸（designWidth/Height）须与 children 的实际绝对布局尺寸一致，否则缩放比算错、内容溢出或留白。
- 浏览器 Fullscreen API 需要由用户手势（如点击按钮或按键）触发，非手势调用时组件会安全静默降级而不抛错。

## 相关
[SlideDeck](../slide-deck/slide-deck.md) · [Layout](../layout/layout.md) · [AdminLayout](../admin-layout/admin-layout.md) · [ScrollArea](../scroll-area/scroll-area.md) · [Viewport](../viewport/viewport.md) · [Resizable](../resizable/resizable.md) · [AspectRatio](../aspect-ratio/aspect-ratio.md)
