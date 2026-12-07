import type { HTMLAttributes, ReactNode } from "react";

export type ChatRole = "user" | "assistant" | "system";

export type ChatMessageVariant = "bubble" | "card";

export type ChatMessageStatus = "sending" | "sent" | "read" | "failed";

export interface ChatMessageProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** 角色：user 右对齐(primary 底) / assistant 左对齐(surface 底) / system 居中弱化通告。 */
  role: ChatRole;
  /** 展示形态：bubble 标准文本气泡（默认）/ card 富卡片或图片（无外层纯色气泡底与内边距）。 */
  variant?: ChatMessageVariant;
  /** 头像槽（传瑚琏 <Avatar/>）；不传用角色默认字符 fallback。system 不渲染头像。 */
  avatar?: ReactNode;
  /** 发送者名称（正文上方）。 */
  name?: ReactNode;
  /** 时间戳（名称右侧，弱化色）。 */
  timestamp?: ReactNode;
  /** 加载态：正文位置显示 TypingDots（agent 生成中）。 */
  loading?: boolean;
  /** 底部操作区槽（放 <MessageActions/>，仅气泡下方）。 */
  actions?: ReactNode;
  /** 已读回执：仅 role=user（右气泡）渲染。sending 转圈 / sent 单勾 / read 双蓝勾 / failed 失败。 */
  status?: ChatMessageStatus;
  /** status="failed" 时点击重试按钮触发的回调。 */
  onRetry?: () => void;
  /** 正文：markdown 建议外层包 <Prose/>，纯文本直接传。 */
  children?: ReactNode;
}
