---
"@hulianui/ui": patch
---

fix(ui): 修复组件在 CSS `transform: scale` 祖先容器下的双重缩放与错位问题

- **FitScreen / SlideDeck / ASCIIText / PixelCard**：优先读取未变换的布局尺寸 `clientWidth` / `clientHeight`（jsdom 无布局时回退 `getBoundingClientRect()`），避免在缩放画布或缩略图预览里被二次缩小。
- **GooeyNav / TrueFocus / AnimatedBeam**：换算子元素相对坐标与尺寸时扣除祖先缩放系数，修复指示药丸、焦点框与连接光束在缩放容器内的偏移。

<!-- changelog-en:start -->
fix(ui): prevent double-scaling and coordinate drift inside CSS-transformed ancestors

- **FitScreen / SlideDeck / ASCIIText / PixelCard**: prefer untransformed `clientWidth` / `clientHeight` over `getBoundingClientRect()` (with fallback for jsdom), preventing double downscaling inside zoomed canvases and gallery thumbnails.
- **GooeyNav / TrueFocus / AnimatedBeam**: normalize relative bounding boxes by the ancestor transform scale factor so indicator pills, focus brackets, and beams stay aligned inside scaled containers.
<!-- changelog-en:end -->
