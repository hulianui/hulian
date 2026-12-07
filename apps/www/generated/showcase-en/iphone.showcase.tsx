import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import type { DeviceOrientation, DeviceStatusBarTone } from "../../../../packages/ui/src/lib/device-metrics";
import { IPhone } from "../../../../packages/ui/src/iphone/iphone";
import type { IPhoneModel } from "../../../../packages/ui/src/iphone/iphone.types";
function Screen() {
    return (<div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-chart-1/30 to-chart-2/30">
      <span className="text-sm font-medium text-foreground">Hulian App</span>
      <span className="text-xs text-muted-foreground">Screen contents</span>
    </div>);
}
export const iphoneShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "iPhone frame with Dynamic Island wrapping screen content; defaults to 280px wide in portrait when model is omitted.",
            code: `<IPhone>
  <img src="/app.png" alt="" />
</IPhone>`,
            render: () => (<IPhone>
          <Screen />
        </IPhone>),
        },
        {
            title: "Select model",
            description: "model Switch the default model and determine the default width.",
            code: `<IPhone model="16-pro-max">
  <img src="/app.png" alt="" />
</IPhone>`,
            render: () => (<IPhone model="16-pro-max">
          <Screen />
        </IPhone>),
        },
        {
            title: "Custom width",
            description: "width takes precedence over the model default width when passed in explicitly.",
            code: `<IPhone width={220}>
  <img src="/app.png" alt="" />
</IPhone>`,
            render: () => (<IPhone width={220}>
          <Screen />
        </IPhone>),
        },
        {
            title: "Landscape Mode",
            description: "orientation=\"landscape\" swaps inner screen dimensions and rotates the Dynamic Island to the left center.",
            code: `<IPhone model="15-pro" orientation="landscape">
  <img src="/app.png" alt="" />
</IPhone>`,
            render: () => (<IPhone model="15-pro" orientation="landscape">
          <Screen />
        </IPhone>),
        },
        {
            title: "Status bar & Home indicator",
            description: "Enable statusBar and homeIndicator, with customizable statusBarTime and statusBarTone (auto / light / dark).",
            code: `<IPhone
  model="15-pro"
  statusBar
  statusBarTime="10:24"
  statusBarTone="auto"
  homeIndicator
>
  <img src="/app.png" alt="" />
</IPhone>`,
            render: () => (<IPhone model="15-pro" statusBar statusBarTime="10:24" statusBarTone="auto" homeIndicator>
          <Screen />
        </IPhone>),
        },
        {
            title: "Picture content",
            description: "Pass imageSrc and directly render the App screenshot (priority to children).",
            code: `<IPhone model="15-pro" imageSrc="/app.png" />`,
            render: () => (<IPhone model="15-pro">
          <Screen />
        </IPhone>),
        },
    ],
    controls: [
        {
            prop: "model",
            type: "select",
            options: ["16-pro-max", "16-pro", "16-plus", "16", "15-pro", "13-mini"],
            defaultValue: "15-pro",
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
            label: "Home indicator",
        },
    ],
    states: [
        {
            name: "15 Pro (295px)",
            render: () => (<IPhone model="15-pro">
          <Screen />
        </IPhone>),
        },
        {
            name: "16 Pro Max (maximum)",
            render: () => (<IPhone model="16-pro-max">
          <Screen />
        </IPhone>),
        },
        {
            name: "13 mini (minimum)",
            render: () => (<IPhone model="13-mini">
          <Screen />
        </IPhone>),
        },
        {
            name: "Landscape + status bar & Home indicator",
            render: () => (<IPhone model="15-pro" orientation="landscape" statusBar homeIndicator>
          <Screen />
        </IPhone>),
        },
    ],
    renderWithProps: (p) => (<IPhone model={p.model as IPhoneModel} orientation={p.orientation as DeviceOrientation} statusBar={p.statusBar as boolean} statusBarTime={p.statusBarTime as string} statusBarTone={p.statusBarTone as DeviceStatusBarTone} homeIndicator={p.homeIndicator as boolean}>
      <Screen />
    </IPhone>),
    toCode: (p) => {
        const attrs = [`model="${p.model}"`];
        if (p.orientation !== "portrait")
            attrs.push(`orientation="${p.orientation}"`);
        if (p.statusBar)
            attrs.push("statusBar");
        if (p.statusBar && p.statusBarTime !== "9:41") {
            attrs.push(`statusBarTime="${p.statusBarTime}"`);
        }
        if ((p.statusBar || p.homeIndicator) && p.statusBarTone !== "auto") {
            attrs.push(`statusBarTone="${p.statusBarTone}"`);
        }
        if (p.homeIndicator)
            attrs.push("homeIndicator");
        return `<IPhone ${attrs.join(" ")}>
  <img src="/app.png" />
</IPhone>`;
    },
};
