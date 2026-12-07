---
"@hulianui/ui": minor
---

feat(conversation-list,chat-message,prompt-input): IM 客服工作台场景增强

- 新增 `ConversationList` 组件（#488）：支持头像、在线状态点、未读计数（99+）、最后消息预览、时间戳、来源标签、内置搜索栏及头部/底部插槽
- 增强 `ChatMessage`（#489）：新增 `variant="card"` 富卡片/图片无气泡模式与 `status="failed"` + `onRetry` 重试回调
- 增强 `PromptInput`（#490）：新增 `onBlur`、`maxLength` 与 `header` 快捷栏插槽
