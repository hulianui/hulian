---
"@hulianui/ui": patch
---

fix(diagram): 修复 SequenceDiagram 箭头穿入激活条、长文案底框盖白激活条及 StepsDiagram 中文折行溢出（#487）

- **SequenceDiagram**：按当前行 `y` 判断源/目标参与者是否处于激活区间，对激活端沿方向水平缩进至激活条外缘（含呼吸缝），自调用消息同样从激活条外侧出发并返回，消除箭头刺入激活条内部的问题。
- **SequenceDiagram**：按相邻列与跨列跨度均摊的 `estimateTextWidth` 动态计算列宽（上限 320px），并对超长文案支持最多 2 行按视觉宽度自动折行与动态行距，同时在偶数跨度中点落于中间激活条时自动避让，避免标签白色底框覆盖左右激活条。
- **StepsDiagram**：将 `wrapDetail` 从按 JS `.length` 字符数切分改为基于 `estimateTextWidth` 的视觉宽度折行，修复中英文混排说明贴近或溢出卡片右边界的问题。

<!-- changelog-en:start -->
fix(diagram): prevent SequenceDiagram arrows and long labels from overlapping activation bars and wrap StepsDiagram details by visual width (#487)

- **SequenceDiagram**: check whether source and target actors are active at each message row `y` and inset endpoints to the outer edge of activation bars (plus breathing gap), including self-calls, preventing arrowheads and tails from piercing activation bars.
- **SequenceDiagram**: dynamically compute column width from `estimateTextWidth` across adjacent and multi-span messages (capped at 320px), wrap extra-long labels up to 2 lines with adaptive row spacing, and offset even-span labels away from active intermediate bars so label backgrounds never mask activation bars.
- **StepsDiagram**: replace `.length`-based detail wrapping with `estimateTextWidth`-based visual-width wrapping so CJK and mixed-script step descriptions no longer clip against the right card border.
<!-- changelog-en:end -->
