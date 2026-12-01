import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render } from "@testing-library/react";
import { PreviewSandbox } from "./preview-sandbox";
import { PREVIEW_SANDBOX_MESSAGE_KEY } from "./preview-sandbox-bridge";
import type { PreviewSandboxApi } from "./preview-sandbox.types";

const HTML = "<html><head></head><body><h1>hello</h1></body></html>";

/**
 * 冲掉一拍异步：
 * - jsdom 会在渲染之后自己触发 iframe 的 load（这是真实行为，用它比 fireEvent.load 更可信）；
 * - 错误态里的 Button 会异步加载 motion 特性包，落在测试体外会撞「window is not defined」。
 */
async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

function frameOf(container: HTMLElement): HTMLIFrameElement {
  const el = container.querySelector("iframe");
  if (!el) throw new Error("没有渲染 iframe");
  return el;
}

/** 模拟预览内脚本回传的错误消息（jsdom 不会真的执行 srcDoc 里的脚本）。 */
function postFromFrame(frame: HTMLIFrameElement, payload: Record<string, unknown>) {
  const data = { ...payload, [PREVIEW_SANDBOX_MESSAGE_KEY]: frame.getAttribute("data-frame-id") };
  act(() => {
    window.dispatchEvent(new MessageEvent("message", { data }));
  });
}

afterEach(async () => {
  await settle();
  vi.restoreAllMocks();
});

describe("PreviewSandbox · iframe 模式", () => {
  it("code 直接进 srcdoc，默认 sandbox 只给 allow-scripts", async () => {
    const { container } = render(<PreviewSandbox code={HTML} />);
    await settle();
    const frame = frameOf(container);
    expect(frame.getAttribute("srcdoc")).toContain("<h1>hello</h1>");
    expect(frame.getAttribute("sandbox")).toBe("allow-scripts");
    expect(frame.getAttribute("title")).toBe("预览沙箱");
  });

  it("默认注入错误转发脚本；instrument=false 则原样传，一个字符不加", async () => {
    const { container } = render(<PreviewSandbox code={HTML} />);
    const bare = render(<PreviewSandbox code={HTML} instrument={false} />);
    await settle();
    expect(frameOf(container).getAttribute("srcdoc")).toContain("addEventListener('error'");
    expect(frameOf(bare.container).getAttribute("srcdoc")).toBe(HTML);
  });

  it("sandbox 可覆盖（放开隔离是显式选择）", async () => {
    const { container } = render(
      <PreviewSandbox code={HTML} sandbox="allow-scripts allow-same-origin" />,
    );
    await settle();
    expect(frameOf(container).getAttribute("sandbox")).toBe("allow-scripts allow-same-origin");
  });

  it("切设备不重挂 iframe，也不重载文档（预览内状态不丢、不白闪）", async () => {
    const { container, rerender } = render(<PreviewSandbox code={HTML} device="desktop" />);
    await settle();
    const before = frameOf(container);
    const srcBefore = before.getAttribute("srcdoc");

    rerender(<PreviewSandbox code={HTML} device="iphone" />);
    const afterPhone = frameOf(container);
    rerender(<PreviewSandbox code={HTML} device={{ width: 600, height: 900 }} />);
    const afterCustom = frameOf(container);

    expect(afterPhone).toBe(before);
    expect(afterCustom).toBe(before);
    expect(afterCustom.getAttribute("srcdoc")).toBe(srcBefore);
  });

  it("换 code 只改 srcdoc，iframe 节点仍是同一个（热更新而非重建）", async () => {
    const { container, rerender } = render(<PreviewSandbox code={HTML} />);
    await settle();
    const before = frameOf(container);
    rerender(<PreviewSandbox code="<p>next</p>" />);
    expect(frameOf(container)).toBe(before);
    expect(frameOf(container).getAttribute("srcdoc")).toContain("<p>next</p>");
  });

  it("载入完成 → onReady + 加载态收回 false", async () => {
    const onReady = vi.fn();
    const onLoadingChange = vi.fn();
    render(<PreviewSandbox code={HTML} onReady={onReady} onLoadingChange={onLoadingChange} />);
    expect(onLoadingChange).toHaveBeenCalledWith(true);
    expect(onReady).not.toHaveBeenCalled();

    await settle();
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(onLoadingChange).toHaveBeenLastCalledWith(false);
  });

  it("预览内错误经消息回传 → onError（source=iframe）+ 错误态可见", async () => {
    const onError = vi.fn();
    const { container, getByRole, getByText } = render(
      <PreviewSandbox code={HTML} onError={onError} />,
    );
    await settle();
    postFromFrame(frameOf(container), { kind: "error", message: "boom", filename: "about:srcdoc" });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0]![0]).toMatchObject({
      source: "iframe",
      kind: "error",
      message: "boom",
      error: null,
    });
    expect(getByRole("alert")).toBeTruthy();
    expect(getByText("boom")).toBeTruthy();
  });

  it("别的窗口发来的同形状消息不算数（不认 origin，只认来源窗口）", async () => {
    const onError = vi.fn();
    const { container } = render(<PreviewSandbox code={HTML} onError={onError} />);
    await settle();
    const frame = frameOf(container);
    const data = {
      [PREVIEW_SANDBOX_MESSAGE_KEY]: frame.getAttribute("data-frame-id"),
      kind: "error",
      message: "boom",
    };
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", { data, source: {} as unknown as MessageEventSource }),
      );
    });
    expect(onError).not.toHaveBeenCalled();
  });

  it("重试：重载文档（srcdoc 变化）但不换 iframe 节点，错误态消失", async () => {
    const { container, getByRole, queryByRole } = render(<PreviewSandbox code={HTML} />);
    await settle();
    const frame = frameOf(container);
    const srcBefore = frame.getAttribute("srcdoc");
    postFromFrame(frame, { kind: "error", message: "boom" });
    expect(queryByRole("alert")).toBeTruthy();

    fireEvent.click(getByRole("button", { name: "重试" }));

    expect(queryByRole("alert")).toBeNull();
    expect(frameOf(container)).toBe(frame);
    expect(frame.getAttribute("srcdoc")).not.toBe(srcBefore);
  });

  it("renderError 完全接管错误态", async () => {
    const { container, getByText, queryByRole } = render(
      <PreviewSandbox code={HTML} renderError={(e) => <span>自定义：{e.message}</span>} />,
    );
    await settle();
    postFromFrame(frameOf(container), { kind: "error", message: "boom" });
    expect(getByText("自定义：boom")).toBeTruthy();
    expect(queryByRole("alert")).toBeNull();
  });

  it("instrument=false 时不监听消息（明确关掉就不该悄悄还在收）", async () => {
    const onError = vi.fn();
    const { container } = render(
      <PreviewSandbox code={HTML} instrument={false} onError={onError} />,
    );
    await settle();
    postFromFrame(frameOf(container), { kind: "error", message: "boom" });
    expect(onError).not.toHaveBeenCalled();
  });
});

describe("PreviewSandbox · 同文档模式", () => {
  it("children 直接渲染，不进 iframe", () => {
    const { container, getByText } = render(
      <PreviewSandbox>
        <p>直接渲染</p>
      </PreviewSandbox>,
    );
    expect(getByText("直接渲染")).toBeTruthy();
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("挂载即就绪，且不进加载态", () => {
    const onReady = vi.fn();
    const onLoadingChange = vi.fn();
    render(
      <PreviewSandbox onReady={onReady} onLoadingChange={onLoadingChange}>
        <p>x</p>
      </PreviewSandbox>,
    );
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(onLoadingChange).toHaveBeenCalledWith(false);
    expect(onLoadingChange).not.toHaveBeenCalledWith(true);
  });

  it("错误边界捕获子树崩溃 → onError（source=react，带原始 Error），重试后恢复", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    let shouldThrow = true;
    const Boom = () => {
      if (shouldThrow) throw new Error("子树炸了");
      return <p>恢复了</p>;
    };
    const onError = vi.fn();
    const { getByRole, queryByText } = render(
      <PreviewSandbox onError={onError}>
        <Boom />
      </PreviewSandbox>,
    );

    expect(onError).toHaveBeenCalledTimes(1);
    const err = onError.mock.calls[0]![0];
    expect(err).toMatchObject({ source: "react", kind: "error", message: "子树炸了" });
    expect(err.error).toBeInstanceOf(Error);
    expect(getByRole("alert")).toBeTruthy();

    shouldThrow = false;
    fireEvent.click(getByRole("button", { name: "重试" }));
    expect(queryByText("恢复了")).toBeTruthy();
    await settle();
  });
});

describe("PreviewSandbox · 设备外框", () => {
  // 机身尺寸从 aspectRatio 改为「宽 + 推导出的高」（#117 / #139），所以按 height 找机身。
  it("showDeviceFrame + 机型档位 → 套外框（机身尺寸由内屏推导）", async () => {
    const { container } = render(<PreviewSandbox code={HTML} device="iphone" showDeviceFrame />);
    await settle();
    const body = container.querySelector('div[style*="height"][style*="width"]');
    expect(body).toBeTruthy();
    expect(body!.contains(frameOf(container))).toBe(true);
  });

  it("desktop 没有对应机型外框，showDeviceFrame 不生效", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = render(<PreviewSandbox code={HTML} device="desktop" showDeviceFrame />);
    await settle();
    expect(container.querySelector('div[style*="aspect-ratio"]')).toBeNull();
  });

  it("关闭外框（默认）时不套机身", async () => {
    const { container } = render(<PreviewSandbox code={HTML} device="iphone" />);
    await settle();
    expect(container.querySelector('div[style*="aspect-ratio"]')).toBeNull();
  });

  it("desktop + showDeviceFrame + desktopFrame=\"safari\" / \"chrome\" / \"window\" 套对应桌面外壳且不告警（#436）", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container, getByText, rerender } = render(
      <PreviewSandbox
        code={HTML}
        device="desktop"
        showDeviceFrame
        desktopFrame="safari"
        frameUrl="demo.example.com"
        frameHeaderExtra={<span>操作</span>}
      />,
    );
    await settle();
    expect(container.querySelector('[data-desktop-frame="safari"]')).toBeTruthy();
    expect(getByText("demo.example.com")).toBeTruthy();
    expect(getByText("操作")).toBeTruthy();
    expect(warn).not.toHaveBeenCalled();

    rerender(
      <PreviewSandbox
        code={HTML}
        device={{ width: 1440, height: 900 }}
        showDeviceFrame
        desktopFrame="chrome"
        frameUrl="proto.hulian.design"
        frameTitle="首页原型"
      />,
    );
    await settle();
    expect(container.querySelector('[data-desktop-frame="chrome"]')).toBeTruthy();
    expect(getByText("首页原型")).toBeTruthy();
    expect(getByText("proto.hulian.design")).toBeTruthy();

    rerender(
      <PreviewSandbox
        code={HTML}
        device="desktop"
        showDeviceFrame
        desktopFrame="window"
        frameTitle="预览窗口"
        frameHeaderExtra={<button type="button">刷新</button>}
      />,
    );
    await settle();
    expect(container.querySelector('[data-desktop-frame="window"]')).toBeTruthy();
    expect(getByText("预览窗口")).toBeTruthy();
    expect(getByText("刷新")).toBeTruthy();
  });

  it("orientation=\"landscape\" 翻转视口尺寸并透传给 Tablet / IPhone / Android 外壳（#437）", async () => {
    const { container } = render(
      <PreviewSandbox code={HTML} device="tablet" orientation="landscape" showDeviceFrame />,
    );
    await settle();
    const deviceFrame = container.querySelector('[data-orientation="landscape"]') as HTMLElement;
    expect(deviceFrame).toBeTruthy();
    expect(deviceFrame.style.width).toBe("1140px");
    expect(deviceFrame.style.height).toBe("862px");
    const stage = frameOf(container).parentElement as HTMLElement;
    expect(stage.style.width).toBe("1112px");
    expect(stage.style.height).toBe("834px");
  });

  it("未传 frameWidth 时默认取 1:1 逻辑屏宽 + 双侧边框；显式 frameWidth 仍可覆盖（#441）", async () => {
    const { container, rerender } = render(
      <PreviewSandbox code={HTML} device="iphone" showDeviceFrame />,
    );
    await settle();
    const iphoneBody = container.querySelector('[data-orientation="portrait"]') as HTMLElement;
    expect(iphoneBody.style.width).toBe("410px");
    expect(iphoneBody.style.height).toBe("864px");

    rerender(<PreviewSandbox code={HTML} device="android" showDeviceFrame />);
    const androidBody = container.querySelector('[data-orientation="portrait"]') as HTMLElement;
    expect(androidBody.style.width).toBe("428px");
    expect(androidBody.style.height).toBe("931px");

    rerender(<PreviewSandbox code={HTML} device="tablet" showDeviceFrame />);
    const tabletBody = container.querySelector('[data-orientation="portrait"]') as HTMLElement;
    expect(tabletBody.style.width).toBe("862px");
    expect(tabletBody.style.height).toBe("1140px");

    rerender(<PreviewSandbox code={HTML} device="iphone" showDeviceFrame frameWidth={300} />);
    const customBody = container.querySelector('[data-orientation="portrait"]') as HTMLElement;
    expect(customBody.style.width).toBe("300px");
  });

  it("showDeviceFrame 下的数值 scale 作用于整机 frameScale，内屏 contentScale 保持铺满不留边（#441）", async () => {
    const { container, rerender } = render(
      <PreviewSandbox code={HTML} device="iphone" showDeviceFrame scale={0.75} />,
    );
    await settle();
    const deviceBody = container.querySelector('[data-orientation="portrait"]') as HTMLElement;
    const frameWrapper = deviceBody.parentElement as HTMLElement;
    const stage = container.querySelector('[data-slot="preview-sandbox-stage"]') as HTMLElement;
    expect(frameWrapper.style.transform).toBe("scale(0.75)");
    expect(stage.style.transform).toBe("translate(-50%, -50%) scale(1)");

    // 桌面外壳（desktopFrame）同样把数值 scale 作用在整机外框上
    rerender(
      <PreviewSandbox
        code={HTML}
        device="desktop"
        showDeviceFrame
        desktopFrame="safari"
        scale={1.25}
      />,
    );
    await settle();
    const desktopWrapper = container.querySelector('[data-desktop-frame="safari"]') as HTMLElement;
    const desktopStage = container.querySelector('[data-slot="preview-sandbox-stage"]') as HTMLElement;
    expect(desktopWrapper.style.transform).toBe("scale(1.25)");
    expect(desktopStage.style.transform).toBe("translate(-50%, -50%) scale(1)");

    // 关闭外框后数值 scale 照旧直接作用在内屏 stage 上
    rerender(<PreviewSandbox code={HTML} device="iphone" showDeviceFrame={false} scale={0.75} />);
    await settle();
    const framelessStage = container.querySelector('[data-slot="preview-sandbox-stage"]') as HTMLElement;
    expect(framelessStage.style.transform).toBe("translate(-50%, -50%) scale(0.75)");
  });

  it("showDeviceFrame + statusBar / homeIndicator 透传给手机外壳并同步扣除视口高度（#447）", async () => {
    const { container, rerender } = render(
      <PreviewSandbox
        code={HTML}
        device="iphone"
        showDeviceFrame
        statusBar
        statusBarTime="09:30"
        statusBarTone="light"
        homeIndicator
      />,
    );
    await settle();
    const bar = container.querySelector('[data-slot="device-status-bar"]') as HTMLElement;
    const indicator = container.querySelector('[data-slot="device-home-indicator"]') as HTMLElement;
    const stage = container.querySelector('[data-slot="preview-sandbox-stage"]') as HTMLElement;
    expect(bar).toBeTruthy();
    expect(bar.textContent).toContain("09:30");
    expect(bar.getAttribute("data-theme")).toBe("light");
    expect(indicator).toBeTruthy();
    // 844 - 48 (statusBar) - 20 (homeIndicator) = 776px，确保与 IPhone 剩余内容区 1:1 对齐
    expect(stage.style.width).toBe("390px");
    expect(stage.style.height).toBe("776px");

    // 切到 android 同样生效：915 - 44 = 871px
    rerender(<PreviewSandbox code={HTML} device="android" showDeviceFrame statusBar />);
    await settle();
    const androidStage = container.querySelector('[data-slot="preview-sandbox-stage"]') as HTMLElement;
    expect(androidStage.style.width).toBe("412px");
    expect(androidStage.style.height).toBe("871px");

    // 关闭设备外框时不扣视口高度
    rerender(<PreviewSandbox code={HTML} device="iphone" showDeviceFrame={false} statusBar />);
    await settle();
    const framelessStage = container.querySelector('[data-slot="preview-sandbox-stage"]') as HTMLElement;
    expect(framelessStage.style.height).toBe("844px");
  });
});

describe("PreviewSandbox · src 模式与 apiRef（#435）", () => {
  it("src 模式渲染 <iframe src>，透传 allow / referrerPolicy，触发 onLoadingChange 与 onReady", async () => {
    const onReady = vi.fn();
    const onLoadingChange = vi.fn();
    const { container } = render(
      <PreviewSandbox
        src="https://example.com/prototype/index.html"
        allow="clipboard-write; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        onReady={onReady}
        onLoadingChange={onLoadingChange}
      />,
    );
    const frame = frameOf(container);
    expect(frame.getAttribute("src")).toBe("https://example.com/prototype/index.html");
    expect(frame.getAttribute("srcdoc")).toBeNull();
    expect(frame.getAttribute("allow")).toBe("clipboard-write; fullscreen");
    expect(frame.getAttribute("referrerpolicy")).toBe("strict-origin-when-cross-origin");
    expect(onLoadingChange).toHaveBeenCalledWith(true);

    fireEvent.load(frame);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(onLoadingChange).toHaveBeenLastCalledWith(false);
  });

  it("src 模式下 desktopFrame 未显式传 frameUrl 时自动回退显示 src", () => {
    const { getByText } = render(
      <PreviewSandbox
        src="https://proto.example.com/v1"
        device="desktop"
        showDeviceFrame
        desktopFrame="safari"
      />,
    );
    expect(getByText("https://proto.example.com/v1")).toBeTruthy();
  });

  it("apiRef.current.reload() 在 code / src / children 三种模式下均可命令式重载", async () => {
    // 1) code 模式：递增 reloadNonce 重载 srcDoc
    const codeApi = createRef<PreviewSandboxApi | null>();
    const codeView = render(<PreviewSandbox code={HTML} apiRef={codeApi} />);
    await settle();
    const srcDocBefore = frameOf(codeView.container).getAttribute("srcdoc");
    act(() => {
      codeApi.current?.reload();
    });
    expect(frameOf(codeView.container).getAttribute("srcdoc")).not.toBe(srcDocBefore);

    // 2) src 模式：重建 iframe 重载外部 URL 并进入 loading
    const srcApi = createRef<PreviewSandboxApi | null>();
    const onLoadingChange = vi.fn();
    const srcView = render(
      <PreviewSandbox
        src="https://example.com/app"
        apiRef={srcApi}
        onLoadingChange={onLoadingChange}
      />,
    );
    const iframeBefore = frameOf(srcView.container);
    fireEvent.load(iframeBefore);
    expect(onLoadingChange).toHaveBeenLastCalledWith(false);
    act(() => {
      srcApi.current?.reload();
    });
    expect(frameOf(srcView.container)).not.toBe(iframeBefore);
    expect(onLoadingChange).toHaveBeenLastCalledWith(true);

    // 3) children 模式：重置错误边界并再次触发 onReady
    const childApi = createRef<PreviewSandboxApi | null>();
    const onReady = vi.fn();
    render(
      <PreviewSandbox apiRef={childApi} onReady={onReady}>
        <p>hello</p>
      </PreviewSandbox>,
    );
    expect(onReady).toHaveBeenCalledTimes(1);
    act(() => {
      childApi.current?.reload();
    });
    expect(onReady).toHaveBeenCalledTimes(2);
  });
});

describe("PreviewSandbox · 无设备框浮层阴影 elevated / stageClassName（#439）", () => {
  it("showDeviceFrame={false} + elevated 给视口舞台自身加圆角、描边与悬浮阴影", async () => {
    const { container, rerender } = render(
      <PreviewSandbox code={HTML} device="iphone" showDeviceFrame={false} elevated />,
    );
    await settle();
    const stage = container.querySelector('[data-slot="preview-sandbox-stage"]')!;
    expect(stage.className).toContain("rounded-2xl");
    expect(stage.className).toContain("border-border");
    expect(stage.className).toContain("bg-surface");
    expect(stage.className).toContain("shadow-2xl");

    // 切回带设备外框模式时自动静默，不叠加双重边框与阴影
    rerender(<PreviewSandbox code={HTML} device="iphone" showDeviceFrame elevated />);
    const framedStage = container.querySelector('[data-slot="preview-sandbox-stage"]')!;
    expect(framedStage.className).not.toContain("shadow-2xl");
    expect(framedStage.className).not.toContain("border-border");
  });

  it("stageClassName 直接落到内部缩放视口矩形上", async () => {
    const { container } = render(
      <PreviewSandbox code={HTML} device="iphone" stageClassName="ring-1 ring-border" />,
    );
    await settle();
    const stage = container.querySelector('[data-slot="preview-sandbox-stage"]')!;
    expect(stage.className).toContain("ring-1");
    expect(stage.className).toContain("ring-border");
  });
});
