---
slug: conversation-list
name: ConversationList
category: ai
group: agent
tags: []
exports: [ConversationList]
status: enriched
---

# ConversationList

> 展示 IM 客服会话列表，含头像、在线状态、未读数与内置搜索 · ai/agent

## 何时用

用于 IM 聊天与客服工作台左侧的联系人 / 客户会话列表。与面向 AI 历史会话的极简 [ThreadList](../thread-list/thread-list.md) 相比，`ConversationList` 内置头像、在线/离线状态点、未读消息徽标（超出 99 自动展示 `99+`）、最后一条消息预览与时间、来源标签槽、内置搜索过滤，以及顶部/底部固定插槽。

## 导入
```ts
import { ConversationList } from "@hulianui/ui"
```

## Props

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| items* | `ConversationListItem[]` | - | 会话列表数据 |
| searchable | `boolean` | `false` | 是否显示内置搜索框 |
| searchValue | `string` | - | 受控搜索关键词 |
| searchPlaceholder | `string` | `"搜索会话…"` | 搜索框占位提示 |
| loading | `boolean` | `false` | 加载骨架态 |
| bare | `boolean` | `false` | 去掉外层边框和圆角，用于嵌入侧边栏容器 |
| className | `string` | - | 透传外层容器类名 |

### ConversationListItem

| 名称 | 类型 | 默认 | 说明 |
|------|------|------|------|
| id* | `string` | - | 唯一标识，作为 `onSelect` 的入参 |
| name* | `ReactNode` | - | 会话对象名称（客户昵称 / 群聊名） |
| searchText | `string` | - | 用于内置搜索匹配的纯文本关键词（`name` 非纯字符串时可补充） |
| avatar | `ReactNode` | - | 自定义头像节点（优先级高于 `avatarSrc` / `avatarFallback`） |
| avatarSrc | `string` | - | 头像图片地址 |
| avatarFallback | `string` | - | 头像占位文字（默认取 `name` 字符串首字） |
| online | `boolean` | - | 在线状态：`true` 绿点 / `false` 灰点 / `undefined` 不渲染状态点 |
| preview | `ReactNode` | - | 最后一条消息预览（单行截断） |
| time | `ReactNode` | - | 最后一条消息时间（右上角弱化色） |
| unread | `number` | `0` | 未读消息计数（`>0` 显示徽标，`>99` 显示 `99+`） |
| tags | `ReactNode` | - | 来源或身份标签槽（如「小程序」「本地」「VIP」） |
| pinned | `boolean` | `false` | 是否置顶会话（弱底色区分） |
| active | `boolean` | `false` | 是否为当前选中的会话 |

## Events

| 事件 | 类型 | 说明 |
|------|------|------|
| onSelect | `(id: string) => void` | 点击会话项时触发 |
| onSearchChange | `(value: string) => void` | 搜索关键词变化回调（受控搜索时可由父级过滤 `items`） |

## Slots

| 插槽 | 类型 | 说明 |
|------|------|------|
| header | `ReactNode` | 顶部固定头部插槽（标题 / 在线人数统计 / 筛选器） |
| footer | `ReactNode` | 底部固定插槽（当前坐席信息 / 在线状态 / 退出登录） |
| empty | `ReactNode` | 空态内容（默认展示简短提示） |

## 示例
```tsx
<ConversationList
  searchable
  header={<span className="text-sm font-semibold">在线客户</span>}
  items={items}
  onSelect={setActiveId}
/>
```

## 禁忌 / 坑

- 若 `item.name` 传入复杂 `ReactNode`（而非纯字符串），开启内置 `searchable` 时请同步提供 `item.searchText` 以确保搜索匹配生效。
- 嵌入已有边框的侧边栏面板时传 `bare`，避免内外双层边框与圆角叠加。

## 相关
[ThreadList](../thread-list/thread-list.md) · [Conversation](../conversation/conversation.md) · [ChatMessage](../chat-message/chat-message.md) · [PromptInput](../prompt-input/prompt-input.md)
