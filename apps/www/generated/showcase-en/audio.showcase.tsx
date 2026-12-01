"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Audio } from "../../../../packages/ui/src/audio/audio";
const SAMPLE_AUDIO = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
export const audioShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Form preview (md)",
            description: "Default layout for previewing uploaded audio in forms with title, play/pause, seek bar, and mute.",
            code: `<Audio src={url} title="campaign-bgm.mp3" defaultDuration={125} />`,
            render: () => (<Audio src={SAMPLE_AUDIO} title="campaign-bgm.mp3" defaultDuration={125} className="max-w-md"/>),
        },
        {
            title: "Compact table cell player (sm)",
            description: "size=\"sm\" is a 32px single-row bar that fits directly inside admin table cells.",
            code: `<Audio src={url} size="sm" defaultDuration={48} />`,
            render: () => (<Audio src={SAMPLE_AUDIO} size="sm" defaultDuration={48} className="max-w-xs"/>),
        },
    ],
    controls: [
        { prop: "size", type: "select", options: ["sm", "md"], defaultValue: "md", label: "Size" },
        { prop: "disabled", type: "boolean", defaultValue: false, label: "Disabled" },
    ],
    states: [
        {
            name: "Default (md)",
            render: () => <Audio src={SAMPLE_AUDIO} title="Sample audio" defaultDuration={90} className="max-w-sm"/>,
        },
        {
            name: "Compact (sm)",
            render: () => <Audio src={SAMPLE_AUDIO} size="sm" defaultDuration={45} className="max-w-xs"/>,
        },
        {
            name: "Disabled",
            render: () => <Audio src={SAMPLE_AUDIO} title="Unavailable" defaultDuration={90} disabled className="max-w-sm"/>,
        },
    ],
    renderWithProps: (p) => (<Audio src={SAMPLE_AUDIO} title="campaign-bgm.mp3" size={p.size as "sm" | "md"} disabled={Boolean(p.disabled)} defaultDuration={125} className="max-w-md"/>),
    toCode: (p) => `<Audio src="/audio/bgm.mp3" size="${p.size}"${p.disabled ? " disabled" : ""} defaultDuration={125} />`,
};
