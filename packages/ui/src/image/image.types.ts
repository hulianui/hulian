import type { ImgHTMLAttributes } from "react";
import type { ImageViewerImage, ImageViewerLensConfig } from "../image-viewer/image-viewer";

export interface ImagePreviewConfig {
  /** 大图预览地址（不传时沿用 `Image.src`，适合缩略图配原图 URL）。 */
  src?: string;
  /** 多图画廊预览列表；传入后点击缩略图即打开多图查看器。 */
  images?: (string | ImageViewerImage)[];
  /** 多图画廊的初始下标。@default 0 */
  index?: number;
  /** 单图模式下的底部说明文案。 */
  caption?: string;
  /** 预览触发按钮的无障碍名（缺省取本地化「预览图片」或 `alt`）。 */
  label?: string;
  /** 是否在打开的 `ImageViewer` 内启用悬停放大镜。 */
  lens?: boolean | ImageViewerLensConfig;
}

export interface ImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "width" | "height"> {
  src: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  /** 圆角刻度。 */
  radius?: "none" | "sm" | "md" | "lg" | "full";
  /** hover 放大（外壳裁切溢出）。 */
  isZoomed?: boolean;
  /** 加载失败时回退图；缺省则显示占位底。 */
  fallbackSrc?: string;
  /**
   * 内置点击大图预览（#418），默认 `false`（零额外 DOM 与开销）。
   * 传 `true` 或配置对象开启：提供可键盘聚焦的预览按钮与 hover 放大镜提示，点击直接唤起 `ImageViewer`。
   */
  preview?: boolean | ImagePreviewConfig;
  /** 外壳 className（控制尺寸/圆角区域）。 */
  className?: string;
  /** <img> 自身 className。 */
  imgClassName?: string;
}
