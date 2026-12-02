---
"@hulianui/ui": minor
---

feat(ui,diagram): 升级导航、弹层、图集与对话框的连续过渡动效，并优化 54 种图示连线与画布对齐

- **连续过渡动效**：在 `motion` 工具中新增 FLIP 胶囊位移（`animatePillFlip` / `animatePanelEnter`）、弹层连续展开（`usePopupContinuity`）与抽屉手势拖拽关闭（`useSheetDragDismiss`），覆盖 `Tabs`、`Segmented`、`RouteTabs`、`TabBar`、`Navbar`、`NavigationMenu`、`Menu`、`Select`、`Popover`、`DatePicker`、`Dialog`、`Drawer`、`ActionSheet`、`Accordion`、`Collapsible` 与 `ImageViewer`；`Command` 新增可选 `triggerRef` prop，支持从触发器位置平滑展开。
- **图示画布与连线校准**：提升 `@hulianui/ui/diagram` 点阵画布对比度，增强 `computeConnectorLabelPlacement` 的连线避让与端口对齐能力，并校准全部 54 种图示演示规格与几何测试。
- **浏览器回归测试**：新增 `Tabs` 与 `Navbar` 浏览器回归用例，保障过渡动效与交互状态一致。

<!-- changelog-en:start -->
feat(ui,diagram): upgrade continuity transitions across navigation, overlays, galleries, and dialogs, and refine diagram alignment

- **Continuity transitions**: add FLIP pill motion (`animatePillFlip` / `animatePanelEnter`), popup continuity (`usePopupContinuity`), and sheet drag-to-dismiss (`useSheetDragDismiss`) utilities across `Tabs`, `Segmented`, `RouteTabs`, `TabBar`, `Navbar`, `NavigationMenu`, `Menu`, `Select`, `Popover`, `DatePicker`, `Dialog`, `Drawer`, `ActionSheet`, `Accordion`, `Collapsible`, and `ImageViewer`; add optional `triggerRef` prop to `Command` so the palette opens smoothly from its trigger bounds.
- **Diagram canvas and connector alignment**: improve dot-grid contrast in `@hulianui/ui/diagram`, extend `computeConnectorLabelPlacement` to avoid intersecting connector paths, and align all 54 diagram demo specs with updated geometry tests.
- **Browser regression coverage**: add browser regression tests for `Tabs` and `Navbar` transitions and navigation chrome.
<!-- changelog-en:end -->
