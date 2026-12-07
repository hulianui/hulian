import type { DeviceOrientation } from "../../../../packages/ui/src/lib/device-metrics";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Tablet } from "../../../../packages/ui/src/tablet/tablet";
import type { TabletModel } from "../../../../packages/ui/src/tablet/tablet.types";
function Screen() {
    return (<div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-chart-3/30 to-chart-1/30">
      <span className="text-sm font-medium text-foreground">Hulian App</span>
      <span className="text-xs text-muted-foreground">Tablet screen</span>
    </div>);
}
export const tabletShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Wraps screen content in an iPad tablet frame; defaults to 320px width in portrait when model and width are omitted, with height derived from the inner screen aspect ratio.",
            code: `<Tablet>
  <img src="/app.png" alt="" />
</Tablet>`,
            render: () => (<Tablet>
          <Screen />
        </Tablet>),
        },
        {
            title: "Select model",
            description: "model Switch the default model and determine the default width and body ratio.",
            code: `<Tablet model="ipad-pro-13">
  <img src="/app.png" alt="" />
</Tablet>`,
            render: () => (<Tablet model="ipad-pro-13">
          <Screen />
        </Tablet>),
        },
        {
            title: "Landscape Mode",
            description: "orientation=\"landscape\" swaps inner screen width and height (or flips the device aspect ratio) and centers the front camera on the left bezel.",
            code: `<Tablet model="ipad-pro-11" orientation="landscape" width={360}>
  <img src="/app.png" alt="" />
</Tablet>`,
            render: () => (<Tablet model="ipad-pro-11" orientation="landscape" width={360}>
          <Screen />
        </Tablet>),
        },
        {
            title: "Custom width",
            description: "width When passed in explicitly, priority will be given to overwriting the model's default width (the body proportions will still depend on the model).",
            code: `<Tablet model="ipad-mini" width={200}>
  <img src="/app.png" alt="" />
</Tablet>`,
            render: () => (<Tablet model="ipad-mini" width={200}>
          <Screen />
        </Tablet>),
        },
        {
            title: "Picture content",
            description: "Pass imageSrc and directly render the App screenshot (priority to children).",
            code: `<Tablet model="ipad-pro-11" imageSrc="/app.png" />`,
            render: () => (<Tablet model="ipad-pro-11">
          <Screen />
        </Tablet>),
        },
    ],
    controls: [
        {
            prop: "model",
            type: "select",
            options: ["ipad-pro-13", "ipad-pro-11", "ipad-air-11", "ipad-10", "ipad-mini"],
            defaultValue: "ipad-pro-11",
            label: "Model",
        },
        {
            prop: "orientation",
            type: "select",
            options: ["portrait", "landscape"],
            defaultValue: "portrait",
            label: "Direction",
        },
    ],
    states: [
        {
            name: "iPad Pro 11",
            render: () => (<Tablet model="ipad-pro-11">
          <Screen />
        </Tablet>),
        },
        {
            name: "iPad Pro 13 (maximum)",
            render: () => (<Tablet model="ipad-pro-13">
          <Screen />
        </Tablet>),
        },
        {
            name: "iPad mini (smallest/narrowest)",
            render: () => (<Tablet model="ipad-mini">
          <Screen />
        </Tablet>),
        },
    ],
    renderWithProps: (p) => (<Tablet model={p.model as TabletModel} orientation={p.orientation as DeviceOrientation}>
      <Screen />
    </Tablet>),
    toCode: (p) => {
        const attrs = [`model="${p.model}"`];
        if (p.orientation && p.orientation !== "portrait")
            attrs.push(`orientation="${p.orientation}"`);
        return `<Tablet ${attrs.join(" ")}>
  <img src="/app.png" />
</Tablet>`;
    },
};
