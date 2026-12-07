import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { ChatMessage } from "./chat-message";
import { ConfigProvider } from "../config/config-provider";
import { enUS } from "../config/locale";
import { expectMemoSkipsSubtree } from "../../test/memo-guard";

describe("ChatMessage", () => {
  it("稳定父更新时跳过气泡子树", async () => {
    await expectMemoSkipsSubtree(() => (
      <ChatMessage role="assistant" name="小助手" timestamp="10:24">
        已经帮你查到了
      </ChatMessage>
    ));
  });

  it("user 气泡用 primary 底 + 右对齐(flex-row-reverse)", () => {
    const { container, getByText } = render(<ChatMessage role="user">你好</ChatMessage>);
    expect(getByText("你好").className).toContain("bg-primary");
    expect(container.firstElementChild?.className).toContain("flex-row-reverse");
  });
  it("assistant 气泡用 surface 底", () => {
    const { getByText } = render(<ChatMessage role="assistant">在的</ChatMessage>);
    expect(getByText("在的").className).toContain("bg-surface");
  });
  it("loading 时正文渲 TypingDots(role=status)", () => {
    const { getByRole, queryByText } = render(
      <ChatMessage role="assistant" loading>
        不该显示
      </ChatMessage>,
    );
    expect(getByRole("status")).toBeTruthy();
    expect(queryByText("不该显示")).toBeNull();
  });
  it("system 居中弱化、无气泡底色", () => {
    const { getByText } = render(<ChatMessage role="system">已切换模型</ChatMessage>);
    const el = getByText("已切换模型");
    expect(el.className).toContain("text-center");
    expect(el.className).not.toContain("bg-primary");
  });
  it("status=read 在 user 气泡渲双勾回执(aria-label 已读)", () => {
    const { getByLabelText } = render(
      <ChatMessage role="user" status="read">
        在
      </ChatMessage>,
    );
    expect(getByLabelText("已读")).toBeTruthy();
  });
  it("status=sending 渲发送中回执", () => {
    const { getByLabelText } = render(
      <ChatMessage role="user" status="sending">
        在
      </ChatMessage>,
    );
    expect(getByLabelText("发送中")).toBeTruthy();
  });
  it("ConfigProvider locale=enUS renders English receipt labels", () => {
    const { getByLabelText } = render(
      <ConfigProvider locale={enUS}>
        <ChatMessage role="user" status="read">
          Ready
        </ChatMessage>
      </ConfigProvider>,
    );
    expect(getByLabelText("Read")).toBeTruthy();
  });
  it("status 在 assistant 气泡不渲染回执", () => {
    const { queryByLabelText } = render(
      <ChatMessage role="assistant" status="read">
        在
      </ChatMessage>,
    );
    expect(queryByLabelText("已读")).toBeNull();
  });

  it("variant=card 移除纯色气泡包装，适合富卡片与图片", () => {
    const { getByTestId } = render(
      <ChatMessage role="user" variant="card">
        <div data-testid="rich-card">订单卡片</div>
      </ChatMessage>,
    );
    const wrapper = getByTestId("rich-card").parentElement!;
    expect(wrapper.className).not.toContain("bg-primary");
    expect(wrapper.className).not.toContain("px-3.5");
  });

  it("status=failed 渲失败图标并支持 onRetry 重试回调", () => {
    const onRetry = vi.fn();
    const { getByLabelText } = render(
      <ChatMessage role="user" status="failed" onRetry={onRetry}>
        发不出去
      </ChatMessage>,
    );
    expect(getByLabelText("发送失败")).toBeTruthy();
    fireEvent.click(getByLabelText("重试"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
