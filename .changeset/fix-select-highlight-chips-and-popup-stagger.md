---
"@hulianui/ui": patch
---

fix(select,motion): 修复 Select 首次展开高亮宽度不一致、chips 删除钮重叠及列表展开先后错位

- `usePopupContinuity` 改为基于 `offsetParent` 布局坐标并结合 `ResizeObserver` 监听面板与高亮项尺寸，在 `--anchor-width` 异步落位后实时同步高亮块宽高（同一高亮项尺寸重排时直接吸附，不触发横向拉伸动画）。
- `SelectItem` 将滑动高亮透明透出规则收窄为 `not-data-[selected]`，避免在 CSS 生成顺序上覆盖已选项 `data-[selected]:data-[highlighted]:bg-primary/20`。
- `SelectTrigger` 在 `display="chips"` + `removable` 下为视觉胶囊预留右侧删除槽位并与交互层共享布局，修复 `×` 按钮与文字重叠及逐项偏移。
- 列表展开交错入场同步覆盖 11–24 项尾部条目、分组标题与首次挂出的滑动高亮块，按展开方向匹配轻移位移，消除底部元素抢先于顶部显现的错位。

<!-- changelog-en:start -->
fix(select,motion): fix Select first-open highlight width, removable chip overlap, and popup stagger ordering

- Measure popup sliding highlight rects in `offsetParent` layout space and observe popup and active item resizes via `ResizeObserver` so width stays aligned once `--anchor-width` settles, snapping without horizontal FLIP stretch on same-item resize.
- Scope the sliding-highlight transparent background override in `SelectItem` with `not-data-[selected]` so it no longer overrides `data-[selected]:data-[highlighted]:bg-primary/20`.
- Reserve a matching trailing remove-button slot in visual `SelectTrigger` chips and share chip box classes with the interactive overlay to eliminate `×` overlap and drift.
- Sync stagger entrance across trailing items (11–24), group labels, and initial highlight mount with side-aware offsets so bottom elements no longer appear ahead of top options.
<!-- changelog-en:end -->
