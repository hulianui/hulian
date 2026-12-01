---
"@hulianui/ui": patch
"@hulianui/tokens": patch
---

fix(ui,tokens): 修复 ModelViewer、TargetCursor、StickerPeel、StarBorder、OrbitImages、GhostCursor、GridScan、LightRays、PillNav 与 ScoreRing 的交互及渲染问题，并同步优化官网与业务 Demo 展示

- **ModelViewer**：修正纵向拖拽与松手惯性符号（`-dy`），使上下旋转与指针移动方向一致。
- **TargetCursor**：统一在 rAF 内驱动位移、缩放、自转与目标包裹（消除 CSS 独立 `rotate` 与 `transform` 叠乘导致的绕原点公转及悬停歪斜），四角改用显式双边描边还原 L 形准星，移除亮色主题下会致隐身的 `mix-blend-mode: difference`。
- **StickerPeel**：将 `drop-shadow` 移至 `clip-path` 外层并外扩裁剪边距，高光层改用白光加图像 `mask-image` 消除外部灰块与刀切阴影；同步修正背面卷边初始 `top` 公式，消除悬停起始过渡穿模。
- **StarBorder & tokens**：调整 `@keyframes hulian-star-border` 与光带几何渐变（`w-[200%] right-[-100%]` + `translate(0% → -50%)`），使上下流星光带全程明亮穿梭。
- **OrbitImages**：默认 `radiusX` 从 `700` 调整为 `560`，左右留出安全边距防止轨道子项被外层容器裁切。
- **GhostCursor**：消除 `premultipliedAlpha: false` 下的 `alpha²` 平方暗化，并以胶囊线段串联采样点提升烟雾拖尾清晰度与连续性（保持 4 采样点与 0.4 渲染缩放预算）。
- **GridScan / LightRays**：将 `useGlCanvas` 画布容器拆为独立的 `absolute inset-0 z-0` 底层，防止传入 `h-full` `children` 将 `<canvas>` 顶出可视区，并修复 `GridScan` 视差指针监听目标。
- **ScoreRing**：未显式传 `thickness` 时随 `size` 等比缩放环宽，并按净内径与行数自适应环心字号，修复小尺寸下内容撞环问题。
- **PillNav**：调整 `aria-label` 属性顺序支持外部覆盖，并在文档侧栏顶部换用 `PillNav`。

<!-- changelog-en:start -->
fix(ui,tokens): fix interaction and rendering issues in ModelViewer, TargetCursor, StickerPeel, StarBorder, OrbitImages, GhostCursor, GridScan, LightRays, PillNav, and ScoreRing, plus docs demo polish

- **ModelViewer**: invert vertical drag and inertia pitch delta (`-dy`) so upward/downward rotation matches pointer movement.
- **TargetCursor**: drive translation, click scale, idle spin, and target framing inside a single rAF loop (eliminating origin-orbiting from independent CSS `rotate` + `transform` and misaligned paused angles), use explicit two-edge L-bracket borders, and remove `mix-blend-mode: difference` that hid the cursor in light mode.
- **StickerPeel**: move `drop-shadow` outside `clip-path`, expand clip padding, mask white lighting to the sticker image alpha to eliminate outer gray boxes and hard shadow cuts, and align initial flap `top` with top clip padding to prevent hover-start clipping.
- **StarBorder & tokens**: update `@keyframes hulian-star-border` and comet band geometry (`w-[200%] right-[-100%]`, `translate(0% -> -50%)`) so top and bottom border trails remain vivid throughout the cycle.
- **OrbitImages**: lower default `radiusX` from `700` to `560` to leave horizontal clearance and prevent orbit items from clipping at container edges.
- **GhostCursor**: fix double-alpha darkening under `premultipliedAlpha: false` and connect trail samples with capsule segments for bright, continuous smoke while keeping the 4-sample / 0.4x render-scale budget.
- **GridScan / LightRays**: isolate the `useGlCanvas` mount element in an `absolute inset-0 z-0` layer so `h-full` `children` no longer push `<canvas>` below the viewport, and attach `GridScan` parallax listeners to the host container.
- **ScoreRing**: scale default `thickness` proportionally with `size` and adapt inner typography to net inner diameter and row count so compact rings never overflow.
- **PillNav**: allow callers to override `aria-label`, and adopt `PillNav` in the docs sidebar section switcher.
<!-- changelog-en:end -->
