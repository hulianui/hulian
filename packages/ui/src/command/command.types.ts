import type { ButtonHTMLAttributes, ReactNode, RefObject } from "react";

export interface CommandItemData {
  /** 唯一值（执行回调入参 + React key + 默认过滤兜底文本）。 */
  value: string;
  label: ReactNode;
  /** 参与过滤的关键词（label 非字符串时建议补；与 label/value 合并匹配）。 */
  keywords?: string;
  /** 次级描述（label 下方 muted 小字）。 */
  description?: ReactNode;
  /** 行首图标插槽。 */
  icon?: ReactNode;
  /** 行尾快捷键/标记插槽。 */
  shortcut?: ReactNode;
  disabled?: boolean;
  /** 该项被执行（Enter / 点击）时回调。 */
  onSelect?: (value: string) => void;
}

export interface CommandGroupData {
  /** 分组标题（可选；无则裸列）。 */
  heading?: ReactNode;
  items: CommandItemData[];
}

export interface CommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 命令分组（每组可带 heading）。 */
  groups: CommandGroupData[];
  /** 搜索框占位符。 */
  placeholder?: string;
  /**
   * 自定义过滤：返回 true 保留该项。
   * 默认大小写不敏感子串匹配 `keywords` + 字符串型 `label` + `value`。
   */
  filter?: (item: CommandItemData, query: string) => boolean;
  /** 任意项执行后回调（在 item.onSelect 之后触发，拿到 value）。 */
  onSelectItem?: (value: string) => void;
  /**
   * 搜索词变化回调（含每次打开面板时的清空）。
   * 搜索词是 Command 的内部状态，默认外部读不到；需要**自己排序/分组**（按相关度重排、
   * 按类型分组、命中数写进空态文案、"查看全部结果"链接带上 q=）时，用它把词同步出去，
   * 再配合 `filter={() => true}` 由消费方全权决定 groups —— 这条路径不改变默认行为。
   */
  onQueryChange?: (query: string) => void;
  /** 执行项后是否自动关闭面板。默认 true。 */
  closeOnSelect?: boolean;
  /**
   * 打开面板与每次过滤后，是否自动高亮首个可用项（默认 true）。
   * 关掉它则必须先按方向键点亮某项，回车才有动作 —— 命令项是删除/重置这类破坏性操作时，
   * 「打开即高亮 + 手滑回车」等于误触，这种面板适合关掉。
   */
  autoHighlight?: boolean;
  /** 无匹配项时的空态文案。 */
  emptyMessage?: ReactNode;
  /**
   * 列表下方常驻页脚（模式切换 / 提示 / 计数）。不参与列表滚动，故不会被列表滚动或过滤结果顶走。
   * 面板是模态的，页脚里的控件没有别处可放（同 `ComboboxContent.footer`）。
   */
  footer?: ReactNode;
  /** 内置 ⌘K / Ctrl+K 全局快捷键切换开合。默认 false（消费者亦可用 useCommandShortcut 自绑）。 */
  shortcut?: boolean;
  /**
   * 面板外壳的表面皮肤（#178）。只管填充/描边/阴影，尺寸与定位始终由组件负责。
   *
   * - `solid`（默认）：实底 `bg-surface` + 发丝边 + `shadow-xl`，与其余 overlay 一致。
   * - `glass`：半透明 + 背景模糊。**依赖身后有底图**才出效果（同 AppLauncher 的 glass）。
   * - `none`：一个皮肤类都不画，填充/描边/阴影全交给 `className`。
   *   自家设计系统有一套玻璃原语（`--glass-fill` / `--glass-border` / `--glass-shadow`）时用这档：
   *   不必再写一串类去「压掉」库画好的底色，皮肤升级也不会和覆盖打架。
   */
  surface?: "solid" | "glass" | "none";
  className?: string;
  /**
   * 追加到遮罩层（默认 `bg-black/40 backdrop-blur-sm`）。走 twMerge，
   * 传 `bg-black/10 backdrop-blur-none` 即可把遮罩浓度调成自家设计系统的口径。
   */
  backdropClassName?: string;
  /** 可选触发器元素 ref（如 `<CommandTrigger ref={...} />`）：点击打开时面板从触发器矩形框平滑展开。 */
  triggerRef?: RefObject<HTMLElement | null>;
  "aria-label"?: string;
}

export interface CommandTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 占位文案。@default "搜索…" */
  placeholder?: ReactNode;
  /** 右侧快捷键键帽；`null` 不显示。默认 ⌘K 时自动补 `aria-keyshortcuts`。@default "⌘K" */
  shortcut?: ReactNode;
  /** `rounded` 与输入框同一档圆角；`pill` 全圆药丸（营销 / 文档站顶栏）。@default "rounded" */
  shape?: "rounded" | "pill";
  /** `md` 40px（与 Input 同高）；`sm` 32px（与 Button `sm` / `iconSm` 同高，顶栏用）。@default "md" */
  size?: "sm" | "md";
  /** 低于这一档断点时收成正方形图标钮（藏起占位文案与键帽）。@default false */
  collapseBelow?: "sm" | "md" | false;
}
