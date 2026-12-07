---
slug: conversation-list
name: ConversationList
category: ai
group: agent
tags: []
exports: [ConversationList]
status: scaffold
---

# ConversationList

> 展示 IM 客服会话，含头像、在线状态、未读数与内置搜索 · ai/agent

## 何时用
<!-- AI:WHEN — 一句话适用场景 + 与下方「相关」近邻组件的取舍判断。素材见文末 SCAFFOLD DATA 的 description。 -->

## 导入
```ts
import { ConversationList } from "@hulianui/ui"
```

## Props
<!-- AI:PROPS — 配置/数据/外观/状态类属性（含 CVA 变体 variant/tone/size，从 showcase controls 并入）。不含事件回调与内容插槽——那两类拆到下面 Events / Slots。 -->

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|

## Events
<!-- AI:EVENTS — onX 回调类属性（onChange/onClick/onOpenChange/onValueChange…）。无则整节删除。 -->

| 事件 | 类型 | 说明 |
|------|------|------|

## Slots
<!-- AI:SLOTS — ReactNode/渲染函数类内容插槽（children/icon/title/header/footer/action/extra…）。无则整节删除。 -->

| 插槽 | 类型 | 说明 |
|------|------|------|

## 示例
<!-- AI:EXAMPLE — 从 showcase states/toCode 选 1–2 个最有代表性的最小可用片段。 -->
```tsx

```

## 禁忌 / 坑
<!-- AI:PITFALL — 校验下方候选坑 skill 是否真适用本组件，删不适用的；可补从源码看出的坑。无坑则写「暂无已知坑」。引用写 [[skill-name]]。 -->

## 相关
[ThinkingBlock](../thinking-block/thinking-block.md) · [ToolCall](../tool-call/tool-call.md) · [AgentPlan](../agent-plan/agent-plan.md) · [Dossier](../dossier/dossier.md) · [Artifact](../artifact/artifact.md) · [ConfirmCard](../confirm-card/confirm-card.md)

<!-- ============================ SCAFFOLD DATA ============================
     enrich 完成后请删除本注释块。以下为机械抽取的原始素材。

EXPORTS: ConversationList

----- .types.ts -----
import type { ReactNode } from "react";

export interface ConversationListItem {
  /** 唯一标识，作为 onSelect 的入参。 */
  id: string;
  /** 会话对象名称（客户昵称 / 群聊名）。 */
  name: ReactNode;
  /** 用于内置搜索匹配的纯文本关键词（name 非纯字符串时可补充）。 */
  searchText?: string;
  /** 自定义头像节点（优先级高于 avatarSrc / avatarFallback）。 */
  avatar?: ReactNode;
  /** 头像图片地址。 */
  avatarSrc?: string;
  /** 头像占位文字（默认取 name 字符串首字）。 */
  avatarFallback?: string;
  /** 在线状态：true 绿点 / false 灰点 / undefined 不渲染状态点。 */
  online?: boolean;
  /** 最后一条消息预览（单行截断）。 */
  preview?: ReactNode;
  /** 最后一条消息时间（右上角弱化色）。 */
  time?: ReactNode;
  /** 未读消息计数（>0 显示徽标，>99 显示 99+）。 */
  unread?: number;
  /** 来源或身份标签槽（如「小程序」「本地」「VIP」）。 */
  tags?: ReactNode;
  /** 是否置顶会话。 */
  pinned?: boolean;
  /** 当前选中的会话。 */
  active?: boolean;
}

export interface ConversationListProps {
  /** 会话列表数据。 */
  items: ConversationListItem[];
  /** 点击会话回调。 */
  onSelect?: (id: string) => void;
  /** 顶部头部插槽（标题 / 在线人数统计 / 筛选器）。 */
  header?: ReactNode;
  /** 底部固定插槽（当前坐席信息 / 在线状态 / 退出登录）。 */
  footer?: ReactNode;
  /** 是否显示内置搜索框。@default false */
  searchable?: boolean;
  /** 受控搜索关键词。 */
  searchValue?: string;
  /** 搜索关键词变化回调。传入后若需由父级过滤，可直接过滤 items。 */
  onSearchChange?: (value: string) => void;
  /** 搜索框占位提示。 */
  searchPlaceholder?: string;
  /** 空态内容（默认展示简短提示）。 */
  empty?: ReactNode;
  /** 加载骨架态。@default false */
  loading?: boolean;
  /** 去掉外层边框和圆角，用于嵌入侧边栏容器。@default false */
  bare?: boolean;
  className?: string;
}

----- .showcase.tsx (controls 含 CVA 变体的 options/默认值；states 为命名示例；toCode 为规范代码串) -----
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
…（已截断，余 29 行见源文件）

----- 候选坑 skill（按名称匹配，需 AI 校验是否真适用） -----
(无名称匹配命中；如组件较 tricky 可自行 grep ~/.claude/skills)
============================================================================ -->
