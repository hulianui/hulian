import type { MutableRefObject } from "react";

export type StageDrawTool = "none" | "pen" | "highlighter" | "laser" | "eraser";

export interface StageDrawRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface StageDrawPoint {
  /** Normalized X coordinate in [0, 1] relative to overlay width */
  x: number;
  /** Normalized Y coordinate in [0, 1] relative to overlay height */
  y: number;
  /** Optional pointer pressure in [0, 1] */
  pressure?: number;
}

export interface StageDrawLaserPoint {
  /** Normalized X coordinate in [0, 1] relative to overlay width */
  x: number;
  /** Normalized Y coordinate in [0, 1] relative to overlay height */
  y: number;
  /** Timestamp in milliseconds */
  t: number;
}

export interface StageDrawStroke {
  id: string;
  tool: "pen" | "highlighter";
  color: string;
  /** Stroke width in reference pixels (e.g. 3 for pen, 18 for highlighter) */
  width: number;
  /** Opacity (default 1 for pen, 0.35 for highlighter) */
  opacity?: number;
  points: StageDrawPoint[];
}

export interface StageDrawApi {
  undo: () => void;
  redo: () => void;
  clear: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export interface StageDrawLabels {
  stage: string;
  none: string;
  pen: string;
  highlighter: string;
  laser: string;
  eraser: string;
  undo: string;
  redo: string;
  clear: string;
}

export interface StageDrawProps {
  /** 当前绘图工具；为 `"none"` 时遮罩层透传所有指针事件。@default "none" */
  tool?: StageDrawTool;
  /** 受控笔迹列表。 */
  strokes?: StageDrawStroke[];
  /** 非受控初始笔迹列表。 */
  defaultStrokes?: StageDrawStroke[];
  /** 笔迹变更回调（绘制、擦除、撤销、重做、清空时触发）。 */
  onStrokesChange?: (strokes: StageDrawStroke[]) => void;
  /** 画笔与荧光笔颜色（CSS 颜色值或变量）。@default "#ef4444" */
  color?: string;
  /** 画笔参考线宽（像素）；荧光笔默认为 `strokeWidth * 5`。@default 3 */
  strokeWidth?: number;
  /** 荧光笔不透明度（0–1）。@default 0.35 */
  highlighterOpacity?: number;
  /** 激光笔颜色。@default "#ef4444" */
  laserColor?: string;
  /** 激光尾迹衰减时长（毫秒，建议 600–1000）。@default 750 */
  laserDecayMs?: number;
  /** 橡皮擦归一化命中半径。@default 0.025 */
  eraserRadius?: number;
  /** 是否显示内置悬浮工具条；开启后即使 `tool="none"` 工具条本身仍保持可点击。@default false */
  toolbar?: boolean;
  /** 内置工具条切换工具时的回调。 */
  onToolChange?: (tool: StageDrawTool) => void;
  /** 内置工具条切换颜色时的回调。 */
  onColorChange?: (color: string) => void;
  /** 内置工具条预设色板（默认 5 个演示友好颜色）。 */
  presetColors?: string[];
  /** 禁用绘制与内置工具条交互。@default false */
  disabled?: boolean;
  /** 命令式句柄（undo / redo / clear / canUndo / canRedo）。 */
  apiRef?: MutableRefObject<StageDrawApi | null>;
  /** 覆盖内置中文无障碍与提示文案。 */
  labels?: Partial<StageDrawLabels>;
  /** 外层遮罩容器类名。 */
  className?: string;
}
