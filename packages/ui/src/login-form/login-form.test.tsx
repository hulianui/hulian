import { describe, it, expect, vi } from "vitest";
import { useState } from "react";
import { render, fireEvent, waitFor } from "@testing-library/react";
import { LoginForm } from "./login-form";

describe("LoginForm", () => {
  it("渲染默认标题/账号密码字段/记住我/登录按钮", () => {
    const { getByText, getAllByText, getByLabelText } = render(<LoginForm />);
    expect(getAllByText("登录").length).toBeGreaterThanOrEqual(2); // 标题 + 按钮
    expect(getByLabelText("账号")).toBeTruthy();
    expect(getByLabelText("密码")).toBeTruthy();
    expect(getByText("记住我")).toBeTruthy();
  });

  it("密码字段为 password 类型", () => {
    const { getByLabelText } = render(<LoginForm />);
    expect((getByLabelText("密码") as HTMLInputElement).type).toBe("password");
  });

  it("空提交：校验拦截，onFinish 不调用", async () => {
    const onFinish = vi.fn();
    const { getAllByText } = render(<LoginForm onFinish={onFinish} />);
    // 「登录」既是标题也是按钮文本 → 取按钮(type=submit)
    const submit = getAllByText("登录").map((el) => el.closest("button")).find(Boolean) as HTMLButtonElement;
    fireEvent.click(submit);
    await waitFor(() => {});
    expect(onFinish).not.toHaveBeenCalled();
  });

  it("填账号密码后提交：onFinish 拿到值", async () => {
    const onFinish = vi.fn();
    const { getByLabelText, getAllByText } = render(<LoginForm onFinish={onFinish} />);
    fireEvent.change(getByLabelText("账号"), { target: { value: "admin" } });
    fireEvent.change(getByLabelText("密码"), { target: { value: "secret" } });
    const submit = getAllByText("登录").map((el) => el.closest("button")).find(Boolean) as HTMLButtonElement;
    fireEvent.click(submit);
    await waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith({ username: "admin", password: "secret", remember: false }),
    );
  });

  it("勾选记住我后提交带 remember=true", async () => {
    const onFinish = vi.fn();
    const { getByLabelText, getByText, getAllByText } = render(<LoginForm onFinish={onFinish} />);
    fireEvent.change(getByLabelText("账号"), { target: { value: "a" } });
    fireEvent.change(getByLabelText("密码"), { target: { value: "b" } });
    fireEvent.click(getByText("记住我"));
    const submit = getAllByText("登录").map((el) => el.closest("button")).find(Boolean) as HTMLButtonElement;
    fireEvent.click(submit);
    await waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith({ username: "a", password: "b", remember: true }),
    );
  });

  it("showRemember=false 不渲染记住我", () => {
    const { queryByText } = render(<LoginForm showRemember={false} />);
    expect(queryByText("记住我")).toBeNull();
  });

  it("title 覆盖标题", () => {
    const { getByText } = render(<LoginForm title="后台登录" />);
    expect(getByText("后台登录")).toBeTruthy();
  });

  it("rules：格式不合法时拦截提交并出错误文案", async () => {
    const onFinish = vi.fn();
    const { getByLabelText, getByText, getAllByText } = render(
      <LoginForm
        onFinish={onFinish}
        rules={{ username: [{ pattern: /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/, message: "账号格式不正确" }] }}
      />,
    );
    fireEvent.change(getByLabelText("账号"), { target: { value: "1" } });
    fireEvent.change(getByLabelText("密码"), { target: { value: "secret" } });
    const submit = getAllByText("登录").map((el) => el.closest("button")).find(Boolean) as HTMLButtonElement;
    fireEvent.click(submit);
    await waitFor(() => expect(getByText("账号格式不正确")).toBeTruthy());
    expect(onFinish).not.toHaveBeenCalled();
  });

  it("rules：内置必填仍先于自定义规则生效", async () => {
    const { getByText, getAllByText } = render(
      <LoginForm rules={{ username: [{ pattern: /^[a-z]+$/, message: "账号格式不正确" }] }} />,
    );
    const submit = getAllByText("登录").map((el) => el.closest("button")).find(Boolean) as HTMLButtonElement;
    fireEvent.click(submit);
    await waitFor(() => expect(getByText("请输入账号")).toBeTruthy());
  });

  it("非受控也能通过 onValuesChange 观察实时值", () => {
    const onValuesChange = vi.fn();
    const { getByLabelText } = render(<LoginForm onValuesChange={onValuesChange} />);
    fireEvent.change(getByLabelText("账号"), { target: { value: "ad" } });
    expect(onValuesChange).toHaveBeenCalledWith(
      { username: "ad" },
      { username: "ad", password: "", remember: false },
    );
  });

  it("受控：外部 values 驱动输入框显示，输入回调后回写生效", () => {
    function Controlled() {
      const [values, setValues] = useState({ username: "seed", password: "", remember: false });
      return <LoginForm values={values} onValuesChange={(_c, all) => setValues(all)} />;
    }
    const { getByLabelText } = render(<Controlled />);
    const username = getByLabelText("账号") as HTMLInputElement;
    expect(username.value).toBe("seed");
    fireEvent.change(username, { target: { value: "admin" } });
    expect((getByLabelText("账号") as HTMLInputElement).value).toBe("admin");
  });

  it("受控：外部改值不再重复冒泡 onValuesChange", async () => {
    const onValuesChange = vi.fn();
    function Controlled() {
      const [values, setValues] = useState({ username: "a", password: "", remember: false });
      return (
        <>
          <button type="button" onClick={() => setValues((v) => ({ ...v, username: "outside" }))}>
            外部改值
          </button>
          <LoginForm
            values={values}
            onValuesChange={(c, all) => {
              onValuesChange(c, all);
              setValues(all);
            }}
          />
        </>
      );
    }
    const { getByText, getByLabelText } = render(<Controlled />);
    fireEvent.click(getByText("外部改值"));
    await waitFor(() => expect((getByLabelText("账号") as HTMLInputElement).value).toBe("outside"));
    expect(onValuesChange).not.toHaveBeenCalled();
  });

  it("beforeSubmit：先于 onFinish 执行且拿到 values", async () => {
    const calls: string[] = [];
    const onFinish = vi.fn(() => {
      calls.push("finish");
    });
    const beforeSubmit = vi.fn(() => {
      calls.push("before");
    });
    const { getByLabelText, getAllByText } = render(
      <LoginForm beforeSubmit={beforeSubmit} onFinish={onFinish} />,
    );
    fireEvent.change(getByLabelText("账号"), { target: { value: "a" } });
    fireEvent.change(getByLabelText("密码"), { target: { value: "b" } });
    const submit = getAllByText("登录").map((el) => el.closest("button")).find(Boolean) as HTMLButtonElement;
    fireEvent.click(submit);
    await waitFor(() => expect(onFinish).toHaveBeenCalled());
    expect(calls).toEqual(["before", "finish"]);
    expect(beforeSubmit).toHaveBeenCalledWith({ username: "a", password: "b", remember: false });
  });

  it("beforeSubmit 返回 false：中止提交", async () => {
    const onFinish = vi.fn();
    const { getByLabelText, getAllByText } = render(
      <LoginForm beforeSubmit={() => false} onFinish={onFinish} />,
    );
    fireEvent.change(getByLabelText("账号"), { target: { value: "a" } });
    fireEvent.change(getByLabelText("密码"), { target: { value: "b" } });
    const submit = getAllByText("登录").map((el) => el.closest("button")).find(Boolean) as HTMLButtonElement;
    fireEvent.click(submit);
    await waitFor(() => {});
    expect(onFinish).not.toHaveBeenCalled();
  });

  it("beforeSubmit 抛错：中止提交且不冒泡", async () => {
    const onFinish = vi.fn();
    const { getByLabelText, getAllByText } = render(
      <LoginForm
        beforeSubmit={() => {
          throw new Error("验证码取消");
        }}
        onFinish={onFinish}
      />,
    );
    fireEvent.change(getByLabelText("账号"), { target: { value: "a" } });
    fireEvent.change(getByLabelText("密码"), { target: { value: "b" } });
    const submit = getAllByText("登录").map((el) => el.closest("button")).find(Boolean) as HTMLButtonElement;
    fireEvent.click(submit);
    await waitFor(() => {});
    expect(onFinish).not.toHaveBeenCalled();
  });

  it("extra：渲染在密码与记住我之间", () => {
    const { getByTestId } = render(<LoginForm extra={<div data-testid="captcha-slot">验证码</div>} />);
    expect(getByTestId("captcha-slot")).toBeTruthy();
  });
});

describe("LoginForm 记住我文案（hulianui/hulian#64）", () => {
  it("rememberLabel 覆盖 locale 默认文案", () => {
    const { getByText, queryByText } = render(
      <LoginForm onFinish={() => {}} rememberLabel="保持登录状态" />,
    );
    expect(getByText("保持登录状态")).toBeTruthy();
    expect(queryByText("记住我")).toBeNull();
  });

  it("rememberDescription 渲染说明行", () => {
    const { getByText } = render(
      <LoginForm onFinish={() => {}} rememberDescription="勾选后服务端下发刷新令牌" />,
    );
    expect(getByText("勾选后服务端下发刷新令牌")).toBeTruthy();
  });
})

// hulianui/hulian#70：分屏后台登录页此前只能靠 className 覆盖来绕（conventions 明令禁止的业务侧打补丁）。
describe("LoginForm 字段槽与表面开关", () => {
  it("fields 覆盖两个主字段的 label", () => {
    const { getByText } = render(
      <LoginForm
        fields={{ username: { label: "管理员账号" }, password: { label: "登录口令" } }}
      />,
    );
    expect(getByText("管理员账号")).toBeTruthy();
    expect(getByText("登录口令")).toBeTruthy();
  });

  it("fields 给 placeholder（locale 里本来没有这两条）", () => {
    const { container } = render(
      <LoginForm
        fields={{
          username: { placeholder: "请输入账号" },
          password: { placeholder: "请输入密码" },
        }}
      />,
    );
    const inputs = container.querySelectorAll("input");
    expect(inputs[0].getAttribute("placeholder")).toBe("请输入账号");
    expect(inputs[1].getAttribute("placeholder")).toBe("请输入密码");
  });

  it("fields 的 prefix 透传给内部 Input", () => {
    const { getByTestId } = render(
      <LoginForm fields={{ username: { prefix: <span data-testid="user-icon">U</span> } }} />,
    );
    expect(getByTestId("user-icon")).toBeTruthy();
  });

  it("不传 fields 时回落 locale 默认标签与 autoComplete（旧行为不变）", () => {
    const { container } = render(<LoginForm />);
    const inputs = container.querySelectorAll("input");
    expect(inputs[0].getAttribute("autocomplete")).toBe("username");
    expect(inputs[1].getAttribute("autocomplete")).toBe("current-password");
    expect(inputs[0].getAttribute("placeholder")).toBeNull();
  });

  it("autoComplete 可被显式覆盖", () => {
    const { container } = render(
      <LoginForm fields={{ username: { autoComplete: "tel" } }} />,
    );
    expect(container.querySelector("input")!.getAttribute("autocomplete")).toBe("tel");
  });

  it("默认自带卡面（边框 + 底色 + 阴影 + 内距）", () => {
    const { container } = render(<LoginForm />);
    const form = container.querySelector("form")!;
    expect(form.className).toContain("border-border");
    expect(form.className).toContain("bg-surface");
    expect(form.className).toContain("shadow-xl");
    expect(form.className).toContain("p-8");
  });

  it("surface={false} 把边框/底色/阴影/内距一起关掉，只留栅格与间距", () => {
    const { container } = render(<LoginForm surface={false} />);
    const form = container.querySelector("form")!;
    expect(form.className).not.toContain("border-border");
    expect(form.className).not.toContain("bg-surface");
    expect(form.className).not.toContain("shadow-xl");
    expect(form.className).not.toContain("p-8");
    // 栅格仍在
    expect(form.className).toContain("flex");
  });

  it("surface={false} 下提交链路照常", async () => {
    const onFinish = vi.fn();
    const { container } = render(<LoginForm surface={false} onFinish={onFinish} />);
    const inputs = container.querySelectorAll("input");
    fireEvent.change(inputs[0], { target: { value: "admin" } });
    fireEvent.change(inputs[1], { target: { value: "pw" } });
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith({ username: "admin", password: "pw", remember: false }),
    );
  });
});

describe("LoginForm · 仅密码门禁 / submitLabel / 密码显隐（#438）", () => {
  it("mode=\"password-only\" 隐藏账号输入框并跳过 username 必填校验", async () => {
    const onFinish = vi.fn();
    const { queryByLabelText, getByLabelText, getByRole } = render(
      <LoginForm
        title="客户原型预览"
        mode="password-only"
        submitLabel="验证并查看"
        showRemember={false}
        onFinish={onFinish}
      />,
    );
    expect(queryByLabelText("账号")).toBeNull();
    expect(getByLabelText("密码")).toBeTruthy();

    // 未填密码仍被拦截
    fireEvent.click(getByRole("button", { name: "验证并查看" }));
    await waitFor(() => {});
    expect(onFinish).not.toHaveBeenCalled();

    // 仅填密码即可通过校验提交
    fireEvent.change(getByLabelText("密码"), { target: { value: "proto-2026" } });
    fireEvent.click(getByRole("button", { name: "验证并查看" }));
    await waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith({
        username: "",
        password: "proto-2026",
        remember: false,
      }),
    );
  });

  it("showUsername={false} 等价隐藏账号字段", () => {
    const { queryByLabelText, getByLabelText } = render(<LoginForm showUsername={false} />);
    expect(queryByLabelText("账号")).toBeNull();
    expect(getByLabelText("密码")).toBeTruthy();
  });

  it("密码框默认提供显隐切换，passwordToggle={false} 或自定义 suffix 时可关闭", () => {
    const { getByLabelText, getByRole, rerender, queryByRole } = render(<LoginForm />);
    const pw = getByLabelText("密码") as HTMLInputElement;
    expect(pw.type).toBe("password");
    fireEvent.click(getByRole("button", { name: "显示密码" }));
    expect(pw.type).toBe("text");

    rerender(<LoginForm passwordToggle={false} />);
    expect(queryByRole("button", { name: "显示密码" })).toBeNull();
    expect(queryByRole("button", { name: "隐藏密码" })).toBeNull();
  });
});
