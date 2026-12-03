import type { HTMLAttributes, ReactNode } from "react";
import type { ListSize } from "../list/list.types";

/** 左侧设置导航项。 */
export interface SettingsNavItem {
  /** 唯一标识，对应 `SettingsPanel.value`。 */
  value: string;
  /** 导航标签文案。 */
  label: ReactNode;
  /** 前置图标（尺寸由组件按 16px 统一约束）。 */
  icon?: ReactNode;
  /** 尾部状态标记（如未保存圆点 `<Dot>` 或计数 `<Tag>`）。 */
  badge?: ReactNode;
  /** 是否禁用。 */
  disabled?: boolean;
}

export interface SettingsLayoutProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** 左侧分类导航项列表。 */
  items: SettingsNavItem[];
  /** 受控当前选中分类。 */
  value?: string;
  /** 非受控初始选中分类（缺省取首个可用项）。 */
  defaultValue?: string;
  /** 分类切换回调。 */
  onValueChange?: (value: string) => void;
  /** 左侧导航顶部扩展区（如搜索框）。 */
  navHeader?: ReactNode;
  /** 左侧导航底部固定区（如「邀请队友」等全局动作）。 */
  navFooter?: ReactNode;
  /** 右侧面板集合（放多个 `<SettingsPanel>`）。 */
  children?: ReactNode;
}

export type SettingsPanelMaxWidth = "sm" | "md" | "lg" | "full";

export interface SettingsPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** 与 `SettingsNavItem.value` 对应的唯一值。 */
  value: string;
  /** 面板顶部主标题。 */
  title?: ReactNode;
  /** 面板顶部说明文案。 */
  description?: ReactNode;
  /** 标题行右侧操作区（如「还原 / 保存更改」按钮）。 */
  extra?: ReactNode;
  /** 内容最大宽度档位。@default "lg" */
  maxWidth?: SettingsPanelMaxWidth;
  children?: ReactNode;
}

export interface SettingSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** 分组卡片上方的小标题。 */
  title?: ReactNode;
  /** 分组标题下方可选补充说明。 */
  description?: ReactNode;
  /** 分组标题右侧附加内容（如已选计数 Tag）。 */
  extra?: ReactNode;
  /** 行密度（透传 `List.size`）。@default "lg" */
  size?: ListSize;
  children?: ReactNode;
}

export interface SettingRowProps extends Omit<HTMLAttributes<HTMLLIElement>, "title"> {
  /** 设置项标题（使用 `children` 自定义左侧内容时可省略）。 */
  title?: ReactNode;
  /** 设置项说明文案。 */
  description?: ReactNode;
  /** 右侧单个表单控件（如 `<Switch>` / `<Select>` / `<Input>` / `<NumberField>`）。 */
  control?: ReactNode;
  /** 右侧多个动作节点（与 `control` 二选一，优先使用 `actions`）。 */
  actions?: ReactNode[];
  /** 自定义左侧内容（如 `<User />` 账户信息卡）；提供时替代默认 title/description。 */
  children?: ReactNode;
}
