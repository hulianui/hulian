import { describe, it, expect, vi } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import { ConfigProvider } from "../config/config-provider";
import { enUS } from "../config/locale";
import { DatePicker } from "./date-picker";
import { inputShellVariants } from "../input/input";

const openPanel = () => fireEvent.click(screen.getByRole("combobox", { name: "选择日期" }));

describe("DatePicker", () => {
  it("enUS localizes the clear button", () => {
    render(
      <ConfigProvider locale={enUS}>
        <DatePicker defaultValue="2026-06-08" aria-label="Select date" />
      </ConfigProvider>,
    );
    expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
  });

  it("enUS localizes the empty date, month, and year placeholders", () => {
    render(
      <ConfigProvider locale={enUS}>
        <div>
          <DatePicker aria-label="Date" />
          <DatePicker picker="month" aria-label="Month" />
          <DatePicker picker="year" aria-label="Year" />
        </div>
      </ConfigProvider>,
    );
    expect(screen.getByText("Select date")).toBeTruthy();
    expect(screen.getByText("Select month")).toBeTruthy();
    expect(screen.getByText("Select year")).toBeTruthy();
  });

  it("explicit placeholders override enUS date, month, and year defaults", () => {
    render(
      <ConfigProvider locale={enUS}>
        <div>
          <DatePicker aria-label="Date" placeholder="Choose a day" />
          <DatePicker picker="month" aria-label="Month" placeholder="Choose a billing month" />
          <DatePicker picker="year" aria-label="Year" placeholder="Choose a fiscal year" />
        </div>
      </ConfigProvider>,
    );
    expect(screen.getByText("Choose a day")).toBeTruthy();
    expect(screen.getByText("Choose a billing month")).toBeTruthy();
    expect(screen.getByText("Choose a fiscal year")).toBeTruthy();
  });

  it("an old custom datePicker locale with only clear keeps Chinese picker placeholders", () => {
    const locale = {
      ...enUS,
      components: { ...enUS.components!, datePicker: { clear: "Remove" } },
    };
    render(
      <ConfigProvider locale={locale}>
        <div>
          <DatePicker aria-label="Date" />
          <DatePicker picker="month" aria-label="Month" />
          <DatePicker picker="year" aria-label="Year" />
        </div>
      </ConfigProvider>,
    );
    expect(screen.getByText("选择日期")).toBeTruthy();
    expect(screen.getByText("选择月份")).toBeTruthy();
    expect(screen.getByText("选择年份")).toBeTruthy();
  });

  it("默认渲染占位文本，不渲染清除按钮", () => {
    render(<DatePicker aria-label="选择日期" />);
    expect(screen.getByText("选择日期")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull();
  });

  it("有值时触发器显示 ISO 日期串", () => {
    render(<DatePicker defaultValue="2026-06-08" aria-label="选择日期" />);
    expect(screen.getByText("2026-06-08")).toBeTruthy();
  });

  it("displayFormat 只改显示，不改对外值", () => {
    const onValueChange = vi.fn();
    render(
      <DatePicker
        defaultValue="2026-06-08"
        displayFormat="YYYY 年 M 月 D 日"
        onValueChange={onValueChange}
        aria-label="选择日期"
      />,
    );
    expect(screen.getByText("2026 年 6 月 8 日")).toBeTruthy();
    openPanel();
    fireEvent.click(screen.getByRole("button", { name: "2026-06-09" }));
    expect(onValueChange).toHaveBeenCalledWith("2026-06-09");
  });

  it("选一天即提交 ISO 串并关闭面板", () => {
    const onValueChange = vi.fn();
    render(<DatePicker defaultValue="2026-06-08" onValueChange={onValueChange} aria-label="选择日期" />);
    openPanel();
    fireEvent.click(screen.getByRole("button", { name: "2026-06-15" }));
    expect(onValueChange).toHaveBeenCalledWith("2026-06-15");
    expect(screen.queryByRole("button", { name: "2026-06-15" })).toBeNull();
  });

  it("清除按钮回传 null", () => {
    const onValueChange = vi.fn();
    render(<DatePicker defaultValue="2026-06-08" onValueChange={onValueChange} aria-label="选择日期" />);
    fireEvent.click(screen.getByRole("button", { name: "清除" }));
    expect(onValueChange).toHaveBeenCalledWith(null);
  });

  it("clearable={false} 不出清除按钮", () => {
    render(<DatePicker defaultValue="2026-06-08" clearable={false} aria-label="选择日期" />);
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull();
  });

  describe("min/max 与 disabledDate", () => {
    it("越界的日子被禁用", () => {
      render(
        <DatePicker defaultValue="2026-06-10" minDate="2026-06-05" maxDate="2026-06-20" aria-label="选择日期" />,
      );
      openPanel();
      expect((screen.getByRole("button", { name: "2026-06-04" }) as HTMLButtonElement).disabled).toBe(true);
      expect((screen.getByRole("button", { name: "2026-06-21" }) as HTMLButtonElement).disabled).toBe(true);
      expect((screen.getByRole("button", { name: "2026-06-10" }) as HTMLButtonElement).disabled).toBe(false);
    });

    it("disabledDate 命中的日子被禁用，且点了不提交", () => {
      const onValueChange = vi.fn();
      render(
        <DatePicker
          defaultValue="2026-06-10"
          onValueChange={onValueChange}
          aria-label="选择日期"
          disabledDate={(iso) => iso === "2026-06-11"}
        />,
      );
      openPanel();
      const target = screen.getByRole("button", { name: "2026-06-11" }) as HTMLButtonElement;
      expect(target.disabled).toBe(true);
      fireEvent.click(target);
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe("picker 粒度", () => {
    it("month：值形状为 YYYY-MM，点月份即提交", () => {
      const onValueChange = vi.fn();
      render(
        <DatePicker picker="month" defaultValue="2026-06" onValueChange={onValueChange} aria-label="选择日期" />,
      );
      expect(screen.getByText("2026-06")).toBeTruthy();
      openPanel();
      fireEvent.click(screen.getByRole("button", { name: "9 月" }));
      expect(onValueChange).toHaveBeenCalledWith("2026-09");
    });

    it("year：值形状为 YYYY，点年份即提交", () => {
      const onValueChange = vi.fn();
      render(
        <DatePicker picker="year" defaultValue="2026" onValueChange={onValueChange} aria-label="选择日期" />,
      );
      expect(screen.getByText("2026")).toBeTruthy();
      openPanel();
      fireEvent.click(screen.getByRole("button", { name: "2028" }));
      expect(onValueChange).toHaveBeenCalledWith("2028");
    });

    it("date 粒度下点月份只是下钻，不提交", () => {
      const onValueChange = vi.fn();
      render(<DatePicker defaultValue="2026-06-08" onValueChange={onValueChange} aria-label="选择日期" />);
      openPanel();
      // 标题按钮上卷到月视图
      fireEvent.click(screen.getByRole("button", { name: "2026 年 6 月" }));
      fireEvent.click(screen.getByRole("button", { name: "9 月" }));
      expect(onValueChange).not.toHaveBeenCalled();
      // 回到日视图，且已切到 9 月
      expect(screen.getByRole("button", { name: "2026-09-15" })).toBeTruthy();
    });
  });

  it("翻页按钮切月", () => {
    render(<DatePicker defaultValue="2026-06-08" aria-label="选择日期" />);
    openPanel();
    fireEvent.click(screen.getByRole("button", { name: "下一页" }));
    expect(screen.getByRole("button", { name: "2026-07-15" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "上一页" }));
    expect(screen.getByRole("button", { name: "2026-06-15" })).toBeTruthy();
  });

  it("readOnly 可以看面板但选不动", () => {
    const onValueChange = vi.fn();
    render(
      <DatePicker defaultValue="2026-06-08" readOnly onValueChange={onValueChange} aria-label="选择日期" />,
    );
    openPanel();
    fireEvent.click(screen.getByRole("button", { name: "2026-06-15" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("disabled 打不开面板", () => {
    render(<DatePicker defaultValue="2026-06-08" disabled aria-label="选择日期" />);
    openPanel();
    expect(screen.queryByRole("button", { name: "2026-06-15" })).toBeNull();
  });

  it("受控：不回填 value 则显示不变（由外部驱动）", () => {
    const onValueChange = vi.fn();
    render(<DatePicker value="2026-06-08" onValueChange={onValueChange} aria-label="选择日期" />);
    openPanel();
    fireEvent.click(screen.getByRole("button", { name: "2026-06-15" }));
    expect(onValueChange).toHaveBeenCalledWith("2026-06-15");
    expect(screen.getByText("2026-06-08")).toBeTruthy();
  });

  // #98：触发器此前硬编码 h-9(36px)，与 Input 的 32/40/48 刻度对不上，并排必错位。
  // 这条锁住「触发器档位 == Input 外壳同名档位」这个不变量：两侧都断言，任一侧单独改档即红。
  it.each([
    ["sm", "h-[var(--hl-control-h-sm,2rem)]"],
    ["md", "h-[var(--hl-control-h-md,2.5rem)]"],
    ["lg", "h-[var(--hl-control-h-lg,3rem)]"],
  ] as const)("size=%s 触发器高度 %s，与 Input 同刻度", (size, h) => {
    expect(inputShellVariants({ size })).toContain(h);
    const { container } = render(<DatePicker size={size} aria-label="选择日期" />);
    expect(container.querySelector("button")!.className).toContain(h);
  });

  it("不传 size 时按 md（40px）渲染", () => {
    const { container } = render(<DatePicker aria-label="选择日期" />);
    expect(container.querySelector("button")!.className).toContain("h-[var(--hl-control-h-md,2.5rem)]");
  });

  it("picker=\"week\"：占位、展示与选周提交 YYYY-Www（#422）", () => {
    const onValueChange = vi.fn();
    render(<DatePicker picker="week" onValueChange={onValueChange} aria-label="选择周" />);
    expect(screen.getByText("选择周")).toBeTruthy();
    fireEvent.click(screen.getByRole("combobox", { name: "选择周" }));
    fireEvent.click(screen.getByRole("button", { name: "本周" }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0][0]).toMatch(/^\d{4}-W\d{2}$/);
  });
});
