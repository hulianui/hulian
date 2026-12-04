---
"@hulianui/ui": patch
---

fix(motion): 修复弹层条目交错淡入期间禁用项被临时拉亮、展开结束后才骤然置灰的问题

- **Motion / Menu / Select / Navbar**：`usePopupContinuity` 与 `NavbarMenu` 的条目交错淡入结束帧不再硬编码 `opacity: 1`，改为省略 `opacity` 由 WAAPI 隐式取元素底层计算值（如 `MenuItem` / `SelectItem` 的 `data-[disabled]:opacity-[var(--hl-opacity-disabled,0.5)]`）。修复 `RowActions` 溢出菜单等弹层展开时禁用项先渐显到 100% 不透明度、动画结束才瞬间置灰的闪烁问题。

<!-- changelog-en:start -->
fix(motion): preserve disabled item opacity during popup stagger enter animation

- **Motion / Menu / Select / Navbar**: omit `opacity: 1` from the end keyframe of item stagger animations in `usePopupContinuity` and `NavbarMenu` so WAAPI implicitly targets each item's computed CSS opacity (e.g. `data-[disabled]:opacity-[var(--hl-opacity-disabled,0.5)]` on `MenuItem` and `SelectItem`). Prevents disabled items in `RowActions` overflow menus and `Select` popups from fading up to full opacity and abruptly dimming only after the menu finishes opening.
<!-- changelog-en:end -->
