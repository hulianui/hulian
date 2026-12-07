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
