---
slug: region-cascader
name: RegionCascader
category: forms
group: advanced
tags: []
exports: [RegionCascader, sliceLevel, cnDivisions]
status: enriched
---

# RegionCascader

> 逐级选出中国的省、市、区，内置行政区划数据 · forms/advanced

## 何时用

需要让用户选中国省/市/区县时用，行政区划数据已内置（`cnDivisions`），无需自备数据源。若是通用任意层级树选择用 [TreeSelect](../tree-select/tree-select.md)；若选国家/地区用 [CountrySelect](../country-select/country-select.md)。

## 导入
```ts
import { RegionCascader, sliceLevel, cnDivisions } from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| value | `string[]` | - | 受控值：行政区划 code 路径，如 `["11","1101","110101"]` |
| defaultValue | `string[]` | - | 非受控初值 |
| level | `2 \| 3` | `3` | 联动层级：3=省/市/区县；2=省/市 |
| showSearch | `boolean` | `true` | 浮层内搜索框，输"浦东"直达 |
| changeOnSelect | `boolean` | `false` | 允许选到中间级即提交（不必到末级） |
| placeholder | `string` | 随 `level` 变化 | 触发器占位文案（3 级默认 `"请选择省/市/区"`，2 级默认 `"请选择省/市"`） |
| size | `"sm" \| "md" \| "lg"` | `"md"` | 触发器尺寸 |
| disabled | `boolean` | `false` | 禁用 |
| invalid | `boolean` | `false` | 无效态 |
| className | `string` | - | 透传到触发器 |

## Events

| 事件 | 类型 | 说明 |
|------|------|------|
| onChange | `(codes: string[], names: string[]) => void` | 变更回调，同时给 code 路径与名称路径（表单常存名称） |

## 示例
```tsx
const [codes, setCodes] = useState<string[]>([]);
const [names, setNames] = useState<string[]>([]);
<RegionCascader
  value={codes}
  onChange={(c, n) => { setCodes(c); setNames(n); }}
  showSearch
/>

// 默认值回显（广东省/广州市）+ 两级
<RegionCascader level={2} defaultValue={["44", "4401"]} />
```

## 禁忌 / 坑

- `onChange` 给两个数组：code 路径与 name 路径。表单存名称时取第二参，但受控 `value` 要回传的是 **code 路径**（第一参），两者别搞反。
- `value` 必须是合法的 code 链路（每级 code 是上级的子项），否则浮层无法定位回显。
- 触发器是 `role="combobox"` 的按钮：未在 Props 里列出的原生属性（`aria-*` / `data-*` / `id` / `title` / `onBlur` …）落到**它**身上，不是外层容器 —— 读屏念的、能聚焦的都是它（#293）。
- 放进 [Field](../field/field.md) 时，`label` 的 `htmlFor`、`aria-describedby`、`invalid` 与 `disabled` 会自动串到触发器上；`<Field required>` 注入的 `aria-required` 同理。**0.54.0 之前这条链是断的**（label 指向一个不存在的 id，读屏念不出字段名），升级后无需改调用代码。
- 测试里按角色取触发器要用 `getByRole("combobox")`，不再是 `"button"`。

## 相关
[SecretField](../secret-field/secret-field.md) · [Combobox](../combobox/combobox.md) · [Listbox](../listbox/listbox.md) · [Mentions](../mentions/mentions.md) · [InputOTP](../input-otp/input-otp.md) · [Rating](../rating/rating.md)
