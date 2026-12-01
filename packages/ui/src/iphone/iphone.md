---
slug: iphone
name: iPhone
category: mockups
group: device
tags: []
exports: [IPhone, IPHONE_MODELS]
status: enriched
---

# iPhone

> 用带灵动岛的手机外壳把内容包成展示图 · mockups/device

## 何时用

把 App 截图 / 移动端页面包进 iPhone 机身（灵动岛）框做展示，落地页、AppStore 配图常用。要安卓打孔屏机身用 [Android](../android/android.md)，要平板用 [Tablet](../tablet/tablet.md)，要浏览器窗口框用 [Safari](../safari/safari.md)/[Chrome](../chrome/chrome.md)。

## 导入
```ts
import { IPhone, IPHONE_MODELS } from "@hulianui/ui"
```

## Props

继承 `ComponentPropsWithoutRef<"div">`。`IPHONE_MODELS` 导出机型→宽度映射常量。

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| model | `"16-pro-max" \| "16-pro" \| "16-plus" \| "16" \| "15-pro" \| "13-mini"` | `"15-pro"`(showcase) | 预设机型，决定默认宽度。 |
| width | `number` | model 预设，无 model 则 `280` | 设备宽度(px)，显式传入时优先于 model。横屏未传时等价于竖屏旋转 90° 后的宽度。 |
| orientation | `"portrait" \| "landscape"` | `"portrait"` | 横竖屏方向：`landscape` 时交换内屏宽高并将灵动岛旋转至左侧居中，保持内屏比例恒等（#437）。 |
| statusBar | `boolean` | `false` | 是否在屏幕顶部渲染系统状态栏（时间 / 信号 / Wi-Fi / 电量），内容区自然从状态栏下方开始布局以避让灵动岛（#447）。 |
| statusBarTime | `string` | `"9:41"` | 状态栏左侧显示的时间文本（仅 `statusBar={true}` 时生效，#447）。 |
| statusBarTone | `"auto" \| "light" \| "dark"` | `"auto"` | 状态栏与底部指示条配色主题：`"auto"` 跟随当前页面主题，`"light"` / `"dark"` 强制浅色或深色系统栏（#447）。 |
| homeIndicator | `boolean` | `false` | 是否在屏幕底部渲染系统 Home Indicator 安全区条（#447）。 |
| imageSrc | `string` | - | 屏幕内容图片地址，优先于 children。 |

## Slots

| 插槽 | 类型 | 说明 |
|------|------|------|
| children | `ReactNode` | 屏幕内容自定义节点。 |

## 示例
```tsx
<IPhone model="15-pro">
  <img src="/app.png" />
</IPhone>
```

## 禁忌 / 坑

- **机身高度由内屏比例 + 边框反推，不写死 `aspectRatio`**。边框是固定 px 而内屏随宽度缩放，所以机身比例并不是常数——同一台设备画成 280px 宽和 360px 宽，机身比例不一样。写死一个比例必然在某些宽度下让内屏比例偏掉，[PreviewSandbox](../preview-sandbox/preview-sandbox.md) 的 `fit` 缩放就会在短边留一圈白（#117）。内屏逻辑分辨率与边框宽度的真源是 `lib/device-metrics`，单测锁住「内屏比例恒等于 `screen` 比例」这层关系。

- `model` / `width` 只改机身宽度；高度随之按内屏比例推导，所以纵横比会随宽度略有变化（这是正确的——边框不缩放）。想要别的比例需自行外层裁切。
- `imageSrc` 与 `children` 同传时 `imageSrc` 优先。

## 相关
[Android](../android/android.md) · [Tablet](../tablet/tablet.md) · [Watch](../watch/watch.md) · [Safari](../safari/safari.md) · [Chrome](../chrome/chrome.md) · [Terminal](../terminal/terminal.md)
