"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { Switch } from "./switch";

function Controlled(p: Record<string, unknown>) {
  const [on, setOn] = useState(false);
  return (
    <Switch
      checked={on}
      onCheckedChange={setOn}
      size={(p.size as "sm" | "md" | "lg") ?? "md"}
      touchTarget={p.touchTarget as boolean}
      disabled={p.disabled as boolean}
      aria-label="demo"
    />
  );
}

export const switchShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "默认关闭，点击切换开关。",
      code: `<Switch aria-label="开关" />`,
      render: () => <Switch aria-label="开关" />,
    },
    {
      title: "默认开启",
      description: "非受控写法用 defaultChecked 设初始开启态。",
      code: `<Switch defaultChecked aria-label="开关" />`,
      render: () => <Switch defaultChecked aria-label="开关" />,
    },
    {
      title: "禁用",
      description: "disabled 锁定开关，关/开两态均可禁用。",
      code: `<>
  <Switch disabled aria-label="禁用-关" />
  <Switch disabled defaultChecked aria-label="禁用-开" />
</>`,
      render: () => (
        <div className="flex items-center gap-4">
          <Switch disabled aria-label="禁用-关" />
          <Switch disabled defaultChecked aria-label="禁用-开" />
        </div>
      ),
    },
    {
      title: "带说明文字",
      description: "通过 label 或 children 传入文案，组件自动用 <label> 关联，点击文字也能切换。",
      code: `<>
  <Switch defaultChecked label="接收通知" />
  <Switch>启用暗色模式</Switch>
</>`,
      render: () => (
        <div className="flex flex-wrap items-center gap-6">
          <Switch defaultChecked label="接收通知" />
          <Switch>启用暗色模式</Switch>
        </div>
      ),
    },
    {
      title: "尺寸",
      description: "提供 sm / md / lg 三档尺寸，轨道与旋钮成对缩放，默认 md。",
      code: `<>
  <Switch size="sm" defaultChecked label="sm" />
  <Switch size="md" defaultChecked label="md" />
  <Switch size="lg" defaultChecked label="lg" />
</>`,
      render: () => (
        <div className="flex flex-wrap items-center gap-6">
          <Switch size="sm" defaultChecked label="sm" />
          <Switch size="md" defaultChecked label="md" />
          <Switch size="lg" defaultChecked label="lg" />
        </div>
      ),
    },
    {
      title: "扩大触控区（touchTarget）",
      description: "touchTarget 扩展不可见的 ≥44px 命中区，不改视觉也不占布局，适合移动端。",
      code: `<Switch touchTarget defaultChecked label="移动端触控区" />`,
      render: () => <Switch touchTarget defaultChecked label="移动端触控区" />,
    },
  ],
  controls: [
    { prop: "size", type: "select", options: ["sm", "md", "lg"], defaultValue: "md" },
    { prop: "touchTarget", type: "boolean", defaultValue: false },
    { prop: "disabled", type: "boolean", defaultValue: false },
  ],
  states: [
    { name: "off", render: () => <Switch aria-label="off" /> },
    { name: "on", render: () => <Switch defaultChecked aria-label="on" /> },
    { name: "disabled", render: () => <Switch disabled aria-label="disabled" /> },
    { name: "disabled-on", render: () => <Switch disabled defaultChecked aria-label="disabled-on" /> },
  ],
  renderWithProps: (p) => <Controlled {...p} />,
  toCode: (p) => {
    const size = p.size && p.size !== "md" ? ` size="${p.size}"` : "";
    const touch = p.touchTarget ? " touchTarget" : "";
    const dis = p.disabled ? " disabled" : "";
    return `<Switch${size}${touch}${dis} />`;
  },
};
