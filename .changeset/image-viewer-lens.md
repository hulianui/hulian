---
"@hulianui/ui": minor
---

feat(ui): ImageViewer 与 Image.preview 新增预览大图内悬停放大镜 `lens` 能力

- **ImageViewer**：新增可选 `lens?: boolean | ImageViewerLensConfig`（支持 `zoom` / `size` / `defaultEnabled`），开启后在顶部工具栏提供放大镜开关按钮并支持 `L` 键切换；1x 加载完成态下悬停大图呈现圆形局部放大镜，滚轮放大至 >1x 时自动让位给拖拽平移，零破坏性变更。
- **Image**：`ImagePreviewConfig` 同步新增 `lens` 并透传至内置 `ImageViewer`。

<!-- changelog-en:start -->
feat(ui): add hover magnifier `lens` mode to ImageViewer and Image.preview

- **ImageViewer**: added optional `lens?: boolean | ImageViewerLensConfig` (`zoom`, `size`, `defaultEnabled`) with a top-bar toggle button and `L` keyboard shortcut; shows a circular pointer-following magnifier over the loaded image at 1x scale and automatically yields to drag-to-pan when zoomed above 1x.
- **Image**: added `lens` to `ImagePreviewConfig` and forwarded it to the built-in `ImageViewer`.
<!-- changelog-en:end -->
