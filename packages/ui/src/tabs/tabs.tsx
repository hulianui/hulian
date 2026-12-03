"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";
import {
  animatePanelEnter,
  animatePillFlip,
  resolveVisualRect,
  type PillInputSource,
  type PillRect,
} from "../motion";
import type {
  TabsIndicator,
  TabsListProps,
  TabsPanelProps,
  TabsProps,
  TabsShape,
  TabsSize,
  TabsTabProps,
  TabsTone,
} from "./tabs.types";

// ── 自动轮播 ───────────────────────────────────────────────────────────────
// 首页「产品线」这类展示型 tab：没人操作时按固定节奏换档，选中 tab 底部一条进度条走满即换。
// 计时交给进度条自己的动画（WAAPI）：暂停 = 动画暂停，于是「条停了、档照换」的两套时钟不会对不上。
// 以下情况暂停：指针悬停 / 焦点在组件内、组件不在视口（< 30% 可见）。系统要求减少动态效果时整个不启用。
// 访客一旦自己选档（点击 / 键盘）就永久停下，把控制权交还给人。
type TabValue = TabsProps["value"];
interface AutoPlayContextValue {
  current: TabValue;
  running: boolean;
  duration: number;
  advance: () => void;
  register: (value: TabValue, el: HTMLElement) => () => void;
}
const TabsAutoPlayContext = createContext<AutoPlayContextValue | null>(null);

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// 自动换档也要走 onValueChange（受控用法得跟上），Base UI 的签名要求带 eventDetails。
// reason 取 "none"；trigger 为空即可区分「不是人点的」。
function autoPlayDetails(direction: "right" | "down") {
  return {
    reason: "none",
    event: typeof Event === "function" ? new Event("autoplay") : undefined,
    cancel() {},
    allowPropagation() {},
    isCanceled: false,
    isPropagationAllowed: false,
    trigger: undefined,
    activationDirection: direction,
  } as unknown as Parameters<NonNullable<TabsProps["onValueChange"]>>[1];
}

function AutoPlayTabs({
  autoPlay,
  value: valueProp,
  defaultValue,
  onValueChange,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: TabsProps & { autoPlay: number }) {
  const controlled = valueProp !== undefined;
  const [inner, setInner] = useState<TabValue>(defaultValue);
  const current = controlled ? valueProp : inner;
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  // 挂载前按「减少动态效果」处理：SSR 首屏不出进度条，避免水合前后不一致。
  const [reduced, setReduced] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabs = useRef(new Map<TabValue, HTMLElement>());
  const running = !stopped && !reduced && !hovered && visible;

  useEffect(() => {
    // 缺 matchMedia 的环境（jsdom、部分 WebView）按「不减少动效」处理，不抛错。
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false);
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const currentRef = useRef(current);
  currentRef.current = current;

  const advance = useCallback(() => {
    // 按 DOM 顺序取未禁用的 tab：注册顺序不一定等于视觉顺序（条件渲染、重排）。
    const entries = [...tabs.current.entries()]
      .filter(([, el]) => el.isConnected && !el.hasAttribute("data-disabled"))
      .sort((a, b) =>
        a[1].compareDocumentPosition(b[1]) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
    if (entries.length < 2) return;
    const i = entries.findIndex(([v]) => Object.is(v, currentRef.current));
    const next = entries[(i + 1) % entries.length][0];
    if (!controlled) setInner(next);
    onValueChange?.(next, autoPlayDetails(props.orientation === "vertical" ? "down" : "right"));
  }, [controlled, onValueChange, props.orientation]);

  const register = useCallback((value: TabValue, el: HTMLElement) => {
    tabs.current.set(value, el);
    return () => {
      if (tabs.current.get(value) === el) tabs.current.delete(value);
    };
  }, []);

  const ctx = useMemo(
    () => ({ current, running, duration: autoPlay, advance, register }),
    [current, running, autoPlay, advance, register],
  );

  return (
    <TabsAutoPlayContext.Provider value={stopped || reduced ? null : ctx}>
      <BaseTabs.Root
        {...props}
        ref={rootRef}
        value={current}
        onValueChange={(v, details) => {
          // Base UI 自己修正选中值（initial / missing / disabled）不算人为操作；只有 none 是用户选的。
          if (details?.reason === "none") setStopped(true);
          if (!controlled) setInner(v);
          onValueChange?.(v, details);
        }}
        onPointerEnter={(e) => {
          setHovered(true);
          onPointerEnter?.(e);
        }}
        onPointerLeave={(e) => {
          setHovered(false);
          onPointerLeave?.(e);
        }}
        onFocus={(e) => {
          setHovered(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setHovered(false);
          onBlur?.(e);
        }}
      />
    </TabsAutoPlayContext.Provider>
  );
}

/** 选中 tab 底部的轮播进度条：WAAPI 从 0 走到满，走满即换下一档；暂停时动画一起停。 */
function AutoPlayProgress({ ctx }: { ctx: AutoPlayContextValue }) {
  const ref = useRef<HTMLSpanElement>(null);
  const anim = useRef<Animation | null>(null);
  const { advance, duration, running } = ctx;
  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    const a = el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration,
      easing: "linear",
      fill: "both",
    });
    a.pause();
    a.onfinish = () => advanceRef.current();
    anim.current = a;
    return () => {
      a.onfinish = null;
      a.cancel();
    };
  }, [duration]);

  useEffect(() => {
    const a = anim.current;
    if (!a) return;
    if (running) a.play();
    else a.pause();
  }, [running]);

  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="tabs-autoplay-progress"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-primary"
    />
  );
}

interface TabsMotionState {
  transitionId: number;
  direction: -1 | 0 | 1;
  orientation: "horizontal" | "vertical";
  inputSource: PillInputSource;
  /** 当受控 value 程序化变化且无 activationDirection 时，由 TabsList 写回几何推断方向供 TabsPanel 读取。 */
  lastDirectionRef: { current: -1 | 0 | 1 };
}

const DEFAULT_TABS_MOTION: TabsMotionState = {
  transitionId: 0,
  direction: 0,
  orientation: "horizontal",
  inputSource: "pointer",
  lastDirectionRef: { current: 0 },
};

const TabsMotionContext = createContext<TabsMotionState>(DEFAULT_TABS_MOTION);

function directionFromDetails(details: unknown): -1 | 0 | 1 {
  const dir = (details as { activationDirection?: string } | undefined)?.activationDirection;
  if (dir === "right" || dir === "down") return 1;
  if (dir === "left" || dir === "up") return -1;
  return 0;
}

function inputSourceFromDetails(details: unknown): PillInputSource {
  const ev = (details as { event?: Event } | undefined)?.event;
  if (!ev) return "programmatic";
  if (ev.type === "keydown" || ev.type === "keyup") return "keyboard";
  if (typeof KeyboardEvent !== "undefined" && ev instanceof KeyboardEvent) return "keyboard";
  if (ev.type === "autoplay") return "programmatic";
  return "pointer";
}

// 根：透传 Base UI Tabs.Root（value/defaultValue/onValueChange/orientation）。默认非受控。
// 传了 autoPlay（毫秒）才走自动轮播那一层；同时提供 TabsMotionContext 驱动胶囊 FLIP 与内容同侧进入。
export function Tabs({ autoPlay, onValueChange, value, orientation, ...props }: TabsProps) {
  const controlled = value !== undefined;
  const resolvedOrientation = orientation === "vertical" ? "vertical" : "horizontal";
  const lastDirectionRef = useRef<-1 | 0 | 1>(0);
  const pendingMetaRef = useRef<{ direction: -1 | 0 | 1; inputSource: PillInputSource } | null>(
    null,
  );
  const [prevControlledValue, setPrevControlledValue] = useState<TabValue>(value);

  const [motion, setMotion] = useState<{
    transitionId: number;
    direction: -1 | 0 | 1;
    inputSource: PillInputSource;
  }>({ transitionId: 0, direction: 0, inputSource: "pointer" });

  // 受控模式下仅当外部 value 真正变更时推进 transitionId（避免父级未回写时误触发面板入场）。
  if (controlled && !Object.is(value, prevControlledValue)) {
    setPrevControlledValue(value);
    const meta = pendingMetaRef.current ?? {
      direction: 0 as const,
      inputSource: "programmatic" as const,
    };
    pendingMetaRef.current = null;
    lastDirectionRef.current = meta.direction;
    setMotion((prev) => ({
      transitionId: prev.transitionId + 1,
      direction: meta.direction,
      inputSource: meta.inputSource,
    }));
  }

  const handleValueChange = useCallback<NonNullable<TabsProps["onValueChange"]>>(
    (nextValue, details) => {
      const dir = directionFromDetails(details);
      const source = inputSourceFromDetails(details);
      if (controlled) {
        pendingMetaRef.current = { direction: dir, inputSource: source };
      }
      onValueChange?.(nextValue, details);
      if ((details as { isCanceled?: boolean } | undefined)?.isCanceled) {
        pendingMetaRef.current = null;
        return;
      }
      if (!controlled) {
        lastDirectionRef.current = dir;
        setMotion((prev) => ({
          transitionId: prev.transitionId + 1,
          direction: dir,
          inputSource: source,
        }));
      }
    },
    [controlled, onValueChange],
  );

  const motionCtx = useMemo<TabsMotionState>(
    () => ({
      transitionId: motion.transitionId,
      direction: motion.direction,
      orientation: resolvedOrientation,
      inputSource: motion.inputSource,
      lastDirectionRef,
    }),
    [motion.transitionId, motion.direction, motion.inputSource, resolvedOrientation],
  );

  const content =
    autoPlay && autoPlay > 0 ? (
      <AutoPlayTabs
        autoPlay={autoPlay}
        value={value}
        orientation={orientation}
        onValueChange={handleValueChange}
        {...props}
      />
    ) : (
      <BaseTabs.Root
        value={value}
        orientation={orientation}
        onValueChange={handleValueChange}
        {...props}
      />
    );

  return <TabsMotionContext.Provider value={motionCtx}>{content}</TabsMotionContext.Provider>;
}

// tab 条容器皮肤：underline=下划线条；solid=分段药丸轨道。relative 锚定内嵌 Indicator。
//
// 尺寸档（#269）：tab 条经常不是页面级导航，而是跟标题、搜索框同行的一个切换器 ——
// 那一行的既有高度是 28–32px，而 md 档带一颗计数 Tag 的 tab 是 36px、轨道 44px，塞不进去。
// 消费方压不回来：TabsList 是 inline-flex items-center，强写 h-7 只会让 36px 的 tab 居中溢出，
// 药丸上下各探出轨道 4px（实测），比高一点更难看。所以这一档只能由库给。
export const tabsListVariants = cva("relative inline-flex items-center", {
  variants: {
    variant: {
      underline: "border-b border-border",
      // bg-track 而非 bg-surface-hover：后者与药丸的 bg-surface 亮色下只差 3.3%、暗色下方向还是反的（#152）。
      solid:
        "rounded-[var(--hl-radius-control,var(--radius))] bg-track data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
      // 浮块档（#434）：无外层凹槽底（透明画布），选中项浮起纯白圆角块（bg-surface + 轻阴影），
      // 适配横向轻切换与竖排窄侧栏分类导航（如移动端 82px 分类栏）。
      pill: "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
      // 卡片档：每个 tab 是一张带描述的卡（图标 + 标题 + 一行说明），竖排时纵向堆叠。
      // 展示型 tab（营销页的产品线、功能介绍）用；选中卡自己铺主色浅底，不另画滑块。
      card: "gap-2 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
    },
    size: { sm: "gap-0.5", md: "gap-1" },
    shape: { rounded: "", pill: "" },
  },
  // solid 的轨道内边距跟着尺寸走；md 逐字保持改动前的 p-1。
  compoundVariants: [
    { variant: "solid", size: "sm", class: "p-0.5" },
    { variant: "solid", size: "md", class: "p-1" },
    { variant: "solid", shape: "pill", class: "rounded-full" },
    { variant: "pill", size: "sm", class: "gap-1" },
    { variant: "pill", size: "md", class: "gap-1.5" },
    { variant: "card", class: "gap-2" },
  ],
  defaultVariants: { variant: "underline", size: "md", shape: "rounded" },
});

/**
 * 尺寸由 TabsList 下发给 TabsTab：尺寸与皮肤变体同层（都在 TabsList 上）才一致，
 * 而 tab 是散件、逐个传必然漂。默认 md —— TabsTab 单独用（不套本库的 List）时行为不变。
 */
const TabsSizeContext = createContext<TabsSize>("md");

/**
 * 语义档同样由 TabsList 下发（走 TabsSizeContext 那条既有的路，不新造下发机制）。
 * 默认 brand：选中态带品牌色才读得出「这一页是当前页」，中性前景色与未选中的 muted 只差一档灰，
 * 在 solid 白药丸上尤其难认。最初为了「存量零像素变化」默认 neutral，后按产品口径改为 brand；
 * 要旧观感的调用点显式传 tone="neutral"。TabsTab 不套本库 List 单独用时也走这一档。
 */
const TabsToneContext = createContext<TabsTone>("brand");

/** 皮肤也下发：card 档的 tab 自己画卡皮，pill 档有独立圆角与竖排布局。 */
const TabsVariantContext = createContext<"underline" | "solid" | "pill" | "card">("underline");

/** 圆角轮廓档由 TabsList 下发给 TabsTab。 */
const TabsShapeContext = createContext<TabsShape>("rounded");

/** 选中指示模式由 TabsList 下发给 TabsTab。 */
const TabsIndicatorContext = createContext<TabsIndicator>("text");

/**
 * 选中文字色（皮肤无关，solid 与 underline 吃同一档 —— #316 要抹平的正是这两个皮肤对色的态度不一致）。
 *
 * `neutral` 那格刻意是**空串**：不追加任何类，让基类里原有的 `data-[active]:text-foreground`
 * 原样生效。于是 tone="neutral" 时 class 字符串与加 tone 之前逐字相同（不是"看起来一样"，是同一串），
 * 这是要旧观感的调用点的退路。
 *
 * 非 neutral 档靠 tailwind-merge 顶掉基类那条：`data-[active]:text-foreground` 与
 * `data-[active]:text-primary` 同组同变体，后者胜（#316 里实测过的行为）。
 */
const activeTextByTone: Record<TabsTone, string> = {
  neutral: "",
  brand: "data-[active]:text-primary",
  success: "data-[active]:text-success",
  warning: "data-[active]:text-warning",
  danger: "data-[active]:text-danger",
};

/** `indicator="dot"` 模式下前置 6px 指示圆点的底色（#434）。 */
const dotBgByTone: Record<TabsTone, string> = {
  neutral: "bg-foreground",
  brand: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

/**
 * 滑块的 tone 生效面**按皮肤分叉**，这不是漏做：
 * - underline 的下划线是"哪一段被选中"的主要色载体，必须跟 tone；
 * - solid / pill 的药丸底保持 `bg-surface`（白药丸 + 语义字或前置圆点）。语义色铺满药丸
 *   会把 tab 文字自身的语义盖掉，且那一档（浅语义底，对齐 Button 的 `soft`）是留给后续的，
 *   现在就把 tone 钉死成"连底一起染"会堵死那条路。
 *
 * `neutral` 与 `brand` 都是空串：基类写的就是 `bg-primary` —— brand 是 primary 的对外名字，
 * 而 neutral 按 #316 的拍板"逐字保持今天的渲染"，今天的下划线本来就写死品牌色。
 */
const underlineIndicatorByTone: Record<TabsTone, string> = {
  neutral: "",
  brand: "",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

// Indicator 静止几何：直接由 Base UI 测好的 CSS 变量落位（不给 width/height 加 CSS transition，
// 零布局重排），状态切换间的伸展、15% 高度压缩与落位全部交由 WAAPI FLIP 纯 transform 驱动。
const boxIndicatorStyle: CSSProperties = {
  width: "var(--active-tab-width)",
  height: "var(--active-tab-height)",
  left: "var(--active-tab-left)",
  top: "var(--active-tab-top)",
};

const indicatorByVariant: Record<
  "underline" | "solid" | "pill",
  { className: string; style: CSSProperties }
> = {
  underline: {
    className: "pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-primary",
    style: {
      width: "var(--active-tab-width)",
      left: "var(--active-tab-left)",
    },
  },
  solid: {
    className:
      "pointer-events-none absolute left-0 top-0 rounded-[calc(var(--hl-radius-control,var(--radius))-0.25rem)] bg-surface shadow-sm",
    style: boxIndicatorStyle,
  },
  pill: {
    className: "pointer-events-none absolute left-0 top-0 rounded-xl bg-surface shadow-sm",
    style: boxIndicatorStyle,
  },
};

function readOffsetRect(el: HTMLElement): PillRect | null {
  if (el.offsetWidth <= 0 || el.offsetHeight <= 0) return null;
  return {
    left: el.offsetLeft,
    top: el.offsetTop,
    width: el.offsetWidth,
    height: el.offsetHeight,
  };
}

export function TabsList({
  className,
  variant,
  size,
  tone,
  shape,
  indicator,
  children,
  ...props
}: TabsListProps) {
  const v = variant ?? "underline";
  const s = size ?? "md";
  const t = tone ?? "brand";
  const sh = shape ?? "rounded";
  const ind = indicator ?? "text";

  const motion = useContext(TabsMotionContext);
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const prevRectRef = useRef<PillRect | null>(null);
  const animRef = useRef<Animation | null>(null);
  const lastSeqRef = useRef<number>(motion.transitionId);

  // 仅在激活项真正切换（transitionId 推进）时播放胶囊 FLIP；首次挂载只记录基准矩形不播动画。
  useIsoLayoutEffect(() => {
    if (v === "card") return;
    const el = indicatorRef.current;
    if (!el) return;
    const toRect = readOffsetRect(el);
    if (!toRect) return;

    const seqChanged = motion.transitionId !== lastSeqRef.current;
    lastSeqRef.current = motion.transitionId;

    if (!seqChanged || !prevRectRef.current) {
      prevRectRef.current = toRect;
      return;
    }

    const fromRect = resolveVisualRect(el, prevRectRef.current, animRef.current);
    prevRectRef.current = toRect;

    // 受控外部变更缺少 activationDirection 时，由胶囊起止几何回填方向供 TabsPanel 同侧进入。
    if (motion.direction === 0) {
      const delta =
        motion.orientation === "vertical"
          ? toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2)
          : toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
      if (Math.abs(delta) >= 0.5) {
        motion.lastDirectionRef.current = delta > 0 ? 1 : -1;
      }
    }

    animRef.current = animatePillFlip(el, fromRect, toRect, {
      axis: motion.orientation,
      compressCrossAxis: v !== "underline",
      inputSource: motion.inputSource,
      prevAnimation: animRef.current,
    });
  }, [
    v,
    motion.transitionId,
    motion.direction,
    motion.orientation,
    motion.inputSource,
    motion.lastDirectionRef,
  ]);

  // 静态豁免：窗口缩放或断点变化仅静默同步基准矩形，不播放任何转场动画。
  useEffect(() => {
    if (v === "card" || typeof ResizeObserver === "undefined") return;
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(() => {
      const el = indicatorRef.current;
      if (!el) return;
      const rect = readOffsetRect(el);
      if (rect) prevRectRef.current = rect;
    });
    ro.observe(list);
    return () => {
      ro.disconnect();
      animRef.current?.cancel();
      animRef.current = null;
    };
  }, [v]);

  const indicatorClassName =
    v === "card"
      ? ""
      : v === "underline"
        ? cn(indicatorByVariant.underline.className, underlineIndicatorByTone[t])
        : sh === "pill"
          ? cn(indicatorByVariant[v].className, "rounded-full")
          : indicatorByVariant[v].className;

  return (
    <BaseTabs.List
      {...props}
      ref={listRef}
      className={cn(tabsListVariants({ variant: v, size: s, shape: sh }), className)}
    >
      {/* card 档没有滑块：选中卡自己铺底。 */}
      {v !== "card" && (
        <BaseTabs.Indicator
          ref={indicatorRef}
          className={indicatorClassName}
          style={indicatorByVariant[v].style}
        />
      )}
      <TabsVariantContext.Provider value={v}>
        <TabsSizeContext.Provider value={s}>
          <TabsToneContext.Provider value={t}>
            <TabsShapeContext.Provider value={sh}>
              <TabsIndicatorContext.Provider value={ind}>{children}</TabsIndicatorContext.Provider>
            </TabsShapeContext.Provider>
          </TabsToneContext.Provider>
        </TabsSizeContext.Provider>
      </TabsVariantContext.Provider>
    </BaseTabs.List>
  );
}

// Tab：皮肤无关。text-muted-foreground→data-[active]:text-foreground；relative z-10 让文字盖在 solid 药丸之上。
// 选中色可被 TabsList 的 tone 顶掉（见 activeTextByTone），未选中/hover 两态不受 tone 影响 ——
// tone 只回答"选中意味着什么"，静息层级是另一件事。
const tabsTabVariants = cva(
  cn(
    "relative z-10 cursor-pointer select-none rounded-[var(--hl-radius-control,var(--radius))] font-medium",
    "text-muted-foreground transition-colors hover:text-foreground data-[active]:text-foreground",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-[var(--hl-opacity-disabled,0.5)]",
  ),
  {
    variants: {
      // 纯文字实测：sm tab 24px / solid 轨道 28px；md 逐字保持改动前的 32 / 40。
      size: { sm: "px-2 py-1 text-xs", md: "px-3 py-1.5 text-sm" },
    },
    defaultVariants: { size: "md" },
  },
);

// card 档的 tab 皮：整张卡可点，选中铺主色浅底 + 浅边 + 轻投影，未选中透明边、悬停铺中性浅底。
// 文字色交给卡里的内容自己定（标题正文色、说明次要灰），tab 本身不染选中文字色。
const CARD_TAB =
  "relative flex w-full items-start gap-3.5 overflow-hidden rounded-xl border border-transparent p-4 text-left font-normal text-foreground hover:bg-surface-hover data-[active]:border-primary-border data-[active]:bg-primary-subtle data-[active]:text-foreground data-[active]:shadow-sm data-[active]:hover:bg-primary-subtle";

// pill 浮块档的 tab 布局：横向自适应、竖排撑满宽左对齐，配合无凹槽的 TabsList variant="pill"（#434）。
const PILL_TAB =
  "inline-flex items-center justify-center rounded-xl data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-[orientation=vertical]:py-2.5 data-[orientation=vertical]:text-left";

export function TabsTab({ className, children, value, ...props }: TabsTabProps) {
  const size = useContext(TabsSizeContext);
  const tone = useContext(TabsToneContext);
  const variant = useContext(TabsVariantContext);
  const shape = useContext(TabsShapeContext);
  const indicator = useContext(TabsIndicatorContext);
  const autoPlay = useContext(TabsAutoPlayContext);
  const elRef = useRef<HTMLElement | null>(null);
  const register = autoPlay?.register;

  useEffect(() => {
    if (!register || !elRef.current) return;
    return register(value, elRef.current);
  }, [register, value]);

  const selected = autoPlay != null && Object.is(autoPlay.current, value);
  const isDot = indicator === "dot" && variant !== "card";
  // tone 类排在 className 之前：消费方的 className 仍然是最后一道，能继续盖住库给的选中色。
  return (
    <BaseTabs.Tab
      {...props}
      value={value}
      ref={elRef}
      className={cn(
        tabsTabVariants({ size }),
        variant === "card"
          ? CARD_TAB
          : cn(
              variant === "pill" && PILL_TAB,
              shape === "pill" && (size === "sm" ? "rounded-full px-3" : "rounded-full px-3.5"),
              isDot
                ? "group inline-flex items-center justify-center gap-1.5 font-normal data-[active]:font-semibold data-[active]:text-foreground"
                : activeTextByTone[tone],
            ),
        className,
      )}
    >
      {isDot && (
        <span
          aria-hidden
          data-slot="tabs-dot"
          className={cn(
            "hidden size-1.5 shrink-0 rounded-full group-data-[active]:inline-block",
            dotBgByTone[tone],
          )}
        />
      )}
      {children}
      {/* key 换档时重挂载：新选中的那一档从 0 重新走。 */}
      {selected && <AutoPlayProgress key={String(value)} ctx={autoPlay} />}
    </BaseTabs.Tab>
  );
}

export function TabsPanel({
  focusable = false,
  tabIndex,
  className,
  ...props
}: TabsPanelProps) {
  const motion = useContext(TabsMotionContext);
  const panelRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<Animation | null>(null);
  const lastPlayedSeqRef = useRef<number>(0);

  useIsoLayoutEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    // Base UI 切换时会先给旧面板打上 inert / data-ending-style，等下一帧 useOpenChangeComplete
    // 检查完 getAnimations() 再卸载或设 hidden。若只判 el.hidden，会对关闭中的旧面板也启动
    // 入场动画，或残留上一次未播完的入场动画，让 Base UI 等完整个动画时长才卸载，导致新旧两个面板同时出现。
    const isInactive =
      el.hidden ||
      el.hasAttribute("inert") ||
      (el as HTMLElement & { inert?: boolean }).inert === true;
    if (isInactive) {
      animRef.current?.cancel();
      animRef.current = null;
      return;
    }
    if (motion.transitionId === 0 || motion.transitionId === lastPlayedSeqRef.current) return;
    lastPlayedSeqRef.current = motion.transitionId;
    const dir = motion.direction || motion.lastDirectionRef.current;
    if (dir === 0) return;
    animRef.current = animatePanelEnter(el, dir, {
      orientation: motion.orientation,
      inputSource: motion.inputSource,
      prevAnimation: animRef.current,
    });
  }, [
    motion.transitionId,
    motion.direction,
    motion.orientation,
    motion.inputSource,
    motion.lastDirectionRef,
  ]);

  useEffect(
    () => () => {
      animRef.current?.cancel();
      animRef.current = null;
    },
    [],
  );

  const resolvedTabIndex = tabIndex ?? (focusable ? 0 : -1);

  return (
    <BaseTabs.Panel
      {...props}
      tabIndex={resolvedTabIndex}
      ref={panelRef}
      className={cn(
        "mt-3 rounded-[var(--radius)] text-sm text-foreground outline-none [&[inert]]:hidden!",
        focusable &&
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        className,
      )}
    />
  );
}
