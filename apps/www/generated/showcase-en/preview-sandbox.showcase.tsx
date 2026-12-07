"use client";
import { useRef, useState, type ReactNode } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { useComponentLocale } from "../../../../packages/ui/src/config/locale-context";
import { Button } from "../../../../packages/ui/src/button";
import { PreviewSandbox } from "../../../../packages/ui/src/preview-sandbox/preview-sandbox";
import type { PreviewSandboxApi, PreviewSandboxDesktopFrame, PreviewSandboxDevice, } from "../../../../packages/ui/src/preview-sandbox/preview-sandbox.types";
const PAGE = `<!doctype html>
<html>
<head><style>
  body { margin: 0; font-family: system-ui, sans-serif; background: #0b1220; color: #e2e8f0; }
  .hero { padding: 56px 40px; }
  h1 { margin: 0 0 12px; font-size: 34px; line-height: 1.2; }
  p { margin: 0; color: #94a3b8; font-size: 15px; }
  .cta { margin-top: 28px; display: inline-block; padding: 10px 18px; border-radius: 8px;
         background: #6366f1; color: #fff; font-size: 14px; }
  @media (max-width: 520px) { .hero { padding: 32px 20px; } h1 { font-size: 24px; } }
</style></head>
<body>
  <div class="hero">
    <h1>Generated landing page</h1>
    <p>This document runs inside a sandboxed iframe.</p>
    <div class="cta">Get started</div>
  </div>
</body>
</html>`;
const CRASHING = `<!doctype html>
<html>
<head><style>
  body { margin: 0; font-family: system-ui; padding: 24px; }
  button { padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; }
</style></head>
<body>
  <p>Rendered fine. Click to make the script throw.</p>
  <button onclick="setTimeout(function () { throw new Error('undefined is not a function'); }, 0)">
    Trigger a runtime error
  </button>
</body>
</html>`;
const Frame = ({ children }: {
    children: ReactNode;
}) => (<div className="h-[420px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
    {children}
  </div>);
const DEVICES: PreviewSandboxDevice[] = ["desktop", "iphone", "android", "tablet", "watch"];
const DeviceDemo = () => {
    const [device, setDevice] = useState<PreviewSandboxDevice>("iphone");
    const deviceNames = useComponentLocale().previewSandbox?.devices;
    return (<div className="w-full space-y-3">
      <div className="flex flex-wrap gap-2">
        {DEVICES.map((item) => (<Button key={item} size="sm" variant={item === device ? "solid" : "outline"} onClick={() => setDevice(item)}>
            {deviceNames?.[item] ?? item}
          </Button>))}
      </div>
      <Frame>
        <PreviewSandbox code={PAGE} device={device} showDeviceFrame/>
      </Frame>
    </div>);
};
const Boom = ({ armed }: {
    armed: boolean;
}) => {
    if (armed)
        throw new Error("Cannot read properties of undefined (reading 'map')");
    return (<div className="grid h-full place-items-center p-6 text-sm text-muted-foreground">
      Subtree rendering normally
    </div>);
};
const ReactModeDemo = () => {
    const [armed, setArmed] = useState(false);
    return (<div className="w-full space-y-3">
      <Button size="sm" variant="outline" onClick={() => setArmed(true)} disabled={armed}>
        Throw inside the subtree
      </Button>
      <Frame>
        <PreviewSandbox device={{ width: 480, height: 320 }}>
          <Boom armed={armed}/>
        </PreviewSandbox>
      </Frame>
    </div>);
};
const Basic = () => (<Frame>
    <PreviewSandbox code={PAGE}/>
  </Frame>);
const DESKTOP_FRAMES: Exclude<PreviewSandboxDesktopFrame, "none">[] = ["safari", "chrome", "window"];
const DesktopFrameDemo = () => {
    const [desktopFrame, setDesktopFrame] = useState<Exclude<PreviewSandboxDesktopFrame, "none">>("safari");
    return (<div className="w-full space-y-3">
      <div className="flex flex-wrap gap-2">
        {DESKTOP_FRAMES.map((frame) => (<Button key={frame} size="sm" variant={frame === desktopFrame ? "solid" : "outline"} onClick={() => setDesktopFrame(frame)}>
            {frame}
          </Button>))}
      </div>
      <Frame>
        <PreviewSandbox code={PAGE} device="desktop" showDeviceFrame desktopFrame={desktopFrame} frameUrl="https://hulian.dev/preview" frameTitle="Product Preview"/>
      </Frame>
    </div>);
};
const MobileChromeDemo = () => {
    const [orientation, setOrientation] = useState<"portrait" | "landscape">("landscape");
    const [statusBar, setStatusBar] = useState(true);
    const [homeIndicator, setHomeIndicator] = useState(true);
    return (<div className="w-full space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={orientation === "landscape" ? "solid" : "outline"} onClick={() => setOrientation((o) => (o === "landscape" ? "portrait" : "landscape"))}>
          {orientation === "landscape" ? "Landscape (landscape)" : "Portrait (portrait)"}
        </Button>
        <Button size="sm" variant={statusBar ? "solid" : "outline"} onClick={() => setStatusBar((v) => !v)}>
          Status Bar
        </Button>
        <Button size="sm" variant={homeIndicator ? "solid" : "outline"} onClick={() => setHomeIndicator((v) => !v)}>
          Home indicator
        </Button>
      </div>
      <Frame>
        <PreviewSandbox code={PAGE} device="iphone" orientation={orientation} showDeviceFrame statusBar={statusBar} homeIndicator={homeIndicator}/>
      </Frame>
    </div>);
};
const SRC_DATA_URL = `data:text/html;charset=utf-8,${encodeURIComponent(PAGE)}`;
const SrcAndReloadDemo = () => {
    const apiRef = useRef<PreviewSandboxApi | null>(null);
    const [readyCount, setReadyCount] = useState(0);
    return (<div className="w-full space-y-3">
      <div className="flex items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => apiRef.current?.reload()}>
          Reload
        </Button>
        <span className="text-xs text-muted-foreground">Ready count: {readyCount}</span>
      </div>
      <Frame>
        <PreviewSandbox src={SRC_DATA_URL} apiRef={apiRef} onReady={() => setReadyCount((c) => c + 1)}/>
      </Frame>
    </div>);
};
export const previewSandboxShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Pass a complete HTML document string as code and it goes straight into the iframe srcDoc. It renders at the desktop viewport by default and scales down until it fits the container.",
            code: `<div className="h-[420px] w-full overflow-hidden rounded-[var(--radius)] border border-border">
  <PreviewSandbox code={html} />
</div>`,
            render: () => <Basic />,
        },
        {
            title: "Device switch and frame",
            description: "Switching devices only resizes the box: the iframe node and its document are never rebuilt, so state inside the preview survives. Phone and tablet presets can also wear a device frame.",
            code: `const [device, setDevice] = useState("iphone");

<PreviewSandbox code={html} device={device} showDeviceFrame />`,
            render: () => <DeviceDemo />,
        },
        {
            title: "Runtime errors and retry",
            description: "Click the button in the preview to make the script throw: the injected bootstrap posts the error back to the host, the error state covers the preview, and Retry reloads the document.",
            code: `<PreviewSandbox
  code={crashingHtml}
  onError={(e) => console.warn(e.source, e.message)}
/>`,
            render: () => (<Frame>
          <PreviewSandbox code={CRASHING}/>
        </Frame>),
        },
        {
            title: "Same-document mode",
            description: "Pass children instead of code: the subtree renders in the current document behind a real React error boundary, and the error object has the same shape as in iframe mode. Click the button to make the subtree throw and see the error state.",
            code: `<PreviewSandbox device={{ width: 480, height: 320 }}>
  <YourComponent />
</PreviewSandbox>`,
            render: () => <ReactModeDemo />,
        },
        {
            title: "Desktop Frame",
            description: "When showDeviceFrame is enabled on a desktop viewport, use desktopFrame (safari / chrome / window) to wrap it in a browser or window chrome with address bar and title support.",
            code: `<PreviewSandbox
  code={html}
  device="desktop"
  showDeviceFrame
  desktopFrame="safari"
  frameUrl="https://hulian.dev/preview"
  frameTitle="Product Preview"
/>`,
            render: () => <DesktopFrameDemo />,
        },
        {
            title: "Landscape & Mobile System Bars",
            description: "orientation=\"landscape\" swaps viewport width and height automatically; statusBar and homeIndicator add system safe areas to mobile frames and deduct them from viewport height.",
            code: `<PreviewSandbox
  code={html}
  device="iphone"
  orientation="landscape"
  showDeviceFrame
  statusBar
  homeIndicator
/>`,
            render: () => <MobileChromeDemo />,
        },
        {
            title: "Frameless Elevation",
            description: "Enable elevated when no device frame is shown to add rounded corners, border, and drop shadow to the scaled viewport so light prototypes stand out from the canvas.",
            code: `<PreviewSandbox code={html} device={{ width: 640, height: 360 }} elevated />`,
            render: () => (<Frame>
          <PreviewSandbox code={PAGE} device={{ width: 640, height: 360 }} elevated/>
        </Frame>),
        },
        {
            title: "URL Mode & Imperative Reload",
            description: "src works for hosted static prototypes or live demo URLs; pair with apiRef.current?.reload() to trigger reloads from an outer toolbar.",
            code: `const apiRef = useRef<PreviewSandboxApi | null>(null);

<Button onClick={() => apiRef.current?.reload()}>Reload</Button>
<PreviewSandbox src="/prototypes/demo/index.html" apiRef={apiRef} />`,
            render: () => <SrcAndReloadDemo />,
        },
    ],
    controls: [
        {
            prop: "device",
            type: "select",
            options: ["desktop", "iphone", "android", "tablet", "watch"],
            defaultValue: "iphone",
        },
        { prop: "showDeviceFrame", type: "boolean", defaultValue: true },
    ],
    states: [
        { name: "Desktop viewport", render: () => <Basic /> },
        { name: "Device switch", render: () => <DeviceDemo /> },
        {
            name: "Runtime error (click to trigger)",
            render: () => (<Frame>
          <PreviewSandbox code={CRASHING}/>
        </Frame>),
        },
    ],
    renderWithProps: (props) => (<Frame>
      <PreviewSandbox code={PAGE} device={(props.device as PreviewSandboxDevice) ?? "iphone"} showDeviceFrame={props.showDeviceFrame !== false}/>
    </Frame>),
    toCode: (props) => `<PreviewSandbox code={html} device="${props.device ?? "iphone"}"${props.showDeviceFrame === false ? "" : " showDeviceFrame"} />`,
};
