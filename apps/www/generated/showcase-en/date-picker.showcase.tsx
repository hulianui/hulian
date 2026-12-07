"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { DatePicker } from "../../../../packages/ui/src/date-picker/date-picker";
import type { CalendarPicker, CalendarWeekStartsOn } from "../../../../packages/ui/src/calendar/calendar.types";
function Demo({ picker = "date", weekStartsOn, size = "md", disabled, readOnly, clearable = true, showToday = true, initial = null, }: {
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
    return (<DatePicker value={v} onValueChange={setV} picker={picker} weekStartsOn={weekStartsOn} size={size} disabled={disabled} readOnly={readOnly} clearable={clearable} showToday={showToday} aria-label="Select date"/>);
}
export const datePickerShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Click the trigger to pop up a single-month calendar, select a day to submit and close. The external value is ISO date string YYYY-MM-DD.",
            code: `<DatePicker defaultValue="2026-06-08" />`,
            render: () => <DatePicker defaultValue="2026-06-08" aria-label="Select date"/>,
        },
        {
            title: "Week Picker / Start of Week",
            description: "picker=\"week\" selects a full week and submits an ISO week string YYYY-Www (starts on Monday by default); you can also set weekStartsOn={1} on day-level panels to start weeks on Monday.",
            code: `<DatePicker picker="week" defaultValue="2026-W24" />
<DatePicker weekStartsOn={1} defaultValue="2026-06-08" />`,
            render: () => (<div className="flex flex-wrap gap-3">
          <DatePicker picker="week" defaultValue="2026-W24" aria-label="Select week"/>
          <DatePicker weekStartsOn={1} defaultValue="2026-06-08" aria-label="Select dates starting Monday"/>
        </div>),
        },
        {
            title: "Select month / select year",
            description: "picker determines the particle size and value shape: month \u2192 YYYY-MM, year \u2192 YYYY. The panel title can be clicked to scroll up to the month/year view layer by layer.",
            code: `<DatePicker picker="month" defaultValue="2026-06" />
<DatePicker picker="year" defaultValue="2026" />`,
            render: () => (<div className="flex flex-wrap gap-3">
          <DatePicker picker="month" defaultValue="2026-06" aria-label="Select month"/>
          <DatePicker picker="year" defaultValue="2026" aria-label="Select year"/>
        </div>),
        },
        {
            title: "Limited range + disabled weekends",
            description: "minDate / maxDate frame the optional range, and disabledDate further prohibits selection on a daily basis.",
            code: `<DatePicker
  defaultValue="2026-06-10"
  minDate="2026-06-01"
  maxDate="2026-06-30"
  disabledDate={(iso) => {
    const day = new Date(iso + "T00:00:00").getDay();
    return day === 0 || day === 6;
  }}
/>`,
            render: () => (<DatePicker defaultValue="2026-06-10" minDate="2026-06-01" maxDate="2026-06-30" aria-label="Select a working day" disabledDate={(iso) => {
                    const day = new Date(`${iso}T00:00:00`).getDay();
                    return day === 0 || day === 6;
                }}/>),
        },
        {
            title: "Custom display format",
            description: "displayFormat Only changes the display on the trigger, and the shape of the external value remains unchanged.",
            code: `<DatePicker defaultValue="2026-06-08" displayFormat="MMM D, YYYY" />`,
            render: () => (<DatePicker defaultValue="2026-06-08" displayFormat="MMM D, YYYY" aria-label="Select date"/>),
        },
        {
            title: "Size",
            description: "size uses the same scale as Input and Select (sm 32px / md 40px / lg 48px), so controls sitting on one form row line up.",
            code: `<DatePicker size="sm" defaultValue="2026-06-08" />
<DatePicker size="md" defaultValue="2026-06-08" />
<DatePicker size="lg" defaultValue="2026-06-08" />`,
            render: () => (<div className="flex flex-wrap items-center gap-3">
          <DatePicker size="sm" defaultValue="2026-06-08" aria-label="Small"/>
          <DatePicker size="md" defaultValue="2026-06-08" aria-label="Medium"/>
          <DatePicker size="lg" defaultValue="2026-06-08" aria-label="Large size"/>
        </div>),
        },
        {
            title: "Disabled / Read Only",
            description: "disabled is grayed out and cannot be opened; readOnly can see the panel but cannot select it.",
            code: `<DatePicker defaultValue="2026-06-08" disabled />
<DatePicker defaultValue="2026-06-08" readOnly />`,
            render: () => (<div className="flex flex-wrap gap-3">
          <DatePicker defaultValue="2026-06-08" disabled aria-label="Disabled"/>
          <DatePicker defaultValue="2026-06-08" readOnly aria-label="Read only"/>
        </div>),
        },
    ],
    controls: [
        {
            prop: "picker",
            type: "select",
            options: ["date", "week", "month", "year"],
            defaultValue: "date",
            label: "Granularity",
        },
        {
            prop: "size",
            type: "select",
            options: ["sm", "md", "lg"],
            defaultValue: "md",
            label: "Size",
        },
        { prop: "clearable", type: "boolean", defaultValue: true, label: "Clearable" },
        { prop: "showToday", type: "boolean", defaultValue: true, label: "Fast today" },
        { prop: "disabled", type: "boolean", defaultValue: false, label: "Disabled" },
        { prop: "readOnly", type: "boolean", defaultValue: false, label: "Read only" },
    ],
    states: [
        { name: "default", render: () => <Demo /> },
        { name: "With default value", render: () => <Demo initial="2026-06-08"/> },
        { name: "Week Picker", render: () => <Demo picker="week" initial="2026-W24"/> },
        { name: "Monday Start", render: () => <Demo weekStartsOn={1} initial="2026-06-08"/> },
        { name: "Select month", render: () => <Demo picker="month" initial="2026-06"/> },
        { name: "Select year", render: () => <Demo picker="year" initial="2026"/> },
        {
            name: "Limited range (min/max + disabled weekends)",
            render: () => (<DatePicker defaultValue="2026-06-10" minDate="2026-06-01" maxDate="2026-06-30" aria-label="Select a working day" disabledDate={(iso) => {
                    const day = new Date(`${iso}T00:00:00`).getDay();
                    return day === 0 || day === 6;
                }}/>),
        },
        { name: "Small", render: () => <Demo size="sm" initial="2026-06-08"/> },
        { name: "Large size", render: () => <Demo size="lg" initial="2026-06-08"/> },
        { name: "Disabled", render: () => <Demo disabled initial="2026-06-08"/> },
    ],
    renderWithProps: (p) => (<Demo picker={(p.picker as CalendarPicker) ?? "date"} size={(p.size as "sm" | "md" | "lg") ?? "md"} clearable={p.clearable !== false} showToday={p.showToday !== false} disabled={p.disabled === true} readOnly={p.readOnly === true}/>),
    toCode: (p) => `<DatePicker
  value={date}
  onValueChange={setDate}${p.picker && p.picker !== "date" ? `
  picker="${p.picker}"` : ""}${p.size && p.size !== "md" ? `
  size="${p.size}"` : ""}${p.clearable === false ? "\n  clearable={false}" : ""}${p.showToday === false ? "\n  showToday={false}" : ""}${p.disabled ? "\n  disabled" : ""}${p.readOnly ? "\n  readOnly" : ""}
/>`,
};
