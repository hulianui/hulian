import type { ShowcaseSpec } from "../showcase/types";
import type { DeviceOrientation, DeviceStatusBarTone } from "../lib/device-metrics";
import { IPhone } from "./iphone";
import type { IPhoneModel } from "./iphone.types";

function Screen() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-chart-1/30 to-chart-2/30">
      <span className="text-sm font-medium text-foreground">瑚琏 App</span>
      <span className="text-xs text-muted-foreground">屏幕内容</span>
    </div>
  );
}

export const iphoneShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "含灵动岛的 iPhone 外壳包裹屏幕内容，不传 model 时竖屏默认宽 280px。",
      code: `<IPhone>
  <img src="/app.png" alt="" />
</IPhone>`,
      render: () => (
        <IPhone>
          <Screen />
        </IPhone>
      ),
    },
    {
      title: "选择机型",
      description: "model 切换预设机型，决定默认宽度。",
      code: `<IPhone model="16-pro-max">
  <img src="/app.png" alt="" />
</IPhone>`,
      render: () => (
        <IPhone model="16-pro-max">
          <Screen />
        </IPhone>
      ),
    },
    {
      title: "自定义宽度",
      description: "width 显式传入时优先于机型预设宽度。",
      code: `<IPhone width={220}>
  <img src="/app.png" alt="" />
</IPhone>`,
      render: () => (
        <IPhone width={220}>
          <Screen />
        </IPhone>
      ),
    },
    {
      title: "横屏模式",
      description: "orientation=\"landscape\" 交换内屏宽高并将灵动岛旋转至左侧居中。",
      code: `<IPhone model="15-pro" orientation="landscape">
  <img src="/app.png" alt="" />
</IPhone>`,
      render: () => (
        <IPhone model="15-pro" orientation="landscape">
          <Screen />
        </IPhone>
      ),
    },
    {
      title: "状态栏与 Home 指示条",
      description: "开启 statusBar 与 homeIndicator，可自定义 statusBarTime 和 statusBarTone（auto / light / dark）。",
      code: `<IPhone
  model="15-pro"
  statusBar
  statusBarTime="10:24"
  statusBarTone="auto"
  homeIndicator
>
  <img src="/app.png" alt="" />
</IPhone>`,
      render: () => (
        <IPhone
          model="15-pro"
          statusBar
          statusBarTime="10:24"
          statusBarTone="auto"
          homeIndicator
        >
          <Screen />
        </IPhone>
      ),
    },
    {
      title: "图片内容",
      description: "传 imageSrc 直接渲染 App 截图（优先于 children）。",
      code: `<IPhone model="15-pro" imageSrc="/app.png" />`,
      render: () => (
        <IPhone model="15-pro">
          <Screen />
        </IPhone>
      ),
    },
  ],
  controls: [
    {
      prop: "model",
      type: "select",
      options: ["16-pro-max", "16-pro", "16-plus", "16", "15-pro", "13-mini"],
      defaultValue: "15-pro",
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
      label: "Home 指示条",
    },
  ],
  states: [
    {
      name: "15 Pro（295px）",
      render: () => (
        <IPhone model="15-pro">
          <Screen />
        </IPhone>
      ),
    },
    {
      name: "16 Pro Max（最大）",
      render: () => (
        <IPhone model="16-pro-max">
          <Screen />
        </IPhone>
      ),
    },
    {
      name: "13 mini（最小）",
      render: () => (
        <IPhone model="13-mini">
          <Screen />
        </IPhone>
      ),
    },
    {
      name: "横屏 + 状态栏与 Home 指示条",
      render: () => (
        <IPhone model="15-pro" orientation="landscape" statusBar homeIndicator>
          <Screen />
        </IPhone>
      ),
    },
  ],
  renderWithProps: (p) => (
    <IPhone
      model={p.model as IPhoneModel}
      orientation={p.orientation as DeviceOrientation}
      statusBar={p.statusBar as boolean}
      statusBarTime={p.statusBarTime as string}
      statusBarTone={p.statusBarTone as DeviceStatusBarTone}
      homeIndicator={p.homeIndicator as boolean}
    >
      <Screen />
    </IPhone>
  ),
  toCode: (p) => {
    const attrs = [`model="${p.model}"`];
    if (p.orientation !== "portrait") attrs.push(`orientation="${p.orientation}"`);
    if (p.statusBar) attrs.push("statusBar");
    if (p.statusBar && p.statusBarTime !== "9:41") {
      attrs.push(`statusBarTime="${p.statusBarTime}"`);
    }
    if ((p.statusBar || p.homeIndicator) && p.statusBarTone !== "auto") {
      attrs.push(`statusBarTone="${p.statusBarTone}"`);
    }
    if (p.homeIndicator) attrs.push("homeIndicator");
    return `<IPhone ${attrs.join(" ")}>\n  <img src="/app.png" />\n</IPhone>`;
  },
};
