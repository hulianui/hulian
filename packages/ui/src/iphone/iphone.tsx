import type { CSSProperties } from "react";
import { cn } from "../lib/cn";
import { DeviceHomeIndicator, DeviceStatusBar } from "../lib/device-chrome";
import { DEVICE_METRICS, bodyHeightPx, defaultBodyWidthPx } from "../lib/device-metrics";
import { IPHONE_MODELS, type IPhoneProps } from "./iphone.types";

// 吸取自 magicui.design iPhone（瑚琏风 CSS 框，非 verbatim 巨型 SVG）：含灵动岛的手机外壳包裹屏幕内容。
// 瑚琏化：纯 CSS（RSC 安全）；机身边框用 foreground token（themeable）；屏幕区 bg token。
// 注意：aspectRatio 用机身比例 9/18.5（≈0.486），而非 19.5:9 屏占比——含上下边框后整机更宽，才像真机。
export function IPhone({
  imageSrc,
  children,
  width,
  model,
  orientation = "portrait",
  statusBar = false,
  statusBarTime = "9:41",
  statusBarTone = "auto",
  homeIndicator = false,
  className,
  style,
  ...props
}: IPhoneProps) {
  const portraitWidth = model ? IPHONE_MODELS[model] : DEVICE_METRICS.iphone.defaultWidth;
  const resolvedWidth =
    width ?? defaultBodyWidthPx(DEVICE_METRICS.iphone, orientation, portraitWidth);
  const landscape = orientation === "landscape";
  const hasChrome = statusBar || homeIndicator;
  const content = imageSrc ? (
    <img src={imageSrc} alt="" className="block h-full w-full object-cover" />
  ) : (
    children
  );
  return (
    <div
      {...props}
      data-orientation={orientation}
      style={
        {
          width: resolvedWidth,
          // 机身高度由内屏比例 + 边框反推（真源 lib/device-metrics）。写死 aspectRatio 会让
          // 内屏比例随宽度漂移，PreviewSandbox 的 fit 缩放就会在短边留白（#117 / #139）。
          height: bodyHeightPx(DEVICE_METRICS.iphone, resolvedWidth, orientation),
          ...style,
        } as CSSProperties
      }
      className={cn(
        "relative rounded-[3rem] border-[10px] border-foreground bg-foreground shadow-2xl",
        className,
      )}
    >
      {/* 灵动岛：竖屏顶部居中，横屏左侧居中 */}
      <div
        className={
          landscape
            ? "absolute left-2 top-1/2 z-10 h-1/3 w-6 -translate-y-1/2 rounded-full bg-foreground"
            : "absolute left-1/2 top-2 z-10 h-6 w-1/3 -translate-x-1/2 rounded-full bg-foreground"
        }
      />
      {/* 屏幕 */}
      {hasChrome ? (
        <div className="flex h-full w-full flex-col overflow-hidden rounded-[2.2rem] bg-bg">
          {statusBar ? (
            <DeviceStatusBar
              kind="iphone"
              orientation={orientation}
              time={statusBarTime}
              tone={statusBarTone}
            />
          ) : null}
          <div data-slot="device-screen-content" className="min-h-0 flex-1 overflow-hidden">
            {content}
          </div>
          {homeIndicator ? (
            <DeviceHomeIndicator kind="iphone" orientation={orientation} tone={statusBarTone} />
          ) : null}
        </div>
      ) : (
        <div className="h-full w-full overflow-hidden rounded-[2.2rem] bg-bg">{content}</div>
      )}
    </div>
  );
}
