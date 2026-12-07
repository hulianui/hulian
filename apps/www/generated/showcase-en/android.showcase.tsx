import type { DeviceOrientation, DeviceStatusBarTone } from "../../../../packages/ui/src/lib/device-metrics";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Android } from "../../../../packages/ui/src/android/android";
import type { AndroidModel } from "../../../../packages/ui/src/android/android.types";
function Screen() {
    return (<div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-chart-2/30 to-chart-4/30">
      <span className="text-sm font-medium text-foreground">Hulian App</span>
      <span className="text-xs text-muted-foreground">Android screen</span>
    </div>);
}
export const androidShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Wraps screen content in an Android frame with a centered punch-hole camera; defaults to 280px wide in portrait when model and width are omitted.",
            code: `<Android>
  <img src="/app.png" alt="" />
</Android>`,
            render: () => (<Android>
          <Screen />
        </Android>),
        },
        {
            title: "Select model",
            description: "model Switch the default model and determine the default width.",
            code: `<Android model="galaxy-s24-ultra">
  <img src="/app.png" alt="" />
</Android>`,
            render: () => (<Android model="galaxy-s24-ultra">
          <Screen />
        </Android>),
        },
        {
            title: "Custom width",
            description: "width takes precedence over the model default width when passed in explicitly.",
            code: `<Android width={220}>
  <img src="/app.png" alt="" />
</Android>`,
            render: () => (<Android width={220}>
          <Screen />
        </Android>),
        },
        {
            title: "Landscape Mode",
            description: "orientation=\"landscape\" swaps the inner screen dimensions and rotates the punch-hole camera to center-left.",
            code: `<Android orientation="landscape" width={360}>
  <img src="/app.png" alt="" />
</Android>`,
            render: () => (<Android orientation="landscape" width={360}>
          <Screen />
        </Android>),
        },
        {
            title: "Status Bar & Home Indicator",
            description: "statusBar / statusBarTime / statusBarTone and homeIndicator render the system status bar and bottom gesture safe area.",
            code: `<Android model="pixel-9-pro" statusBar statusBarTime="10:09" statusBarTone="dark" homeIndicator>
  <img src="/app.png" alt="" />
</Android>`,
            render: () => (<Android model="pixel-9-pro" statusBar statusBarTime="10:09" statusBarTone="dark" homeIndicator>
          <Screen />
        </Android>),
        },
        {
            title: "Picture content",
            description: "Pass imageSrc and directly render the App screenshot (priority to children).",
            code: `<Android model="pixel-9-pro" imageSrc="/app.png" />`,
            render: () => (<Android model="pixel-9-pro">
          <Screen />
        </Android>),
        },
    ],
    controls: [
        {
            prop: "model",
            type: "select",
            options: ["pixel-9-pro-xl", "pixel-9-pro", "pixel-9", "galaxy-s24-ultra", "galaxy-s24"],
            defaultValue: "pixel-9-pro",
            label: "Model",
        },
        {
            prop: "orientation",
            type: "select",
            options: ["portrait", "landscape"],
            defaultValue: "portrait",
            label: "Direction",
        },
        {
            prop: "statusBar",
            type: "boolean",
            defaultValue: false,
            label: "Status Bar",
        },
        {
            prop: "statusBarTime",
            type: "text",
            defaultValue: "9:41",
            label: "Status Bar Time",
        },
        {
            prop: "statusBarTone",
            type: "select",
            options: ["auto", "light", "dark"],
            defaultValue: "auto",
            label: "Status Bar Tone",
        },
        {
            prop: "homeIndicator",
            type: "boolean",
            defaultValue: false,
            label: "Home Indicator",
        },
    ],
    states: [
        {
            name: "Pixel 9 Pro",
            render: () => (<Android model="pixel-9-pro">
          <Screen />
        </Android>),
        },
        {
            name: "Galaxy S24 Ultra (maximum)",
            render: () => (<Android model="galaxy-s24-ultra">
          <Screen />
        </Android>),
        },
        {
            name: "Galaxy S24 (minimum)",
            render: () => (<Android model="galaxy-s24">
          <Screen />
        </Android>),
        },
    ],
    renderWithProps: (p) => (<Android model={p.model as AndroidModel} orientation={p.orientation as DeviceOrientation} statusBar={Boolean(p.statusBar)} statusBarTime={String(p.statusBarTime ?? "9:41")} statusBarTone={p.statusBarTone as DeviceStatusBarTone} homeIndicator={Boolean(p.homeIndicator)}>
      <Screen />
    </Android>),
    toCode: (p) => {
        const attrs = [`model="${p.model}"`];
        if (p.orientation && p.orientation !== "portrait")
            attrs.push(`orientation="${p.orientation}"`);
        if (p.statusBar)
            attrs.push("statusBar");
        if (p.statusBar && p.statusBarTime && p.statusBarTime !== "9:41") {
            attrs.push(`statusBarTime="${p.statusBarTime}"`);
        }
        if ((p.statusBar || p.homeIndicator) && p.statusBarTone && p.statusBarTone !== "auto") {
            attrs.push(`statusBarTone="${p.statusBarTone}"`);
        }
        if (p.homeIndicator)
            attrs.push("homeIndicator");
        return `<Android ${attrs.join(" ")}>
  <img src="/app.png" />
</Android>`;
    },
};
