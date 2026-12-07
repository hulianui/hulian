import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { modal, ModalProvider } from "./modal";

// 全局单例 manager 跨测试持有记录；每用例后清掉挂载，并用唯一标题隔离。
afterEach(cleanup);

describe("Modal（命令式）", () => {
  it("modal.confirm 渲出标题/内容 + 确定 + 取消两键", () => {
    render(<ModalProvider />);
    act(() => {
      modal.confirm({ title: "确认删除该项？", content: "不可恢复。" });
    });
    expect(screen.getByText("确认删除该项？")).toBeTruthy();
    expect(screen.getByText("不可恢复。")).toBeTruthy();
    expect(screen.getByRole("button", { name: "确定" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "取消" })).toBeTruthy();
  });

  it("info 类型只渲确定键（无取消）", () => {
    render(<ModalProvider />);
    act(() => {
      modal.info({ title: "纯信息提示" });
    });
    expect(screen.getByText("纯信息提示")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "取消" })).toBeNull();
    expect(screen.getByRole("button", { name: "确定" })).toBeTruthy();
  });

  it("error 类型派生 danger 主色图标", () => {
    render(<ModalProvider />);
    act(() => {
      modal.error({ title: "出错了-唯一" });
    });
    const popup = screen.getByText("出错了-唯一").closest("[class*='bg-surface']") as HTMLElement;
    expect(popup.querySelector(".text-danger")).not.toBeNull();
  });

  it("点取消触发 onCancel 并关闭", async () => {
    const onCancel = vi.fn();
    render(<ModalProvider />);
    act(() => {
      modal.confirm({ title: "可取消项-唯一", onCancel });
    });
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(onCancel).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByText("可取消项-唯一")).toBeNull());
  });

  it("同步 onOk 点确定后关闭", async () => {
    const onOk = vi.fn();
    render(<ModalProvider />);
    act(() => {
      modal.confirm({ title: "同步确定-唯一", onOk });
    });
    fireEvent.click(screen.getByRole("button", { name: "确定" }));
    expect(onOk).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByText("同步确定-唯一")).toBeNull());
  });

  it("onOk 返回 pending Promise 时确定键进 loading 且对话框保持打开", async () => {
    let resolveFn: (() => void) | undefined;
    const onOk = () => new Promise<void>((resolve) => (resolveFn = resolve));
    render(<ModalProvider />);
    act(() => {
      modal.confirm({ title: "异步确定-唯一", onOk });
    });
    const okBtn = screen.getByRole("button", { name: "确定" }) as HTMLButtonElement;
    fireEvent.click(okBtn);
    await waitFor(() => expect(okBtn.disabled).toBe(true)); // loading → disabled
    expect(screen.getByText("异步确定-唯一")).toBeTruthy();
    await act(async () => {
      resolveFn?.();
    });
    await waitFor(() => expect(screen.queryByText("异步确定-唯一")).toBeNull());
  });

  it("destroy() 主动关闭对话框", async () => {
    render(<ModalProvider />);
    let inst: { destroy: () => void } | undefined;
    act(() => {
      inst = modal.info({ title: "主动销毁-唯一" });
    });
    expect(screen.getByText("主动销毁-唯一")).toBeTruthy();
    act(() => {
      inst?.destroy();
    });
    await waitFor(() => expect(screen.queryByText("主动销毁-唯一")).toBeNull());
  });

  it("danger：确定键落在 danger tone（#231）", () => {
    render(<ModalProvider />);
    act(() => {
      modal.confirm({ title: "删除这条记录？危险档", content: "删除后不可恢复。", danger: true });
    });
    // 精确切词：substring 查 "bg-danger" 会被 "bg-danger-hover"（同串里就有）撞上，
    // 那样即使按钮只保留了 hover 态也算通过，等于没测到静息色。
    const ok = screen.getByRole("button", { name: "确定" });
    const cls = ok.className.split(/\s+/);
    expect(cls).toContain("bg-danger");
    expect(cls).toContain("text-danger-foreground");
    expect(cls).not.toContain("bg-primary"); // 主色档必须让位，否则和「保存」同色
  });

  it("不传 danger：确定键仍是主色档（既有调用点零影响）", () => {
    render(<ModalProvider />);
    act(() => {
      modal.confirm({ title: "普通确认-唯一" });
    });
    const cls = screen.getByRole("button", { name: "确定" }).className.split(/\s+/);
    expect(cls).not.toContain("bg-danger");
  });

  it("danger 覆盖图标色但不换字形：confirm 的问号图标转 text-danger", () => {
    render(<ModalProvider />);
    act(() => {
      modal.confirm({ title: "危险图标色-唯一", danger: true });
    });
    const popup = screen.getByText("危险图标色-唯一").closest("[class*='bg-surface']") as HTMLElement;
    const icon = popup.querySelector("svg")!;
    expect(icon.getAttribute("class")!.split(/\s+/)).toContain("text-danger");
    // type=confirm 的默认主色不再出现在图标上
    expect(icon.getAttribute("class")!.split(/\s+/)).not.toContain("text-primary");
  });

  it("update() 改写已打开对话框的标题", () => {
    render(<ModalProvider />);
    let inst: { update: (n: { title: string }) => void } | undefined;
    act(() => {
      inst = modal.info({ title: "旧标题-唯一" });
    });
    act(() => {
      inst?.update({ title: "新标题-唯一" });
    });
    expect(screen.queryByText("旧标题-唯一")).toBeNull();
    expect(screen.getByText("新标题-唯一")).toBeTruthy();
  });

  it("modal.prompt 单行输入：确认返回输入值，取消返回 null", async () => {
    render(<ModalProvider />);
    let resultPromise!: Promise<string | null>;
    act(() => {
      resultPromise = modal.prompt({
        title: "重命名文件夹-唯一",
        description: "请输入新的文件夹名称",
        placeholder: "请输入名称",
      });
    });

    const input = screen.getByPlaceholderText("请输入名称") as HTMLInputElement;
    expect(input.tagName).toBe("INPUT");
    fireEvent.change(input, { target: { value: "项目文档" } });
    fireEvent.click(screen.getByRole("button", { name: "确定" }));

    expect(await resultPromise).toBe("项目文档");
    await waitFor(() => expect(screen.queryByText("重命名文件夹-唯一")).toBeNull());

    let cancelPromise!: Promise<string | null>;
    act(() => {
      cancelPromise = modal.prompt({
        title: "取消测试-唯一",
        placeholder: "取消输入",
      });
    });
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    expect(await cancelPromise).toBeNull();
    await waitFor(() => expect(screen.queryByText("取消测试-唯一")).toBeNull());
  });

  it("modal.prompt 多行 + required + maxLength 校验", async () => {
    render(<ModalProvider />);
    let resultPromise!: Promise<string | null>;
    act(() => {
      resultPromise = modal.prompt({
        title: "驳回退款申请-唯一",
        description: "请填写驳回原因",
        placeholder: "请输入驳回原因",
        multiline: true,
        required: true,
        maxLength: 200,
      });
    });

    const textarea = screen.getByPlaceholderText("请输入驳回原因") as HTMLTextAreaElement;
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(screen.getByText("0/200")).toBeTruthy();

    // 空值提交被拦截并展示错误提示
    fireEvent.click(screen.getByRole("button", { name: "确定" }));
    expect(screen.getByRole("alert").textContent).toBe("请输入内容");

    // 填写内容后错误消失并可正常提交
    fireEvent.change(textarea, { target: { value: "不符合退款条件" } });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("7/200")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "确定" }));
    expect(await resultPromise).toBe("不符合退款条件");
  });

  it("modal.prompt 支持异步 onConfirm loading，reject 保持打开", async () => {
    let resolveConfirm: (() => void) | undefined;
    let rejectConfirm: ((err: Error) => void) | undefined;
    let attempt = 0;
    const onConfirm = vi.fn((_val: string) => {
      attempt += 1;
      if (attempt === 1) {
        return new Promise<void>((_, reject) => {
          rejectConfirm = reject;
        });
      }
      return new Promise<void>((resolve) => {
        resolveConfirm = resolve;
      });
    });

    render(<ModalProvider />);
    let resultPromise!: Promise<string | null>;
    act(() => {
      resultPromise = modal.prompt({
        title: "异步备注-唯一",
        placeholder: "异步输入",
        defaultValue: "首次提交",
        onConfirm,
      });
    });

    const okBtn = screen.getByRole("button", { name: "确定" }) as HTMLButtonElement;
    fireEvent.click(okBtn);
    await waitFor(() => expect(okBtn.disabled).toBe(true));

    await act(async () => {
      rejectConfirm?.(new Error("网络异常"));
    });
    // reject 后保持打开，按钮恢复可点击
    await waitFor(() => expect(okBtn.disabled).toBe(false));
    expect(screen.getByText("异步备注-唯一")).toBeTruthy();

    // 再次提交并 resolve
    fireEvent.click(okBtn);
    await waitFor(() => expect(okBtn.disabled).toBe(true));
    await act(async () => {
      resolveConfirm?.();
    });
    expect(await resultPromise).toBe("首次提交");
    expect(onConfirm).toHaveBeenCalledTimes(2);
    expect(onConfirm).toHaveBeenLastCalledWith("首次提交");
  });
});
