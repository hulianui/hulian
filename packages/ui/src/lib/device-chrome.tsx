import { cn } from "./cn";
import {
  DEVICE_CHROME_HEIGHTS,
  type DeviceOrientation,
  type DeviceStatusBarTone,
  type PhoneDeviceKind,
} from "./device-metrics";

// 手机外壳系统状态栏与底部 Home Indicator（#447）。
// 纯 CSS + 极简内联 SVG，RSC 安全、零外部图标依赖、颜色完全走 bg-bg / text-foreground token，
// 传 statusBarTone="light" | "dark" 时通过局部 data-theme 切换明暗岛，确保深色宿主里也能预览浅色原型。

export interface DeviceStatusBarProps {
  kind: PhoneDeviceKind;
  orientation?: DeviceOrientation;
  time?: string;
  tone?: DeviceStatusBarTone;
}

export function DeviceStatusBar({
  kind,
  orientation = "portrait",
  time = "9:41",
  tone = "auto",
}: DeviceStatusBarProps) {
  const height = DEVICE_CHROME_HEIGHTS[kind].statusBar[orientation];
  const themeAttr = tone === "auto" ? undefined : tone;
  return (
    <div
      data-slot="device-status-bar"
      data-tone={tone}
      data-theme={themeAttr}
      aria-hidden="true"
      style={{ height }}
      className={cn(
        "flex shrink-0 select-none items-center justify-between bg-bg text-foreground",
        orientation === "landscape" ? "px-7" : kind === "iphone" ? "px-6" : "px-5",
      )}
    >
      <span className="text-xs font-semibold leading-none tracking-tight tabular-nums">{time}</span>
      <div className="flex items-center gap-1.5">
        {/* 移动信号 */}
        <svg
          width="15"
          height="10"
          viewBox="0 0 15 10"
          fill="currentColor"
          className="shrink-0"
          aria-hidden="true"
        >
          <rect x="0" y="6.5" width="2.5" height="3.5" rx="0.7" />
          <rect x="4" y="4.5" width="2.5" height="5.5" rx="0.7" />
          <rect x="8" y="2.5" width="2.5" height="7.5" rx="0.7" />
          <rect x="12" y="0.5" width="2.5" height="9.5" rx="0.7" />
        </svg>
        {/* Wi-Fi */}
        <svg
          width="14"
          height="10"
          viewBox="0 0 14 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="shrink-0"
          aria-hidden="true"
        >
          <path d="M1.2 3.2a8.4 8.4 0 0 1 11.6 0" />
          <path d="M3.4 5.6a5.2 5.2 0 0 1 7.2 0" />
          <circle cx="7" cy="8.4" r="1.1" fill="currentColor" stroke="none" />
        </svg>
        {/* 电量 */}
        <svg
          width="22"
          height="10"
          viewBox="0 0 22 10"
          fill="none"
          className="shrink-0"
          aria-hidden="true"
        >
          <rect
            x="0.75"
            y="0.75"
            width="17.5"
            height="8.5"
            rx="2.2"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <rect x="2.5" y="2.3" width="13.5" height="5.4" rx="1.1" fill="currentColor" />
          <path
            d="M19.8 3.4v3.2a1.3 1.3 0 0 0 0-3.2Z"
            fill="currentColor"
            fillOpacity="0.5"
          />
        </svg>
      </div>
    </div>
  );
}

export interface DeviceHomeIndicatorProps {
  kind: PhoneDeviceKind;
  orientation?: DeviceOrientation;
  tone?: DeviceStatusBarTone;
}

export function DeviceHomeIndicator({
  kind,
  orientation = "portrait",
  tone = "auto",
}: DeviceHomeIndicatorProps) {
  const height = DEVICE_CHROME_HEIGHTS[kind].homeIndicator[orientation];
  const themeAttr = tone === "auto" ? undefined : tone;
  return (
    <div
      data-slot="device-home-indicator"
      data-tone={tone}
      data-theme={themeAttr}
      aria-hidden="true"
      style={{ height }}
      className="flex shrink-0 select-none items-end justify-center bg-bg pb-1.5"
    >
      <span className="h-1 w-28 max-w-[36%] rounded-full bg-foreground/30" />
    </div>
  );
}
