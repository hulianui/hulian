---
"@hulianui/tokens": minor
"@hulianui/ui": minor
---

feat(pro-table,search-form,card,tokens): 补齐全局留白与悬浮层级主题定制能力（#484）

- **ProTable**：根节点补齐 `data-slot="pro-table"`，外层内边距与块间距令牌化为 `--hl-pro-table-pad` / `--hl-pro-table-gap`（默认 `1rem`），支持在 `:root` 统一抬升列表页留白；内嵌 `SearchForm` 默认切为 `variant="embedded"` 消除双重阴影。
- **SearchForm**：新增 `variant`（`"card" | "embedded"`，默认 `"card"`）并在根节点暴露 `data-variant`；`embedded` 档提供无阴影、同心内圆角与 `bg-subtle` 浅底，适配 `ProTable` / `Card` 内嵌场景。
- **Card**：根节点补齐 `data-slot="card"` 与 `data-variant`（含 `render` 模式）；`size="md"` 默认间距改为回落读取全局 `--hl-card-px` / `--hl-card-py` / `--hl-card-header-py` / `--hl-card-footer-py`，可在 `:root` 一处统一覆写。
- **@hulianui/tokens**：正式导出柔和轻盈阴影预设 `@hulianui/tokens/shadows-soft.css`（兼容暗色默认与双向主题孤岛），并在 `preset-core.css` 同步补齐 `Card` 与 `ProTable` 容器间距 safelist。

<!-- changelog-en:start -->
feat(pro-table,search-form,card,tokens): add stable data-slot hooks, global spacing tokens, embedded SearchForm variant, and soft shadow preset (#484)

- **ProTable**: expose `data-slot="pro-table"` on the root element, tokenize outer padding and vertical spacing via `--hl-pro-table-pad` and `--hl-pro-table-gap` (defaulting to `1rem`), and default embedded `SearchForm` instances to `variant="embedded"` to eliminate nested card shadows.
- **SearchForm**: add `variant` (`"card" | "embedded"`, default `"card"`) with `data-variant` on the root form; `"embedded"` renders a flat, shadowless `bg-subtle` panel with a concentric inner radius.
- **Card**: expose `data-slot="card"` and `data-variant` on the root element (including `render` mode), and have default `size="md"` spacing fall back to global `:root` tokens (`--hl-card-px`, `--hl-card-py`, `--hl-card-header-py`, `--hl-card-footer-py`).
- **@hulianui/tokens**: export `@hulianui/tokens/shadows-soft.css` for low-contrast airy elevation in both dark-default and light themes (preserving bidirectional theme islands), and update the `preset-core.css` container-padding safelist for `Card` and `ProTable`.
<!-- changelog-en:end -->
