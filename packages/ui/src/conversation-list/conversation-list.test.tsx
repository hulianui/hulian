import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { ConversationList } from "./conversation-list";
import { ConfigProvider } from "../config/config-provider";
import { enUS } from "../config/locale";

const seed = [
  {
    id: "u1",
    name: "张女士",
    online: true,
    preview: "请问保洁阿姨几点到？",
    time: "10:24",
    unread: 3,
    active: true,
  },
  {
    id: "u2",
    name: "李先生",
    online: false,
    preview: "[订单] 深度保洁 4 小时",
    time: "昨天",
    unread: 120,
  },
];

describe("ConversationList", () => {
  it("渲染会话名称、预览、时间、在线状态点与未读徽标（>99 显示 99+）", () => {
    const { getByText, getByLabelText } = render(<ConversationList items={seed} />);
    expect(getByText("张女士")).toBeTruthy();
    expect(getByText("请问保洁阿姨几点到？")).toBeTruthy();
    expect(getByText("3")).toBeTruthy();
    expect(getByText("99+")).toBeTruthy();
    expect(getByLabelText("在线")).toBeTruthy();
    expect(getByLabelText("离线")).toBeTruthy();
  });

  it("点击条目触发 onSelect 并传 id", () => {
    const onSelect = vi.fn();
    const { getByText } = render(<ConversationList items={seed} onSelect={onSelect} />);
    fireEvent.click(getByText("李先生"));
    expect(onSelect).toHaveBeenCalledWith("u2");
  });

  it("searchable 非受控模式按名称/消息预览过滤", () => {
    const { getByPlaceholderText, queryByText, getByText } = render(
      <ConversationList items={seed} searchable />,
    );
    const input = getByPlaceholderText("搜索会话…");
    fireEvent.change(input, { target: { value: "深度保洁" } });
    expect(queryByText("张女士")).toBeNull();
    expect(getByText("李先生")).toBeTruthy();
  });

  it("支持 header、footer 与空态自定义", () => {
    const { getByText } = render(
      <ConversationList
        items={[]}
        header={<span>客户列表</span>}
        footer={<span>当前在线</span>}
        empty="暂无待接入客户"
      />,
    );
    expect(getByText("客户列表")).toBeTruthy();
    expect(getByText("当前在线")).toBeTruthy();
    expect(getByText("暂无待接入客户")).toBeTruthy();
  });

  it("ConfigProvider locale=enUS 本地化搜索占位和空态", () => {
    const { getByPlaceholderText, getByText } = render(
      <ConfigProvider locale={enUS}>
        <ConversationList items={[]} searchable />
      </ConfigProvider>,
    );
    expect(getByPlaceholderText("Search conversations…")).toBeTruthy();
    expect(getByText("No conversations")).toBeTruthy();
  });
});
