"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { demoImage } from "../../../../packages/ui/src/lib/demo-image";
import { ImageViewer, type ImageViewerLensConfig } from "../../../../packages/ui/src/image-viewer/image-viewer";
const IMAGES = [1, 2, 3, 4, 5, 6].map((i) => ({
    src: demoImage(`hulian-${i}`, 1200, 800),
    alt: `Sample image ${i}`,
    caption: `Hulian ImageViewer \u00B7 Sample picture ${i}(Scroll wheel to zoom / double click / \u2190 \u2192 page turning)`,
}));
function Demo({ images = IMAGES, label = "Open viewer", lens = false, }: {
    images?: typeof IMAGES;
    label?: string;
    lens?: boolean | ImageViewerLensConfig;
}) {
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);
    return (<>
      <button type="button" onClick={() => {
            setIndex(0);
            setOpen(true);
        }} className="rounded-[var(--radius)] border border-border bg-surface px-4 py-2 text-sm text-foreground transition-colors hover:bg-foreground/5">
        {label}
      </button>
      <ImageViewer open={open} onOpenChange={setOpen} images={images} index={index} onIndexChange={setIndex} lens={lens}/>
    </>);
}
export const imageViewerShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Controlled usage",
            description: "open / index are all controlled; click the trigger button to set open=true to open full screen Lightbox, support wheel zoom, double-click 1x/2x, \u2190 \u2192 Turn page, Esc close.",
            code: `const [open, setOpen] = useState(false);
const [index, setIndex] = useState(0);

<>
  <button onClick={() => { setIndex(0); setOpen(true); }}>
    Open viewer
  </button>
  <ImageViewer
    open={open}
    onOpenChange={setOpen}
    images={[
      { src: "/a.jpg", alt: "A", caption: "Description A" },
      { src: "/b.jpg", alt: "B", caption: "Description B" },
    ]}
    index={index}
    onIndexChange={setIndex}
  />
</>`,
            render: () => <Demo />,
        },
        {
            title: "Single picture (no page turning)",
            description: "images When there is only one image, the left and right page buttons and bottom thumbnail bar are not rendered, only zoom/close is retained.",
            code: `<ImageViewer
  open={open}
  onOpenChange={setOpen}
  images={[{ src: "/poster.jpg", alt: "Poster", caption: "Activity Main Visual" }]}
  index={0}
  onIndexChange={() => {}}
/>`,
            render: () => <Demo images={[IMAGES[0]]} label="View large image"/>,
        },
        {
            title: "Hover magnifier (lens)",
            description: "Pass lens={true} or { zoom, size, defaultEnabled } to show a circular magnifier when hovering at 1x zoom; toggle via the top bar button or L key.",
            code: `<ImageViewer
  open={open}
  onOpenChange={setOpen}
  images={images}
  index={index}
  onIndexChange={setIndex}
  lens={{ zoom: 2.5, size: 180, defaultEnabled: true }}
/>`,
            render: () => (<Demo label="Open viewer (with magnifier)" lens={{ zoom: 2.5, size: 180, defaultEnabled: true }}/>),
        },
    ],
    controls: [
        { prop: "lens", type: "boolean", defaultValue: false, label: "Hover magnifier" },
    ],
    states: [
        { name: "default", render: () => <Demo /> },
        { name: "Hover magnifier (lens)", render: () => <Demo lens label="Open viewer (with magnifier)"/> },
    ],
    renderWithProps: (p) => <Demo lens={Boolean(p.lens)}/>,
    toCode: (p) => {
        const lens = Boolean(p.lens);
        const lines = [
            "const [open, setOpen] = useState(false);",
            "const [index, setIndex] = useState(0);",
            "",
            "<ImageViewer",
            "  open={open}",
            "  onOpenChange={setOpen}",
            "  images={[{ src: '/a.jpg', alt: 'A', caption: 'Description' }, /* ... */]}",
            "  index={index}",
            "  onIndexChange={setIndex}",
        ];
        if (lens)
            lines.push("  lens");
        lines.push("/>");
        return lines.join("\n");
    },
};
