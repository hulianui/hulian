import type {
  HTMLAttributeReferrerPolicy,
  HTMLAttributes,
  MutableRefObject,
  ReactNode,
} from "react";
import type { DeviceKind, DeviceOrientation, DeviceStatusBarTone } from "../lib/device-metrics";

/**
 * 内置设备档位。自由尺寸直接传 `{ width, height }`。
 * `desktop` 是无外框档；其余与 mockups 分类的外框件一一对应（真源 lib/device-metrics）。
 */
export type PreviewSandboxDevice = "desktop" | DeviceKind;

/** 预览视口的 CSS 像素尺寸——这就是预览内容里 `window.innerWidth` / 媒体查询看到的值。 */
export interface PreviewSandboxViewport {
  width: number;
  height: number;
}

export type PreviewSandboxDeviceProp = PreviewSandboxDevice | PreviewSandboxViewport;

/** 有设备外框可用的档位 = 真源里登记的全部机型。 */
export type PreviewSandboxFrameKind = DeviceKind;

/** 桌面视口（`device="desktop"` 或自由尺寸）可选套用的桌面外壳（#436）。 */
export type PreviewSandboxDesktopFrame = "safari" | "chrome" | "window" | "none";

/** 命令式控制句柄（#435）：通过 `apiRef` 暴露给外层工具栏。 */
export interface PreviewSandboxApi {
  /** 重新载入当前预览：`code` 模式递增 nonce 重载 srcDoc，`src` 模式重载 iframe，`children` 模式重置错误边界。 */
  reload: () => void;
}

export type PreviewSandboxErrorSource = "iframe" | "react";

export type PreviewSandboxErrorKind = "error" | "unhandledrejection";

/**
 * 两种模式统一的错误形状。
 *
 * iframe 模式的错误来自另一个 realm（甚至是不透明源），拿不到真正的 Error 实例，
 * 只能拿到被 postMessage 结构化克隆过的字段；同文档模式则能拿到原始 Error。
 * 与其让消费方按模式写两套分支，不如统一成一个形状，用 `source` 区分来源、
 * `error` 只在拿得到时才非 null。
 */
export interface PreviewSandboxError {
  /** 错误来自 iframe 内的脚本，还是同文档模式下 React 子树的渲染。 */
  source: PreviewSandboxErrorSource;
  /** 同步抛出，还是未处理的 Promise 拒绝。 */
  kind: PreviewSandboxErrorKind;
  /** 可直接展示的错误信息（永不为空串）。 */
  message: string;
  /** 调用栈；拿不到为 null。 */
  stack: string | null;
  /** 出错脚本地址（仅 iframe 模式的同步错误可能有）。 */
  filename: string | null;
  /** 出错行号；拿不到为 null。 */
  lineno: number | null;
  /** 出错列号；拿不到为 null。 */
  colno: number | null;
  /** React 组件栈（仅同文档模式）。 */
  componentStack: string | null;
  /** 原始 Error 实例；iframe 模式跨 realm 拿不到，恒为 null。 */
  error: Error | null;
}

export interface PreviewSandboxProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children" | "onError"> {
  /**
   * iframe 模式的内容：**一份可以直接送进 iframe 的完整 HTML 文档串**（写进 `srcDoc`）。
   * 本组件不打包、不转译、不装 npm 包——传一段 JSX / TSX 进来不会被编译，只会当纯文本渲染。
   */
  code?: string;
  /**
   * 外部或本地托管 URL 模式（`<iframe src={src} />`，#435）：
   * 适合多文件静态原型包（含相对路径脚本/图片、多页跳转或 SPA 路由）及在线演示链接。
   * 与 `code` / `children` 互斥，优先级为 `code` > `src` > `children`。
   */
  src?: string;
  /** 同文档模式的内容：直接渲染的 React 子树（不进 iframe，走真正的错误边界）。`code` 或 `src` 存在时忽略。 */
  children?: ReactNode;
  /** 预览视口。内置档位或自由 `{ width, height }`。@default "desktop" */
  device?: PreviewSandboxDeviceProp;
  /**
   * 设备横竖屏方向（#437）：对 `iphone` / `android` / `tablet` 生效。
   * `"landscape"` 时自动交换视口宽高并透传给对应设备外壳组件。
   * @default "portrait"
   */
  orientation?: DeviceOrientation;
  /** 是否套设备外框（移动端/平板套对应机型外框；桌面视口配合 `desktopFrame` 套桌面外壳）。@default false */
  showDeviceFrame?: boolean;
  /**
   * 手机外框（`device="iphone" | "android"` 且 `showDeviceFrame={true}`）是否在顶部渲染系统状态栏
   * （时间 / 信号 / Wi-Fi / 电量），并同步从预览视口高度中扣除状态栏安全区，避免灵动岛/打孔遮挡原型顶栏（#447）。
   * @default false
   */
  statusBar?: boolean;
  /** 手机系统状态栏时间文案（透传给 `IPhone` / `Android`，#447）。@default "9:41" */
  statusBarTime?: string;
  /** 手机系统状态栏与 Home Indicator 配色主题（`"auto"` 随宿主主题，`"light"` / `"dark"` 强制浅/深色系统栏，#447）。@default "auto" */
  statusBarTone?: DeviceStatusBarTone;
  /**
   * 手机外框（`device="iphone" | "android"` 且 `showDeviceFrame={true}`）是否在底部渲染 Home Indicator 安全区条，
   * 并同步从预览视口高度中扣除指示条高度（#447）。
   * @default false
   */
  homeIndicator?: boolean;
  /**
   * 桌面视口（`device="desktop"` 或自由尺寸）在 `showDeviceFrame={true}` 时套用的桌面外壳（#436）。
   * 默认 `"none"` 保持向后兼容；可选 `"safari"` / `"chrome"` / `"window"`，统一参与 `frameScale` 自适应缩放。
   * @default "none"
   */
  desktopFrame?: PreviewSandboxDesktopFrame;
  /** 桌面外壳（`safari` / `chrome`）地址栏 URL；`src` 模式下未显式传入时默认回退为 `src`。 */
  frameUrl?: string;
  /** 桌面外壳标题：`window` 模式传给 `WindowFrame.title`，`chrome` 模式传给标签页标题（字符串）。 */
  frameTitle?: ReactNode;
  /** 桌面外壳顶栏右侧附加槽（`safari` / `chrome` 对应 `headerExtra`，`window` 对应 `toolbar`）。 */
  frameHeaderExtra?: ReactNode;
  /**
   * 设备外框机身宽度 px（桌面外壳模式下决定内容区宽度）；
   * 移动端/平板/手表外框不传时默认取 1:1 逻辑屏宽 + 双侧边框（如 iphone 410 / android 428 / tablet 862），
   * 容器装不下时由 `frameScale` 自动等比缩小（#441）。
   */
  frameWidth?: number;
  /**
   * 无设备外框模式下（`showDeviceFrame={false}` 或未命中外框）抬高视口本体：
   * 为缩放后的视口矩形自身添加圆角、描边、表面底色与悬浮阴影，避免白底原型与画布融成一片（#439）。
   * 套用设备外框或桌面外壳时自动静默，避免双重边框与阴影。
   * @default false
   */
  elevated?: boolean;
  /** 内部视口舞台容器（缩放后的 `viewport.width × viewport.height` 矩形）的自定义类名（#439）。 */
  stageClassName?: string;
  /**
   * 缩放模式：`"fit"` 等比缩到装得下（**不放大**），或直接给定倍数。
   * 开启 `showDeviceFrame` 且命中设备/桌面外框时，数值缩放作用于整机外框（`frameScale`），
   * 内屏 `contentScale` 恒按 `"fit"` 严丝合缝铺满屏幕不留边（#441）。
   * @default "fit"
   */
  scale?: "fit" | number;
  /** iframe 的 `sandbox` 属性。@default "allow-scripts" */
  sandbox?: string;
  /** iframe 的 Permissions Policy `allow` 属性（如 `"clipboard-write; fullscreen"`，#435）。 */
  allow?: string;
  /** iframe 的 `referrerPolicy` 属性。@default "no-referrer" */
  referrerPolicy?: HTMLAttributeReferrerPolicy;
  /** 是否往 `code` 里注入错误转发引导脚本。关掉则 iframe 内的运行时错误收不到（仅 `code` 模式生效）。@default true */
  instrument?: boolean;
  /** 命令式控制句柄（提供 `reload()` 方法，#435）。 */
  apiRef?: MutableRefObject<PreviewSandboxApi | null>;
  /** iframe 的无障碍名称。@default "预览沙箱" */
  title?: string;
  /** 错误态标题。@default "预览渲染失败" */
  errorTitle?: string;
  /** 重试按钮文案。@default "重试" */
  retryLabel?: string;
  /** 自定义错误态渲染；给了就完全接管（含重试入口）。 */
  renderError?: (error: PreviewSandboxError, retry: () => void) => ReactNode;
  /** 预览内出错（iframe 运行时错误 / React 错误边界捕获）。 */
  onError?: (error: PreviewSandboxError) => void;
  /** 预览就绪：iframe 模式为 `load` 之后，同文档模式为挂载之后。每次重载都会再触发一次。 */
  onReady?: () => void;
  /** 加载态变化。同文档模式恒为 false。 */
  onLoadingChange?: (loading: boolean) => void;
}
