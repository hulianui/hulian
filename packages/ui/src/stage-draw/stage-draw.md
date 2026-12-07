---
slug: stage-draw
name: StageDraw
category: data-display
group: collection
tags: []
exports: [StageDraw, createStrokeId, normalizePoint, strokeToSvgPath, hitTestStroke, pruneLaserPoints]
status: enriched
---

# StageDraw

> 轻量透明的演示批注与激光笔覆层 · 零依赖原生 Pointer Events + SVG · 支持自由画笔、半透明荧光笔、自动淡出激光尾迹、命中橡皮擦与撤销/重做 · 归一化坐标适配任意分辨率 · `tool="none"` 彻底透传底层交互 · data-display/collection

## 何时用

叠放在幻灯片、全屏演示、大屏数据看板或教学页面之上，供演讲者随时圈重点、拉荧光笔或挥动激光笔引导观众视线。关闭批注（`tool="none"`）时整层自动切换为 `pointer-events-none`，底层图表悬停、按钮点击与文本交互完全不受阻挡。

- 需要自由排版矩形元素与无限画布平移缩放时，请使用 [DesignCanvas](../design-canvas/design-canvas.md)。
- 只需要大屏等比缩放容器时，请使用 [FitScreen](../fit-screen/fit-screen.md)。

## 导入
```ts
import {
  StageDraw,
  createStrokeId,
  normalizePoint,
  strokeToSvgPath,
  hitTestStroke,
  pruneLaserPoints,
} from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| tool | `"none" \| "pen" \| "highlighter" \| "laser" \| "eraser"` | `"none"` | 当前绘图工具；为 `"none"` 时遮罩层透传所有指针事件 |
| strokes | `StageDrawStroke[]` | — | 受控笔迹数组；传入后由外部维护状态，组件通过 `onStrokesChange` 回吐变更 |
| defaultStrokes | `StageDrawStroke[]` | `[]` | 非受控模式下的初始笔迹数组 |
| onStrokesChange | `(strokes: StageDrawStroke[]) => void` | — | 笔迹增删、擦除、撤销、重做或清空后的回调 |
| color | `string` | `"#ef4444"` | 画笔与荧光笔颜色（支持 CSS 颜色值或变量） |
| strokeWidth | `number` | `3` | 画笔参考线宽（像素）；荧光笔默认取 `strokeWidth * 5` |
| highlighterOpacity | `number` | `0.35` | 荧光笔不透明度（0–1） |
| laserColor | `string` | `"#ef4444"` | 激光笔亮点与尾迹颜色 |
| laserDecayMs | `number` | `750` | 激光尾迹衰减时长（毫秒，建议 600–1000） |
| eraserRadius | `number` | `0.025` | 橡皮擦命中半径（归一化坐标距离） |
| toolbar | `boolean` | `false` | 是否显示内置底部悬浮工具条；启用后即使 `tool="none"` 工具条本身仍保持 `pointer-events-auto` |
| onToolChange | `(tool: StageDrawTool) => void` | — | 通过内置工具条切换工具时的回调 |
| onColorChange | `(color: string) => void` | — | 通过内置工具条切换颜色时的回调 |
| presetColors | `string[]` | `["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#8b5cf6"]` | 内置工具条预设色板 |
| disabled | `boolean` | `false` | 禁用绘制与内置工具条交互，同时让遮罩透传指针事件 |
| apiRef | `MutableRefObject<StageDrawApi \| null>` | — | 命令式操作句柄（`undo` / `redo` / `clear` / `canUndo` / `canRedo`） |
| labels | `Partial<StageDrawLabels>` | 内置中文 | 覆盖无障碍与工具条提示文案 |
| className | `string` | — | 外层遮罩容器类名（默认 `absolute inset-0`，全屏场景可传 `fixed inset-0`） |

### StageDrawStroke

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| id* | `string` | — | 笔迹唯一标识 |
| tool* | `"pen" \| "highlighter"` | — | 笔迹类型 |
| color* | `string` | — | 笔迹颜色 |
| width* | `number` | — | 参考线宽（像素） |
| opacity | `number` | 画笔 `1` / 荧光笔 `0.35` | 笔迹不透明度 |
| points* | `StageDrawPoint[]` | — | 归一化路径点序列 |

### StageDrawPoint

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| x* | `number` | — | 相对画布宽度的归一化横坐标 `[0, 1]` |
| y* | `number` | — | 相对画布高度的归一化纵坐标 `[0, 1]` |
| pressure | `number` | — | 可选指针压感值 `[0, 1]` |

### StageDrawLaserPoint

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| x* | `number` | — | 归一化横坐标 `[0, 1]` |
| y* | `number` | — | 归一化纵坐标 `[0, 1]` |
| t* | `number` | — | 采样时间戳（毫秒） |

### StageDrawRect

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| left* | `number` | — | 容器左偏移（像素） |
| top* | `number` | — | 容器顶偏移（像素） |
| width* | `number` | — | 容器宽度（像素） |
| height* | `number` | — | 容器高度（像素） |

### StageDrawApi

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| undo* | `() => void` | — | 撤销上一步笔迹变更 |
| redo* | `() => void` | — | 重做已撤销的笔迹变更 |
| clear* | `() => void` | — | 清空全部笔迹（可再撤销恢复） |
| canUndo* | `() => boolean` | — | 当前是否可撤销 |
| canRedo* | `() => boolean` | — | 当前是否可重做 |

### StageDrawLabels

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| stage* | `string` | `"演示标注画布"` | 根容器与工具条无障碍名称 |
| none* | `string` | `"穿透模式"` | 透传指针模式按钮文案 |
| pen* | `string` | `"画笔"` | 画笔按钮文案 |
| highlighter* | `string` | `"荧光笔"` | 荧光笔按钮文案 |
| laser* | `string` | `"激光笔"` | 激光笔按钮文案 |
| eraser* | `string` | `"橡皮擦"` | 橡皮擦按钮文案 |
| undo* | `string` | `"撤销"` | 撤销按钮文案 |
| redo* | `string` | `"重做"` | 重做按钮文案 |
| clear* | `string` | `"清空"` | 清空按钮文案 |

## 纯函数工具

- `createStrokeId()`：生成唯一笔迹 ID。
- `normalizePoint(clientX, clientY, rect, pressure?)`：将视口指针坐标归一化并夹紧到 `[0, 1]`。
- `strokeToSvgPath(points, width, height)`：将归一化点列平滑转换为二次贝塞尔 SVG Path `d` 字符串。
- `hitTestStroke(stroke, point, threshold)`：计算归一化点到笔迹折线的最短距离，用于橡皮擦命中判定。
- `pruneLaserPoints(points, now, decayMs)`：剔除超出衰减窗口的激光尾迹点。

## 示例
```tsx
// 1. 叠放在幻灯片容器上，开启内置工具条
const [tool, setTool] = useState<StageDrawTool>("none");

<div className="relative aspect-video w-full overflow-hidden">
  <SlideDeck slides={slides} />
  <StageDraw tool={tool} onToolChange={setTool} toolbar />
</div>

// 2. 受控笔迹 + 外部命令式撤销/清空
const apiRef = useRef<StageDrawApi | null>(null);
const [strokes, setStrokes] = useState<StageDrawStroke[]>([]);

<StageDraw
  tool="pen"
  strokes={strokes}
  onStrokesChange={setStrokes}
  apiRef={apiRef}
/>
```

## 禁忌 / 坑

- 默认采用 `absolute inset-0` 铺满最近定位祖先，请确保外层演示容器具备 `relative`（或为全屏场景显式传入 `className="fixed inset-0 z-50"`）。
- 激光笔（`tool="laser"`）仅用于临时视觉引导，刻意不写入 `strokes` 且不触发 `onStrokesChange`；当尾迹全部淡出后自动终止 `requestAnimationFrame` 循环，零空闲 CPU 占用。

## 相关
[DesignCanvas](../design-canvas/design-canvas.md) · [FitScreen](../fit-screen/fit-screen.md)
