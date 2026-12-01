import type { HTMLAttributes } from "react";

export type AudioSize = "sm" | "md";

export interface AudioProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "onPlay" | "onPause" | "onEnded" | "onTimeUpdate" | "onError" | "title"
  > {
  /** 音频源地址（MP3 / WAV / OGG / M4A 等浏览器原生支持的格式）。 */
  src: string;
  /** 可选曲目/音频标题（`size="md"` 时显示在进度条上方，也作无障碍名回退）。 */
  title?: string;
  /**
   * 尺寸档：`sm` 为单行紧凑形态（适配表格行内播放），`md` 为表单试听形态。
   * @default "md"
   */
  size?: AudioSize;
  /** 原生 `<audio preload>` 策略。@default "metadata" */
  preload?: "none" | "metadata" | "auto";
  /** 是否循环播放。@default false */
  loop?: boolean;
  /** 是否自动播放（受浏览器自动播放策略约束）。@default false */
  autoPlay?: boolean;
  /** 初始静音状态。@default false */
  muted?: boolean;
  /**
   * 已知总时长（秒）：元数据尚未加载前先行展示总时长，避免表格行内出现 `00:00 / 00:00`。
   */
  defaultDuration?: number;
  /** 禁用播放与交互。@default false */
  disabled?: boolean;
  /** 开始播放回调。 */
  onPlay?: () => void;
  /** 暂停播放回调。 */
  onPause?: () => void;
  /** 播放结束回调。 */
  onEnded?: () => void;
  /** 播放进度更新回调（当前秒数、总秒数）。 */
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  /** 加载或解码失败回调。 */
  onError?: () => void;
  className?: string;
}
