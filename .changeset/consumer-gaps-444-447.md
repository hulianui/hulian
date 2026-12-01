---
"@hulianui/ui": minor
---

feat(ui): 手机外壳与 PreviewSandbox 新增系统状态栏与安全区避让；修复 LightRays 等 WebGL 背景组件 `var(--…)` 颜色解析变黑问题（#444 / #447）

- **IPhone / Android / PreviewSandbox**（#447）：`IPhone` 与 `Android` 新增 `statusBar`、`statusBarTime`、`statusBarTone`（`"auto" | "light" | "dark"`，基于局部 `data-theme` 切换主题令牌）与 `homeIndicator`，开启后在屏幕顶部渲染标准系统状态栏（时间 / 信号 / Wi-Fi / 电量）并将内容区自动推至安全区下方，彻底避免灵动岛/打孔摄像头遮挡原型顶栏；`PreviewSandbox` 同步支持透传上述属性并从视口高度精确扣除系统栏安全区，保持内屏与视口 1:1 对齐零白边。
- **LightRays 及同类 WebGL 背景组件**（#444）：抽取共享颜色解析工具 `lib/css-color`，在送入离屏 2D canvas 前先基于已挂载元素调用 `getComputedStyle(host).getPropertyValue(...)` 递归展开 `var(--…)` 及其 fallback，并增加哨兵校验防止未定义变量或非法色值静默退化为纯黑 `[0, 0, 0]`；同步修复 `LightRays`、`Beams`、`SoftAurora`、`Lightning`、`Silk`、`Plasma` 等 27 个 WebGL/Canvas 组件。

<!-- changelog-en:start -->
feat(ui): add phone status bar and safe-area layout to IPhone, Android, and PreviewSandbox; fix CSS `var(--…)` color parsing in LightRays and sibling WebGL backgrounds (#444 / #447)

- **IPhone / Android / PreviewSandbox** (#447): added `statusBar`, `statusBarTime`, `statusBarTone` (`"auto" | "light" | "dark"` using scoped `data-theme` tokens), and `homeIndicator` to `IPhone` and `Android` so screen content flows cleanly below the system status bar without being occluded by the Dynamic Island or punch-hole camera; `PreviewSandbox` forwards these props and deducts the exact safe-area height from the viewport to keep 1:1 edge-to-edge fitting.
- **LightRays & sibling WebGL backgrounds** (#444): extracted shared `lib/css-color` utilities that resolve `var(--…)` (including chained tokens and fallbacks) against the mounted host element via `getComputedStyle` before offscreen 2D canvas conversion, with sentinel validation so invalid or unresolved values fall back cleanly instead of silently turning `[0, 0, 0]` black; migrated `LightRays`, `Beams`, `SoftAurora`, `Lightning`, `Silk`, `Plasma`, and 21 other WebGL/Canvas components.
<!-- changelog-en:end -->
