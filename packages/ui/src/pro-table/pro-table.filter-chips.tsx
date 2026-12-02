import { Fragment, type ReactNode } from "react";
import type { SearchField } from "../search-form/search-form.types";
import type { TreeNode } from "../tree/tree-core";

const RANGE_TYPES = new Set(["date-range", "datetime-range", "number-range"]);
const MULTI_TYPES = new Set(["multi-select"]);
const PATH_TYPES = new Set(["cascader", "region"]);

/** 与 SearchForm 同口径的字段空值形状：区间 → ["",""]，多值/路径 → []，其余 → ""。 */
export function emptySearchFieldValue(field: SearchField): unknown {
  if (field.type && RANGE_TYPES.has(field.type)) return ["", ""];
  if (field.type && MULTI_TYPES.has(field.type)) return [];
  if (field.type && PATH_TYPES.has(field.type)) return [];
  if (field.type === "remote-select" && field.multiple) return [];
  return "";
}

/** 构造所有字段均为空形状的值对象（用于「清除全部」保证不残留胶囊）。 */
export function emptySearchFormValues(fields: SearchField[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) out[f.name] = emptySearchFieldValue(f);
  return out;
}

/** 构造所有字段回退到各自 defaultValue（或空形状）的值对象（同 SearchForm 重置口径）。 */
export function seedSearchFormDefaults(fields: SearchField[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) out[f.name] = f.defaultValue ?? emptySearchFieldValue(f);
  return out;
}

function joinNodes(nodes: ReactNode[], sep: string): ReactNode {
  if (nodes.every((n) => typeof n === "string" || typeof n === "number")) {
    return nodes.join(sep);
  }
  return nodes.map((n, i) => (
    <Fragment key={i}>
      {i > 0 ? sep : null}
      {n}
    </Fragment>
  ));
}

function resolveCascaderPath(nodes: TreeNode[], path: string[]): ReactNode[] {
  const labels: ReactNode[] = [];
  let level: TreeNode[] | undefined = nodes;
  for (const key of path) {
    const hit: TreeNode | undefined = level?.find((n) => n.key === key);
    labels.push(hit ? hit.label : key);
    level = hit?.children;
  }
  return labels;
}

/** 判断一个字段值在筛选语义下是否「非空生效」。 */
export function isActiveFilterValue(field: SearchField, value: unknown): boolean {
  if (value == null) return false;
  if (field.type && RANGE_TYPES.has(field.type)) {
    if (!Array.isArray(value)) return false;
    const start = String(value[0] ?? "").trim();
    const end = String(value[1] ?? "").trim();
    return start !== "" || end !== "";
  }
  if (Array.isArray(value)) {
    return value.some((item) => item != null && String(item).trim() !== "");
  }
  if (typeof value === "string") return value.trim() !== "";
  return true;
}

/** 默认按 SearchField 类型与 options 把筛选值格式化成胶囊展示内容。 */
export function formatFilterChipValue(field: SearchField, value: unknown): ReactNode {
  if (field.type === "select") {
    const str = String(value);
    return field.options.find((o) => o.value === str)?.label ?? str;
  }
  if (field.type === "multi-select") {
    const arr = Array.isArray(value) ? value.map(String) : [String(value)];
    const labels = arr.map((v) => field.options.find((o) => o.value === v)?.label ?? v);
    return joinNodes(labels, ", ");
  }
  if (field.type && RANGE_TYPES.has(field.type)) {
    const arr = Array.isArray(value) ? value : ["", ""];
    const start = String(arr[0] ?? "").trim();
    const end = String(arr[1] ?? "").trim();
    if (start && end) return `${start} ~ ${end}`;
    if (start) return `${start} ~`;
    return `~ ${end}`;
  }
  if (field.type === "cascader") {
    const path = Array.isArray(value) ? value.map(String) : [String(value)];
    return joinNodes(resolveCascaderPath(field.options, path), " / ");
  }
  if (field.type === "region") {
    const path = Array.isArray(value) ? value.map(String) : [String(value)];
    return path.join(" / ");
  }
  if (Array.isArray(value)) {
    return value.map(String).join(", ");
  }
  return String(value);
}

export interface ActiveFilterChip {
  name: string;
  subject: ReactNode;
  subjectLabel?: string;
  value: ReactNode;
}

/** 按 search.fields 顺序抽取所有非空生效的筛选胶囊项。 */
export function buildActiveFilterChips(
  fields: SearchField[],
  filters: Record<string, unknown>,
  formatValue?: (field: SearchField, value: unknown) => ReactNode,
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];
  for (const field of fields) {
    const raw = filters[field.name];
    if (!isActiveFilterValue(field, raw)) continue;
    const display = formatValue ? formatValue(field, raw) : formatFilterChipValue(field, raw);
    if (display == null || display === "") continue;
    chips.push({
      name: field.name,
      subject: field.label,
      subjectLabel: typeof field.label === "string" ? field.label : undefined,
      value: display,
    });
  }
  return chips;
}
