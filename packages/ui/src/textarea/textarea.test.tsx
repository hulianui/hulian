import { describe, it, expect, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { textareaVariants, Textarea } from "./textarea";

describe("textareaVariants", () => {
  it("默认 md + 语义皮肤", () => {
    const c = textareaVariants({});
    expect(c).toContain("border-border");
    expect(c).toContain("data-[invalid]:border-danger");
  });
  it("size 变体改内距/字号", () => {
    expect(textareaVariants({ size: "lg" })).toContain("text-base");
  });

  // #149：与 Input 的 cell 档同构，外加高度交给浏览器（field-sizing）。
  it("variant=cell 卸掉外壳并让高度跟内容走", () => {
    const c = textareaVariants({ variant: "cell" });
    expect(c).toContain("border-0");
    expect(c).toContain("bg-transparent");
    expect(c).toContain("p-0");
    expect(c).toContain("field-sizing-content");
    expect(c).not.toContain("px-3");
  });

  it("variant=cell 的焦点指示是内嵌下划线而非 ring", () => {
    const c = textareaVariants({ variant: "cell" });
    expect(c).not.toContain("focus-visible:ring-2");
    expect(c).not.toContain("ring-offset");
    expect(c).toContain("focus-visible:shadow-[inset_0_-2px_0_0_var(--color-primary)]");
    expect(c).toContain("focus-visible:bg-primary-subtle");
  });

  it("不传 variant 与显式 default 同输出，且仍是 0.28.0 前的那身外壳", () => {
    expect(textareaVariants({})).toBe(textareaVariants({ variant: "default" }));
    const c = textareaVariants({ size: "sm" });
    expect(c).toContain("border-border");
    expect(c).toContain("bg-surface");
    expect(c).toContain("px-2.5");
  });
});

describe("Textarea", () => {
  it("invalid 翻译成 data-invalid + aria-invalid，不裸传 invalid/autoResize", () => {
    const { container } = render(<Textarea invalid autoResize defaultValue="x" />);
    const el = container.querySelector("textarea")!;
    expect(el.getAttribute("data-invalid")).toBe("");
    expect(el.getAttribute("aria-invalid")).toBe("true");
    expect(el.hasAttribute("invalid")).toBe(false);
    expect(el.hasAttribute("autoresize")).toBe(false); // 自定义 prop 不渲到 DOM
  });

  it("autoResize: 测高前先把 height 归零(红线①), 受控值变化重测(红线②)", () => {
    const seen: string[] = [];
    const spy = vi
      .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
      .mockImplementation(function (this: HTMLTextAreaElement) {
        seen.push(this.style.height); // 读 scrollHeight 时 height 应已是 auto
        return 90;
      });
    const { container, rerender } = render(
      <Textarea autoResize value="a" onChange={() => {}} />,
    );
    const el = container.querySelector("textarea")!;
    expect(seen.at(-1)).toBe("auto"); // 红线①: 测前归零(否则只增不减)
    expect(el.style.height).toBe("90px");
    const calls = seen.length;
    rerender(<Textarea autoResize value="aa" onChange={() => {}} />);
    expect(seen.length).toBeGreaterThan(calls); // 红线②: 受控值变化触发重测
    spy.mockRestore();
  });

  it("autoResize 时 rows 作下限 + 禁手动 resize(红线③)", () => {
    const { container } = render(<Textarea autoResize rows={4} />);
    const el = container.querySelector("textarea")!;
    expect(el.getAttribute("rows")).toBe("4"); // rows 属性=自适应高度的下限锚
    expect(el.className).toContain("overflow-hidden");
  });

  // #149：rows 的默认值随变体走。cell 沿用 3 会把表格行撑成三倍高，于是每个调用处都得
  // 补 rows={1} —— 那正是这个变体要消灭的「在调用处打补丁」。显式传 rows 仍然优先。
  it("variant=cell 的 rows 下限默认 1，显式传值优先", () => {
    const a = render(<Textarea variant="cell" />);
    expect(a.container.querySelector("textarea")!.getAttribute("rows")).toBe("1");
    const b = render(<Textarea variant="cell" rows={2} />);
    expect(b.container.querySelector("textarea")!.getAttribute("rows")).toBe("2");
    const c = render(<Textarea />);
    expect(c.container.querySelector("textarea")!.getAttribute("rows")).toBe("3");
  });

  it("variant=cell 收掉拖拽手柄，且不裸传到 DOM", () => {
    const { container } = render(<Textarea variant="cell" />);
    const el = container.querySelector("textarea")!;
    expect(el.hasAttribute("variant")).toBe(false);
    expect(el.className).toContain("resize-none");
    expect(el.className).toContain("overflow-hidden");
    expect(el.className).not.toContain("resize-y");
  });

  // 防回归：Textarea 必须仍是 Base UI Field.Control（render textarea），放进 Field.Root 能消费 context。
  // 若退化成原生 <textarea>，下面拿不到 data-invalid → 失败。守 spec §3.2「Field 内自动串联」。
  it("放进 Field.Root invalid 时自动得 data-invalid（证明仍是 Field.Control，非原生 textarea）", () => {
    const { container } = render(
      <BaseField.Root invalid>
        <Textarea />
      </BaseField.Root>,
    );
    expect(container.querySelector("textarea")!.getAttribute("data-invalid")).toBe("");
  });

  // #186 / #187
  it("转发 ref 到内层原生 textarea（focus / select / register 都靠它）", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} aria-label="t" />);
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
    ref.current!.focus();
    expect(document.activeElement).toBe(ref.current);
  });

  it("转发 ref 与 autoResize 并存（内部量 scrollHeight 不再占着唯一的 ref）", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} autoResize aria-label="t" />);
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
    expect(ref.current!.style.height).not.toBe("");
  });

  // #220：同 Input —— register().value 会把 null 原样给出来，原生 textarea 收 null 会被
  // React 判成非受控并打告警。
  it("value={null} 按空串渲染，且不触发 React 的受控告警", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(<Textarea value={null} onChange={() => {}} aria-label="t" />);
    expect(container.querySelector("textarea")!.value).toBe("");
    expect(err).not.toHaveBeenCalled();
    err.mockRestore();
  });

  // #253：cell / autoResize 档发出的「不许拖 + 不许溢出」是一条规则里的两个不同 CSS 属性，
  // 在 tailwind-merge 里分属不同组 —— 消费方只顶得掉前一半，于是拿到一个拖得动、拖小了内容
  // 被裁还不出滚动条的框，全程无提示。这一组用例守的是「开发期点名」这条出口。
  describe("cell / autoResize 档下覆盖拖拽的开发期告警（#253）", () => {
    // 下面两条「不告警」必须排在「告警」之前：warnOnce 是模块级去重，同一 key 一旦喊过，
    // 之后再断言「没喊」就成了空断言。
    it("cell 档 + resize-none 不告警（与本档意图一致）", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(<Textarea variant="cell" className="resize-none" aria-label="t" />);
      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });

    it("default 档 + resize-y 不告警（那一档本来就给手柄，覆不覆盖都自洽）", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(<Textarea className="min-h-[2.5rem] resize-y" aria-label="t" />);
      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });

    it("cell 档 + resize-y 点名一次，并指出可拖的框该走哪一档", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      // 消费方 gyj-workflow 的原样写法：min-h + resize-y 落在 cell 档上
      render(
        <Textarea variant="cell" size="xs" className="min-h-[2.5rem] resize-y" aria-label="t" />,
      );
      expect(warn).toHaveBeenCalledTimes(1);
      const message = String(warn.mock.calls[0]?.[0]);
      expect(message).toContain("Textarea");
      expect(message).toContain("overflow-hidden"); // 说清顶不掉的是哪一半
      expect(message).toContain('variant="default"'); // 给出出口
      warn.mockRestore();
    });

    it("autoResize 档同样点名（它的 key 与 cell 分开，不会被 cell 那次吃掉）", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(<Textarea autoResize className="resize" aria-label="t" />);
      expect(warn).toHaveBeenCalledTimes(1);
      warn.mockRestore();
    });

    it("同一档只喊一次（一页几十个单元格，再喊就是把控制台刷爆）", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(<Textarea variant="cell" className="resize-y" aria-label="t" />);
      render(<Textarea autoResize className="md:resize-x" aria-label="t" />);
      expect(warn).not.toHaveBeenCalled(); // 两个 key 都已在上面的用例里烧掉
      warn.mockRestore();
    });
  });

  it("size=xs 是与 Input 同档的密集尺寸", () => {
    const { container } = render(<Textarea size="xs" aria-label="t" />);
    const el = container.querySelector("textarea")!;
    expect(el.className).toContain("text-xs");
    expect(el.className).toContain("px-2");
  });

  it("showCount 展示实时字数与上限，不传时保持原 DOM 结构（#491）", () => {
    const plain = render(<Textarea aria-label="plain" />);
    expect(plain.container.querySelector("[data-slot='textarea-count']")).toBeNull();

    const { container, getByText } = render(
      <Textarea showCount maxLength={200} defaultValue="hello" aria-label="备注" />,
    );
    expect(getByText("5/200")).toBeTruthy();
    const el = container.querySelector("textarea")!;
    fireEvent.change(el, { target: { value: "hello world" } });
    expect(getByText("11/200")).toBeTruthy();
  });
});
