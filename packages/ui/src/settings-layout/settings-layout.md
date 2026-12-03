---
slug: settings-layout
name: SettingsLayout
category: layout
group: container
tags: []
exports: [SettingsLayout, SettingsPanel, SettingSection, SettingRow]
status: enriched
---

# SettingsLayout

> 分栏设置骨架：左侧竖排分类导航 + 右侧卡片化设置内容区 · layout/container

## 何时用

系统配置、工作区设置、个人偏好等分组较多的中后台设置页面使用，提供左侧竖排分类导航（窄屏自动折叠到顶部）与右侧卡片化分组列表；普通整页壳体用 [Layout](../layout/layout.md)，单行标签页切换用 [Tabs](../tabs/tabs.md)。

## 导入
```ts
import { SettingsLayout, SettingsPanel, SettingSection, SettingRow } from "@hulianui/ui"
```

## Props

### SettingsLayout

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `items` * | `SettingsNavItem[]` | - | 左侧分类导航项列表（含 `value` / `label` / `icon` / `badge` / `disabled`） |
| `value` | `string` | - | 受控当前选中分类 |
| `defaultValue` | `string` | 首个可用项 | 非受控初始选中分类 |

### SettingsNavItem

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `value` * | `string` | - | 唯一标识，对应 `SettingsPanel.value` |
| `label` * | `ReactNode` | - | 导航标签文案 |
| `icon` | `ReactNode` | - | 前置图标（由组件统一约束为 16px） |
| `badge` | `ReactNode` | - | 尾部状态标记（如未保存圆点或计数标签） |
| `disabled` | `boolean` | `false` | 是否禁用该导航项 |

### SettingsPanel

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `value` * | `string` | - | 与 `SettingsNavItem.value` 对应的唯一值 |
| `maxWidth` | `"sm" \| "md" \| "lg" \| "full"` | `"lg"` | 内容最大宽度档位 |

### SettingSection

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `size` | `ListSize` | `"lg"` | 行密度（透传 `List.size`） |

### SettingRow

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `control` | `ReactNode` | - | 右侧单个表单控件（如 `Switch` / `Select` / `Input`） |
| `actions` | `ReactNode[]` | - | 右侧多个动作节点（与 `control` 二选一，优先使用 `actions`） |

## Events

| 事件 | 类型 | 说明 |
|------|------|------|
| `SettingsLayout.onValueChange` | `(value: string) => void` | 分类切换回调 |

## Slots

| 插槽 | 类型 | 说明 |
|------|------|------|
| `SettingsLayout.navHeader` | `ReactNode` | 左侧导航顶部扩展区（如搜索框） |
| `SettingsLayout.navFooter` | `ReactNode` | 左侧导航底部固定区（如全局动作按钮） |
| `SettingsLayout.children` | `ReactNode` | 右侧面板集合（放多个 `SettingsPanel`） |
| `SettingsPanel.title` | `ReactNode` | 面板顶部主标题 |
| `SettingsPanel.description` | `ReactNode` | 面板顶部说明文案 |
| `SettingsPanel.extra` | `ReactNode` | 标题行右侧操作区（如保存按钮） |
| `SettingsPanel.children` | `ReactNode` | 面板正文内容 |
| `SettingSection.title` | `ReactNode` | 分组卡片上方的小标题 |
| `SettingSection.description` | `ReactNode` | 分组标题下方可选补充说明 |
| `SettingSection.extra` | `ReactNode` | 分组标题右侧附加内容 |
| `SettingSection.children` | `ReactNode` | 分组内的 `SettingRow` 列表 |
| `SettingRow.title` | `ReactNode` | 设置项标题（使用 `children` 自定义左侧内容时可省略） |
| `SettingRow.description` | `ReactNode` | 设置项说明文案 |
| `SettingRow.children` | `ReactNode` | 自定义左侧内容，提供时替代默认 `title`/`description` |

## 示例
```tsx
<SettingsLayout
  items={[
    { value: "general", label: "通用" },
    { value: "security", label: "安全" },
  ]}
>
  <SettingsPanel value="general" title="通用设置" description="管理工作区基础偏好">
    <SettingSection title="通知">
      <SettingRow
        title="邮件提醒"
        description="重要变更通过邮件同步"
        control={<Switch defaultChecked />}
      />
    </SettingSection>
  </SettingsPanel>
</SettingsLayout>
```

## 禁忌 / 坑

- `SettingsLayout` 内部基于垂直 `Tabs`，受控模式下请同时传入 `value` 与 `onValueChange`；不要与 `defaultValue` 混用。
- `SettingRow` 同时传入 `actions` 和 `control` 时优先渲染 `actions`。

## 相关

- [Layout](../layout/layout.md)
- [Tabs](../tabs/tabs.md)
- [List](../list/list.md)
