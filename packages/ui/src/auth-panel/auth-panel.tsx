import { Heading } from "../heading/heading";
import { cn } from "../lib/cn";
import { resolveTone } from "../lib/tone";
import type {
  AuthLayoutProps,
  AuthLayoutSplitBreakpoint,
  AuthPanelGradient,
  AuthPanelProps,
} from "./auth-panel.types";

// AuthPanel = 分屏认证页左侧那块宣传面板（渐变底 + 品牌 + 标语 + 卖点）。
// 登录 / 注册 / 找回密码三个页面共用一个版式，右半边配 <LoginForm surface={false} />。
//
// 它存在的理由是**渐变没有正经的表达方式**（hulianui/hulian#71）：
// Tailwind 工具类给不出 `radial-gradient(125% 125% at 0% 0%, color-mix(in oklab, …), …)`
// 这种带 token 混色的写法，而 guard 的 no-style-override 又是 error 级——两条一撞，消费方
// 只剩「裸 <div> + inline style」一条路（官方 signup block 自己就是这么写的，不是消费方偷懒）。
// 于是把配方收进组件：换品牌色只动 color prop，不必满仓库找那几段 inline 渐变。
//
// 纯展示零 hook（可 RSC）。

/** 三档配方都以 `--color-bg` 打底做 color-mix，因此暗色主题自动跟随，无需另写一套。 */
function backgroundFor(gradient: AuthPanelGradient, accent: string): string | undefined {
  switch (gradient) {
    case "none":
      return undefined;
    case "linear":
      return [
        `linear-gradient(135deg,`,
        `color-mix(in oklab, ${accent} 16%, var(--color-bg)) 0%,`,
        `var(--color-bg) 55%,`,
        `color-mix(in oklab, ${accent} 8%, var(--color-bg)) 100%)`,
      ].join(" ");
    case "mesh":
      // 三处光斑叠加。每层都得有自己的兜底色停靠点（transparent 收尾），否则后面的层会被压住。
      return [
        `radial-gradient(60% 60% at 12% 8%, color-mix(in oklab, ${accent} 20%, transparent) 0%, transparent 60%),`,
        `radial-gradient(50% 50% at 88% 22%, color-mix(in oklab, ${accent} 12%, transparent) 0%, transparent 55%),`,
        `radial-gradient(70% 70% at 50% 100%, color-mix(in oklab, ${accent} 14%, transparent) 0%, transparent 65%),`,
        `var(--color-bg)`,
      ].join(" ");
    default:
      return [
        `radial-gradient(125% 125% at 0% 0%,`,
        `color-mix(in oklab, ${accent} 12%, var(--color-bg)) 0%,`,
        `var(--color-bg) 60%)`,
      ].join(" ");
  }
}

/** 卖点前的勾选标记（纯装饰，不进无障碍树——列表语义由 ul/li 自己承担）。 */
function CheckMark({ accent }: { accent: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 size-4 shrink-0"
      style={{ color: accent }}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function AuthPanel({
  brand,
  title,
  titleLevel = 2,
  description,
  highlights,
  children,
  footer,
  color = "primary",
  gradient = "radial",
  contentAlign = "start",
  className,
  style,
  ...rest
}: AuthPanelProps) {
  const accent = resolveTone(color) ?? "var(--color-primary)";
  const background = backgroundFor(gradient, accent);
  const center = contentAlign === "center";
  const content = (
    <>
      {(title != null || description != null) && (
        <div className="flex flex-col gap-3">
          {title != null && (
            <Heading level={titleLevel} size="3xl" weight="bold" balance className="leading-tight">
              {title}
            </Heading>
          )}
          {description != null && (
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      {children}
    </>
  );
  return (
    <div
      className={cn(
        // h-full：面板由外层栅格定高（分屏页通常是 h-dvh 的一列），自己不定高度。
        "h-full gap-10 p-10 text-foreground",
        // start：上块（brand + 标语 + children）贴顶、下块贴底，中间留白 —— 原始版式。
        // center：三行 grid `1fr auto 1fr`，中部那行相对**整块面板**居中，与右侧
        // `place-items-center` 的表单齐平；上下两行等分剩余空间，所以品牌位与底部区高矮不同
        // 也不会把中部推偏（用 flex-1 + justify-center 就会偏，#338）。brand 仍贴顶、footer 仍贴底。
        center ? "grid grid-rows-[1fr_auto_1fr]" : "flex flex-col justify-between",
        gradient === "none" && "bg-surface",
        className,
      )}
      // 自家背景在前、消费方 style 在后：想整块换底图时仍能覆盖（逃生口）。
      style={background ? { background, ...style } : style}
      {...rest}
    >
      {center ? (
        <>
          {/* 显式指定行号：brand 缺席时中部不能滑到第一行去 */}
          {brand != null && <div className="row-start-1 self-start">{brand}</div>}
          <div className="row-start-2 flex flex-col gap-8">{content}</div>
        </>
      ) : (
        <div className="flex flex-col gap-8">
          {brand}
          {content}
        </div>
      )}

      {(highlights?.length || footer != null) && (
        <div className={cn("flex flex-col gap-6", center && "row-start-3 self-end")}>
          {highlights?.length ? (
            <ul className="flex flex-col gap-3">
              {highlights.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckMark accent={accent} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {footer != null && <div className="text-xs text-muted-foreground">{footer}</div>}
        </div>
      )}
    </div>
  );
}

const SPLIT_GRID_CLASS: Record<AuthLayoutSplitBreakpoint, string> = {
  md: "md:grid-cols-[min(46%,38rem)_1fr]",
  lg: "lg:grid-cols-[min(46%,38rem)_1fr]",
  xl: "xl:grid-cols-[min(46%,38rem)_1fr]",
};

const SPLIT_PANEL_CLASS: Record<AuthLayoutSplitBreakpoint, string> = {
  md: "hidden md:block",
  lg: "hidden lg:block",
  xl: "hidden xl:block",
};

/**
 * 分屏认证页壳层：左侧固定比例品牌区（配 `<AuthPanel />`）+ 右侧垂直居中表单 `<main>` + 右上角悬浮工具条。
 * 窄屏自动隐藏左侧面板，退回全屏居中单栏；不传 `panel` 时直接做单栏认证页。
 */
export function AuthLayout({
  panel,
  toolbar,
  splitBreakpoint = "xl",
  panelClassName,
  mainClassName,
  className,
  children,
  ...rest
}: AuthLayoutProps) {
  return (
    <div
      data-slot="auth-layout"
      className={cn(
        "relative grid min-h-dvh bg-bg text-foreground",
        panel != null && SPLIT_GRID_CLASS[splitBreakpoint],
        className,
      )}
      {...rest}
    >
      {toolbar != null && (
        <div
          data-slot="auth-layout-toolbar"
          className="absolute top-4 right-4 z-20 flex items-center gap-2"
        >
          {toolbar}
        </div>
      )}

      {panel != null && (
        <div
          data-slot="auth-layout-panel"
          className={cn(
            "relative min-h-0 overflow-hidden border-r border-hairline",
            SPLIT_PANEL_CLASS[splitBreakpoint],
            panelClassName,
          )}
        >
          {panel}
        </div>
      )}

      <main
        data-slot="auth-layout-main"
        className={cn(
          "relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden p-6",
          mainClassName,
        )}
      >
        {children}
      </main>
    </div>
  );
}
