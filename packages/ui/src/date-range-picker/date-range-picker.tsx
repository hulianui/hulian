"use client";
import { useState } from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
// 内部一律用 YYYY-MM-DD 文本作日期标识（toISO/normISO 出自 lib/date）：
// 定宽 → 字典序即时间序，区间判定可直接字符串比较，避开时区/UTC 偏移日界坑。
import {
  DATE_TIME_FORMAT,
  DATE_TIME_SEC_FORMAT,
  dayjs,
  type Dayjs,
  monthMatrix,
  normISODate as normISO,
  toISODate as toISO,
} from "../lib/date";
// 禁用判定与格式化直接吃 Calendar / DatePicker 那份纯逻辑：三件的边界语义必须逐字相同，
// 各写一份迟早漂开（尤其「月粒度下 maxDate 落在月中，那个月还能不能选」这种问题）。
import {
  PICKER_FORMAT,
  formatValue,
  isDisabledDay,
  isDisabledMonth,
  isDisabledWeek,
  isDisabledYear,
  orderedWeekdays,
  parseValue,
  resolveWeekStartsOn,
  toISOWeek,
} from "../calendar/calendar-core";
import type { CalendarPicker } from "../calendar/calendar.types";
import { joinDateTime, splitDateTime } from "../date-time-picker/date-time-picker-core";
import { buildOptions, formatTime, pad2, parseTime, type TimeParts } from "../time-picker/time-picker-core";
import { Calendar, ChevronLeft, ChevronRight, X } from "../_icons";

import { useComponentLocale } from "../config/locale-context";
import { cn } from "../lib/cn";
import { overlayTransitions } from "../motion";
import type {
  DateRangePickerProps,
  DateRangePreset,
  DateRangeValue,
  DateTimeRangePickerProps,
} from "./date-range-picker.types";

// 触发器刻度与 Input 外壳逐字一致（32/40/48）：区间选择器几乎总是和 Input/Select 并排落在
// 同一行表单里，任何自创档位都会当场露出高度差。min-w 是本组件的内容宽度，不随档位变。
// 注意：面板里日期格的 h-9 / size-9 是网格几何（与 size-9 的日按钮成对），与触发器无关，不跟档。
const triggerVariants = cva(
  [
    "inline-flex min-w-[16rem] items-center gap-2 rounded-[var(--hl-radius-control,var(--radius))] border border-border bg-bg text-foreground outline-none transition-colors",
    "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30",
    "disabled:cursor-not-allowed disabled:opacity-[var(--hl-opacity-disabled,0.5)]",
  ],
  {
    variants: {
      size: { sm: "h-[var(--hl-control-h-sm,2rem)] px-2.5 text-sm", md: "h-[var(--hl-control-h-md,2.5rem)] px-3 text-sm", lg: "h-[var(--hl-control-h-lg,3rem)] px-3.5 text-base" },
    },
    defaultVariants: { size: "md" },
  },
);

const triggerIconVariants = cva("shrink-0 text-muted-foreground", {
  variants: { size: { sm: "size-3.5", md: "size-4", lg: "size-5" } },
  defaultVariants: { size: "md" },
});

// ── 粒度几何 ────────────────────────────────────────────────────────────────
// 一个「页」= 一个面板。三种粒度只有三处不同：页的跨度、页里有哪些格、格显示什么。
// 区间判定本身完全共用——三种值都是定宽文本（YYYY-MM-DD / YYYY-MM / YYYY），
// 字典序即时间序，端点与区间内都能直接比字符串。
//
// 年粒度一页 12 年（不是 Calendar 那边的十年段）：那边是下钻用的辅助视图，首尾两格
// 特意越界一年当「上/下段补位」；这里两页并排，越界格会让同一个年份在左右两页各出现一次，
// 点哪个都对但读起来像重复项。12 年整段既排满 3×4，也保证两页不重叠。
const YEARS_PER_PAGE = 12;

/** 把任意时刻对齐到它所在那一页的页首。 */
function pageStart(d: Dayjs, picker: CalendarPicker): Dayjs {
  if (picker === "date" || picker === "week") return d.startOf("month");
  if (picker === "month") return d.startOf("year");
  return d.startOf("year").year(Math.floor(d.year() / YEARS_PER_PAGE) * YEARS_PER_PAGE);
}

/** 翻页：日/周→月、月→年、年→12 年。 */
function pageStep(d: Dayjs, picker: CalendarPicker, dir: number): Dayjs {
  if (picker === "date" || picker === "week") return d.add(dir, "month");
  if (picker === "month") return d.add(dir, "year");
  return d.add(dir * YEARS_PER_PAGE, "year");
}

function defaultStartTime(withSeconds: boolean): string {
  return withSeconds ? "00:00:00" : "00:00";
}

function defaultEndTime(withSeconds: boolean): string {
  return withSeconds ? "23:59:59" : "23:59";
}

function normalizeTime(time: string | null | undefined, fallback: string, withSeconds: boolean): string {
  const parts = parseTime(time) ?? parseTime(fallback) ?? { h: 0, m: 0, s: 0 };
  return formatTime(parts, withSeconds);
}

function normalizeDateTimeRange(
  range: DateRangeValue,
  withSeconds: boolean,
): DateRangeValue {
  const p0 = splitDateTime(range[0]);
  const p1 = splitDateTime(range[1]);
  const s = joinDateTime(p0.date, p0.time ?? defaultStartTime(withSeconds), withSeconds) ?? range[0];
  const e = joinDateTime(p1.date, p1.time ?? defaultEndTime(withSeconds), withSeconds) ?? range[1];
  return s <= e ? [s, e] : [e, s];
}

const timeSelectClass =
  "h-7 rounded-md border border-border bg-bg px-1.5 text-xs tabular-nums text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-[var(--hl-opacity-disabled,0.5)]";

function TimeInlineEditor({
  label,
  value,
  withSeconds,
  minuteStep,
  secondStep,
  hourLabel,
  minuteLabel,
  secondLabel,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  withSeconds: boolean;
  minuteStep: number;
  secondStep: number;
  hourLabel: string;
  minuteLabel: string;
  secondLabel: string;
  disabled?: boolean;
  onChange: (next: string) => void;
}) {
  const parts: TimeParts = parseTime(value) ?? { h: 0, m: 0, s: 0 };
  const hours = buildOptions(23, 1);
  const minutes = buildOptions(59, minuteStep);
  const seconds = buildOptions(59, secondStep);
  const ensureOption = (opts: number[], cur: number) =>
    opts.includes(cur) ? opts : [...opts, cur].sort((a, b) => a - b);

  const update = (patch: Partial<TimeParts>) => {
    onChange(formatTime({ ...parts, ...patch }, withSeconds));
  };

  return (
    <div className="flex items-center gap-1.5 text-xs">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <select
        aria-label={`${label} ${hourLabel}`}
        value={parts.h}
        disabled={disabled}
        onChange={(e) => update({ h: Number(e.target.value) })}
        className={timeSelectClass}
      >
        {ensureOption(hours, parts.h).map((h) => (
          <option key={h} value={h}>
            {pad2(h)}
          </option>
        ))}
      </select>
      <span className="text-muted-foreground">:</span>
      <select
        aria-label={`${label} ${minuteLabel}`}
        value={parts.m}
        disabled={disabled}
        onChange={(e) => update({ m: Number(e.target.value) })}
        className={timeSelectClass}
      >
        {ensureOption(minutes, parts.m).map((m) => (
          <option key={m} value={m}>
            {pad2(m)}
          </option>
        ))}
      </select>
      {withSeconds && (
        <>
          <span className="text-muted-foreground">:</span>
          <select
            aria-label={`${label} ${secondLabel}`}
            value={parts.s}
            disabled={disabled}
            onChange={(e) => update({ s: Number(e.target.value) })}
            className={timeSelectClass}
          >
            {ensureOption(seconds, parts.s).map((s) => (
              <option key={s} value={s}>
                {pad2(s)}
              </option>
            ))}
          </select>
        </>
      )}
    </div>
  );
}

export function DateRangePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  picker = "date",
  weekStartsOn: weekStartsOnProp,
  showTime = false,
  withSeconds = false,
  minuteStep = 1,
  secondStep = 1,
  size = "md",
  minDate,
  maxDate,
  disabledDate,
  presets,
  placeholder,
  displayFormat,
  disabled,
  readOnly,
  className,
  ...rest
}: DateRangePickerProps) {
  const isDateTime = picker === "date" && showTime;
  const weekStartsOn = resolveWeekStartsOn(picker, weekStartsOnProp);
  const componentLocale = useComponentLocale();
  const locale = componentLocale.dateRangePicker ?? {
    today: "今天",
    lastDays: (days) => `最近 ${days} 天`,
    thisMonth: "本月",
    startDate: "开始日期",
    endDate: "结束日期",
    month: (year, month) => `${year} 年 ${month} 月`,
    clear: "清除",
    previousMonth: "上个月",
    nextMonth: "下个月",
  };
  const dtLabels = componentLocale.dateTimePicker ?? {
    placeholder: "选择日期时间",
    clear: "清除",
    hour: "时",
    minute: "分",
    second: "秒",
    now: "此刻",
    confirm: "确定",
  };
  const calendarLocale = componentLocale.calendar ?? {
    label: "日历",
    previousPage: "上一页",
    nextPage: "下一页",
    weekdays: ["日", "一", "二", "三", "四", "五", "六"],
    months: [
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
    ],
    monthTitle: (year, month) => `${year} 年 ${month} 月`,
    yearTitle: (year) => `${year} 年`,
    today: "今天",
    thisWeek: "本周",
    thisMonth: "本月",
    thisYear: "今年",
  };
  const weekdays = orderedWeekdays(calendarLocale.weekdays, weekStartsOn);
  // 占位与预设的粒度分支：内置文案一律走 locale，别在这里硬编码中文——英文站会当场露馅。
  // 新词条在 locale 接口里是**可选**的（加必填会让自带 locale 的消费方 TS 报错），
  // 故此处保留一份与 zhCN 同文的兜底。
  const startLabel =
    picker === "week"
      ? locale.startWeek ?? "开始周"
      : picker === "month"
        ? locale.startMonth ?? "开始月份"
        : picker === "year"
          ? locale.startYear ?? "开始年份"
          : isDateTime
            ? locale.startTime ?? "开始时间"
            : locale.startDate;
  const endLabel =
    picker === "week"
      ? locale.endWeek ?? "结束周"
      : picker === "month"
        ? locale.endMonth ?? "结束月份"
        : picker === "year"
          ? locale.endYear ?? "结束年份"
          : isDateTime
            ? locale.endTime ?? "结束时间"
            : locale.endDate;
  const resolvedPlaceholder = placeholder ?? [startLabel, endLabel];
  const fmt = (d: Dayjs) => formatValue(d, picker, weekStartsOn);
  const lastWeeks = (n: number) => locale.lastWeeks?.(n) ?? `最近 ${n} 周`;
  const lastMonths = (n: number) => locale.lastMonths?.(n) ?? `最近 ${n} 个月`;
  const lastYears = (n: number) => locale.lastYears?.(n) ?? `最近 ${n} 年`;
  const thisWeekLabel = calendarLocale.thisWeek ?? "本周";
  const thisYearLabel = calendarLocale.thisYear;
  const wrapDatePreset = (start: string, end: string): DateRangeValue =>
    isDateTime
      ? [
          `${start} ${defaultStartTime(withSeconds)}`,
          `${end} ${defaultEndTime(withSeconds)}`,
        ]
      : [start, end];
  // 「最近 N 个月/年」含当前这一段（近 3 个月 = 本月与前两个月），与「最近 7 天」含今天同口径。
  const datePresets: DateRangePreset[] = [
    {
      label: locale.today,
      getValue: () => {
        const t = toISO(dayjs());
        return wrapDatePreset(t, t);
      },
    },
    {
      label: locale.lastDays(7),
      getValue: () => wrapDatePreset(toISO(dayjs().subtract(6, "day")), toISO(dayjs())),
    },
    {
      label: locale.lastDays(30),
      getValue: () => wrapDatePreset(toISO(dayjs().subtract(29, "day")), toISO(dayjs())),
    },
    {
      label: locale.thisMonth,
      getValue: () =>
        wrapDatePreset(toISO(dayjs().startOf("month")), toISO(dayjs().endOf("month"))),
    },
  ];
  const weekPresets: DateRangePreset[] = [
    { label: thisWeekLabel, getValue: () => [fmt(dayjs()), fmt(dayjs())] },
    { label: lastWeeks(4), getValue: () => [fmt(dayjs().subtract(3, "week")), fmt(dayjs())] },
    { label: lastWeeks(12), getValue: () => [fmt(dayjs().subtract(11, "week")), fmt(dayjs())] },
  ];
  const monthPresets: DateRangePreset[] = [
    {
      label: locale.thisMonth,
      getValue: () => [fmt(dayjs()), fmt(dayjs())],
    },
    { label: lastMonths(3), getValue: () => [fmt(dayjs().subtract(2, "month")), fmt(dayjs())] },
    { label: lastMonths(6), getValue: () => [fmt(dayjs().subtract(5, "month")), fmt(dayjs())] },
    {
      label: thisYearLabel,
      getValue: () => [fmt(dayjs().startOf("year")), fmt(dayjs().endOf("year"))],
    },
  ];
  const yearPresets: DateRangePreset[] = [
    { label: thisYearLabel, getValue: () => [fmt(dayjs()), fmt(dayjs())] },
    { label: lastYears(3), getValue: () => [fmt(dayjs().subtract(2, "year")), fmt(dayjs())] },
    { label: lastYears(5), getValue: () => [fmt(dayjs().subtract(4, "year")), fmt(dayjs())] },
  ];
  const defaultPresets: DateRangePreset[] =
    picker === "week"
      ? weekPresets
      : picker === "month"
        ? monthPresets
        : picker === "year"
          ? yearPresets
          : datePresets;
  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = useState<DateRangeValue | null>(defaultValue ?? null);
  const value = isControlled ? valueProp ?? null : internal;

  const [open, setOpen] = useState(false);
  // anchor = 选区起点（一次选择进行中），hover = 预览终点；二者都为 null 时显示已提交 value。
  const [anchor, setAnchor] = useState<string | null>(null);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  // showTime 模式的草稿态：选完起止日期不急着关弹层，留给用户调起止时分秒再点「确定」。
  const [draftDates, setDraftDates] = useState<DateRangeValue | null>(null);
  const [draftStartTime, setDraftStartTime] = useState<string>(() => defaultStartTime(withSeconds));
  const [draftEndTime, setDraftEndTime] = useState<string>(() => defaultEndTime(withSeconds));

  // 视图停在哪一页。初值对齐到当前起点所在的页（日/周→该月、月→该年、年→该 12 年段）。
  const [viewPage, setViewPage] = useState<Dayjs>(() => {
    const initial = (isControlled ? valueProp : defaultValue)?.[0];
    return pageStart(parseValue(initial, picker, weekStartsOn) ?? dayjs(), picker);
  });

  const min = normISO(minDate);
  const max = normISO(maxDate);
  const rules = { min, max, disabledDate };
  const presetList: DateRangePreset[] | null =
    presets === false ? null : presets === true || presets === undefined ? defaultPresets : presets;
  const today = toISO(dayjs());
  const todayValue = formatValue(dayjs(), picker, weekStartsOn);

  function commit(next: DateRangeValue | null) {
    if (!isControlled) setInternal(next);
    onValueChange?.(next);
  }

  function handleOpenChange(next: boolean) {
    if (disabled) return;
    setOpen(next);
    if (next) {
      // 打开时把视图对齐到当前起点所在的页
      if (value) {
        setViewPage(pageStart(parseValue(value[0], picker, weekStartsOn) ?? dayjs(), picker));
      }
      if (isDateTime) {
        if (value) {
          const p0 = splitDateTime(value[0]);
          const p1 = splitDateTime(value[1]);
          setDraftDates(p0.date && p1.date ? [p0.date, p1.date] : null);
          setDraftStartTime(normalizeTime(p0.time, defaultStartTime(withSeconds), withSeconds));
          setDraftEndTime(normalizeTime(p1.time, defaultEndTime(withSeconds), withSeconds));
        } else {
          setDraftDates(null);
          setDraftStartTime(defaultStartTime(withSeconds));
          setDraftEndTime(defaultEndTime(withSeconds));
        }
      }
    } else {
      // 关闭时丢弃未完成的半选
      setAnchor(null);
      setHoverDate(null);
    }
  }

  /** 选中一格。入参是该粒度的对外值（定宽文本），四种粒度共用同一套端点逻辑。 */
  function selectCell(cellValue: string, cellDisabled: boolean) {
    if (readOnly || cellDisabled) return;
    if (anchor == null) {
      setAnchor(cellValue);
      setHoverDate(cellValue);
      return;
    }
    const ordered: DateRangeValue = anchor <= cellValue ? [anchor, cellValue] : [cellValue, anchor];
    if (isDateTime) {
      setDraftDates(ordered);
      setAnchor(null);
      setHoverDate(null);
      return;
    }
    commit(ordered);
    setAnchor(null);
    setHoverDate(null);
    setOpen(false);
  }

  function confirmDateTimeRange() {
    if (readOnly || !draftDates) return;
    const rawStart = joinDateTime(draftDates[0], draftStartTime, withSeconds)!;
    const rawEnd = joinDateTime(draftDates[1], draftEndTime, withSeconds)!;
    const finalRange: DateRangeValue = rawStart <= rawEnd ? [rawStart, rawEnd] : [rawEnd, rawStart];
    commit(finalRange);
    setAnchor(null);
    setHoverDate(null);
    setOpen(false);
  }

  function applyPreset(p: DateRangePreset) {
    if (readOnly) return;
    const raw = p.getValue();
    const r = isDateTime ? normalizeDateTimeRange(raw, withSeconds) : raw;
    commit(r);
    setAnchor(null);
    setHoverDate(null);
    setViewPage(pageStart(parseValue(r[0], picker, weekStartsOn) ?? dayjs(), picker));
    setOpen(false);
  }

  function clearValue(e: React.MouseEvent) {
    e.stopPropagation();
    commit(null);
    setAnchor(null);
    setHoverDate(null);
    setDraftDates(null);
  }

  // 日历面板高亮用的纯日期/周/月/年区间（showTime 下取日期段）
  const committedCellRange: DateRangeValue | null = value
    ? isDateTime
      ? (() => {
          const d0 = splitDateTime(value[0]).date;
          const d1 = splitDateTime(value[1]).date;
          return d0 && d1 ? [d0, d1] : null;
        })()
      : value
    : null;

  // 当前要高亮的区间：选择进行中 → [min(anchor,hover), max]；否则草稿或已提交 value。
  const previewRange: DateRangeValue | null = (() => {
    if (anchor != null) {
      const end = hoverDate ?? anchor;
      return anchor <= end ? [anchor, end] : [end, anchor];
    }
    if (isDateTime && open) return draftDates;
    return committedCellRange;
  })();

  const formatEndpointDisplay = (raw: string): string => {
    if (isDateTime) {
      if (displayFormat) return dayjs(raw).format(displayFormat);
      const parsed = dayjs(raw);
      return parsed.isValid()
        ? parsed.format(withSeconds ? DATE_TIME_SEC_FORMAT : DATE_TIME_FORMAT)
        : raw;
    }
    if (picker === "week") {
      const parsed = parseValue(raw, "week", weekStartsOn);
      if (!parsed) return raw;
      return displayFormat ? parsed.format(displayFormat) : formatValue(parsed, "week", weekStartsOn);
    }
    return (parseValue(raw, picker, weekStartsOn) ?? dayjs(raw)).format(
      displayFormat ?? PICKER_FORMAT[picker],
    );
  };

  const startText = value ? formatEndpointDisplay(value[0]) : "";
  const endText = value ? formatEndpointDisplay(value[1]) : "";
  const showClear = value != null && !disabled && !readOnly;

  /**
   * 一格的区间状态。三种粒度共用：值都是定宽文本，字典序即时间序。
   * 端点朝内侧留底带（rounded 收口），单格选中不带底带——不然一格宽的「区间」看着像被截断了。
   */
  function cellState(cellValue: string) {
    const r = previewRange;
    const isStart = r != null && cellValue === r[0];
    const isEnd = r != null && cellValue === r[1];
    const isEndpoint = isStart || isEnd;
    return {
      isEndpoint,
      isSingle: r != null && r[0] === r[1] && isEndpoint,
      isStart,
      isEnd,
      inRange: r != null && cellValue > r[0] && cellValue < r[1],
    };
  }

  // 收口圆角按格形给：日格是圆的（rounded-full），月/年格是圆角矩形（rounded-md）。
  // 两条都写成完整字面量——拼接出来的类名 Tailwind 扫不到，样式会静默不生成。
  function bandClass(cellValue: string, shape: "full" | "md") {
    const { isStart, isEnd, isSingle, inRange } = cellState(cellValue);
    const left = shape === "full" ? "rounded-l-full bg-primary/10" : "rounded-l-md bg-primary/10";
    const right = shape === "full" ? "rounded-r-full bg-primary/10" : "rounded-r-md bg-primary/10";
    return cn(
      inRange && "bg-primary/10",
      isStart && !isSingle && left,
      isEnd && !isSingle && right,
    );
  }

  function renderDayPage(month: Dayjs) {
    const isWeekMode = picker === "week";
    return (
      <div>
        <div className="mb-2 text-center text-sm font-medium text-foreground">
          {locale.month(month.year(), month.month() + 1)}
        </div>
        <div className="grid grid-cols-7">
          {weekdays.map((w) => (
            <div
              key={w}
              className="flex h-8 items-center justify-center text-xs text-muted-foreground"
            >
              {w}
            </div>
          ))}
          {monthMatrix(month, weekStartsOn).map((d, idx) => {
            const iso = toISO(d);
            const inMonth = d.month() === month.month();
            const cellVal = isWeekMode ? toISOWeek(d, weekStartsOn) : iso;
            const dis = isWeekMode
              ? isDisabledWeek(d, rules, weekStartsOn)
              : isDisabledDay(iso, rules);
            const { isEndpoint, inRange } = cellState(cellVal);
            const isToday = iso === today;
            const col = idx % 7;
            return (
              <div
                key={iso}
                className={cn(
                  "flex h-9 items-center justify-center",
                  isWeekMode
                    ? cn(
                        isEndpoint && "bg-primary text-primary-foreground",
                        !isEndpoint && inRange && "bg-primary/10",
                        (isEndpoint || inRange) && col === 0 && "rounded-l-full",
                        (isEndpoint || inRange) && col === 6 && "rounded-r-full",
                      )
                    : bandClass(cellVal, "full"),
                )}
              >
                <button
                  type="button"
                  disabled={dis || (!isWeekMode && !inMonth)}
                  aria-label={isWeekMode ? `${cellVal} (${iso})` : iso}
                  aria-pressed={isEndpoint}
                  data-selected={isEndpoint ? "" : undefined}
                  onClick={() => selectCell(cellVal, dis)}
                  onMouseEnter={() => {
                    if (anchor != null && (isWeekMode || inMonth) && !dis) setHoverDate(cellVal);
                  }}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full text-sm transition-colors",
                    !isWeekMode && !inMonth && "invisible",
                    isWeekMode && !inMonth && !isEndpoint && "text-muted-foreground/50",
                    isEndpoint
                      ? isWeekMode
                        ? "font-medium text-primary-foreground"
                        : "bg-primary font-medium text-primary-foreground"
                      : isWeekMode
                        ? "text-foreground"
                        : "text-foreground hover:bg-surface-hover",
                    isToday && !isEndpoint && "font-semibold text-primary",
                    dis && "cursor-not-allowed text-muted-foreground/40 hover:bg-transparent",
                  )}
                >
                  {d.date()}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /** 月 / 年页共用的 3×4 网格：格子形状一样，只有取值与标签不同。 */
  function renderGridPage(
    title: string,
    cells: { value: string; label: string; disabled: boolean; current: boolean }[],
  ) {
    return (
      <div className="w-[15.75rem]">
        <div className="mb-2 text-center text-sm font-medium text-foreground">{title}</div>
        <div className="grid grid-cols-3 gap-y-1">
          {cells.map((c) => {
            const { isEndpoint } = cellState(c.value);
            return (
              <div key={c.value} className={cn("flex h-10 items-center", bandClass(c.value, "md"))}>
                <button
                  type="button"
                  disabled={c.disabled}
                  aria-label={c.value}
                  aria-pressed={isEndpoint}
                  data-selected={isEndpoint ? "" : undefined}
                  onClick={() => selectCell(c.value, c.disabled)}
                  onMouseEnter={() => {
                    if (anchor != null && !c.disabled) setHoverDate(c.value);
                  }}
                  className={cn(
                    "mx-0.5 flex h-9 flex-1 items-center justify-center rounded-md text-sm transition-colors",
                    isEndpoint
                      ? "bg-primary font-medium text-primary-foreground"
                      : "text-foreground hover:bg-surface-hover",
                    c.current && !isEndpoint && "font-semibold text-primary",
                    c.disabled &&
                      "cursor-not-allowed text-muted-foreground/40 hover:bg-transparent",
                  )}
                >
                  {c.label}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderMonthPage(year: Dayjs) {
    const cells = calendarLocale.months.map((label, i) => {
      const m = year.month(i);
      return {
        value: formatValue(m, "month"),
        label,
        disabled: isDisabledMonth(m, "month", rules),
        current: formatValue(m, "month") === todayValue,
      };
    });
    return renderGridPage(calendarLocale.yearTitle(year.year()), cells);
  }

  function renderYearPage(page: Dayjs) {
    const first = page.year();
    const cells = Array.from({ length: YEARS_PER_PAGE }, (_, i) => {
      const y = first + i;
      return {
        value: String(y),
        label: String(y),
        disabled: isDisabledYear(y, "year", rules),
        current: String(y) === todayValue,
      };
    });
    return renderGridPage(`${first} - ${first + YEARS_PER_PAGE - 1}`, cells);
  }

  function renderPage(page: Dayjs) {
    if (picker === "month") return renderMonthPage(page);
    if (picker === "year") return renderYearPage(page);
    return renderDayPage(page);
  }

  return (
    <BasePopover.Root open={open} onOpenChange={handleOpenChange}>
      <div className={cn("relative inline-flex", className)}>
        {/* 触发器过一层 Field.Control（#293）：Field 生成的 id / aria-labelledby /
            aria-describedby / invalid / disabled 由此串上 —— 此前 label 的 htmlFor 指向一个
            不存在的 id，读屏连字段名都念不出来。role="combobox"：aria-required 与 aria-expanded
            在 role=button 上都不受支持，而「从浮层挑一个值填进字段」正是 combobox 模式。 */}
        <BaseField.Control
          render={
            <BasePopover.Trigger
              render={
                <button
                  type="button"
                  {...rest}
                  role="combobox"
                  disabled={disabled}
                  className={cn(triggerVariants({ size }), "flex-1", showClear && "pr-8")}
                >
                  <Calendar className={triggerIconVariants({ size })} aria-hidden />
                  <span className={cn(!startText && "text-muted-foreground")}>
                    {startText || resolvedPlaceholder[0]}
                  </span>
                  <span className="text-muted-foreground">~</span>
                  <span className={cn(!endText && "text-muted-foreground")}>
                    {endText || resolvedPlaceholder[1]}
                  </span>
                </button>
              }
            />
          }
        />
        {showClear && (
          <button
            type="button"
            aria-label={locale.clear}
            onClick={clearValue}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground outline-none hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <BasePopover.Portal>
        <BasePopover.Positioner side="bottom" align="start" sideOffset={8} className="z-[var(--hl-z-overlay,50)]">
          <BasePopover.Popup
            className={cn(
              "flex rounded-[var(--radius)] border border-hairline bg-surface text-foreground shadow-xl outline-none",
              "origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            )}
            style={overlayTransitions.popup}
          >
            {presetList && (
              <div className="flex w-28 flex-col gap-1 border-r border-border p-2">
                {presetList.map((p) => {
                  const r = p.getValue();
                  const active = value != null && value[0] === r[0] && value[1] === r[1];
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => applyPreset(p)}
                      disabled={readOnly}
                      className={cn(
                        "rounded-md px-2 py-1.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-[var(--hl-opacity-disabled,0.5)]",
                        active
                          ? "bg-primary/10 font-medium text-primary"
                          : "text-foreground hover:bg-surface-hover",
                      )}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="p-3">
              <div className="relative mb-1 flex items-center justify-between px-1">
                {/* 翻页按钮的名字随粒度：日档翻的是月，月/年档翻的是「一页」，
                    照抄「上个月」会读错（月档一页是一年、年档一页是 12 年）。 */}
                <button
                  type="button"
                  aria-label={
                    picker === "date" ? locale.previousMonth : calendarLocale.previousPage
                  }
                  onClick={() => setViewPage(pageStep(viewPage, picker, -1))}
                  className="rounded-md p-1 text-muted-foreground outline-none hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label={picker === "date" ? locale.nextMonth : calendarLocale.nextPage}
                  onClick={() => setViewPage(pageStep(viewPage, picker, 1))}
                  className="rounded-md p-1 text-muted-foreground outline-none hover:bg-surface-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
              <div className="flex gap-4">
                {renderPage(viewPage)}
                {renderPage(pageStep(viewPage, picker, 1))}
              </div>
              {isDateTime && (
                <div
                  data-slot="date-range-time-footer"
                  className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-2.5"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <TimeInlineEditor
                      label={locale.startTime ?? "开始时间"}
                      value={draftStartTime}
                      withSeconds={withSeconds}
                      minuteStep={minuteStep}
                      secondStep={secondStep}
                      hourLabel={dtLabels.hour}
                      minuteLabel={dtLabels.minute}
                      secondLabel={dtLabels.second}
                      disabled={readOnly}
                      onChange={setDraftStartTime}
                    />
                    <TimeInlineEditor
                      label={locale.endTime ?? "结束时间"}
                      value={draftEndTime}
                      withSeconds={withSeconds}
                      minuteStep={minuteStep}
                      secondStep={secondStep}
                      hourLabel={dtLabels.hour}
                      minuteLabel={dtLabels.minute}
                      secondLabel={dtLabels.second}
                      disabled={readOnly}
                      onChange={setDraftEndTime}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={readOnly || !draftDates}
                    onClick={confirmDateTimeRange}
                    className="rounded-md bg-primary px-3 py-1 text-xs font-medium text-primary-foreground outline-none transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-[var(--hl-opacity-disabled,0.5)]"
                  >
                    {locale.confirm ?? dtLabels.confirm}
                  </button>
                </div>
              )}
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

/** 日期时间区间选择器（#414）：等价于 `<DateRangePicker picker="date" showTime />`。 */
export function DateTimeRangePicker(props: DateTimeRangePickerProps) {
  return <DateRangePicker {...props} picker="date" showTime />;
}
