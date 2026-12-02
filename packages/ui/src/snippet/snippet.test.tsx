import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, fireEvent, waitFor } from "@testing-library/react";
import { Snippet, SnippetGroup } from "./snippet";
import { ConfigProvider } from "../config/config-provider";
import { enUS } from "../config/locale";
import { expectMemoSkipsSubtree } from "../../test/memo-guard";

const writeText = vi.fn().mockResolvedValue(undefined);
const originalExecCommand = document.execCommand;
beforeEach(() => {
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
    writable: true,
  });
});
afterEach(() => {
  Object.defineProperty(document, "execCommand", {
    value: originalExecCommand,
    configurable: true,
    writable: true,
  });
});

describe("Snippet", () => {
  // 护栏套在整棵片段树上（提示符 + HighlightedCode 着色 span + 复制钮），只有整树跳过才过。
  it("稳定父更新时跳过片段子树", async () => {
    await expectMemoSkipsSubtree(() => <Snippet symbol="$">pnpm add @hulianui/ui</Snippet>);
  });

  it("渲染内容 + 默认提示符 $（命令名 shell 着色后文本仍完整）", () => {
    const { getByText, container } = render(<Snippet>pnpm install</Snippet>);
    // 着色把命令名拆成 span，故按 <code> 整体 textContent 校验文本无丢失。
    expect(container.querySelector("code")!.textContent).toBe("pnpm install");
    expect(getByText("pnpm")).toBeTruthy(); // 命令名独立成着色 span
    expect(getByText("$")).toBeTruthy();
  });

  it("symbol={null} 不渲染提示符", () => {
    const { queryByText } = render(<Snippet symbol={null}>const x = 1</Snippet>);
    expect(queryByText("$")).toBeNull();
  });

  it("点击复制按钮调用 clipboard.writeText（默认取 children 字符串）", async () => {
    const { getByLabelText } = render(<Snippet>npm run build</Snippet>);
    fireEvent.click(getByLabelText("复制"));
    await waitFor(() => expect(getByLabelText("已复制")).toBeTruthy());
    expect(writeText).toHaveBeenCalledWith("npm run build");
  });

  it("text 优先于 children 作为复制内容", async () => {
    const { getByLabelText } = render(<Snippet text="copied-text">显示文本</Snippet>);
    fireEvent.click(getByLabelText("复制"));
    await waitFor(() => expect(getByLabelText("已复制")).toBeTruthy());
    expect(writeText).toHaveBeenCalledWith("copied-text");
  });

  it("复制后按钮 aria-label 切为已复制", async () => {
    const { getByLabelText } = render(<Snippet>x</Snippet>);
    fireEvent.click(getByLabelText("复制"));
    await waitFor(() => expect(getByLabelText("已复制")).toBeTruthy());
  });

  it("支持本地化复制按钮标签", async () => {
    const { getByLabelText } = render(
      <Snippet copyLabel="Copy" copiedLabel="Copied">
        x
      </Snippet>,
    );
    fireEvent.click(getByLabelText("Copy"));
    await waitFor(() => expect(getByLabelText("Copied")).toBeTruthy());
  });

  it("ConfigProvider locale=enUS localizes default copy labels", async () => {
    const { getByLabelText } = render(
      <ConfigProvider locale={enUS}>
        <Snippet>x</Snippet>
      </ConfigProvider>,
    );
    fireEvent.click(getByLabelText("Copy"));
    await waitFor(() => expect(getByLabelText("Copied")).toBeTruthy());
  });

  it("legacy locale falls back to Chinese while explicit labels override enUS", async () => {
    const legacy = { ...enUS, components: { ...enUS.components!, snippet: undefined } };
    const { getByLabelText, rerender } = render(
      <ConfigProvider locale={legacy}>
        <Snippet>x</Snippet>
      </ConfigProvider>,
    );
    expect(getByLabelText("复制")).toBeTruthy();
    rerender(
      <ConfigProvider locale={enUS}>
        <Snippet copyLabel="Duplicate" copiedLabel="Duplicated">
          x
        </Snippet>
      </ConfigProvider>,
    );
    fireEvent.click(getByLabelText("Duplicate"));
    await waitFor(() => expect(getByLabelText("Duplicated")).toBeTruthy());
  });

  it("透传 className 到外壳", () => {
    const { container } = render(<Snippet className="my-snip">x</Snippet>);
    expect(container.firstElementChild!.classList.contains("my-snip")).toBe(true);
  });
});

describe("Snippet size / variant / onCopy / 非 HTTPS 兜底（#457）", () => {
  it("variant='plain' 去边框去底色，默认不显示 $ 提示符且不对纯数字/单号着色", () => {
    const { container, queryByText } = render(
      <Snippet variant="plain" size="sm">
        13800138000
      </Snippet>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("bg-transparent");
    expect(root.className).toContain("text-xs");
    expect(root.className).not.toContain("border-border");
    expect(queryByText("$")).toBeNull();
    // 未着色：<code> 内直接是文本节点，没有着色 <span>
    const code = container.querySelector("code")!;
    expect(code.textContent).toBe("13800138000");
    expect(code.querySelector("span")).toBeNull();
  });

  it("variant='plain' 显式传 symbol / highlight 时仍生效", () => {
    const { getByText, container } = render(
      <Snippet variant="plain" symbol="$" highlight>
        pnpm install
      </Snippet>,
    );
    expect(getByText("$")).toBeTruthy();
    expect(container.querySelector("code span")).toBeTruthy();
  });

  it("size='sm' + outline 使用紧凑内距、字号与图标按钮", () => {
    const { container, getByLabelText } = render(<Snippet size="sm">ord_123</Snippet>);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("border-border");
    expect(root.className).toContain("text-xs");
    expect(root.className).toContain("px-2");
    expect(getByLabelText("复制").className).toContain("size-5");
  });

  it("复制成功后触发 onCopy 并传入实际复制文本（text 优先于 children）", async () => {
    const onCopy = vi.fn();
    const { getByLabelText } = render(
      <Snippet variant="plain" size="sm" text="wx_openid_9988" onCopy={onCopy}>
        wx_***9988
      </Snippet>,
    );
    fireEvent.click(getByLabelText("复制"));
    await waitFor(() => expect(onCopy).toHaveBeenCalledWith("wx_openid_9988"));
    expect(getByLabelText("已复制")).toBeTruthy();
  });

  it("非 HTTPS 环境（navigator.clipboard 缺失）降级 execCommand('copy') 并触发 onCopy", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
      writable: true,
    });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, "execCommand", {
      value: execCommand,
      configurable: true,
      writable: true,
    });
    const onCopy = vi.fn();
    const { getByLabelText } = render(
      <Snippet variant="plain" size="sm" onCopy={onCopy}>
        ORD-20261202
      </Snippet>,
    );
    fireEvent.click(getByLabelText("复制"));
    await waitFor(() => expect(onCopy).toHaveBeenCalledWith("ORD-20261202"));
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(getByLabelText("已复制")).toBeTruthy();
  });

  it("剪贴板写入与 execCommand 均失败时，不误切已复制状态也不触发 onCopy", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(document, "execCommand", {
      value: vi.fn().mockReturnValue(false),
      configurable: true,
      writable: true,
    });
    const onCopy = vi.fn();
    const { getByLabelText, queryByLabelText } = render(
      <Snippet onCopy={onCopy}>ORD-FAIL</Snippet>,
    );
    fireEvent.click(getByLabelText("复制"));
    await new Promise((r) => setTimeout(r, 0));
    expect(onCopy).not.toHaveBeenCalled();
    expect(queryByLabelText("已复制")).toBeNull();
    expect(getByLabelText("复制")).toBeTruthy();
  });
});

describe("SnippetGroup / muted", () => {
  it("组里的 Snippet 去掉自己的边框与圆角并铺满一行；组画外框与分隔", () => {
    const { container } = render(
      <SnippetGroup overlay={<span data-testid="beam" />}>
        <Snippet>pnpm add a</Snippet>
        <Snippet>pnpm add b</Snippet>
      </SnippetGroup>,
    );
    const group = container.firstElementChild as HTMLElement;
    expect(group.className).toContain("border");
    const list = group.querySelector(".divide-y") as HTMLElement;
    expect(list.children).toHaveLength(2);
    const row = list.children[0] as HTMLElement;
    expect(row.className).toContain("w-full");
    expect(row.className).not.toContain("border-border");
    // overlay 不在分隔列表里
    expect(list.querySelector("[data-testid=beam]")).toBeNull();
    expect(group.querySelector("[data-testid=beam]")).toBeTruthy();
  });

  it("muted 沉底色、转次要灰；单独使用时仍有自己的边框", () => {
    const { container } = render(<Snippet muted>x</Snippet>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain("bg-muted/50");
    expect(el.className).toContain("border-border");
  });
});
