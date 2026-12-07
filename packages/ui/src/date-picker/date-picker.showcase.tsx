"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { DatePicker } from "./date-picker";
import type { CalendarPicker, CalendarWeekStartsOn } from "../calendar/calendar.types";

function Demo({
  picker = "date",
  weekStartsOn,
  size = "md",
  disabled,
  readOnly,
  clearable = true,
  showToday = true,
  initial = null,
}: {
  picker?: CalendarPicker;
  weekStartsOn?: CalendarWeekStartsOn;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  showToday?: boolean;
  initial?: string | null;
}) {
  const [v, setV] = useState<string | null>(initial);
  return (
    <DatePicker
      value={v}
      onValueChange={setV}
      picker={picker}
      weekStartsOn={weekStartsOn}
      size={size}
      disabled={disabled}
      readOnly={readOnly}
      clearable={clearable}
      showToday={showToday}
      aria-label="选择日期"
    />
  );
}

export const datePickerShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "点触发器弹出单月日历，选一天即提交并关闭。对外值是 ISO 日期串 YYYY-MM-DD。",
      code: `<DatePicker defaultValue="2026-06-08" />`,
      render: () => <DatePicker defaultValue="2026-06-08" aria-label="选择日期" />,
    },
    {
      title: "选周 / 周起始日",
      description:
        "picker=\"week\" 选中整周并提交 ISO 周串 YYYY-Www（默认周一起始）；也可通过 weekStartsOn={1} 将日粒度面板设为周一起始。",
      code: `<DatePicker picker="week" defaultValue="2026-W24" />
<DatePicker weekStartsOn={1} defaultValue="2026-06-08" />`,
      render: () => (
        <div className="flex flex-wrap gap-3">
          <DatePicker picker="week" defaultValue="2026-W24" aria-label="选择周" />
          <DatePicker weekStartsOn={1} defaultValue="2026-06-08" aria-label="周一起始选择日期" />
        </div>
      ),
    },
    {
      title: "选月份 / 选年份",
      description:
        "picker 决定粒度与值形状：month → YYYY-MM，year → YYYY。面板标题可点，逐层上卷到月/年视图。",
      code: `<DatePicker picker="month" defaultValue="2026-06" />
<DatePicker picker="year" defaultValue="2026" />`,
      render: () => (
        <div className="flex flex-wrap gap-3">
          <DatePicker picker="month" defaultValue="2026-06" aria-label="选择月份" />
          <DatePicker picker="year" defaultValue="2026" aria-label="选择年份" />
        </div>
      ),
    },
    {
      title: "限定范围 + 禁用周末",
      description: "minDate / maxDate 框定可选区间，disabledDate 进一步逐日禁选。",
      code: `<DatePicker
  defaultValue="2026-06-10"
  minDate="2026-06-01"
  maxDate="2026-06-30"
  disabledDate={(iso) => {
    const day = new Date(iso + "T00:00:00").getDay();
    return day === 0 || day === 6;
  }}
/>`,
      render: () => (
        <DatePicker
          defaultValue="2026-06-10"
          minDate="2026-06-01"
          maxDate="2026-06-30"
          aria-label="选择工作日"
          disabledDate={(iso) => {
            const day = new Date(`${iso}T00:00:00`).getDay();
            return day === 0 || day === 6;
          }}
        />
      ),
    },
    {
      title: "自定义显示格式",
      description: "displayFormat 只改触发器上的显示，对外值形状不变。",
      code: `<DatePicker defaultValue="2026-06-08" displayFormat="YYYY 年 M 月 D 日" />`,
      render: () => (
        <DatePicker defaultValue="2026-06-08" displayFormat="YYYY 年 M 月 D 日" aria-label="选择日期" />
      ),
    },
    {
      title: "尺寸",
      description:
        "size 与 Input / Select 共用同一套刻度（sm 32px / md 40px / lg 48px），同一行表单里高度天然对齐。",
      code: `<DatePicker size="sm" defaultValue="2026-06-08" />
<DatePicker size="md" defaultValue="2026-06-08" />
<DatePicker size="lg" defaultValue="2026-06-08" />`,
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <DatePicker size="sm" defaultValue="2026-06-08" aria-label="小号" />
          <DatePicker size="md" defaultValue="2026-06-08" aria-label="中号" />
          <DatePicker size="lg" defaultValue="2026-06-08" aria-label="大号" />
        </div>
      ),
    },
    {
      title: "禁用 / 只读",
      description: "disabled 整体置灰且打不开；readOnly 可以看面板但选不动。",
      code: `<DatePicker defaultValue="2026-06-08" disabled />
<DatePicker defaultValue="2026-06-08" readOnly />`,
      render: () => (
        <div className="flex flex-wrap gap-3">
          <DatePicker defaultValue="2026-06-08" disabled aria-label="禁用" />
          <DatePicker defaultValue="2026-06-08" readOnly aria-label="只读" />
        </div>
      ),
    },
  ],
  controls: [
    {
      prop: "picker",
      type: "select",
      options: ["date", "week", "month", "year"],
      defaultValue: "date",
      label: "粒度",
    },
    {
      prop: "size",
      type: "select",
      options: ["sm", "md", "lg"],
      defaultValue: "md",
      label: "尺寸",
    },
    { prop: "clearable", type: "boolean", defaultValue: true, label: "可清除" },
    { prop: "showToday", type: "boolean", defaultValue: true, label: "今天快捷" },
    { prop: "disabled", type: "boolean", defaultValue: false, label: "禁用" },
    { prop: "readOnly", type: "boolean", defaultValue: false, label: "只读" },
  ],
  states: [
    { name: "default", render: () => <Demo /> },
    { name: "带默认值", render: () => <Demo initial="2026-06-08" /> },
    { name: "选周", render: () => <Demo picker="week" initial="2026-W24" /> },
    { name: "周一起始", render: () => <Demo weekStartsOn={1} initial="2026-06-08" /> },
    { name: "选月份", render: () => <Demo picker="month" initial="2026-06" /> },
    { name: "选年份", render: () => <Demo picker="year" initial="2026" /> },
    {
      name: "限定范围(min/max + 禁用周末)",
      render: () => (
        <DatePicker
          defaultValue="2026-06-10"
          minDate="2026-06-01"
          maxDate="2026-06-30"
          aria-label="选择工作日"
          disabledDate={(iso) => {
            const day = new Date(`${iso}T00:00:00`).getDay();
            return day === 0 || day === 6;
          }}
        />
      ),
    },
    { name: "小号", render: () => <Demo size="sm" initial="2026-06-08" /> },
    { name: "大号", render: () => <Demo size="lg" initial="2026-06-08" /> },
    { name: "禁用", render: () => <Demo disabled initial="2026-06-08" /> },
  ],
  renderWithProps: (p) => (
    <Demo
      picker={(p.picker as CalendarPicker) ?? "date"}
      size={(p.size as "sm" | "md" | "lg") ?? "md"}
      clearable={p.clearable !== false}
      showToday={p.showToday !== false}
      disabled={p.disabled === true}
      readOnly={p.readOnly === true}
    />
  ),
  toCode: (p) =>
    `<DatePicker\n  value={date}\n  onValueChange={setDate}${
      p.picker && p.picker !== "date" ? `\n  picker="${p.picker}"` : ""
    }${p.size && p.size !== "md" ? `\n  size="${p.size}"` : ""}${p.clearable === false ? "\n  clearable={false}" : ""}${
      p.showToday === false ? "\n  showToday={false}" : ""
    }${p.disabled ? "\n  disabled" : ""}${p.readOnly ? "\n  readOnly" : ""}\n/>`,
};
