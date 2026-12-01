---
"@hulianui/ui": minor
---

feat(ui): 补齐原型预览、设备横竖屏、轻克制胶囊 Tab 与密码门禁 6 项能力（#434–#439）

- **Tabs / Segmented**（#434）：`TabsList` 新增 `shape="pill"`（全圆胶囊轨道与滑块）、`indicator="dot"`（选中文字保持 `text-foreground font-semibold` 高对比，前置 6px `tone` 强调圆点）及 `variant="pill"`（无凹槽透明画布 + 悬浮纯白圆角块，原生支持 `orientation="vertical"` 竖排窄侧栏分类导航）；`Segmented` 同步新增 `indicator="dot"` 与 `equalWidth={false}`（按内容自适应宽）。
- **PreviewSandbox**（#435 / #436 / #437 / #439）：新增外部/托管 URL `src` 模式及 `allow` / `referrerPolicy` / `apiRef`（提供命令式 `reload()`）；新增 `desktopFrame="safari" | "chrome" | "window" | "none"` 及 `frameUrl` / `frameTitle` / `frameHeaderExtra`，支持桌面与自由视口联动库内浏览器/窗口外壳并统一参与 `frameScale` 自适应缩放；新增 `orientation="portrait" | "landscape"` 翻转对应机型视口并透传至设备外壳；新增无设备框模式下的 `elevated` 悬浮圆角阴影与 `stageClassName`。
- **IPhone / Android / Tablet**（#437）：由真源 `lib/device-metrics` 统一推导横竖屏机身几何，新增 `orientation="portrait" | "landscape"`，横屏自动交换内屏逻辑尺寸并将灵动岛、打孔摄像头与前置摄像头同步定位到左侧居中，保持内屏比例恒等无白边。
- **LoginForm / Input**（#438）：`LoginForm` 新增 `mode="password-only"` / `showUsername={false}`（隐藏账号框并跳过 `username` 必填校验）、`submitLabel` 覆写提交文案与默认密码显隐切换 `passwordToggle`；`Input` 新增 `passwordToggle` 属性，在 `type="password"` 时提供带无障碍国际化 `aria-label` 的明文切换按钮。

<!-- changelog-en:start -->
feat(ui): close 6 consumer gaps across Tabs, Segmented, device frames, PreviewSandbox, LoginForm, and Input (#434–#439)

- **Tabs / Segmented** (#434): added `shape="pill"`, `indicator="dot"` (high-contrast `text-foreground font-semibold` active label with a leading 6px `tone` dot), and trackless floating `variant="pill"` (supporting both horizontal and `orientation="vertical"` category sidebars) to `TabsList`; added matching `indicator="dot"` and content-sized `equalWidth={false}` to `Segmented`.
- **PreviewSandbox** (#435 / #436 / #437 / #439): added hosted/external URL `src` mode with `allow`, `referrerPolicy`, and imperative `apiRef.current.reload()`; added `desktopFrame="safari" | "chrome" | "window" | "none"` with `frameUrl`, `frameTitle`, and `frameHeaderExtra` to wrap desktop and custom viewports in built-in browser/window shells with unified `frameScale` fitting; added `orientation="portrait" | "landscape"` to swap device viewports and forward orientation to device frames; added frameless `elevated` surface/shadow styling and `stageClassName`.
- **IPhone / Android / Tablet** (#437): added `orientation="portrait" | "landscape"` derived from `lib/device-metrics`, swapping inner screen dimensions and rotating the Dynamic Island, punch-hole camera, and front bezel camera to the left edge center while preserving exact screen-to-viewport aspect ratio.
- **LoginForm / Input** (#438): added `mode="password-only"` / `showUsername`, `submitLabel`, and `passwordToggle` to `LoginForm`; added `passwordToggle` to `Input` for built-in show/hide password toggling with localized accessible labels.
<!-- changelog-en:end -->
