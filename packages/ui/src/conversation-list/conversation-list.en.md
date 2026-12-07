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

> IM & customer-service conversation sidebar list with avatars, presence dots, unread badges, and built-in search · ai/agent

## When to use

Use for the left-hand contact/customer session list in IM and customer-service workbenches. Compared to [ThreadList](../thread-list/thread-list.md) (designed for minimal AI prompt history), `ConversationList` provides avatars, online/offline presence dots, unread count badges (`99+` cap), message previews, timestamps, source tags, optional built-in search, and sticky header/footer slots.

## Import
```ts
import { ConversationList } from "@hulianui/ui"
```

## Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| items* | `ConversationListItem[]` | - | Conversation items |
| searchable | `boolean` | `false` | Show built-in search input |
| searchValue | `string` | - | Controlled search query |
| searchPlaceholder | `string` | `"Search conversations…"` | Search input placeholder |
| loading | `boolean` | `false` | Render skeleton placeholders |
| bare | `boolean` | `false` | Remove outer border and radius for sidebar embedding |
| className | `string` | - | Extra class name |

`ConversationListItem`

| Name | Type | Default | Description |
|------|------|---------|-------------|
| id * | `string` | - | Unique identifier passed to `onSelect` |
| name * | `ReactNode` | - | Conversation display name |
| searchText | `string` | - | Extra plain-text search keywords |
| avatar | `ReactNode` | - | Custom avatar node |
| avatarSrc | `string` | - | Avatar image URL |
| avatarFallback | `string` | - | Avatar fallback initials |
| online | `boolean` | - | `true` online dot, `false` offline dot, omitted hides dot |
| preview | `ReactNode` | - | Last message preview |
| time | `ReactNode` | - | Last message timestamp |
| unread | `number` | `0` | Unread count (`99+` when over 99) |
| tags | `ReactNode` | - | Source or identity tags |
| pinned | `boolean` | `false` | Pinned subtle background |
| active | `boolean` | `false` | Highlight active conversation |

## Events

| Event | Type | Description |
|-------|------|-------------|
| onSelect | `(id: string) => void` | Fired when an item is selected |
| onSearchChange | `(value: string) => void` | Fired when search text changes |

## Slots

| Slot | Type | Description |
|------|------|-------------|
| header | `ReactNode` | Sticky header region |
| footer | `ReactNode` | Sticky footer region |
| empty | `ReactNode` | Custom empty state |

## Example
```tsx
<ConversationList
  searchable
  header={<span className="text-sm font-semibold">Customers</span>}
  items={items}
  onSelect={setActiveId}
/>
```

## Usage guidelines

- When `item.name` is a custom `ReactNode` rather than a plain string, provide `item.searchText` so built-in `searchable` filtering can still match it.
- Pass `bare` when embedding inside an already bordered sidebar panel to avoid doubled outer borders and corner radii.

## Related
[ThreadList](../thread-list/thread-list.md) · [Conversation](../conversation/conversation.md) · [ChatMessage](../chat-message/chat-message.md) · [PromptInput](../prompt-input/prompt-input.md)
