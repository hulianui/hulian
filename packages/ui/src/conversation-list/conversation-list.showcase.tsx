"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { Badge } from "../badge";
import { Tag } from "../tag";
import { StatusDot } from "../status-dot";
import { ConversationList } from "./conversation-list";

const seed = [
  {
    id: "c1",
    name: "林清雅",
    online: true,
    preview: "您好，请问可以加您微信吗？",
    time: "10:24",
    unread: 2,
    tags: (
      <Tag size="sm" tone="info">
        小程序
      </Tag>
    ),
  },
  {
    id: "c2",
    name: "陈志远",
    online: true,
    preview: "[订单] 日常保洁 · 3小时",
    time: "09:51",
    unread: 0,
    tags: (
      <Tag size="sm" tone="neutral">
        本地
      </Tag>
    ),
  },
  {
    id: "c3",
    name: "周晓明",
    online: false,
    preview: "好的，周末见！",
    time: "昨天",
    unread: 0,
  },
];

function InteractiveDemo() {
  const [activeId, setActiveId] = useState("c1");
  const [unreads, setUnreads] = useState<Record<string, number>>({ c1: 2, c2: 0, c3: 0 });

  return (
    <div className="h-96 w-full max-w-xs">
      <ConversationList
        searchable
        header={
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">客户列表</span>
            <Badge tone="success">2/3 在线</Badge>
          </div>
        }
        footer={<StatusDot status="online" label="管家在线" />}
        items={seed.map((it) => ({
          ...it,
          unread: unreads[it.id] ?? 0,
          active: it.id === activeId,
        }))}
        onSelect={(id) => {
          setActiveId(id);
          setUnreads((prev) => ({ ...prev, [id]: 0 }));
        }}
      />
    </div>
  );
}

export const conversationListShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础客服会话列表",
      description: "带头像、在线状态点、未读徽标、来源标签与内置搜索框。",
      code: `<ConversationList
  searchable
  header={<span className="text-sm font-semibold">客户列表</span>}
  items={items}
  onSelect={setActiveId}
/>`,
      render: () => <InteractiveDemo />,
    },
    {
      title: "空态与加载态",
      description: "支持 loading 骨架与自定义空态。",
      code: `<ConversationList items={[]} empty="暂无在线客户" />
<ConversationList items={[]} loading />`,
      render: () => (
        <div className="grid w-full max-w-xl grid-cols-2 gap-4">
          <div className="h-56">
            <ConversationList items={[]} empty="暂无在线客户" />
          </div>
          <div className="h-56">
            <ConversationList items={[]} loading />
          </div>
        </div>
      ),
    },
  ],
  controls: [],
  states: [
    { name: "交互列表", render: () => <InteractiveDemo /> },
    {
      name: "空态",
      render: () => (
        <div className="h-56 w-full max-w-xs">
          <ConversationList items={[]} />
        </div>
      ),
    },
  ],
  renderWithProps: () => <InteractiveDemo />,
  toCode: () => `<ConversationList searchable items={items} onSelect={setActiveId} />`,
};
