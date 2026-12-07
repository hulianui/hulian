"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Dialog, DialogTrigger, DialogClose, DialogContent } from "../../../../packages/ui/src/dialog/dialog";
import type { DialogSize } from "../../../../packages/ui/src/dialog/dialog.types";
import { Button } from "../../../../packages/ui/src/button/button";
function Demo({ size = "sm" }: {
    size?: DialogSize;
}) {
    return (<Dialog>
      <DialogTrigger render={<Button variant="outline">Open dialog box</Button>}/>
      <DialogContent size={size} title="Hulian Dialog Box" description="Portal + focus trap Verification: Tab does not come out of the frame, Esc closes, and the focus returns to the trigger button.">
        <div className="flex justify-end gap-2">
          <DialogClose render={<Button variant="ghost">Cancel</Button>}/>
          <DialogClose render={<Button>OK</Button>}/>
        </div>
      </DialogContent>
    </Dialog>);
}
export const dialogShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Trigger, Portal + focus trap: Esc close, focus return trigger button.",
            code: `<Dialog>
  <DialogTrigger render={<Button variant="outline">Open dialog box</Button>} />
  <DialogContent title="Hulian Dialog Box" description="Auxiliary explanation copy under the title.">
    <div className="flex justify-end gap-2">
      <DialogClose render={<Button variant="ghost">Cancel</Button>} />
      <DialogClose render={<Button>OK</Button>} />
    </div>
  </DialogContent>
</Dialog>`,
            render: () => <Demo />,
        },
        {
            title: "footer operating area",
            description: "Use footer slot to place the bottom operation button, automatically with top divider and right alignment.",
            code: `<Dialog>
  <DialogTrigger render={<Button>Delete item</Button>} />
  <DialogContent
    title="Confirm deletion"
    description="This operation is irreversible. Are you sure you want to delete this item?"
    footer={
      <>
        <DialogClose render={<Button variant="ghost">Cancel</Button>} />
        <DialogClose render={<Button tone="danger">Delete</Button>} />
      </>
    }
  />
</Dialog>`,
            render: () => (<Dialog>
          <DialogTrigger render={<Button>Delete item</Button>}/>
          <DialogContent title="Confirm deletion" description="This operation is irreversible. Are you sure you want to delete this item?" footer={<>
                <DialogClose render={<Button variant="ghost">Cancel</Button>}/>
                <DialogClose render={<Button tone="danger">Delete</Button>}/>
              </>}/>
        </Dialog>),
        },
        {
            title: "Open by default",
            description: "Uncontrolled use defaultOpen to make the dialog box expand initially.",
            code: `<Dialog defaultOpen>
  <DialogTrigger render={<Button variant="outline">Open dialog box</Button>} />
  <DialogContent title="Welcome" description="The dialog box is initially open.">
    <div className="flex justify-end">
      <DialogClose render={<Button>Got it</Button>} />
    </div>
  </DialogContent>
</Dialog>`,
            render: () => (<Dialog defaultOpen>
          <DialogTrigger render={<Button variant="outline">Open dialog box</Button>}/>
          <DialogContent title="Welcome" description="The dialog box is initially open.">
            <div className="flex justify-end">
              <DialogClose render={<Button>Got it</Button>}/>
            </div>
          </DialogContent>
        </Dialog>),
        },
        {
            title: "Draggable",
            description: "draggable turns the title row into a handle: hold the title to move the dialog aside and see the page underneath; buttons in extra on the right of the title still click.",
            code: `<Dialog>
  <DialogTrigger render={<Button variant="outline">Open draggable dialog</Button>} />
  <DialogContent
    draggable
    title="Select attachment"
    description="Hold the title to drag."
    extra={<Button size="sm" variant="ghost">Refresh</Button>}
    footer={<DialogClose render={<Button>Done</Button>} />}
  >
    <p className="text-sm text-muted-foreground">Once the dialog is moved aside, the page content underneath stays visible.</p>
  </DialogContent>
</Dialog>`,
            render: () => (<Dialog>
          <DialogTrigger render={<Button variant="outline">Open draggable dialog</Button>}/>
          <DialogContent draggable title="Select attachment" description="Hold the title to drag." extra={<Button size="sm" variant="ghost">
                Refresh
              </Button>} footer={<DialogClose render={<Button>Complete</Button>}/>}>
            <p className="text-sm text-muted-foreground">Once the dialog is moved aside, the page content underneath stays visible.</p>
          </DialogContent>
        </Dialog>),
        },
        {
            title: "Size Presets",
            description: "size controls the dialog width preset: sm (default 28rem), md (34rem), lg (42rem, ideal for two-column forms), xl (52rem, for complex configs or data previews).",
            code: `<>
  {(["sm", "md", "lg", "xl"] as const).map((size) => (
    <Dialog key={size}>
      <DialogTrigger render={<Button variant="outline">{size}</Button>} />
      <DialogContent
        size={size}
        title={\`Size: \${size}\`}
        description="Each preset is capped by viewport width so it won't overflow on narrow screens."
        footer={<DialogClose render={<Button>Close</Button>} />}
      >
        <p className="text-sm text-muted-foreground">Current dialog width preset is {size}.</p>
      </DialogContent>
    </Dialog>
  ))}
</>`,
            render: () => (<div className="flex flex-wrap gap-2">
          {(["sm", "md", "lg", "xl"] as const).map((size) => (<Dialog key={size}>
              <DialogTrigger render={<Button variant="outline">{size}</Button>}/>
              <DialogContent size={size} title={`Size: ${size}`} description="Each preset is capped by viewport width so it won't overflow on narrow screens." footer={<DialogClose render={<Button>Close</Button>}/>}>
                <p className="text-sm text-muted-foreground">Current dialog width preset is {size}.</p>
              </DialogContent>
            </Dialog>))}
        </div>),
        },
    ],
    controls: [
        {
            prop: "size",
            type: "select",
            options: ["sm", "md", "lg", "xl"],
            defaultValue: "sm",
            label: "Size",
        },
    ],
    states: [{ name: "default", render: () => <Demo /> }],
    renderWithProps: (p) => <Demo size={(p.size as DialogSize) ?? "sm"}/>,
    toCode: (p) => `<Dialog>
  <DialogTrigger render={<Button>Open</Button>} />
  <DialogContent size="${p.size}" title="Title" description="...">
    {/* Content */}
  </DialogContent>
</Dialog>`,
};
