---
"@hulianui/tokens": patch
---

fix(tokens): 微调亮色主色 `--brand-700` 与悬停 `--brand-800` 明度以通过 WCAG AA 浅底对比度门禁

- 将 `--brand-700` 调整为 `oklch(0.49 0.164 256)`（`#065dba`）、`--brand-800` 调整为 `oklch(0.43 0.142 256)`（`#064d9b`），并同步更新亮色 `[data-accent-scope]` 公式。
- 亮色下 `bg-primary/10`、`bg-primary/12` 叠在晨雾蓝页底（`--gray-50`）和弱底（`--gray-100`）上时的主色文字对比度均达到 `4.54–4.97:1`，满足 WCAG AA 4.5:1 要求。

<!-- changelog-en:start -->
fix(tokens): deepen light primary `--brand-700` and hover `--brand-800` for WCAG AA contrast on tinted surfaces

- Adjust `--brand-700` to `oklch(0.49 0.164 256)` (`#065dba`) and `--brand-800` to `oklch(0.43 0.142 256)` (`#064d9b`), keeping light `[data-accent-scope]` formulas aligned.
- Ensures `text-primary` on light `bg-primary/10` and `bg-primary/12` over morning-mist `--gray-50` and `--gray-100` surfaces achieves `4.54–4.97:1` contrast (passing the 4.5:1 WCAG AA threshold).
<!-- changelog-en:end -->
