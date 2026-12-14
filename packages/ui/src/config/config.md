---
slug: config
name: Config
category: uncatalogued
group: 
tags: []
exports: [ConfigProvider]
status: enriched
---

# Config

> 全局配置根：承载 i18n（locale）与跨页面组件偏好桥接（proTable）。 · uncatalogued

## 何时用

应用最外层注入全局 Locale（i18n 文案）或跨页面表格偏好（`proTable`：全站行密度同步 + 按 `persistenceKey` 持久化列展示），裹在与 ThemeProvider 同层。组件级文案或单表特例覆盖请就近传 prop，不用为单点改 Provider；主题/暗色由 ThemeProvider 负责。

## 导入
```ts
import { ConfigProvider } from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| locale | `Locale` | `zhCN` | 全局 Locale（用导出的 zhCN/enUS 或 spread 自定义） |
| proTable | `ProTableConfig` | - | 全局 ProTable 偏好与持久化桥接：`{ density?, onDensityChange?, defaultPersistenceKey?, columnVisibilityMap?, onColumnVisibilityChange? }` |

## Slots

| 插槽 | 类型 | 说明 |
|------|------|------|
| children* | `ReactNode` | 子树 |

## 示例
```tsx
import { ConfigProvider } from "@hulianui/ui";
// zhCN / enUS 同包导出

// 应用最外层，与 ThemeProvider 同层
<ConfigProvider locale={enUS}>
  <App />
</ConfigProvider>

// 缺省即 zhCN，可不传 locale
<ConfigProvider>
  <App />
</ConfigProvider>
```

## 禁忌 / 坑

- 主题/暗色切换由 `ThemeProvider` 负责，不归 `ConfigProvider`。
- 自定义 locale 建议 spread 内置 `zhCN`/`enUS` 再覆盖，避免漏键。
- 用 `proTable.defaultPersistenceKey`（如当前路由模板）自动接管全站列表时，同页面内挂载多张 `ProTable` 须各自显式传 `persistenceKey`（或对临时表传 `persistenceKey={false}`），否则开发期会触发键冲突告警。

## 相关
—
