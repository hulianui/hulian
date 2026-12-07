---
slug: date-range-picker
name: DateRangePicker
category: forms
group: datetime
tags: []
exports: [DateRangePicker, DateTimeRangePicker]
status: enriched
---

# DateRangePicker

> 日期区间 · 自研零依赖双面板范围日历（日 / 周 / 月 / 年四档粒度，支持日期时间区间 `showTime` / `DateTimeRangePicker`）+ Popover 引擎 + 快捷预设/min-max/disabledDate · 定宽字符串数组受控 · forms/datetime

## 何时用

选一段**区间**（起止两端）时用，自带双面板并排 + 快捷预设。`picker` 决定粒度：日（默认）/ 周 / 月 / 年，分别对应 `daterange` / `weekrange` / `monthrange` / `yearrange`；开 `showTime` 或直接使用 `DateTimeRangePicker` 可选日期时间区间（`datetimerange`）。选单个日期用 [DatePicker](../date-picker/date-picker.md)；连时间一起选用 [DateTimePicker](../date-time-picker/date-time-picker.md)；月历常驻铺开用 [Calendar](../calendar/calendar.md)。全库日期族都是零依赖自研，值一律是定宽字符串。

## 导入
```ts
import { DateRangePicker, DateTimeRangePicker } from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| value | `[string, string] \| null` | - | 受控值 `[start, end]`，形状随 `picker` 与 `showTime`（`YYYY-MM-DD` / `YYYY-MM-DD HH:mm[:ss]` / `YYYY-Www` / `YYYY-MM` / `YYYY`）；`null` = 已清空；传入即受控 |
| defaultValue | `[string, string] \| null` | - | 非受控初始值 |
| picker | `"date" \| "week" \| "month" \| "year"` | `"date"` | 选择粒度，与 [DatePicker](../date-picker/date-picker.md) 的同名 prop 同义。面板形态随之变化：两个月历（日/周）/ 两个年份页（各 12 个月）/ 两个 12 年段 |
| weekStartsOn | `0 \| 1` | `picker="week"` 为 `1`，其余为 `0` | 周起始日：`0` = 周日，`1` = 周一 |
| showTime | `boolean` | `false` | 开启日期时间区间模式（对标 `datetimerange`，仅 `picker="date"` 生效；也可直接使用导出的 `<DateTimeRangePicker />`），选完起止日期后在面板底部调整起止时间并点「确定」提交，自动保证起止先后 |
| withSeconds | `boolean` | `false` | `showTime` 模式下是否精确到秒（`HH:mm:ss`） |
| minuteStep | `number` | `1` | `showTime` 模式下分钟步进（如 `5` / `15`） |
| secondStep | `number` | `1` | `showTime` 模式下秒钟步进（`withSeconds` 开启时生效） |
| size | `"sm" \| "md" \| "lg"` | `"md"` | 触发器尺寸档，刻度与 [Input](../input/input.md) 一致（32 / 40 / 48px）；面板里日期格的几何不随之变化 |
| minDate | `string` | - | 最早可选日，**恒为 ISO `YYYY-MM-DD`，不随 `picker` 变**；月/年粒度下按「整段都超界才禁」判定 |
| maxDate | `string` | - | 最晚可选日，口径同 `minDate` |
| disabledDate | `(isoDate: string) => boolean` | - | 自定义禁用，入参恒为 ISO `YYYY-MM-DD`；月/年粒度下只按该段**首日**问一次 |
| presets | `boolean \| DateRangePreset[]` | `true` | 快捷预设：`true`/省略 = 该粒度的默认档（日：今天/最近 7 天/最近 30 天/本月；周：本周/最近 4 周/最近 12 周；月：本月/最近 3 个月/最近 6 个月/今年；年：今年/最近 3 年/最近 5 年）；数组 = 自定义；`false` = 隐藏 |
| placeholder | `[string, string]` | 随 `picker` | 占位文案 [开始, 结束]，默认「开始日期 / 开始周 / 开始月份 / 开始年份」 |
| displayFormat | `string` | 随 `picker` 与 `showTime` | 展示格式（dayjs format），默认 `YYYY-MM-DD` / `YYYY-MM-DD HH:mm[:ss]` / `YYYY-Www` / `YYYY-MM` / `YYYY`；对外受控值的形状不受它影响 |
| disabled | `boolean` | `false` | 禁用 |
| readOnly | `boolean` | `false` | 只读：可打开查看，无端点选择/无预设/无清除 |
| className | `string` | - | 容器类名 |

## Events

| 事件 | 类型 | 说明 |
|------|------|------|
| onValueChange | `(range: [string, string] \| null) => void` | 区间变化（含清空 → null） |

`DateRangePreset`：`{ label: string; getValue: () => [string, string] }`，点击时调用、可基于"今天"动态计算。

## 示例
```tsx
function Demo() {
  const [v, setV] = useState<[string, string] | null>(null);
  return <DateRangePicker value={v} onValueChange={setV} />;
}
```
```tsx
<DateRangePicker
  defaultValue={["2026-06-10", "2026-06-12"]}
  minDate="2026-06-01"
  maxDate="2026-06-30"
  disabledDate={(iso) => {
    const day = new Date(iso + "T00:00:00").getDay();
    return day === 0 || day === 6; // 禁用周末
  }}
/>
```
```tsx
// 月份区间（对标 el-date-picker 的 type="monthrange"）：值形状变成 ["YYYY-MM", "YYYY-MM"]，
// 预设换成本月 / 最近 3 个月 / 最近 6 个月 / 今年。
<DateRangePicker picker="month" value={months} onValueChange={setMonths} />

// 只让选到当月为止：maxDate 仍写 ISO 日期，月粒度下「整月都超界才禁」，
// 所以当月可选、之后的月份灰掉——这正是「点右面板的 7 月拿到明年 7 月」那个坑的解法。
<DateRangePicker picker="month" maxDate={new Date().toISOString().slice(0, 10)} />

// 年份区间：一页 12 年，两页不重叠
<DateRangePicker picker="year" defaultValue={["2024", "2026"]} />

// 周区间：值形状为 ["YYYY-Www", "YYYY-Www"]，默认周一为每周第一天
<DateRangePicker picker="week" defaultValue={["2026-W20", "2026-W24"]} />

// 日期时间区间：等价于 <DateRangePicker showTime />，支持 withSeconds 精确到秒
<DateTimeRangePicker defaultValue={["2026-06-08 09:00", "2026-06-20 18:00"]} />
<DateTimeRangePicker withSeconds defaultValue={["2026-06-08 09:00:00", "2026-06-20 18:30:00"]} />
```

## 禁忌 / 坑

- 受控/非受控二选一：给 `value` 走受控须配 `onValueChange`；只想要初值用 `defaultValue`，别同时给。
- 对外受控值恒为**定宽字符串**数组（不是 Date），形状由 `picker` 与 `showTime` 决定：`YYYY-MM-DD` / `YYYY-MM-DD HH:mm[:ss]` / `YYYY-Www` / `YYYY-MM` / `YYYY`。`displayFormat` 只改触发器上的展示，回传值不变。
- **`minDate` / `maxDate` / `disabledDate` 恒按 ISO 日期说话**，不随 `picker` 变。月/年粒度下的判定是「整段都超界才禁」：`maxDate="2026-06-15"` 时 `2026-06` 仍可选，`2026-07` 才灰掉。想连当月一起禁就把 `maxDate` 写到上一段的末尾（`2026-05-31`）。
- 月/年粒度下 `disabledDate` 每段只被问一次，入参是该段**首日**（`2026-09-01` 代表整个 9 月）。别在里面写按「日」判断的逻辑（如禁周末），那在这两档没有意义。
- 年份页是 **12 年整段**（不是十年段），因为两页并排时十年段的首尾补位年会让同一个年份在左右两页各出现一次。
- `disabledDate` 入参是 ISO 字符串，自己拼 `new Date(iso + "T00:00:00")` 算 getDay 时注意时区，别直接 `new Date(iso)`（会按 UTC 解析偏一天）。
- 触发器是 `role="combobox"` 的按钮：未在 Props 里列出的原生属性（`aria-*` / `data-*` / `id` / `title` / `onBlur` …）落到**它**身上，不是外层容器 —— 读屏念的、能聚焦的都是它（#293）。
- 放进 [Field](../field/field.md) 时，`label` 的 `htmlFor`、`aria-describedby`、`invalid` 与 `disabled` 会自动串到触发器上；`<Field required>` 注入的 `aria-required` 同理。**0.54.0 之前这条链是断的**（label 指向一个不存在的 id，读屏念不出字段名），升级后无需改调用代码。
- 测试里按角色取触发器要用 `getByRole("combobox")`，不再是 `"button"`。

## 相关
[Calendar](../calendar/calendar.md) · [DatePicker](../date-picker/date-picker.md) · [DateTimePicker](../date-time-picker/date-time-picker.md) · [TimeField](../time-field/time-field.md) · [Button](../button/button.md) · [ShimmerButton](../shimmer-button/shimmer-button.md)
