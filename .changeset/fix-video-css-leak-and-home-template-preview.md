---
"@hulianui/ui": patch
---

fix(video): 隔离 Vidstack 基础样式，不再污染全站 `<iframe>` 与 `<video>` 的 Tailwind 尺寸类

- 上游 `@vidstack/react/player/styles/base.css` 含有未分层、未限定作用域的 `:where(video:not([width]):not([height]), iframe:not([width]):not([height])) { width: 100%; aspect-ratio: 16/9 }`，在 Tailwind v4 下会压过所有 `@layer utilities` 的 `w-*` / `aspect-*` 工具类。
- 改为仅保留限定在 `[data-media-player]` / `[data-media-provider]` / `.vds-*` 作用域内的规则，并在支持 Cascade Layers 的浏览器中包入 `@layer base` 按需注入。

<!-- changelog-en:start -->
fix(video): scope Vidstack base styles to prevent overriding global `<iframe>` and `<video>` Tailwind utilities

- Upstream `@vidstack/react/player/styles/base.css` ships an unlayered, unscoped `:where(video:not([width]):not([height]), iframe:not([width]):not([height]))` rule that overrides `@layer utilities` `w-*` / `aspect-*` classes in Tailwind v4 across the entire app once `Video` is loaded.
- Replaced with scoped rules limited to `[data-media-player]`, `[data-media-provider]`, and `.vds-*`, wrapped in `@layer base` on browsers supporting CSS Cascade Layers.
<!-- changelog-en:end -->
