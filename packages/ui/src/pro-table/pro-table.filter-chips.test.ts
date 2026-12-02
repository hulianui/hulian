import { describe, expect, it } from "vitest";
import type { SearchField } from "../search-form/search-form.types";
import {
  buildActiveFilterChips,
  emptySearchFieldValue,
  formatFilterChipValue,
} from "./pro-table.filter-chips";

describe("pro-table.filter-chips", () => {
  it("emptySearchFieldValue 对齐 SearchForm 各类型空值形状", () => {
    expect(emptySearchFieldValue({ name: "q", label: "关键词" })).toBe("");
    expect(emptySearchFieldValue({ name: "r", label: "区间", type: "date-range" })).toEqual(["", ""]);
    expect(emptySearchFieldValue({ name: "m", label: "多选", type: "multi-select", options: [] })).toEqual([]);
    expect(emptySearchFieldValue({ name: "c", label: "级联", type: "cascader", options: [] })).toEqual([]);
    expect(emptySearchFieldValue({ name: "g", label: "地区", type: "region" })).toEqual([]);
    expect(
      emptySearchFieldValue({
        name: "rs",
        label: "远程多选",
        type: "remote-select",
        multiple: true,
        fetcher: async () => ({ options: [] }),
      }),
    ).toEqual([]);
  });

  it("自动映射 select / multi-select / cascader / region / 半开区间", () => {
    const fields: SearchField[] = [
      {
        name: "tags",
        label: "标签",
        type: "multi-select",
        options: [
          { value: "vip", label: "VIP" },
          { value: "new", label: "新客" },
        ],
      },
      {
        name: "org",
        label: "组织",
        type: "cascader",
        options: [
          {
            key: "hq",
            label: "总部",
            children: [{ key: "sh", label: "上海分部" }],
          },
        ],
      },
      { name: "area", label: "地区", type: "region" },
      { name: "minOnly", label: "起始日", type: "date-range" },
      { name: "maxOnly", label: "截止日", type: "date-range" },
      { name: "blank", label: "空字段" },
    ];

    const chips = buildActiveFilterChips(fields, {
      tags: ["vip", "new"],
      org: ["hq", "sh"],
      area: ["31", "3101"],
      minOnly: ["2026-01-01", ""],
      maxOnly: ["", "2026-12-31"],
      blank: "   ",
    });

    expect(chips.map((c) => [c.name, c.value])).toEqual([
      ["tags", "VIP, 新客"],
      ["org", "总部 / 上海分部"],
      ["area", "31 / 3101"],
      ["minOnly", "2026-01-01 ~"],
      ["maxOnly", "~ 2026-12-31"],
    ]);
  });

  it("formatFilterChipValue 在未知选项值时安全回退原始值", () => {
    const field: SearchField = {
      name: "status",
      label: "状态",
      type: "select",
      options: [{ value: "ok", label: "正常" }],
    };
    expect(formatFilterChipValue(field, "unknown")).toBe("unknown");
  });
});
