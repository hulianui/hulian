import type { MutableRefObject, ReactNode } from "react";

/** 幻灯片页间转场动效。遵循 prefers-reduced-motion（开启减弱动态效果时自动回落无动效）。 */
export type SlideDeckTransition = "none" | "fade" | "slide" | "zoom" | "cube";

/** 渲染单页幻灯片时拿到的上下文（供函数式 content 或 useSlideStep 使用）。 */
export interface SlideDeckRenderContext {
  /** 当前幻灯片在 slides 中的索引（0 起）。 */
  index: number;
  /** 当前页的分步揭示步数（0 = 仅展示初始内容，1..stepsCount 逐级显现）。 */
  step: number;
  /** 当前页声明的总分步数。 */
  stepsCount: number;
  /** 是否为当前激活页（总览缩略图或后台预渲染时为 false）。 */
  active: boolean;
}

/** 单页幻灯片数据项。可与 PresenterView 复用同一份 slides 数组。 */
export interface SlideDeckItem {
  /** 可选唯一标识，缺省以索引回退。 */
  id?: string;
  /** 幻灯片标题（用于总览缩略图标题与无障碍标签）。 */
  title?: string;
  /** 幻灯片内容：支持静态 ReactNode 或接收渲染上下文的渲染函数。 */
  content: ReactNode | ((ctx: SlideDeckRenderContext) => ReactNode);
  /** 页内分步揭示（Fragments）总步数。默认 0（无分步）。 */
  stepsCount?: number;
  /** 可选演讲者备注（供 PresenterView 直接读取）。 */
  notes?: string;
  /** 可选单页背景色/CSS 背景值。 */
  background?: string;
}

/** 分步揭示子元素属性。 */
export interface SlideFragmentProps {
  /** 第几步出现（1 起；<= 当前页 step 时显现）。 */
  step: number;
  /** 显现方式：fade 淡入（默认）、fade-up 上浮淡入、none 立即显现。 */
  mode?: "fade" | "fade-up" | "none";
  children: ReactNode;
  className?: string;
}

/** 可配无障碍与控制条文案。 */
export interface SlideDeckLabels {
  deck: string;
  prevSlide: string;
  nextSlide: string;
  overview: string;
  exitOverview: string;
  enterFullscreen: string;
  exitFullscreen: string;
  slideOf: (current: number, total: number) => string;
  stepOf: (step: number, total: number) => string;
  empty: string;
}

/** 命令式放映句柄。 */
export interface SlideDeckApi {
  /** 下一步（先推进页内分步，分步完成后翻至下一页）。 */
  next: () => void;
  /** 上一步（先回退页内分步，步数为 0 时退回上一页）。 */
  prev: () => void;
  /** 跳转到指定页（可选指定初始分步）。 */
  goTo: (index: number, step?: number) => void;
  /** 切换网格总览视图。 */
  toggleOverview: (open?: boolean) => void;
  /** 进入浏览器全屏。 */
  enterFullscreen: () => Promise<void>;
  /** 退出浏览器全屏。 */
  exitFullscreen: () => Promise<void>;
  /** 切换浏览器全屏。 */
  toggleFullscreen: () => Promise<void>;
}

export interface SlideDeckProps {
  /** 幻灯片数组。 */
  slides: SlideDeckItem[];
  /** 受控当前页索引（0 起）。 */
  index?: number;
  /** 非受控初始页索引。默认 0。 */
  defaultIndex?: number;
  /** 页码变化回调。 */
  onIndexChange?: (index: number) => void;
  /** 受控当前页分步揭示步数（0 起）。 */
  step?: number;
  /** 非受控初始分步。默认 0。 */
  defaultStep?: number;
  /** 分步变化回调。 */
  onStepChange?: (step: number) => void;
  /** 内部 FitScreen 设计宽度（像素）。默认 1920。 */
  designWidth?: number;
  /** 内部 FitScreen 设计高度（像素）。默认 1080。 */
  designHeight?: number;
  /** 内部 FitScreen 缩放模式。默认 "fit"。 */
  mode?: "fit" | "cover" | "stretch";
  /** 页间转场动效。默认 "fade"。 */
  transition?: SlideDeckTransition;
  /** 受控网格总览开关。 */
  overview?: boolean;
  /** 非受控初始总览开关。默认 false。 */
  defaultOverview?: boolean;
  /** 网格总览开关变化回调。 */
  onOverviewChange?: (open: boolean) => void;
  /** 是否启用键盘快捷键（Arrow/Space/Home/End/F/G/Esc）。默认 true。 */
  keyboard?: boolean;
  /** 是否启用鼠标滚轮翻页（带节流防抖）。默认 false。 */
  wheel?: boolean;
  /** 是否启用触摸左右滑动翻页。默认 true。 */
  swipe?: boolean;
  /** 末页继续翻页是否循环回到首页。默认 false。 */
  loop?: boolean;
  /** 是否显示底部自动隐藏的悬浮播放控制条。默认 true。 */
  controls?: boolean;
  /** 指针静止多少毫秒后自动隐藏底部控制条（0 表示常显）。默认 3000。 */
  autoHideControlsMs?: number;
  /** 底部控制条右侧自定义插槽（如演讲者模式入口、画笔工具按钮）。 */
  controlsExtra?: ReactNode;
  /** 舞台上方全屏覆盖层插槽（如挂载 StageDraw 批注覆盖层）。 */
  overlay?: ReactNode;
  /** 可选 BroadcastChannel 频道名，用于与 PresenterView 跨窗口双向同步页码与分步。 */
  channelName?: string;
  /** 舞台底色（默认随主题背景 token）。 */
  background?: string;
  /** 命令式句柄。 */
  apiRef?: MutableRefObject<SlideDeckApi | null>;
  /** 覆盖内置文案。 */
  labels?: Partial<SlideDeckLabels>;
  className?: string;
}
