import type { VariantProps } from "class-variance-authority";
import type {
  TabsRootProps,
  TabsListProps as BaseTabsListProps,
  TabsTabProps as BaseTabsTabProps,
  TabsPanelProps as BaseTabsPanelProps,
} from "@base-ui/react/tabs";
import type { tabsListVariants } from "./tabs";

/** 根：透传 Base UI Tabs.Root（value/defaultValue/onValueChange/orientation）。默认非受控。 */
export type TabsProps = TabsRootProps & {
  /**
   * 自动轮播间隔（毫秒）。传了就在没人操作时按这个节奏换到下一档，选中 tab 底部一条进度条走满即换。
   * 指针悬停 / 焦点在组件内、组件不在视口时暂停；系统要求减少动态效果时不启用；
   * 访客自己选过一次档就永久停下。自动换档同样回调 `onValueChange`（`reason` 为 `"none"`、`trigger` 为空）。
   * 展示型 tab（营销页的产品线、功能介绍）用，别用在表单 / 设置页这类用户要专注操作的地方。
   */
  autoPlay?: number;
};

/** 尺寸档。`md` 是页面级 tab 导航；`sm` 给「跟标题/搜索框同行」的行内切换器。 */
export type TabsSize = "sm" | "md";

/**
 * 语义档。取值是「语义 tone SSOT」（见 `Button` 的 `tone`）的子集，不另造概念。
 *
 * 刻意**不收 `current`**：`current` 的用途是「别设色、跟随容器继承」，为的是彩色卡片/彩色行里的
 * 图标按钮；tab 条不长在彩色容器里，没有这个场景，收进来只会多一档没人能验的行为。
 */
export type TabsTone = "brand" | "success" | "warning" | "danger" | "neutral";

/** 轮廓圆角档：`rounded` 与控件同档圆角；`pill` 轨道、滑块、tab 全圆胶囊（#434）。 */
export type TabsShape = "rounded" | "pill";

/**
 * 选中态指示模式（#434）：
 * - `text`：选中文字吃 `tone` 语义色（默认，存量行为不变）；
 * - `dot`：选中文字保持 `text-foreground font-semibold` 高对比，在文字左侧渲染一颗 6px `tone` 强调圆点，
 *   适合高饱和品牌色下的轻克制消费级胶囊 / 竖排分类栏。
 */
export type TabsIndicator = "text" | "dot";

/**
 * tab 条：皮肤变体在此（underline / solid / pill / card），underline / solid / pill 自动内嵌 Indicator。
 * `pill`：无凹槽透明画布，选中项浮起纯白圆角块（`bg-surface shadow-sm`）；横向或竖排（`Tabs orientation="vertical"`）分类栏皆适用。
 * `card`：每个 tab 是一张带描述的卡，选中卡铺主色浅底；竖排（`Tabs orientation="vertical"`）时纵向堆叠。
 * className 收窄成 string 便于 cn()。
 */
export interface TabsListProps
  extends Omit<BaseTabsListProps, "className">,
    VariantProps<typeof tabsListVariants> {
  /**
   * 尺寸档，下发给 `TabsTab`（不必逐个传）。@default "md"
   *
   * 纯文字实测：`sm` 的 tab 24px / solid 轨道 28px，`md` 是 32 / 40。
   * `sm` 里放计数 `Tag` 记得也给它 `size="sm"` —— Tag 默认 `md` 是 24px，
   * 一颗就把 tab 顶回 32px（组件不会去改子元素显式声明的尺寸）。
   */
  size?: TabsSize;
  /**
   * 选中态的语义色档，下发给 `TabsTab`（不必逐个传）。@default "brand"
   *
   * 只描述「选中意味着什么」：`indicator="text"` 时选中文字（与 underline 下划线）跟这一档走；
   * `indicator="dot"` 时前置圆点跟这一档走，文字保持 `text-foreground` 高对比。
   * solid / pill 的药丸底始终保持 `bg-surface` 不变，未选中态也不受影响（仍是 `text-muted-foreground`）。
   *
   * 默认 `brand`：选中文字吃品牌色（solid 即「白药丸 + 品牌蓝字」），underline 下划线同色。
   * `neutral` = 加 tone 之前的渲染（选中文字 `text-foreground`、underline 下划线 `bg-primary`），
   * 要旧观感的调用点显式传它。
   */
  tone?: TabsTone;
  /**
   * 轨道、滑块与 tab 的圆角轮廓，下发给 `TabsTab`。
   * - `rounded`：跟随控件圆角令牌（`variant="pill"` 下为 `rounded-xl` 浮块）；
   * - `pill`：轨道、滑块、tab 全圆胶囊（`rounded-full`）。
   * @default "rounded"
   */
  shape?: TabsShape;
  /**
   * 选中指示模式，下发给 `TabsTab`。
   * - `text`：选中文字吃 `tone` 语义色（默认）；
   * - `dot`：选中文字保持 `text-foreground font-semibold`，文字前置一颗随 `tone` 联动的 6px 圆点。
   * @default "text"
   */
  indicator?: TabsIndicator;
  className?: string;
}

export type TabsTabProps = Omit<BaseTabsTabProps, "className"> & { className?: string };
export type TabsPanelProps = Omit<BaseTabsPanelProps, "className"> & {
  /**
   * 面板容器自身是否进入 Tab 焦点序。
   * - 默认 `false`（`tabIndex={-1}`）：面板内含输入框/按钮等交互控件时，Tab 直接落到首个控件，
   *   点到禁用控件或空白区也不会给整块面板套出一圈大蓝框。
   * - 设为 `true`（`tabIndex={0}`）：纯文本只读面板无内部可聚焦控件时，允许键盘聚焦面板本身并显示焦点环。
   * @default false
   */
  focusable?: boolean;
  className?: string;
};
