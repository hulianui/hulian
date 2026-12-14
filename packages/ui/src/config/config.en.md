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

> Global configuration root · Supplies the i18n locale and cross-page ProTable preference bridging · uncatalogued

## When to Use

Place it near the application root alongside ThemeProvider to supply the global locale or account-level ProTable preferences (`proTable` for global density and per-table column visibility persistence). Override one component's copy or a single table's behavior through props instead of changing the provider. ThemeProvider owns color mode and themes.

## Import
```ts
import { ConfigProvider } from "@hulianui/ui"
```

## Props

| Name | Type | Default | Description |
|------|------|------|------|
| locale | `Locale` | `zhCN` | Global Locale (customized with exported zhCN/enUS or spread) |
| proTable | `ProTableConfig` | - | Global ProTable preference bridge: `{ density?, onDensityChange?, defaultPersistenceKey?, columnVisibilityMap?, onColumnVisibilityChange? }` |

## Slots

| Slot | Type | Description |
|------|------|------|
| children* | `ReactNode` | Subtree |

## Examples
```tsx
import { ConfigProvider } from "@hulianui/ui";
// zhCN and enUS are exported from the same package.

// Place it near the application root beside ThemeProvider.
<ConfigProvider locale={enUS}>
  <App />
</ConfigProvider>

// zhCN is the default, so locale may be omitted.
<ConfigProvider>
  <App />
</ConfigProvider>
```

## Usage Guidelines

- Color mode and themes belong to `ThemeProvider`, not `ConfigProvider`.
- Build a custom locale by spreading `zhCN` or `enUS` before overriding individual keys, so new or omitted keys retain a fallback.
- When `proTable.defaultPersistenceKey` is derived from the active route, give sibling `ProTable` instances on the same route distinct `persistenceKey` props (or `persistenceKey={false}` for transient tables) to prevent key collisions.

## Related
None.
