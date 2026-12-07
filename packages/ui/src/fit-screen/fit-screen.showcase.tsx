"use client";
import { useRef, useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { Button } from "../button";
import { FitScreen } from "./fit-screen";
import type { FitScale, FitScreenApi } from "./fit-screen.types";

// 演示用「设计稿」：固定 1920×1080 的一块内容，被 FitScreen 等比缩放进小视口框里。
function DesignBoard({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[var(--color-surface-hover)] text-center">
      <div className="text-[120px] font-bold leading-none text-[var(--color-primary)]">1920×1080</div>
      <div className="text-[40px] text-muted-foreground">{label}</div>
    </div>
  );
}

function Viewport({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-56 w-full max-w-2xl overflow-hidden rounded-lg border border-border bg-[var(--color-surface)]">
      {children}
    </div>
  );
}

function InteractiveFalseDemo() {
  return (
    <Viewport>
      <FitScreen interactive={false} background="#0f172a">
        <div className="flex h-full w-full flex-col items-center justify-center gap-8 bg-[var(--color-surface-hover)] text-center">
          <div className="text-[96px] font-bold leading-none text-[var(--color-primary)]">
            缩略图静默预览
          </div>
          <button
            type="button"
            className="rounded-2xl bg-[var(--color-primary)] px-12 py-6 text-[40px] text-white"
          >
            不会接收点击或焦点（inert）
          </button>
        </div>
      </FitScreen>
    </Viewport>
  );
}

function ApiAndScaleDemo() {
  const apiRef = useRef<FitScreenApi | null>(null);
  const [scale, setScale] = useState<FitScale>({ scaleX: 1, scaleY: 1 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => void apiRef.current?.toggleFullscreen()}>
          {isFullscreen ? "退出全屏" : "切换全屏"}
        </Button>
        <span className="text-xs text-muted-foreground">
          当前缩放：{scale.scaleX.toFixed(3)} × {scale.scaleY.toFixed(3)}
        </span>
      </div>
      <Viewport>
        <FitScreen
          apiRef={apiRef}
          background="#0b1220"
          onScaleChange={setScale}
          onFullscreenChange={setIsFullscreen}
        >
          <DesignBoard label="apiRef + onScaleChange + background" />
        </FitScreen>
      </Viewport>
    </div>
  );
}

export const fitScreenShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "把固定设计尺寸（默认 1920×1080）的大屏内容等比缩放铺进任意父容器并居中。",
      code: `<div className="h-56 w-full overflow-hidden rounded-lg border">
  <FitScreen designWidth={1920} designHeight={1080}>
    {/* 你的 1920×1080 大屏内容 */}
  </FitScreen>
</div>`,
      render: () => (
        <Viewport>
          <FitScreen designWidth={1920} designHeight={1080}>
            <DesignBoard label="基础用法" />
          </FitScreen>
        </Viewport>
      ),
    },
    {
      title: "fit · 等比不裁切",
      description: "默认模式：取 min 缩放，内容完整可见，四周可能留边。",
      code: `<FitScreen mode="fit">
  {/* 大屏内容 */}
</FitScreen>`,
      render: () => (
        <Viewport>
          <FitScreen mode="fit">
            <DesignBoard label="mode = fit" />
          </FitScreen>
        </Viewport>
      ),
    },
    {
      title: "cover · 铺满可裁切",
      description: "取 max 缩放，等比铺满容器，超出部分被裁掉。",
      code: `<FitScreen mode="cover">
  {/* 大屏内容 */}
</FitScreen>`,
      render: () => (
        <Viewport>
          <FitScreen mode="cover">
            <DesignBoard label="mode = cover" />
          </FitScreen>
        </Viewport>
      ),
    },
    {
      title: "stretch · 非等比拉满",
      description: "横纵独立缩放填满容器，内容可能变形。",
      code: `<FitScreen mode="stretch">
  {/* 大屏内容 */}
</FitScreen>`,
      render: () => (
        <Viewport>
          <FitScreen mode="stretch">
            <DesignBoard label="mode = stretch" />
          </FitScreen>
        </Viewport>
      ),
    },
    {
      title: "缩略图静默预览",
      description: "interactive={false} 自动挂 inert 与禁用指针事件，防止缩略图内部按钮被误点或抢焦点；background 指定四周留边底色。",
      code: `<FitScreen interactive={false} background="#0f172a">
  {/* 静态缩略图内容 */}
</FitScreen>`,
      render: () => <InteractiveFalseDemo />,
    },
    {
      title: "缩放回调与全屏控制",
      description: "通过 onScaleChange 同步当前缩放系数，配合 apiRef（toggleFullscreen / getScale）与 background 实现大屏全屏演示。",
      code: `const apiRef = useRef<FitScreenApi | null>(null);
const [scale, setScale] = useState<FitScale>({ scaleX: 1, scaleY: 1 });

<Button onClick={() => void apiRef.current?.toggleFullscreen()}>切换全屏</Button>
<FitScreen apiRef={apiRef} background="#0b1220" onScaleChange={setScale}>
  {/* 大屏内容 */}
</FitScreen>`,
      render: () => <ApiAndScaleDemo />,
    },
  ],
  controls: [{ prop: "mode", type: "select", options: ["fit", "cover", "stretch"], defaultValue: "fit" }],
  states: [
    {
      name: "fit(等比不裁切)",
      render: () => (
        <Viewport>
          <FitScreen mode="fit">
            <DesignBoard label="mode = fit" />
          </FitScreen>
        </Viewport>
      ),
    },
    {
      name: "cover(铺满可裁切)",
      render: () => (
        <Viewport>
          <FitScreen mode="cover">
            <DesignBoard label="mode = cover" />
          </FitScreen>
        </Viewport>
      ),
    },
    {
      name: "stretch(非等比拉满)",
      render: () => (
        <Viewport>
          <FitScreen mode="stretch">
            <DesignBoard label="mode = stretch" />
          </FitScreen>
        </Viewport>
      ),
    },
  ],
  renderWithProps: (p) => (
    <Viewport>
      <FitScreen mode={(p.mode as "fit" | "cover" | "stretch") ?? "fit"}>
        <DesignBoard label={`mode = ${p.mode ?? "fit"}`} />
      </FitScreen>
    </Viewport>
  ),
  toCode: (p) =>
    `<FitScreen designWidth={1920} designHeight={1080} mode="${p.mode ?? "fit"}">\n  {/* 你的 1920×1080 大屏内容 */}\n</FitScreen>`,
};
