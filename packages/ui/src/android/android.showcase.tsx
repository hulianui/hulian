import type { DeviceOrientation, DeviceStatusBarTone } from "../lib/device-metrics";
import type { ShowcaseSpec } from "../showcase/types";
import { Android } from "./android";
import type { AndroidModel } from "./android.types";

function Screen() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-chart-2/30 to-chart-4/30">
      <span className="text-sm font-medium text-foreground">瑚琏 App</span>
      <span className="text-xs text-muted-foreground">Android 屏</span>
    </div>
  );
}

export const androidShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "含居中打孔摄像头的 Android 外壳包裹屏幕内容；未传 model 与 width 时竖屏默认宽 280px。",
      code: `<Android>
  <img src="/app.png" alt="" />
</Android>`,
      render: () => (
        <Android>
          <Screen />
        </Android>
      ),
    },
    {
      title: "选择机型",
      description: "model 切换预设机型，决定默认宽度。",
      code: `<Android model="galaxy-s24-ultra">
  <img src="/app.png" alt="" />
</Android>`,
      render: () => (
        <Android model="galaxy-s24-ultra">
          <Screen />
        </Android>
      ),
    },
    {
      title: "自定义宽度",
      description: "width 显式传入时优先于机型预设宽度。",
      code: `<Android width={220}>
  <img src="/app.png" alt="" />
</Android>`,
      render: () => (
        <Android width={220}>
          <Screen />
        </Android>
      ),
    },
    {
      title: "横屏模式",
      description: "orientation=\"landscape\" 交换内屏宽高并将打孔摄像头旋转至左侧居中。",
      code: `<Android orientation="landscape" width={360}>
  <img src="/app.png" alt="" />
</Android>`,
      render: () => (
        <Android orientation="landscape" width={360}>
          <Screen />
        </Android>
      ),
    },
    {
      title: "状态栏与手势指示条",
      description: "statusBar / statusBarTime / statusBarTone 与 homeIndicator 渲染系统状态栏及底部手势安全区。",
      code: `<Android model="pixel-9-pro" statusBar statusBarTime="10:09" statusBarTone="dark" homeIndicator>
  <img src="/app.png" alt="" />
</Android>`,
      render: () => (
        <Android model="pixel-9-pro" statusBar statusBarTime="10:09" statusBarTone="dark" homeIndicator>
          <Screen />
        </Android>
      ),
    },
    {
      title: "图片内容",
      description: "传 imageSrc 直接渲染 App 截图（优先于 children）。",
      code: `<Android model="pixel-9-pro" imageSrc="/app.png" />`,
      render: () => (
        <Android model="pixel-9-pro">
          <Screen />
        </Android>
      ),
    },
  ],
  controls: [
    {
      prop: "model",
      type: "select",
      options: ["pixel-9-pro-xl", "pixel-9-pro", "pixel-9", "galaxy-s24-ultra", "galaxy-s24"],
      defaultValue: "pixel-9-pro",
      label: "机型",
    },
    {
      prop: "orientation",
      type: "select",
      options: ["portrait", "landscape"],
      defaultValue: "portrait",
      label: "方向",
    },
    {
      prop: "statusBar",
      type: "boolean",
      defaultValue: false,
      label: "状态栏",
    },
    {
      prop: "statusBarTime",
      type: "text",
      defaultValue: "9:41",
      label: "状态栏时间",
    },
    {
      prop: "statusBarTone",
      type: "select",
      options: ["auto", "light", "dark"],
      defaultValue: "auto",
      label: "状态栏配色",
    },
    {
      prop: "homeIndicator",
      type: "boolean",
      defaultValue: false,
      label: "底部手势条",
    },
  ],
  states: [
    {
      name: "Pixel 9 Pro",
      render: () => (
        <Android model="pixel-9-pro">
          <Screen />
        </Android>
      ),
    },
    {
      name: "Galaxy S24 Ultra（最大）",
      render: () => (
        <Android model="galaxy-s24-ultra">
          <Screen />
        </Android>
      ),
    },
    {
      name: "Galaxy S24（最小）",
      render: () => (
        <Android model="galaxy-s24">
          <Screen />
        </Android>
      ),
    },
  ],
  renderWithProps: (p) => (
    <Android
      model={p.model as AndroidModel}
      orientation={p.orientation as DeviceOrientation}
      statusBar={Boolean(p.statusBar)}
      statusBarTime={String(p.statusBarTime ?? "9:41")}
      statusBarTone={p.statusBarTone as DeviceStatusBarTone}
      homeIndicator={Boolean(p.homeIndicator)}
    >
      <Screen />
    </Android>
  ),
  toCode: (p) => {
    const attrs = [`model="${p.model}"`];
    if (p.orientation && p.orientation !== "portrait") attrs.push(`orientation="${p.orientation}"`);
    if (p.statusBar) attrs.push("statusBar");
    if (p.statusBar && p.statusBarTime && p.statusBarTime !== "9:41") {
      attrs.push(`statusBarTime="${p.statusBarTime}"`);
    }
    if ((p.statusBar || p.homeIndicator) && p.statusBarTone && p.statusBarTone !== "auto") {
      attrs.push(`statusBarTone="${p.statusBarTone}"`);
    }
    if (p.homeIndicator) attrs.push("homeIndicator");
    return `<Android ${attrs.join(" ")}>\n  <img src="/app.png" />\n</Android>`;
  },
};
