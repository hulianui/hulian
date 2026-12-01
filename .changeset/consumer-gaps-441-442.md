---
"@hulianui/ui": minor
---

feat(ui): 改进 PreviewSandbox 1:1 机身基线与外框缩放语义，PieChart 开放环形几何与描边参数（#441 / #442）

- **PreviewSandbox**（#441）：开启 `showDeviceFrame` 且未显式传 `frameWidth` 时，移动端/平板/手表外框默认机身宽度改取 1:1 逻辑屏宽 + 双侧边框（如 `iphone: 410`、`android: 428`、`tablet: 862`，横屏同步翻转），容器空间不足时仍由 `frameScale` 自动等比缩小；套用设备或桌面外框时，数值型 `scale` 统一作用于整机 `frameScale`，保持内屏 `contentScale` 按 `"fit"` 严丝合缝铺满不留白边。
- **PieChart**（#442）：新增可选几何与描边属性 `innerRadius`、`outerRadius`、`startAngle`、`endAngle`、`paddingAngle` 与 `strokeWidth`（默认值完全向后兼容，传 `strokeWidth={0}` 时同步取消描边白缝），支持 12 点钟顺时针起画（`startAngle={90} endAngle={-270}`）及按 PPT `holeSize` 定制无白缝细环进度图；`RadialChartProps` 与 `PieChartProps` 解耦为继承关系。

<!-- changelog-en:start -->
feat(ui): use 1:1 logical frame width and whole-frame numeric scaling in PreviewSandbox; expose PieChart geometry and stroke props (#441 / #442)

- **PreviewSandbox** (#441): when `showDeviceFrame` is enabled without an explicit `frameWidth`, phone, tablet, and watch shells now default to 1:1 logical screen width plus both borders (`iphone: 410`, `android: 428`, `tablet: 862`, swapped in landscape) and still scale down via `frameScale` when the container is smaller; numeric `scale` now scales the entire outer device or desktop frame (`frameScale`) while keeping the inner screen `"fit"` edge to edge with no blank gap.
- **PieChart** (#442): added optional geometry and stroke props `innerRadius`, `outerRadius`, `startAngle`, `endAngle`, `paddingAngle`, and `strokeWidth` (preserving existing defaults; `strokeWidth={0}` removes the sector stroke seam) so consumers can render 12-o'clock clockwise thin progress rings (`startAngle={90} endAngle={-270}`) without white seams; split `RadialChartProps` as the base interface extended by `PieChartProps`.
<!-- changelog-en:end -->
