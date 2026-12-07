---
slug: skeleton
name: Skeleton
category: data-display
group: placeholder
tags: []
exports: [Skeleton, TableSkeleton, CardSkeleton, ListSkeleton]
status: enriched
---

# Skeleton

> 用占位骨架预留内容位置，等待数据到达 · data-display/placeholder

## 何时用

数据加载中、需要给页面留出与真实内容同形的占位时用 `Skeleton`，列表/卡片/表格场景直接用对应预设少写排版。它表达「正在加载」——加载完成但确实没数据用 [Empty](../empty/empty.md)；表格本体用 [Table](../table/table.md)/[ProTable](../pro-table/pro-table.md)，加载态再叠 `TableSkeleton`。

## 导入
```ts
import { Skeleton, TableSkeleton, CardSkeleton, ListSkeleton } from "@hulianui/ui"
```

## Props

### Skeleton

`Skeleton` 继承 `div` 原生属性（`style` 除外），并带 CVA 变体：

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| shape | `"text" \| "circle" \| "rect"` | `"text"` | 占位形状 |

### TableSkeleton

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| rows | `number` | `6` | 表格占位行数 |
| cols | `number` | `4` | 每行列数 |
| label | `string` | 跟随 `ConfigProvider` | 无障碍加载文案（`aria-label`），未传时默认中文 `"加载中"` |

### CardSkeleton

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| count | `number` | `3` | 卡片占位数量 |
| label | `string` | 跟随 `ConfigProvider` | 无障碍加载文案（`aria-label`），未传时默认中文 `"加载中"` |

### ListSkeleton

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| rows | `number` | `5` | 列表占位行数 |
| label | `string` | 跟随 `ConfigProvider` | 无障碍加载文案（`aria-label`），未传时默认中文 `"加载中"` |

## 示例
```tsx
// 基础三形状（尺寸由 className 控制）
<Skeleton className="w-32" />
<Skeleton shape="circle" className="size-10" />
<Skeleton shape="rect" className="h-16 w-32" />

// 组合预设（尺寸靠外层容器约束）
<div className="w-72"><ListSkeleton rows={3} /></div>
<div className="w-full max-w-md"><CardSkeleton count={2} /></div>
<div className="w-full max-w-md"><TableSkeleton rows={4} cols={4} /></div>
```

## 禁忌 / 坑

- 骨架本身是「无 chrome」的占位，预设（Card/List/Table）不自带边框/卡片容器；别再外层套一层 Card 造成双重边框。
- shimmer 是 motion 驱动的 `backgroundPosition` 补间，不是 CSS 动画 —— `motion-reduce:` 这类 Tailwind 类变体够不着它；但骨架块本身是静态 DOM，headless 截图能正常显形，无需特殊处理。
- `prefers-reduced-motion: reduce` 下**组件自己退成静态灰块**（#350）：占位形状照旧，只去掉扫光与那层渐变，三个预设走同一个原语因此一并静止。这条偏好一律由库负责，不需要消费方做任何事。
- 预设读取 `ConfigProvider` 的运行时语言，因此属于客户端组件；服务端组件可以正常导入并渲染它们。

## 相关
[Empty](../empty/empty.md) · [Watermark](../watermark/watermark.md) · [Table](../table/table.md) · [Book3D](../book-3d/book-3d.md) · [ProTable](../pro-table/pro-table.md) · [PricingTable](../pricing-table/pricing-table.md)
