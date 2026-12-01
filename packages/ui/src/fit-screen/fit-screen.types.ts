import type { CSSProperties, MutableRefObject, ReactNode } from "react";

export interface FitScale {
  scaleX: number;
  scaleY: number;
}

export interface FitScreenApi {
  /** 请求外层容器进入浏览器全屏（不支持或被拒绝时安全降级）。 */
  enterFullscreen: () => Promise<void>;
  /** 退出当前全屏。 */
  exitFullscreen: () => Promise<void>;
  /** 在进入 / 退出全屏间切换。 */
  toggleFullscreen: () => Promise<void>;
  /** 返回当前容器是否处于浏览器全屏态。 */
  isFullscreen: () => boolean;
  /** 返回最近一次计算出的缩放系数。 */
  getScale: () => FitScale;
  /** 外层容器 DOM 节点引用。 */
  readonly element: HTMLDivElement | null;
}

export interface FitScreenProps {
  children: ReactNode;
  /** 设计稿宽，默认 1920。 */
  designWidth?: number;
  /** 设计稿高，默认 1080。 */
  designHeight?: number;
  /**
   * fit  = 取 min(等比不裁切，四周可能留黑边)·默认
   * cover= 取 max(等比铺满，可能裁切)
   * stretch = 非等比拉满(可能变形)
   */
  mode?: "fit" | "cover" | "stretch";
  /**
   * 内部画布是否可交互，默认 true。
   * 设为 false 时自动应用 inert + pointer-events-none + select-none，
   * 适配缩略图静态预览，杜绝焦点泄漏和误触发内部事件。
   */
  interactive?: boolean;
  /** 缩放系数变化回调，便于外层叠放批注画笔层或浮层同步缩放系数。 */
  onScaleChange?: (scale: FitScale) => void;
  /** 受控全屏态：置 true 时请求外层容器进入 Fullscreen，置 false 时退出。 */
  fullscreen?: boolean;
  /** 浏览器全屏状态变化回调（含按 Esc 退出）。 */
  onFullscreenChange?: (fullscreen: boolean) => void;
  /** 可选外层背景色（如全屏黑边底色）。 */
  background?: string;
  /** 命令式句柄（全屏切换与缩放读取）。 */
  apiRef?: MutableRefObject<FitScreenApi | null>;
  className?: string;
  style?: CSSProperties;
}

export interface FitInput {
  outerW: number;
  outerH: number;
  designW: number;
  designH: number;
  mode: "fit" | "cover" | "stretch";
}
