import type { CSSProperties } from "react";
import { cn } from "../lib/cn";
import { DEVICE_METRICS, bodyHeightPx, defaultBodyWidthPx } from "../lib/device-metrics";
import { TABLET_MODELS, type TabletProps } from "./tablet.types";

function invertAspectRatio(ratio: string): { aspectRatio: string; factor: number } {
  const parts = ratio.split("/").map((n) => Number.parseFloat(n.trim()));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1]) && parts[0] > 0 && parts[1] > 0) {
    return { aspectRatio: `${parts[1]} / ${parts[0]}`, factor: parts[1] / parts[0] };
  }
  return { aspectRatio: ratio, factor: 1 };
}

// 瑚琏 Tablet（iPad 系平板外壳）：纯 CSS（RSC 安全）；机身边框用 foreground token（themeable）；屏幕区 bg token。
// 区别手机——更薄相对边框、更小圆角、4:3 系机身比例、前置摄像头落在边框居中（非屏内打孔）。
export function Tablet({
  imageSrc,
  children,
  width,
  model,
  orientation = "portrait",
  className,
  style,
  ...props
}: TabletProps) {
  const preset = model ? TABLET_MODELS[model] : undefined;
  const landscape = orientation === "landscape";
  const inverted = preset && landscape ? invertAspectRatio(preset.aspectRatio) : null;
  const resolvedWidth =
    width ??
    (preset
      ? landscape && inverted
        ? Math.round(preset.width * inverted.factor)
        : preset.width
      : defaultBodyWidthPx(DEVICE_METRICS.tablet, orientation));
  // 显式选了机型就尊重该机型自己的机身比例（各代 iPad 纵横比确实不同）；
  // 缺省档则由内屏比例 + 边框反推高度，保证内屏比例与 PreviewSandbox 的视口严格一致
  // ——PreviewSandbox 从不传 model，走的正是这条（#117 / #139）。
  const sizing: CSSProperties = preset
    ? { aspectRatio: inverted ? inverted.aspectRatio : preset.aspectRatio }
    : { height: bodyHeightPx(DEVICE_METRICS.tablet, resolvedWidth, orientation) };
  return (
    <div
      {...props}
      data-orientation={orientation}
      style={{ width: resolvedWidth, ...sizing, ...style } as CSSProperties}
      className={cn(
        "relative rounded-[1.8rem] border-[14px] border-foreground bg-foreground shadow-2xl",
        className,
      )}
    >
      {/* 前置摄像头：竖屏落在顶部 14px 边框居中，横屏落在左侧 14px 边框居中 */}
      <div
        className={
          landscape
            ? "absolute -left-[9px] top-1/2 z-10 size-1.5 -translate-y-1/2 rounded-full bg-bg/50"
            : "absolute left-1/2 -top-[9px] z-10 size-1.5 -translate-x-1/2 rounded-full bg-bg/50"
        }
      />
      {/* 屏幕 */}
      <div className="h-full w-full overflow-hidden rounded-[0.6rem] bg-bg">
        {imageSrc ? (
          <img src={imageSrc} alt="" className="block h-full w-full object-cover" />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
