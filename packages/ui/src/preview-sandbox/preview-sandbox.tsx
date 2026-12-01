"use client";
import {
  Component,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Alert } from "../alert";
import { Android } from "../android";
import { Button } from "../button";
import { Chrome } from "../chrome";
import { IPhone } from "../iphone";
import { Safari } from "../safari";
import { Tablet } from "../tablet";
import { Watch } from "../watch";
import { WindowFrame } from "../window-frame";
import { cn } from "../lib/cn";
import type { DeviceOrientation, DeviceStatusBarTone } from "../lib/device-metrics";
import { warnOnce } from "../lib/warn-once";
import { useComponentLocale } from "../config/locale-context";
import {
  buildSrcDoc,
  DEFAULT_ERROR_FALLBACKS,
  normalizeIframeMessage,
  normalizeReactError,
  PREVIEW_SANDBOX_DEFAULT_SANDBOX,
  type PreviewSandboxErrorFallbacks,
} from "./preview-sandbox-bridge";
import {
  computePreviewScale,
  resolveDefaultFrameWidth,
  resolveFrameKind,
  resolveViewport,
} from "./preview-sandbox-geometry";
import type {
  PreviewSandboxApi,
  PreviewSandboxError,
  PreviewSandboxFrameKind,
  PreviewSandboxProps,
} from "./preview-sandbox.types";

// 预览沙箱 = 「外壳」，不是代码执行引擎。
//
// 边界（写在最前面，因为这是本组件最容易被误解的地方）：它**不打包、不转译、不装 npm 包**。
// v0 / Bolt.new 那类能力靠的是 esbuild-wasm / WebContainers，与本库「零依赖源码分发」的约束
// 直接冲突，而且真正的编译本就该由消费方的构建链做。所以 `code` 的语义被明确钉死为
// 「一份已经可以直接送进 iframe 的 HTML 文档串」，绝不是「一段待编译的 JSX」。
//
// 组件负责的是把这几件事一次做对：隔离渲染容器 + 设备视口 + 缩放适配 + 错误捕获 + 就绪/重载生命周期。
// 两种模式共用同一副外壳：
//   · iframe 模式（传 code）——真隔离，错误靠注入脚本 postMessage 回传；
//   · 同文档模式（传 children）——不隔离，但能拿到真正的 React 错误边界与原始 Error。
// 两边的错误对象**形状统一**（PreviewSandboxError），消费方不必按模式写两套分支。

/** 明确放弃隔离的 sandbox 取值：只有需要读 iframe 内部 DOM（如接 ElementSelectionOverlay）时才用。 */
export const PREVIEW_SANDBOX_SAME_ORIGIN_SANDBOX = "allow-scripts allow-same-origin";

interface BoundaryProps {
  onCatch: (error: PreviewSandboxError) => void;
  /** 抛出物没有可读 message 时的兜底文案，跟着 locale 走（见 preview-sandbox-bridge）。 */
  fallbacks: PreviewSandboxErrorFallbacks;
  children: ReactNode;
}

/**
 * 同文档模式的错误边界。
 *
 * 必须是 class 组件：React 至今没有 hooks 版的 componentDidCatch，
 * 「用 try/catch 包一下」在渲染阶段的异步提交里根本拦不住。
 * 失败后渲染 null，错误 UI 由外层统一画（两种模式共用同一套错误态）。
 */
class PreviewErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    this.props.onCatch(normalizeReactError(error, info, this.props.fallbacks));
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * 设备档位 → 既有外框组件。四者的 props 形状一致（width + children），直接复用不再造壳。
 * 键集由 PreviewSandboxFrameKind 约束，而它来自设备真源 —— 真源里加一个机型，
 * 这里漏接就是编译错误，不会再出现「清单里有、这里没有」的静默不同步（#139）。
 */
const FRAMES: Record<
  PreviewSandboxFrameKind,
  ComponentType<{
    width?: number;
    orientation?: DeviceOrientation;
    statusBar?: boolean;
    statusBarTime?: string;
    statusBarTone?: DeviceStatusBarTone;
    homeIndicator?: boolean;
    children: ReactNode;
  }>
> = {
  iphone: IPhone,
  android: Android,
  tablet: Tablet,
  watch: Watch,
};

export function PreviewSandbox({
  code,
  src,
  children,
  device = "desktop",
  orientation = "portrait",
  showDeviceFrame = false,
  statusBar = false,
  statusBarTime,
  statusBarTone,
  homeIndicator = false,
  desktopFrame = "none",
  frameUrl,
  frameTitle,
  frameHeaderExtra,
  frameWidth,
  elevated = false,
  stageClassName,
  scale = "fit",
  sandbox = PREVIEW_SANDBOX_DEFAULT_SANDBOX,
  allow,
  referrerPolicy = "no-referrer",
  instrument = true,
  apiRef,
  title: titleProp,
  errorTitle: errorTitleProp,
  retryLabel: retryLabelProp,
  renderError,
  onError,
  onReady,
  onLoadingChange,
  className,
  ...props
}: PreviewSandboxProps) {
  // 优先级：title / errorTitle / retryLabel prop > ConfigProvider 的 locale > 内置中文兜底。
  const labels = useComponentLocale().previewSandbox ?? {
    title: "预览沙箱",
    errorTitle: "预览渲染失败",
    retry: "重试",
    ...DEFAULT_ERROR_FALLBACKS,
  };
  const title = titleProp ?? labels.title;
  const errorTitle = errorTitleProp ?? labels.errorTitle;
  const retryLabel = retryLabelProp ?? labels.retry;
  // 归一化是纯函数，兜底文案由这里喂进去 —— 否则换英文 locale 后标题是英文、正文仍是中文。
  const errorFallbacks = useMemo(
    () => ({
      iframeError: labels.iframeError,
      iframeRejection: labels.iframeRejection,
      reactError: labels.reactError,
      reactEmpty: labels.reactEmpty,
    }),
    [labels.iframeError, labels.iframeRejection, labels.reactError, labels.reactEmpty],
  );

  const hasCode = typeof code === "string";
  const hasSrc = typeof src === "string" && src.length > 0;
  const mode: "code" | "src" | "children" = hasCode ? "code" : hasSrc ? "src" : "children";
  const isIframe = mode !== "children";
  const frameKind = resolveFrameKind(device);
  const mobileFramed = showDeviceFrame && frameKind !== null;
  const desktopFramed = showDeviceFrame && frameKind === null && desktopFrame !== "none";
  const framed = mobileFramed || desktopFramed;
  const phoneChromeActive =
    mobileFramed && (frameKind === "iphone" || frameKind === "android");
  const viewport = resolveViewport(
    device,
    orientation,
    phoneChromeActive ? { statusBar, homeIndicator } : undefined,
  );

  if (hasCode && hasSrc) {
    warnOnce(
      "preview-sandbox/code-and-src",
      "[PreviewSandbox] 同时传了 code 与 src：code（srcDoc）模式优先，src 被忽略。两种模式请二选一。",
    );
  }
  if (hasCode && children != null) {
    warnOnce(
      "preview-sandbox/code-and-children",
      "[PreviewSandbox] 同时传了 code 与 children：iframe 模式优先，children 被忽略。两种模式请二选一。",
    );
  }
  if (!hasCode && hasSrc && children != null) {
    warnOnce(
      "preview-sandbox/src-and-children",
      "[PreviewSandbox] 同时传了 src 与 children：iframe 模式优先，children 被忽略。两种模式请二选一。",
    );
  }
  if (showDeviceFrame && !framed) {
    warnOnce(
      "preview-sandbox/frame-unavailable",
      "[PreviewSandbox] showDeviceFrame 对 desktop 与自由尺寸默认无外框；如需浏览器/窗口外壳请配合 desktopFrame=\"safari\" | \"chrome\" | \"window\"。",
    );
  }

  const rootRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [contentScale, setContentScale] = useState(1);
  const [frameScale, setFrameScale] = useState(1);
  const [error, setError] = useState<PreviewSandboxError | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [loading, setLoading] = useState(isIframe);

  // 回调走 ref：消费方经常传内联箭头函数，直接进依赖数组会让监听/测量每次渲染都重挂。
  const onErrorRef = useRef(onError);
  const onReadyRef = useRef(onReady);
  const onLoadingChangeRef = useRef(onLoadingChange);
  useEffect(() => {
    onErrorRef.current = onError;
    onReadyRef.current = onReady;
    onLoadingChangeRef.current = onLoadingChange;
  });

  // 每个组件实例一个 id：回传消息按它认领，页面上挂多个沙箱不会串台。
  const frameId = useId();

  const srcDoc = useMemo(
    () => (mode === "code" ? buildSrcDoc(code as string, { frameId, instrument, reloadNonce }) : ""),
    [mode, code, frameId, instrument, reloadNonce],
  );

  // 尺寸测量。一律读 offsetWidth / offsetHeight 而不是 getBoundingClientRect：
  // 后者返回的是**变换后**的视觉尺寸，而这里量的元素自己就套着 scale，
  // 用它会形成「越量越小」的反馈环，最终缩成一个点。
  useEffect(() => {
    const measure = () => {
      const screen = screenRef.current;
      if (screen) {
        setContentScale(
          computePreviewScale({
            outerW: screen.offsetWidth,
            outerH: screen.offsetHeight,
            viewportW: viewport.width,
            viewportH: viewport.height,
            // 套用外框时内屏恒按 "fit" 严丝合缝铺满，数值型 scale 交给整机 frameScale（#441）。
            scale: framed ? "fit" : scale,
          }),
        );
      }
      const root = rootRef.current;
      const frame = frameRef.current;
      // 外框模式再补一层：机身是固定尺寸的，fit 模式下容器装不下时整机等比缩小；
      // 传入数值型 scale 时直接缩放整机（壳 + 屏同步缩放，不在屏内缩水留白，#441）。
      setFrameScale(
        root && frame
          ? computePreviewScale({
              outerW: root.offsetWidth,
              outerH: root.offsetHeight,
              viewportW: frame.offsetWidth,
              viewportH: frame.offsetHeight,
              scale,
            })
          : 1,
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    for (const el of [rootRef.current, screenRef.current, frameRef.current]) {
      if (el) ro.observe(el);
    }
    return () => ro.disconnect();
  }, [
    viewport.width,
    viewport.height,
    scale,
    framed,
    desktopFrame,
    orientation,
    frameWidth,
    statusBar,
    homeIndicator,
  ]);

  // iframe 内容变了（改 code / 改 src / 点重试）→ 回到加载中。设备与方向切换不在依赖里，不重载。
  useEffect(() => {
    if (mode === "code") setLoading(true);
  }, [mode, srcDoc]);

  useEffect(() => {
    if (mode === "src") setLoading(true);
  }, [mode, src, reloadNonce]);

  useEffect(() => {
    if (mode === "children") setLoading(false);
  }, [mode]);

  useEffect(() => {
    onLoadingChangeRef.current?.(loading);
  }, [loading]);

  // 同文档模式没有 load 事件，挂载即就绪；重试后重新触发一次，与 iframe 模式对齐。
  useEffect(() => {
    if (mode === "children") onReadyRef.current?.();
  }, [mode, reloadNonce]);

  // 错误回传监听（仅 code 模式注入了引导脚本）。校验两道：消息里的实例 id + 来源窗口就是自家 iframe。
  // 不校验 event.origin —— 不透明源的 iframe 发出的 origin 恒为 "null"，拿它当条件等于永远不通过。
  useEffect(() => {
    if (mode !== "code" || !instrument || typeof window === "undefined") return;
    const onMessage = (event: MessageEvent) => {
      const frame = iframeRef.current;
      if (frame && event.source && event.source !== frame.contentWindow) return;
      const next = normalizeIframeMessage(event.data, frameId, errorFallbacks);
      if (!next) return;
      setError(next);
      setLoading(false);
      onErrorRef.current?.(next);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [mode, instrument, frameId, errorFallbacks]);

  const handleLoad = useCallback(() => {
    setLoading(false);
    onReadyRef.current?.();
  }, []);

  const handleReactError = useCallback((next: PreviewSandboxError) => {
    setError(next);
    setLoading(false);
    onErrorRef.current?.(next);
  }, []);

  const retry = useCallback(() => {
    setError(null);
    // code 模式：nonce 进 srcDoc → 同一个 iframe 节点重新载入文档。
    // src 模式：nonce 作 key → 跨域/带 hash 的外链也能可靠重载并走完 onLoad → onReady。
    // children 模式：nonce 作错误边界 key → 边界与子树一起重建（不重建的话 failed 状态会粘住）。
    setReloadNonce((n) => n + 1);
  }, []);

  // 暴露命令式 apiRef 句柄（#435）
  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      reload: retry,
    } satisfies PreviewSandboxApi;
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, retry]);

  const stage = (
    <div
      data-slot="preview-sandbox-stage"
      className={cn(
        "absolute left-1/2 top-1/2 origin-center",
        !framed && elevated && "overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl",
        stageClassName,
      )}
      style={{
        width: viewport.width,
        height: viewport.height,
        transform: `translate(-50%, -50%) scale(${contentScale})`,
      }}
    >
      {mode === "code" ? (
        <iframe
          ref={iframeRef}
          title={title}
          srcDoc={srcDoc}
          sandbox={sandbox}
          allow={allow}
          referrerPolicy={referrerPolicy}
          onLoad={handleLoad}
          data-frame-id={frameId}
          className="block h-full w-full border-0"
        />
      ) : mode === "src" ? (
        <iframe
          key={`src-${reloadNonce}`}
          ref={iframeRef}
          title={title}
          src={src}
          sandbox={sandbox}
          allow={allow}
          referrerPolicy={referrerPolicy}
          onLoad={handleLoad}
          data-frame-id={frameId}
          className="block h-full w-full border-0"
        />
      ) : (
        <PreviewErrorBoundary key={reloadNonce} onCatch={handleReactError} fallbacks={errorFallbacks}>
          {children}
        </PreviewErrorBoundary>
      )}
    </div>
  );

  const screen = (
    <div
      ref={screenRef}
      className={cn("relative h-full w-full", framed || !elevated ? "overflow-hidden" : "overflow-visible")}
    >
      {stage}
    </div>
  );

  const Frame = frameKind ? FRAMES[frameKind] : null;
  const resolvedMobileFrameWidth =
    frameKind ? (frameWidth ?? resolveDefaultFrameWidth(frameKind, orientation)) : undefined;
  const resolvedDesktopUrl = frameUrl ?? (mode === "src" ? src : undefined);
  const desktopScreenW = frameWidth ?? viewport.width;
  const desktopScreenH =
    frameWidth != null
      ? Math.max(1, Math.round(frameWidth * (viewport.height / viewport.width)))
      : viewport.height;

  const desktopShell = desktopFramed ? (
    desktopFrame === "safari" ? (
      <Safari url={resolvedDesktopUrl} headerExtra={frameHeaderExtra}>
        <div style={{ width: desktopScreenW, height: desktopScreenH }}>{screen}</div>
      </Safari>
    ) : desktopFrame === "chrome" ? (
      <Chrome
        url={resolvedDesktopUrl}
        title={typeof frameTitle === "string" ? frameTitle : undefined}
        headerExtra={frameHeaderExtra}
      >
        <div style={{ width: desktopScreenW, height: desktopScreenH }}>{screen}</div>
      </Chrome>
    ) : (
      <WindowFrame title={frameTitle} toolbar={frameHeaderExtra}>
        <div style={{ width: desktopScreenW, height: desktopScreenH }}>{screen}</div>
      </WindowFrame>
    )
  ) : null;

  return (
    <div
      {...props}
      ref={rootRef}
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-bg",
        className,
      )}
    >
      {mobileFramed && Frame ? (
        <div
          ref={frameRef}
          className="shrink-0 origin-center"
          style={{ transform: `scale(${frameScale})` }}
        >
          <Frame
            width={resolvedMobileFrameWidth}
            {...(frameKind !== "watch" ? { orientation } : undefined)}
            {...(phoneChromeActive
              ? { statusBar, statusBarTime, statusBarTone, homeIndicator }
              : undefined)}
          >
            {screen}
          </Frame>
        </div>
      ) : desktopShell ? (
        <div
          ref={frameRef}
          data-desktop-frame={desktopFrame}
          className="shrink-0 origin-center"
          style={{ transform: `scale(${frameScale})` }}
        >
          {desktopShell}
        </div>
      ) : (
        screen
      )}

      {error ? (
        renderError ? (
          renderError(error, retry)
        ) : (
          // 错误态盖在预览上而不是替换它：半透明底下还能看见上一次渲染结果，
          // 「改了什么导致崩的」比「一片空白」好排查得多。
          // 外层不再挂 role="alert"：Alert 在 danger 语气下自己就是 alert，
          // 两层同角色会让屏幕阅读器读两遍，也让 getByRole("alert") 拿到两个节点。
          <div className="absolute inset-0 z-10 flex items-center justify-center overflow-auto bg-bg/85 p-4">
            <Alert
              tone="danger"
              title={errorTitle}
              className="max-w-md"
              action={
                <Button size="sm" variant="outline" tone="danger" onClick={retry}>
                  {retryLabel}
                </Button>
              }
            >
              <p className="break-words text-sm text-muted-foreground">{error.message}</p>
              {error.filename ? (
                <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                  {error.filename}
                  {error.lineno === null ? "" : `:${error.lineno}`}
                </p>
              ) : null}
            </Alert>
          </div>
        )
      ) : null}
    </div>
  );
}
