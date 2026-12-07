import type { CSSProperties } from "react";
import { cn } from "../lib/cn";
import type { AnimatedShinyTextProps } from "./animated-shiny-text.types";

// 吸取自 magicui.design Animated Shiny Text：muted 文字上一道高光横扫（bg-clip-text + 背景位置动画）。
// 瑚琏化：纯 CSS（RSC 安全）；底色必须带透明度（text-muted-foreground/60），否则不透明前景色会完全盖住
// 底层 bg-clip-text 渐变导致高光不可见；高光走 via-foreground/80（瑚琏 token，明暗自适配）；
// 关键帧 hulian-shiny-text 落 preset-core.css；常用于「✨ Introducing…」徽标文案。
export function AnimatedShinyText({
  children,
  shimmerWidth = 100,
  className,
  style,
  ...props
}: AnimatedShinyTextProps) {
  return (
    <span
      {...props}
      style={{ "--hulian-shiny-width": `${shimmerWidth}px`, ...style } as CSSProperties}
      className={cn(
        "text-muted-foreground/60",
        "bg-clip-text [background-size:var(--hulian-shiny-width)_100%] bg-no-repeat [background-position:0_0]",
        "[animation:hulian-shiny-text_5s_linear_infinite] motion-reduce:[animation:none]",
        "bg-gradient-to-r from-transparent via-foreground/80 to-transparent",
        className,
      )}
    >
      {children}
    </span>
  );
}
