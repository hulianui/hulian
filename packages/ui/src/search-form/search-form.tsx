"use client";
import { lazy, Suspense, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "../button";
import { Cascader } from "../cascader";
import { DateRangePicker } from "../date-range-picker";
import { Field } from "../field";
import { Input } from "../input";
import { RemoteSelect } from "../remote-select";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../select";
import { canCollapse, planLayout } from "./search-form.layout";
import type { SearchField, SearchFormProps } from "./search-form.types";
import { useComponentLocale } from "../config/locale-context";

const ChevronDown = ({ className }: { className?: string }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M4 6l4 4 4-4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 省市区那档（#177）按需加载：内置区划表约 137KB，静态引入会让每个用到 SearchForm / ProTable
// 的列表页都背上它，而真正筛省市区的只是其中一部分页面。只有配了 type: "region" 才会去拉这个 chunk。
const RegionCascader = lazy(async () => ({
  default: (await import("../region-cascader/region-cascader")).RegionCascader,
}));

/** 区间类字段：值恒为二元组 [start, end]。 */
const RANGE_TYPES = new Set(["date-range", "datetime-range", "number-range"]);
/** 多值字段：值恒为数组。 */
const MULTI_TYPES = new Set(["multi-select"]);
/** 层级字段：值恒为路径数组（根 → 叶）。 */
const PATH_TYPES = new Set(["cascader", "region"]);

/** 空值形状：区间 → ["",""]，多值 → []，其余 → ""（字段自带 defaultValue 时以它为准）。 */
function emptyValue(f: SearchField): unknown {
  if (f.type && RANGE_TYPES.has(f.type)) return ["", ""];
  if (f.type && MULTI_TYPES.has(f.type)) return [];
  if (f.type && PATH_TYPES.has(f.type)) return [];
  if (f.type === "remote-select" && f.multiple) return [];
  return "";
}

function seedDefaults(fields: SearchField[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) out[f.name] = f.defaultValue ?? emptyValue(f);
  return out;
}

/** 读区间值的两端（脏数据兜底成 ["",""]）。 */
function rangePair(value: unknown): [string, string] {
  const arr = Array.isArray(value) ? value : ["", ""];
  return [String(arr[0] ?? ""), String(arr[1] ?? "")];
}

/** 数值区间输入的两个格子 + 中间的 ~ 分隔。 */
function RangeInputs({
  type,
  value,
  onChange,
  numberProps,
}: {
  type: string;
  value: unknown;
  onChange: (v: unknown) => void;
  numberProps?: { min?: number; max?: number; step?: number };
}) {
  const [start, end] = rangePair(value);
  return (
    <div className="flex items-center gap-2">
      <Input
        type={type}
        {...numberProps}
        value={start}
        onChange={(e) => onChange([e.target.value, end])}
        className="flex-1"
      />
      <span className="shrink-0 text-muted-foreground">~</span>
      <Input
        type={type}
        {...numberProps}
        value={end}
        onChange={(e) => onChange([start, e.target.value])}
        className="flex-1"
      />
    </div>
  );
}

function renderControl(
  field: SearchField,
  value: unknown,
  setValue: (name: string, v: unknown) => void,
  selectPlaceholder: string,
): ReactNode {
  const onChange = (v: unknown) => setValue(field.name, v);

  if (field.render) return field.render({ name: field.name, value, onChange });

  if (field.type === "select") {
    const v = (value as string) ?? "";
    return (
      <Select
        items={field.options}
        placeholder={field.placeholder ?? selectPlaceholder}
        value={v === "" ? null : v}
        onValueChange={(val: unknown) => onChange(val == null ? "" : String(val))}
      >
        <SelectTrigger />
        <SelectContent>
          {field.options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (field.type === "multi-select") {
    const arr = Array.isArray(value) ? (value as string[]) : [];
    return (
      <Select
        items={field.options}
        multiple
        placeholder={field.placeholder ?? selectPlaceholder}
        value={arr}
        onValueChange={(val: unknown) => onChange(Array.isArray(val) ? val.map(String) : [])}
      >
        <SelectTrigger />
        <SelectContent>
          {field.options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (field.type === "remote-select") {
    // 查询区的远程字典（门店/会员/商品这类几万条的）：过滤权在服务端，
    // 不能像 select 那样要求先把全量选项落到前端。
    // RemoteSelect 的受控回调叫 onChange（第二参给完整选项），与本组件的 select 分支不同名，
    // 这里只取第一参喂回查询区的 values。
    return field.multiple === true ? (
      <RemoteSelect
        multiple
        fetcher={field.fetcher}
        resolveValue={field.resolveValue}
        placeholder={field.placeholder ?? selectPlaceholder}
        value={Array.isArray(value) ? (value as string[]) : []}
        onChange={(v) => onChange(v ?? [])}
      />
    ) : (
      <RemoteSelect
        fetcher={field.fetcher}
        resolveValue={field.resolveValue}
        placeholder={field.placeholder ?? selectPlaceholder}
        value={value == null || value === "" ? null : String(value)}
        onChange={(v) => onChange(v ?? "")}
      />
    );
  }

  if (field.type === "cascader") {
    return (
      <Cascader
        nodes={field.options}
        value={Array.isArray(value) ? (value as string[]) : []}
        onChange={(path) => onChange(path)}
        changeOnSelect={field.changeOnSelect}
        showSearch={field.showSearch}
        placeholder={field.placeholder ?? selectPlaceholder}
      />
    );
  }

  if (field.type === "region") {
    return (
      // fallback 占住控件高度：chunk 到达前不塌行，整片查询区不会跳一下。
      <Suspense
        fallback={
          <div className="h-[var(--hl-control-h-md,2.5rem)] rounded-[var(--hl-radius-control,var(--radius))] border border-hairline bg-surface shadow-sm" />
        }
      >
        <RegionCascader
          value={Array.isArray(value) ? (value as string[]) : []}
          onChange={(codes) => onChange(codes)}
          level={field.level}
          changeOnSelect={field.changeOnSelect}
          showSearch={field.showSearch}
          placeholder={field.placeholder ?? selectPlaceholder}
        />
      </Suspense>
    );
  }

  if (field.type === "date-range") {
    const [start, end] = rangePair(value);
    return (
      <DateRangePicker
        value={start && end ? [start, end] : null}
        onValueChange={(range) => onChange(range ?? ["", ""])}
        className="w-full [&>[role=combobox]]:w-full [&>[role=combobox]]:min-w-0"
      />
    );
  }

  if (field.type === "datetime-range") {
    const [start, end] = rangePair(value);
    return (
      <DateRangePicker
        showTime
        withSeconds={field.withSeconds}
        value={start && end ? [start, end] : null}
        onValueChange={(range) => onChange(range ?? ["", ""])}
        className="w-full [&>[role=combobox]]:w-full [&>[role=combobox]]:min-w-0"
      />
    );
  }

  if (field.type === "number-range") {
    return (
      <RangeInputs
        type="number"
        value={value}
        onChange={onChange}
        numberProps={{ min: field.min, max: field.max, step: field.step }}
      />
    );
  }

  if (field.type === "number") {
    return (
      <Input
        type="number"
        min={field.min}
        max={field.max}
        step={field.step}
        value={String(value ?? "")}
        placeholder={field.placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  // 其余落到单个 Input：date / datetime 走原生控件类型，缺省是文本。
  const type =
    field.type === "date"
      ? "date"
      : field.type === "datetime"
      ? "datetime-local"
      : field.inputType ?? "text";
  return (
    <Input
      type={type}
      value={String(value ?? "")}
      placeholder={field.placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function SearchForm({
  fields,
  values,
  onChange,
  onSearch,
  onReset,
  columns = 3,
  gap = 4,
  collapsible = true,
  defaultCollapsed = true,
  onCollapsedChange,
  submitText,
  resetText,
  loading = false,
  variant = "card",
  labelClassName,
  actionsClassName,
  className,
}: SearchFormProps) {
  const labels = useComponentLocale().searchForm ?? {
    selectPlaceholder: "请选择",
    submit: "查询",
    reset: "重置",
    expand: "展开",
    collapse: "收起",
  };
  const isControlled = values !== undefined;
  const [internal, setInternal] = useState<Record<string, unknown>>(() => seedDefaults(fields));
  const current = isControlled ? values : internal;

  const setValue = (name: string, v: unknown) => {
    const next = { ...current, [name]: v };
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  const collapsibleActive = collapsible && canCollapse(fields, columns);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const isCollapsed = collapsibleActive && collapsed;

  const { visible, actionStart } = planLayout(fields, columns, isCollapsed);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(current);
  };

  const handleReset = () => {
    const defaults = seedDefaults(fields);
    if (!isControlled) setInternal(defaults);
    onChange?.(defaults);
    onReset?.(defaults);
  };

  return (
    <form
      data-slot="search-form"
      data-variant={variant}
      onSubmit={handleSubmit}
      // card 档与独立 ProTable 容器同档（border-hairline + shadow-sm）；embedded 档收敛为无阴影、
      // 同心内圆角浅底面板，供 ProTable / Card 内嵌时消除「浮卡套浮卡」双重阴影（#484）。
      className={cn(
        variant === "embedded"
          ? "rounded-[calc(var(--radius)-0.25rem)] border border-border/65 bg-subtle p-4 shadow-none"
          : "rounded-[var(--radius)] border border-hairline bg-surface p-4 shadow-sm",
        className,
      )}
    >
      {/* 窄屏强制单列：columns 是给桌面查询区排版的，手机上按 3 列摊会把「标签 + 控件」
          压进 ~120px，字段与操作区互相叠在一起。
          列数走 CSS 变量而不是 inline style —— inline style 优先级压过工具类，写死就没法
          在断点上覆盖。子项的 colSpan 也必须一起压掉：单列网格里 `span 2` 不会被夹到 1，
          而是创建隐式列，反而更溢出，所以 max-sm 下强制 col-auto。 */}
      <div
        data-slot="search-form-grid"
        className="grid grid-cols-1 max-sm:[&>*]:!col-auto sm:[grid-template-columns:repeat(var(--hl-sf-cols),minmax(0,1fr))]"
        style={
          {
            "--hl-sf-cols": columns,
            gap: `${gap * 0.25}rem`,
          } as CSSProperties
        }
      >
        {visible.map((field) => (
          <div
            key={field.name}
            data-slot="search-form-field"
            style={
              field.colSpan ? { gridColumn: `span ${Math.min(field.colSpan, columns)}` } : undefined
            }
          >
            <Field
              label={field.label}
              _labelSlot="search-form-label"
              labelClassName={cn("font-normal", labelClassName)}
            >
              {renderControl(field, current[field.name], setValue, labels.selectPlaceholder)}
            </Field>
          </div>
        ))}
        <div
          data-slot="search-form-actions"
          className={cn("flex items-end justify-end gap-2", actionsClassName)}
          style={{ gridColumn: `${actionStart} / -1` }}
        >
          <Button type="submit" data-slot="search-form-submit" loading={loading}>
            {submitText ?? labels.submit}
          </Button>
          <Button
            type="button"
            data-slot="search-form-reset"
            variant="ghost"
            className="font-normal"
            onClick={handleReset}
          >
            {resetText ?? labels.reset}
          </Button>
          {collapsibleActive && (
            <button
              type="button"
              data-slot="search-form-toggle"
              onClick={() => {
                const next = !collapsed;
                setCollapsed(next);
                onCollapsedChange?.(next);
              }}
              className="inline-flex h-10 shrink-0 items-center gap-1 text-sm font-normal text-primary hover:underline"
            >
              {collapsed ? labels.expand : labels.collapse}
              <ChevronDown className={cn("transition-transform", !collapsed && "rotate-180")} />
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
