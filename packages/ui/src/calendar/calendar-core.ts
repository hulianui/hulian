import { DATE_FORMAT, dayjs, type Dayjs, MONTH_FORMAT, toISODate as toISO, YEAR_FORMAT } from "../lib/date";
import type { CalendarPicker, CalendarWeekStartsOn } from "./calendar.types";

// Calendar 与 DatePicker 共用的纯逻辑。抽在这里有两个原因：
//   1. 两个组件必须对「值长什么样」完全一致 —— 面板提交的字符串就是输入框显示的那个，
//      各写一份迟早漂移。
//   2. 禁用判定是这一族最容易出错的地方（边界含不含、月/年/周粒度按哪天判），纯函数才好单测。

export const PICKER_FORMAT: Record<CalendarPicker, string> = {
  date: DATE_FORMAT,
  week: "YYYY-[W]WW",
  month: MONTH_FORMAT,
  year: YEAR_FORMAT,
};

export const PICKER_PLACEHOLDER: Record<CalendarPicker, string> = {
  date: "选择日期",
  week: "选择周",
  month: "选择月份",
  year: "选择年份",
};

export const TODAY_LABEL: Record<CalendarPicker, string> = {
  date: "今天",
  week: "本周",
  month: "本月",
  year: "今年",
};

export const MONTH_LABELS = [
  "1 月",
  "2 月",
  "3 月",
  "4 月",
  "5 月",
  "6 月",
  "7 月",
  "8 月",
  "9 月",
  "10 月",
  "11 月",
  "12 月",
];

/** 默认周起始日：`picker="week"` 默认周一（1），其余粒度默认周日（0）保兼容。 */
export function resolveWeekStartsOn(
  picker: CalendarPicker,
  weekStartsOn?: CalendarWeekStartsOn,
): CalendarWeekStartsOn {
  return weekStartsOn ?? (picker === "week" ? 1 : 0);
}

/** 按 `weekStartsOn` 旋转星期头标签（入参以周日为下标 0）。 */
export function orderedWeekdays(
  weekdays: readonly string[],
  weekStartsOn: CalendarWeekStartsOn,
): string[] {
  return weekStartsOn === 1 ? [...weekdays.slice(1), weekdays[0]!] : [...weekdays];
}

/** 返回某天所在周的起始日（00:00）。 */
export function weekStartOf(d: Dayjs, weekStartsOn: CalendarWeekStartsOn = 1): Dayjs {
  const offset = (d.day() - weekStartsOn + 7) % 7;
  return d.subtract(offset, "day").startOf("day");
}

/** 返回某天所在周的结束日（起始日 + 6 天）。 */
export function weekEndOf(d: Dayjs, weekStartsOn: CalendarWeekStartsOn = 1): Dayjs {
  return weekStartOf(d, weekStartsOn).add(6, "day");
}

/**
 * 零插件计算周值 `"YYYY-Www"`（#422）。
 * `weekStartsOn=1` 时与 ISO 8601 周定义完全一致（该周周四决定所属周历年，含 1 月 4 日的那周为第 1 周）；
 * `weekStartsOn=0` 时按同一中点日（周首 + 3 天 = 周三）定年与周序，确保全年无断档、无重号。
 */
export function toISOWeek(d: Dayjs, weekStartsOn: CalendarWeekStartsOn = 1): string {
  const start = weekStartOf(d, weekStartsOn);
  const mid = start.add(3, "day");
  const weekYear = mid.year();
  const week1Start = weekStartOf(dayjs(`${weekYear}-01-04`), weekStartsOn);
  const diffDays = Math.round(start.diff(week1Start, "day", true));
  const weekNo = Math.floor(diffDays / 7) + 1;
  return `${weekYear}-W${String(weekNo).padStart(2, "0")}`;
}

const ISO_WEEK_RE = /^(\d{4})-W(\d{2})$/;

/** 解析 `"YYYY-Www"` 为该周首日 Dayjs；非法或超周数返回 null。 */
export function parseISOWeek(
  v: string,
  weekStartsOn: CalendarWeekStartsOn = 1,
): Dayjs | null {
  const m = ISO_WEEK_RE.exec(v.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const week = Number(m[2]);
  if (week < 1 || week > 53) return null;
  const week1Start = weekStartOf(dayjs(`${year}-01-04`), weekStartsOn);
  const start = week1Start.add((week - 1) * 7, "day");
  // 校验回转：例如某年只有 52 周时拒绝 W53
  return toISOWeek(start, weekStartsOn) === `${year}-W${String(week).padStart(2, "0")}` ? start : null;
}

/** 把周值（`"YYYY-Www"` 或周内任意 ISO 日期）换算成该周起止 ISO 日期 `[start, end]`。 */
export function getWeekRange(
  value: string | null | undefined,
  weekStartsOn: CalendarWeekStartsOn = 1,
): [string, string] | null {
  if (!value) return null;
  const start = parseValue(value, "week", weekStartsOn);
  if (!start) return null;
  return [toISO(start), toISO(start.add(6, "day"))];
}

/**
 * 对外值 → Dayjs。粒度不同解析口径也不同：`"2026-07"` 直接丢给 dayjs 也能解，
 * 但显式补到首日更稳（不同 dayjs 版本对不完整日期串的容忍度不一样）。
 * `week` 粒度认 `"YYYY-Www"`，同时也宽容 ISO 日期串（自动对齐到周首日）。
 */
export function parseValue(
  v: string | null | undefined,
  picker: CalendarPicker,
  weekStartsOn?: CalendarWeekStartsOn,
): Dayjs | null {
  if (!v) return null;
  if (picker === "week") {
    const ws = resolveWeekStartsOn("week", weekStartsOn);
    const parsed = parseISOWeek(v, ws);
    if (parsed) return parsed;
    const fallback = dayjs(v);
    return fallback.isValid() ? weekStartOf(fallback, ws) : null;
  }
  const d = picker === "year" ? dayjs(`${v}-01-01`) : picker === "month" ? dayjs(`${v}-01`) : dayjs(v);
  return d.isValid() ? d : null;
}

/** Dayjs → 对外值，形状随粒度（定宽文本，字典序即时间序）。 */
export function formatValue(
  d: Dayjs,
  picker: CalendarPicker,
  weekStartsOn?: CalendarWeekStartsOn,
): string {
  if (picker === "week") {
    return toISOWeek(d, resolveWeekStartsOn("week", weekStartsOn));
  }
  return d.format(PICKER_FORMAT[picker]);
}

/** min/max/disabledDate 三者的合成判定，`iso` 恒为 `"YYYY-MM-DD"`。边界是**含**的。 */
export interface DisableRules {
  min?: string;
  max?: string;
  disabledDate?: (isoDate: string) => boolean;
}

export function isDisabledDay(iso: string, rules: DisableRules): boolean {
  if (rules.min && iso < rules.min) return true;
  if (rules.max && iso > rules.max) return true;
  return rules.disabledDate?.(iso) ?? false;
}

/**
 * 整周是否禁用（`picker="week"` 用）：整周都落在 [min,max] 之外，或 `disabledDate(周首日)` 命中即禁。
 */
export function isDisabledWeek(
  d: Dayjs,
  rules: DisableRules,
  weekStartsOn: CalendarWeekStartsOn = 1,
): boolean {
  const start = weekStartOf(d, weekStartsOn);
  const first = toISO(start);
  const last = toISO(start.add(6, "day"));
  if (rules.min && last < rules.min) return true;
  if (rules.max && first > rules.max) return true;
  return rules.disabledDate?.(first) ?? false;
}

/**
 * 整月是否全禁（月面板灰掉用）。逐日调 disabledDate 太贵，只看该月与 [min,max] 有无交集；
 * 自定义判定仅在 `month` 粒度下按该月首日问一次 —— 因为只有那时「点这一格」才等于选中该月。
 */
export function isDisabledMonth(m: Dayjs, picker: CalendarPicker, rules: DisableRules): boolean {
  const first = toISO(m.startOf("month"));
  const last = toISO(m.endOf("month"));
  if (rules.min && last < rules.min) return true;
  if (rules.max && first > rules.max) return true;
  return picker === "month" ? (rules.disabledDate?.(first) ?? false) : false;
}

export function isDisabledYear(y: number, picker: CalendarPicker, rules: DisableRules): boolean {
  const first = `${y}-01-01`;
  const last = `${y}-12-31`;
  if (rules.min && last < rules.min) return true;
  if (rules.max && first > rules.max) return true;
  return picker === "year" ? (rules.disabledDate?.(first) ?? false) : false;
}
