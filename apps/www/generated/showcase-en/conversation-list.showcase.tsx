"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Badge } from "../../../../packages/ui/src/badge";
import { Tag } from "../../../../packages/ui/src/tag";
import { StatusDot } from "../../../../packages/ui/src/status-dot";
import { ConversationList } from "../../../../packages/ui/src/conversation-list/conversation-list";
const seed = [
    {
        id: "c1",
        name: "Lin Qingya",
        online: true,
        preview: "Hi, may I add your WeChat?",
        time: "10:24",
        unread: 2,
        tags: (<Tag size="sm" tone="info">
        Mini-program
      </Tag>),
    },
    {
        id: "c2",
        name: "Chen Zhiyuan",
        online: true,
        preview: "[Order] Standard Cleaning \u00B7 3h",
        time: "09:51",
        unread: 0,
        tags: (<Tag size="sm" tone="neutral">
        Local
      </Tag>),
    },
    {
        id: "c3",
        name: "Zhou Xiaoming",
        online: false,
        preview: "Sounds good, see you this weekend!",
        time: "Yesterday",
        unread: 0,
    },
];
function InteractiveDemo() {
    const [activeId, setActiveId] = useState("c1");
    const [unreads, setUnreads] = useState<Record<string, number>>({ c1: 2, c2: 0, c3: 0 });
    return (<div className="h-96 w-full max-w-xs">
      <ConversationList searchable header={<div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Customers</span>
            <Badge tone="success">2/3 online</Badge>
          </div>} footer={<StatusDot status="online" label="Agent online"/>} items={seed.map((it) => ({
            ...it,
            unread: unreads[it.id] ?? 0,
            active: it.id === activeId,
        }))} onSelect={(id) => {
            setActiveId(id);
            setUnreads((prev) => ({ ...prev, [id]: 0 }));
        }}/>
    </div>);
}
export const conversationListShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic IM Conversation List",
            description: "Includes avatars, presence dots, unread badges, source tags, and built-in search.",
            code: `<ConversationList
  searchable
  header={<span className="text-sm font-semibold">Customers</span>}
  items={items}
  onSelect={setActiveId}
/>`,
            render: () => <InteractiveDemo />,
        },
        {
            title: "Empty & Loading States",
            description: "Supports loading skeletons and custom empty states.",
            code: `<ConversationList items={[]} empty="No online customers" />
<ConversationList items={[]} loading />`,
            render: () => (<div className="grid w-full max-w-xl grid-cols-2 gap-4">
          <div className="h-56">
            <ConversationList items={[]} empty="No online customers"/>
          </div>
          <div className="h-56">
            <ConversationList items={[]} loading/>
          </div>
        </div>),
        },
    ],
    controls: [],
    states: [
        { name: "Interactive List", render: () => <InteractiveDemo /> },
        {
            name: "Empty",
            render: () => (<div className="h-56 w-full max-w-xs">
          <ConversationList items={[]}/>
        </div>),
        },
    ],
    renderWithProps: () => <InteractiveDemo />,
    toCode: () => `<ConversationList searchable items={items} onSelect={setActiveId} />`,
};
