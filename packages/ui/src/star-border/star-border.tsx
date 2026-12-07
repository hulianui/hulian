import type { CSSProperties, ElementType } from "react";
import { cn } from "../lib/cn";
import type { StarBorderProps } from "./star-border.types";

// 吸取自 React Bits StarBorder：上下两道 radial-gradient 流星光带沿描边来回扫过，包裹一个内容容器（默认按钮）。
// 瑚琏化：纯 CSS（RSC 安全，无 hook）；光带色默认走 token var(--color-primary)、内壳用 bg-surface/border-border/text-foreground；
// 关键帧 hulian-star-border（translate 0%→-50% + opacity 0.75→1→0.75）落 preset.css，上/下带共用同一组关键帧：
// 两带均为 w-[200%] 锚在 right:-100%（0% 时亮核精确在按钮右端 100%，-50% 时精确扫到按钮左端 0%，全程在可视区内），
// 下带 animation-direction: alternate 正放（右→左→右），上带 alternate-reverse 倒放起步（左→右→左），形成上下反向流光。
// 注意：CSS animation 简写里方向关键字只能出现一个，"alternate reverse" 两个词是非法值（整条声明被丢弃），必须用连字符的 alternate-reverse。
// reduced-motion 自动停（motion-reduce:[animation:none]）。
export function StarBorder<T extends ElementType = "button">({
  as,
  color = "var(--color-primary)",
  speed = 6,
  thickness = 1,
  className,
  style,
  children,
  ...props
}: StarBorderProps<T>) {
  const Component = (as ?? "button") as ElementType;
  const gradient = `radial-gradient(ellipse 35% 65% at center, ${color} 0%, ${color} 22%, transparent 72%)`;
  const duration = `${speed}s`;

  return (
    <Component
      {...props}
      className={cn(
        "relative inline-block overflow-hidden rounded-[20px]",
        className,
      )}
      style={{ padding: `${thickness}px 0`, ...style } as CSSProperties}
    >
      {/* 下边光带：正放（translate 0→-50%），亮核从按钮右端向左端来回扫过 */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute bottom-[-10px] right-[-100%] z-0 h-[60%] w-[200%] rounded-[50%]",
          "[animation:hulian-star-border_var(--hulian-star-speed)_linear_infinite_alternate]",
          "motion-reduce:[animation:none]",
        )}
        style={
          { background: gradient, "--hulian-star-speed": duration } as CSSProperties
        }
      />
      {/* 上边光带：倒放起步（translate -50%→0），亮核从按钮左端向右端来回扫过 */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute right-[-100%] top-[-10px] z-0 h-[60%] w-[200%] rounded-[50%]",
          "[animation:hulian-star-border_var(--hulian-star-speed)_linear_infinite_alternate-reverse]",
          "motion-reduce:[animation:none]",
        )}
        style={
          { background: gradient, "--hulian-star-speed": duration } as CSSProperties
        }
      />
      <span className="relative z-[1] block rounded-[19px] border border-border/50 bg-surface px-[26px] py-4 text-center text-foreground">
        {children}
      </span>
    </Component>
  );
}
