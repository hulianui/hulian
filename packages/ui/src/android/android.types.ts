import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { DeviceOrientation, DeviceStatusBarTone } from "../lib/device-metrics";

/** 预设机型 → 设备宽度 px（机身比例统一走组件内 aspectRatio，预设仅决定尺寸） */
export const ANDROID_MODELS = {
  "pixel-9-pro-xl": 325,
  "pixel-9-pro": 300,
  "pixel-9": 288,
  "galaxy-s24-ultra": 325,
  "galaxy-s24": 285,
} as const;

export type AndroidModel = keyof typeof ANDROID_MODELS;

export interface AndroidProps extends ComponentPropsWithoutRef<"div"> {
  /** 屏幕内容图片地址（优先于 children） */
  imageSrc?: string;
  children?: ReactNode;
  /** 设备宽度 px；不传时取 model 预设宽度（横屏时等价于竖屏设备旋转 90° 后的宽度），model 也不传则竖屏 280 */
  width?: number;
  /** 预设机型，决定默认宽度（width 显式传入时优先） */
  model?: AndroidModel;
  /** 横竖屏方向：`landscape` 时交换内屏宽高并将打孔摄像头旋转至左侧居中（#437）。@default "portrait" */
  orientation?: DeviceOrientation;
  /** 是否在屏幕顶部渲染系统状态栏（时间 / 信号 / Wi-Fi / 电量），内容区自动从状态栏下方开始布局以避让打孔摄像头（#447）。@default false */
  statusBar?: boolean;
  /** 状态栏左侧显示的时间文本（仅 `statusBar={true}` 时生效，#447）。@default "9:41" */
  statusBarTime?: string;
  /** 状态栏与底部指示条配色主题：`"auto"` 跟随当前页面主题，`"light"` / `"dark"` 强制浅色或深色系统栏（#447）。@default "auto" */
  statusBarTone?: DeviceStatusBarTone;
  /** 是否在屏幕底部渲染系统手势指示条（Home Indicator）安全区（#447）。@default false */
  homeIndicator?: boolean;
}
