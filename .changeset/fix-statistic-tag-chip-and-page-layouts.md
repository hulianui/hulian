---
"@hulianui/ui": patch
---

fix(ui): 修复 `Statistic` 动效色继承与 `Tag` / `Chip` 在 `flex-col` 下的拉伸问题

- **Statistic**：`animate` 启用 `<NumberTicker />` 时补充 `text-inherit`，避免默认 `text-foreground` 盖掉 `valueStyle.color`（深色卡片上数值变黑）。
- **Tag / Chip**：基础样式补充 `w-fit`，防止在 `flex-col`（默认 `items-stretch`）容器中被横向拉满整行，同时保持 `items-center` 居中与 `className="w-full"` 覆盖能力。

<!-- changelog-en:start -->
fix(ui): inherit value color in animated `Statistic` and prevent `Tag` / `Chip` from stretching in `flex-col`

- **Statistic**: pass `text-inherit` to `<NumberTicker />` when `animate` is enabled so `valueStyle.color` is no longer overridden by `text-foreground`.
- **Tag / Chip**: add `w-fit` to base styles so tags and chips keep their intrinsic width inside `flex-col` containers while still supporting `items-center` and `className="w-full"` overrides.
<!-- changelog-en:end -->
