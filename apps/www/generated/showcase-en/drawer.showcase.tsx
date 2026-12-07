"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Drawer, DrawerTrigger, DrawerClose, DrawerContent } from "../../../../packages/ui/src/drawer/drawer";
import type { DrawerSide, DrawerSize } from "../../../../packages/ui/src/drawer/drawer.types";
import { Button } from "../../../../packages/ui/src/button/button";
function Demo({ side, size = "md" }: {
    side: DrawerSide;
    size?: DrawerSize;
}) {
    return (<Drawer>
      <DrawerTrigger render={<Button variant="outline">
            {size === "md" ? `Open ${side} Drawer` : `Open ${side} / ${size} Drawer`}
          </Button>}/>
      <DrawerContent side={side} size={size} title="Settings panel" description="Esc / Point mask / Close button can be retracted; focus is locked in the drawer." footer={<>
            <DrawerClose render={<Button variant="outline">Cancel</Button>}/>
            <DrawerClose render={<Button>Save</Button>}/>
          </>}>

        <div className="flex flex-col gap-3 text-sm text-muted-foreground">
          {Array.from({ length: 12 }, (_, i) => (<p key={i}>Configuration items {i + 1}: Here is a longer explanatory copy to demonstrate the scrolling behavior when the text exceeds the limit.</p>))}
        </div>
      </DrawerContent>
    </Drawer>);
}
function ExtraDemo() {
    return (<Drawer>
      <DrawerTrigger render={<Button variant="outline">Open the notice panel</Button>}/>
      <DrawerContent side="right" title="Notice" extra={<Button variant="ghost" size="sm">
            Mark all read
          </Button>}>
        <div className="flex flex-col gap-3 text-sm text-muted-foreground">
          {Array.from({ length: 5 }, (_, i) => (<p key={i}>Configuration items {i + 1}: Here is a longer explanatory copy to demonstrate the scrolling behavior when the text exceeds the limit.</p>))}
        </div>
      </DrawerContent>
    </Drawer>);
}
export const drawerShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "By default, it slides in from the right side; Esc / click mask / close button can be retracted, and the focus is locked in the drawer.",
            code: `<Drawer>
  <DrawerTrigger render={<Button variant="outline">Open drawer</Button>} />
  <DrawerContent
    title="Settings Panel"
    description="Adjust your preferences here."
    footer={
      <>
        <DrawerClose render={<Button variant="outline">Cancel</Button>} />
        <DrawerClose render={<Button>Save</Button>} />
      </>
    }
  >
    {/* Text content */}
  </DrawerContent>
</Drawer>`,
            render: () => <Demo side="right"/>,
        },
        {
            title: "Welt direction",
            description: "side controls the welt orientation and sliding direction: left / right are side vertical drawers, top / bottom are horizontal drawers.",
            code: `<>
  <Drawer>
    <DrawerTrigger render={<Button variant="outline">Left</Button>} />
    <DrawerContent side="left" title="Left drawer" />
  </Drawer>
  <Drawer>
    <DrawerTrigger render={<Button variant="outline">Bottom</Button>} />
    <DrawerContent side="bottom" title="Bottom Drawer" />
  </Drawer>
</>`,
            render: () => (<div className="flex flex-wrap gap-3">
          <Demo side="left"/>
          <Demo side="bottom"/>
        </div>),
        },
        {
            title: "Long content scrolling + bottoming operation area",
            description: "The text scrolls independently when the text is too long. footer is always visible at the bottom and is not squeezed out by the content.",
            code: `<Drawer>
  <DrawerTrigger render={<Button variant="outline">Open</Button>} />
  <DrawerContent
    side="right"
    title="Settings Panel"
    footer={
      <>
        <DrawerClose render={<Button variant="outline">Cancel</Button>} />
        <DrawerClose render={<Button>Save</Button>} />
      </>
    }
  >
    {/* A large number of configuration items, the text area automatically scrolls */}
  </DrawerContent>
</Drawer>`,
            render: () => <Demo side="right"/>,
        },
        {
            title: "Title-row actions",
            description: "extra places buttons to the right of the title, and they never contribute to the accessible name. Do not push buttons into title: it renders an h2, so screen readers would read the button copy as part of the drawer's name.",
            code: `<DrawerContent
  side="right"
  title="Notice"
  extra={<Button variant="ghost" size="sm">Mark all read</Button>}
>
  {/* Notice list */}
</DrawerContent>`,
            render: () => <ExtraDemo />,
        },
        {
            title: "Size Presets",
            description: "size controls the main-axis preset: sm / md (default) / lg / xl / full. Maps to width for left/right drawers and height for top/bottom drawers; all except full are capped by the viewport.",
            code: `<>
  {(["sm", "md", "lg", "xl", "full"] as const).map((size) => (
    <Drawer key={size}>
      <DrawerTrigger render={<Button variant="outline">{size}</Button>} />
      <DrawerContent side="right" size={size} title={\`Size: \${size}\`}>
        <p className="text-sm text-muted-foreground">Current drawer size preset is {size}.</p>
      </DrawerContent>
    </Drawer>
  ))}
</>`,
            render: () => (<div className="flex flex-wrap gap-2">
          {(["sm", "md", "lg", "xl", "full"] as const).map((size) => (<Drawer key={size}>
              <DrawerTrigger render={<Button variant="outline">{size}</Button>}/>
              <DrawerContent side="right" size={size} title={`Size: ${size}`} footer={<DrawerClose render={<Button>Close</Button>}/>}>
                <p className="text-sm text-muted-foreground">Current drawer size preset is {size}.</p>
              </DrawerContent>
            </Drawer>))}
        </div>),
        },
    ],
    controls: [
        {
            prop: "side",
            type: "select",
            options: ["left", "right", "top", "bottom"],
            defaultValue: "right",
            label: "side",
        },
        {
            prop: "size",
            type: "select",
            options: ["sm", "md", "lg", "xl", "full"],
            defaultValue: "md",
            label: "size",
        },
    ],
    states: [
        { name: "right (default)", render: () => <Demo side="right"/> },
        { name: "left", render: () => <Demo side="left"/> },
        { name: "top", render: () => <Demo side="top"/> },
        { name: "bottom", render: () => <Demo side="bottom"/> },
        { name: "Title-row actions (extra)", render: () => <ExtraDemo /> },
    ],
    renderWithProps: (p) => (<Demo side={(p.side as DrawerSide) ?? "right"} size={(p.size as DrawerSize) ?? "md"}/>),
    toCode: (p) => `<Drawer>
  <DrawerTrigger render={<Button>Open</Button>} />
  <DrawerContent
    side="${p.side}"
    size="${p.size}"
    title="Settings Panel"
    footer={<>
      <DrawerClose render={<Button variant="outline">Cancel</Button>} />
      <DrawerClose render={<Button>Save</Button>} />
    </>}
  >
    {/* Text (extremely long automatic scrolling, footer nail bottom) */}
  </DrawerContent>
</Drawer>`,
};
