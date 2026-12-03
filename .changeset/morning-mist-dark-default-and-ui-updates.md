---
"@hulianui/tokens": minor
"@hulianui/ui": minor
---

feat(tokens,ui): 晨雾蓝+亮果蓝新主色、全局默认暗色主题、AccentScope 变色防闪白及多项组件增强

- **@hulianui/tokens**：主色与中性灰切换为晨雾蓝 + 亮果蓝（默认色相 `256`），全阶梯落在 sRGB 色域内；全局默认主题调整为暗色，同时保留双向主题孤岛覆盖能力。
- **Theme / AccentScope**：`ThemeProvider` 与 `AnimatedThemeToggler` 默认主题切为 `"dark"`，`AccentScope` 品牌色相更新为 `256`。
- **Brand / Segmented**：在 `AccentScope` 色相过渡期间改用非继承的 `background-color` / `bg-clip-text` 着色并去掉嵌套颜色过渡，修复 Chromium 下 Logo 与语言切换器变色首帧闪白的问题。
- **新组件与布局能力**：新增 `SettingsLayout`（含 `SettingsPanel` / `SettingSection` / `SettingRow`）、`FormSection` 与 `AuthLayout`。
- **组件增强**：`DialogContent` / `ModalForm` 新增 `size`（`sm | md | lg | xl`）宽度档位；`Table` 纯树形模式支持内联展开、`treeLine` 与 `treeColumnId`；`TabsPanel` 新增 `focusable` 属性；优化 `Command` / `RouteTabs` / `RowActions` / `SearchForm` 细节样式。

<!-- changelog-en:start -->
feat(tokens,ui): Morning Mist & Berry Blue palette, dark-default theme, flicker-free AccentScope transitions, and UI enhancements

- **@hulianui/tokens**: replace the primary blue and neutral gray scales with Morning Mist Blue + Berry Blue (brand hue `256`, all steps within sRGB gamut), and make dark mode the global default while preserving bidirectional theme islands.
- **Theme / AccentScope**: default `ThemeProvider` and `AnimatedThemeToggler` to `"dark"`, and update `AccentScope` brand hue to `256`.
- **Brand / Segmented**: paint `Brand` masked glyphs and `Segmented` selected brand labels inside `AccentScope` via non-inherited `background-color` / `bg-clip-text` without nested color transitions, fixing white flash frames in Chromium during hue transitions.
- **New layouts & sections**: add `SettingsLayout` (`SettingsPanel`, `SettingSection`, `SettingRow`), `FormSection`, and `AuthLayout`.
- **Component enhancements**: add `size` (`sm | md | lg | xl`) to `DialogContent` and `ModalForm`; support inline tree expanders, `treeLine`, and `treeColumnId` in `Table`; add `focusable` to `TabsPanel`; refine `Command`, `RouteTabs`, `RowActions`, and `SearchForm` styling.
<!-- changelog-en:end -->
