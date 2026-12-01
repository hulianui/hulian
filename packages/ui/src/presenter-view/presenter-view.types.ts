import type { ReactNode } from "react";
import type { SlideDeckItem } from "../slide-deck/slide-deck.types";

/** 演讲者视图单页幻灯片项，与 SlideDeck 复用同一数据结构。 */
export type PresenterSlideItem = SlideDeckItem;

/** 演讲者计时器模式：正计时或倒计时。 */
export type PresenterTimerMode = "elapsed" | "countdown";

/** 下一项预览的计算结果（页内下一步、下一页或已是末尾）。 */
export type PresenterNextPreview =
  | {
      kind: "step";
      slideIndex: number;
      step: number;
      stepsCount: number;
    }
  | {
      kind: "slide";
      slideIndex: number;
      step: 0;
      stepsCount: number;
    }
  | {
      kind: "end";
    };

/** 可配文案与无障碍标签。 */
export interface PresenterViewLabels {
  view: string;
  currentSlide: string;
  nextSlide: string;
  nextStep: string;
  endOfDeck: string;
  speakerNotes: string;
  noNotes: string;
  clock: string;
  elapsed: string;
  countdown: string;
  start: string;
  pause: string;
  reset: string;
  fontSmaller: string;
  fontLarger: string;
  prev: string;
  next: string;
  jumpTo: string;
  synced: string;
  slideOf?: (current: number, total: number) => string;
  slideOption?: (num: number, title?: string) => string;
}

export interface PresenterViewProps {
  /** 幻灯片数组（与 SlideDeck 共用同一份 SlideDeckItem[]）。 */
  slides: SlideDeckItem[];
  /** 受控当前页索引（0 起）。 */
  index?: number;
  /** 非受控初始页索引。默认 0。 */
  defaultIndex?: number;
  /** 页码变化回调。 */
  onIndexChange?: (index: number) => void;
  /** 受控当前页分步步数（0 起）。 */
  step?: number;
  /** 非受控初始分步。默认 0。 */
  defaultStep?: number;
  /** 分步变化回调。 */
  onStepChange?: (step: number) => void;
  /** 内部预览 FitScreen 设计宽度（像素）。默认 1920。 */
  designWidth?: number;
  /** 内部预览 FitScreen 设计高度（像素）。默认 1080。 */
  designHeight?: number;
  /** 可选 BroadcastChannel 频道名，与 SlideDeck 跨窗口双向同步页码与分步。 */
  channelName?: string;
  /** 计时器模式：正计时（elapsed）或倒计时（countdown）。默认 "elapsed"。 */
  timerMode?: PresenterTimerMode;
  /** 倒计时总时长（秒）。默认 900（15 分钟）。 */
  countdownSeconds?: number;
  /** 挂载后是否自动启动计时器。默认 false。 */
  autoStartTimer?: boolean;
  /** 演讲者备注初始字号（px，自动钳制在 12..32）。默认 16。 */
  defaultNotesFontSize?: number;
  /** 是否启用键盘翻页快捷键（Arrow/Space/PageUp/PageDown/Home/End）。默认 true。 */
  keyboard?: boolean;
  /** 顶栏右侧自定义插槽。 */
  headerExtra?: ReactNode;
  /** 底栏右侧自定义插槽。 */
  footerExtra?: ReactNode;
  /** 覆盖内置文案与无障碍标签。 */
  labels?: Partial<PresenterViewLabels>;
  className?: string;
}
