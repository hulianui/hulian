"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Switch } from "../../../../packages/ui/src/switch/switch";
function Controlled(p: Record<string, unknown>) {
    const [on, setOn] = useState(false);
    return (<Switch checked={on} onCheckedChange={setOn} size={(p.size as "sm" | "md" | "lg") ?? "md"} touchTarget={p.touchTarget as boolean} disabled={p.disabled as boolean} aria-label="demo"/>);
}
export const switchShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "Off by default, click the toggle switch.",
            code: `<Switch aria-label="Switch" />`,
            render: () => <Switch aria-label="Switch"/>,
        },
        {
            title: "Enabled by default",
            description: "For uncontrolled writing, use defaultChecked to set the initial open state.",
            code: `<Switch defaultChecked aria-label="Switch" />`,
            render: () => <Switch defaultChecked aria-label="Switch"/>,
        },
        {
            title: "Disabled",
            description: "disabled Lock switch, both off/on states can be disabled.",
            code: `<>
  <Switch disabled aria-label="Disable-Off" />
  <Switch disabled defaultChecked aria-label="Disable-On" />
</>`,
            render: () => (<div className="flex items-center gap-4">
          <Switch disabled aria-label="Disable-Off"/>
          <Switch disabled defaultChecked aria-label="Disable-On"/>
        </div>),
        },
        {
            title: "With caption",
            description: "Pass text via label or children; the component automatically wraps it with <label> so clicking the text also toggles the switch.",
            code: `<>
  <Switch defaultChecked label="Receive notifications" />
  <Switch>Enable dark mode</Switch>
</>`,
            render: () => (<div className="flex flex-wrap items-center gap-6">
          <Switch defaultChecked label="Receive notifications"/>
          <Switch>Enable dark mode</Switch>
        </div>),
        },
        {
            title: "Size",
            description: "Available in sm, md, and lg sizes (default md); track and thumb scale together.",
            code: `<>
  <Switch size="sm" defaultChecked label="sm" />
  <Switch size="md" defaultChecked label="md" />
  <Switch size="lg" defaultChecked label="lg" />
</>`,
            render: () => (<div className="flex flex-wrap items-center gap-6">
          <Switch size="sm" defaultChecked label="sm"/>
          <Switch size="md" defaultChecked label="md"/>
          <Switch size="lg" defaultChecked label="lg"/>
        </div>),
        },
        {
            title: "Expanded touch target (touchTarget)",
            description: "touchTarget expands an invisible >=44px hit area without changing visuals or layout space, ideal for mobile.",
            code: `<Switch touchTarget defaultChecked label="Mobile touch target" />`,
            render: () => <Switch touchTarget defaultChecked label="Mobile touch target"/>,
        },
    ],
    controls: [
        { prop: "size", type: "select", options: ["sm", "md", "lg"], defaultValue: "md" },
        { prop: "touchTarget", type: "boolean", defaultValue: false },
        { prop: "disabled", type: "boolean", defaultValue: false },
    ],
    states: [
        { name: "off", render: () => <Switch aria-label="off"/> },
        { name: "on", render: () => <Switch defaultChecked aria-label="on"/> },
        { name: "disabled", render: () => <Switch disabled aria-label="disabled"/> },
        { name: "disabled-on", render: () => <Switch disabled defaultChecked aria-label="disabled-on"/> },
    ],
    renderWithProps: (p) => <Controlled {...p}/>,
    toCode: (p) => {
        const size = p.size && p.size !== "md" ? ` size="${p.size}"` : "";
        const touch = p.touchTarget ? " touchTarget" : "";
        const dis = p.disabled ? " disabled" : "";
        return `<Switch${size}${touch}${dis} />`;
    },
};
