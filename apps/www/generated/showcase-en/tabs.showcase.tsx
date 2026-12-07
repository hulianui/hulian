"use client";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Tabs, TabsList, TabsTab, TabsPanel } from "../../../../packages/ui/src/tabs/tabs";
import type { TabsIndicator, TabsShape, TabsTone } from "../../../../packages/ui/src/tabs/tabs.types";
import { useState } from "react";
import { Blocks, Component, PanelsTopLeft } from "lucide-react";
import { IconTile } from "../../../../packages/ui/src/icon-tile";
import { Tag } from "../../../../packages/ui/src/tag";
import { Text } from "../../../../packages/ui/src/text";
type TabsVariant = "underline" | "solid" | "pill" | "card";
function Demo({ variant, size, tone, shape, indicator, }: {
    variant: TabsVariant;
    size?: "sm" | "md";
    tone?: TabsTone;
    shape?: TabsShape;
    indicator?: TabsIndicator;
}) {
    return (<Tabs defaultValue="account" className="w-80">
      <TabsList variant={variant} size={size} tone={tone} shape={shape} indicator={indicator}>
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="password">Password</TabsTab>
        <TabsTab value="team" disabled>
          Team
        </TabsTab>
      </TabsList>
      <TabsPanel value="account">Manage your account information and preferences.</TabsPanel>
      <TabsPanel value="password">Change the login password here.</TabsPanel>
      <TabsPanel value="team">Invite members and assign roles.</TabsPanel>
    </Tabs>);
}
const CARDS = [
    { value: "components", title: "Components", desc: "Accessible, themeable building blocks", Icon: Component },
    { value: "blocks", title: "Blocks", desc: "Sections you drop into a page", Icon: Blocks },
    { value: "pages", title: "Pages", desc: "Complete pages: dashboards, settings, sign-in", Icon: PanelsTopLeft },
];
function CardTabsDemo({ autoPlay }: {
    autoPlay?: number;
}) {
    const [tab, setTab] = useState<unknown>("components");
    return (<Tabs value={tab} onValueChange={setTab} orientation="vertical" autoPlay={autoPlay} className="grid w-full gap-6 sm:grid-cols-[18rem_1fr]">
      <TabsList variant="card" aria-label="Product lines">
        {CARDS.map(({ value, title, desc, Icon }) => (<TabsTab key={value} value={value}>
            <IconTile tone={tab === value ? "brand" : "neutral"} variant={tab === value ? "solid" : "soft"}>
              <Icon />
            </IconTile>
            <span className="min-w-0">
              <Text weight="semibold">{title}</Text>
              <Text size="sm" tone="muted">
                {desc}
              </Text>
            </span>
          </TabsTab>))}
      </TabsList>
      {CARDS.map(({ value, title }) => (<TabsPanel key={value} value={value} className="mt-0 grid place-items-center rounded-xl border border-border p-8">
          {title}Preview
        </TabsPanel>))}
    </Tabs>);
}
export const tabsShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Basic usage",
            description: "TabsList installs TabsTab, and each TabsPanel corresponds to value; defaultValue sets the initial selection page.",
            code: `<Tabs defaultValue="account" className="w-80">
  <TabsList>
    <TabsTab value="account">Account</TabsTab>
    <TabsTab value="password">Password</TabsTab>
  </TabsList>
  <TabsPanel value="account">Manage your account information and preferences. </TabsPanel>
  <TabsPanel value="password">Change the login password here. </TabsPanel>
</Tabs>`,
            render: () => (<Tabs defaultValue="account" className="w-80">
          <TabsList>
            <TabsTab value="account">Account</TabsTab>
            <TabsTab value="password">Password</TabsTab>
          </TabsList>
          <TabsPanel value="account">Manage your account information and preferences.</TabsPanel>
          <TabsPanel value="password">Change the login password here.</TabsPanel>
        </Tabs>),
        },
        {
            title: "Segmented Pill Skin",
            description: "TabsList Add variant=\"solid\" to switch to segmented pill track, and the selected state will slide smoothly by the slider.",
            code: `<Tabs defaultValue="account" className="w-80">
  <TabsList variant="solid">
    <TabsTab value="account">Account</TabsTab>
    <TabsTab value="password">Password</TabsTab>
    <TabsTab value="team">Team</TabsTab>
  </TabsList>
  <TabsPanel value="account">Account panel. </TabsPanel>
  <TabsPanel value="password">Password panel. </TabsPanel>
  <TabsPanel value="team">Team Panel. </TabsPanel>
</Tabs>`,
            render: () => (<Tabs defaultValue="account" className="w-80">
          <TabsList variant="solid">
            <TabsTab value="account">Account</TabsTab>
            <TabsTab value="password">Password</TabsTab>
            <TabsTab value="team">Team</TabsTab>
          </TabsList>
          <TabsPanel value="account">Account Panel.</TabsPanel>
          <TabsPanel value="password">Password panel.</TabsPanel>
          <TabsPanel value="team">Team Panel.</TabsPanel>
        </Tabs>),
        },
        {
            title: "Semantic tone",
            description: "Add tone to TabsList to switch active semantic colors: solid / pill uses a white background with semantic text, and underline updates its indicator color. Defaults to brand; pass tone=\"neutral\" explicitly for a neutral active state.",
            code: `<Tabs defaultValue="account" className="w-80">
  <TabsList variant="solid" tone="success">
    <TabsTab value="account">Account</TabsTab>
    <TabsTab value="password">Password</TabsTab>
    <TabsTab value="team">Team</TabsTab>
  </TabsList>
  <TabsPanel value="account">Account panel. </TabsPanel>
  <TabsPanel value="password">Password panel. </TabsPanel>
  <TabsPanel value="team">Team Panel. </TabsPanel>
</Tabs>`,
            render: () => (<div className="flex flex-col gap-4">
          <Tabs defaultValue="account" className="w-80">
            <TabsList variant="solid" tone="success">
              <TabsTab value="account">Account</TabsTab>
              <TabsTab value="password">Password</TabsTab>
              <TabsTab value="team">Team</TabsTab>
            </TabsList>
            <TabsPanel value="account">Account Panel.</TabsPanel>
            <TabsPanel value="password">Password panel.</TabsPanel>
            <TabsPanel value="team">Team Panel.</TabsPanel>
          </Tabs>
          <Tabs defaultValue="account" className="w-80">
            <TabsList tone="neutral">
              <TabsTab value="account">Account</TabsTab>
              <TabsTab value="password">Password</TabsTab>
              <TabsTab value="team">Team</TabsTab>
            </TabsList>
            <TabsPanel value="account">Account Panel.</TabsPanel>
            <TabsPanel value="password">Password panel.</TabsPanel>
            <TabsPanel value="team">Team Panel.</TabsPanel>
          </Tabs>
        </div>),
        },
        {
            title: "Floating pill variant and full-pill shape (variant=pill / shape=pill)",
            description: "variant=\"pill\" removes the outer recessed track and floats the active tab as a white rounded pill; shape=\"pill\" makes the track, thumb, and tabs fully rounded (rounded-full).",
            code: `<Tabs defaultValue="all" className="w-80">
  <TabsList variant="pill" shape="pill">
    <TabsTab value="all">All</TabsTab>
    <TabsTab value="active">Active</TabsTab>
    <TabsTab value="done">Completed</TabsTab>
  </TabsList>
  <TabsPanel value="all">All items.</TabsPanel>
  <TabsPanel value="active">Active items.</TabsPanel>
  <TabsPanel value="done">Completed items.</TabsPanel>
</Tabs>`,
            render: () => (<div className="flex flex-col gap-4">
          <Tabs defaultValue="all" className="w-80">
            <TabsList variant="pill" shape="pill">
              <TabsTab value="all">All</TabsTab>
              <TabsTab value="active">Ongoing</TabsTab>
              <TabsTab value="done">Completed</TabsTab>
            </TabsList>
            <TabsPanel value="all">All items.</TabsPanel>
            <TabsPanel value="active">Active items.</TabsPanel>
            <TabsPanel value="done">Completed items.</TabsPanel>
          </Tabs>
          <Tabs defaultValue="all" className="w-80">
            <TabsList variant="solid" shape="pill">
              <TabsTab value="all">All</TabsTab>
              <TabsTab value="active">Ongoing</TabsTab>
              <TabsTab value="done">Completed</TabsTab>
            </TabsList>
            <TabsPanel value="all">All items.</TabsPanel>
            <TabsPanel value="active">Active items.</TabsPanel>
            <TabsPanel value="done">Completed items.</TabsPanel>
          </Tabs>
        </div>),
        },
        {
            title: "Dot indicator (indicator=dot)",
            description: "indicator=\"dot\" keeps active text high-contrast and renders a 6px dot linked to tone on its left, ideal for understated pill switches or category bars.",
            code: `<Tabs defaultValue="featured" className="w-80">
  <TabsList variant="pill" shape="pill" indicator="dot">
    <TabsTab value="featured">Featured</TabsTab>
    <TabsTab value="latest">Latest</TabsTab>
    <TabsTab value="popular">Popular</TabsTab>
  </TabsList>
  <TabsPanel value="featured">Featured content.</TabsPanel>
  <TabsPanel value="latest">Latest content.</TabsPanel>
  <TabsPanel value="popular">Popular content.</TabsPanel>
</Tabs>`,
            render: () => (<Tabs defaultValue="featured" className="w-80">
          <TabsList variant="pill" shape="pill" indicator="dot">
            <TabsTab value="featured">Recommended</TabsTab>
            <TabsTab value="latest">Latest</TabsTab>
            <TabsTab value="popular">Popular</TabsTab>
          </TabsList>
          <TabsPanel value="featured">Featured content.</TabsPanel>
          <TabsPanel value="latest">Latest content.</TabsPanel>
          <TabsPanel value="popular">Popular content.</TabsPanel>
        </Tabs>),
        },
        {
            title: "Inline switcher (size=sm)",
            description: "Use sm when the tab bar shares a row with a heading or a search box: 28px track and 24px tab for text only, against 40 / 32 for md. Give the count Tag its own size=\"sm\" as well, or the default md at 24px pushes the tab back up.",
            code: `<div className="flex items-center gap-2">
  <span className="text-sm font-semibold">Ticket board</span>
  <Tabs defaultValue="open">
    <TabsList variant="solid" size="sm">
      <TabsTab value="open">Pending<Tag size="sm" className="ml-1.5">2</Tag></TabsTab>
      <TabsTab value="done">Completed<Tag size="sm" className="ml-1.5">7</Tag></TabsTab>
    </TabsList>
    <TabsPanel value="open">Pending tickets.</TabsPanel>
    <TabsPanel value="done">Completed tickets.</TabsPanel>
  </Tabs>
</div>`,
            render: () => (<div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Ticket board</span>
          <Tabs defaultValue="open">
            <TabsList variant="solid" size="sm">
              <TabsTab value="open">
                Pending
                <Tag size="sm" className="ml-1.5">
                  2
                </Tag>
              </TabsTab>
              <TabsTab value="done">
                Completed
                <Tag size="sm" className="ml-1.5">
                  7
                </Tag>
              </TabsTab>
            </TabsList>
            <TabsPanel value="open">Pending tickets.</TabsPanel>
            <TabsPanel value="done">Completed tickets.</TabsPanel>
          </Tabs>
        </div>),
        },
        {
            title: "Disable a page",
            description: "Add disabled to TabsTab. This page cannot be clicked or keyboard focused, and other pages can be switched normally.",
            code: `<Tabs defaultValue="a" className="w-80">
  <TabsList>
    <TabsTab value="a">Available</TabsTab>
    <TabsTab value="b" disabled>Disable</TabsTab>
    <TabsTab value="c">Available</TabsTab>
  </TabsList>
  <TabsPanel value="a">First panel. </TabsPanel>
  <TabsPanel value="b">Unreachable. </TabsPanel>
  <TabsPanel value="c">Third panel. </TabsPanel>
</Tabs>`,
            render: () => (<Tabs defaultValue="a" className="w-80">
          <TabsList>
            <TabsTab value="a">Available</TabsTab>
            <TabsTab value="b" disabled>
              Disabled
            </TabsTab>
            <TabsTab value="c">Available</TabsTab>
          </TabsList>
          <TabsPanel value="a">First panel.</TabsPanel>
          <TabsPanel value="b">Not reachable.</TabsPanel>
          <TabsPanel value="c">Third panel.</TabsPanel>
        </Tabs>),
        },
        {
            title: "Vertical arrangement",
            description: "Tabs Add orientation=\"vertical\", tab lines are arranged vertically, and the direction keys switch up and down.",
            code: `<Tabs defaultValue="general" orientation="vertical" className="flex w-96 gap-4">
  <TabsList className="flex-col items-stretch border-b-0 border-r border-border">
    <TabsTab value="general">General</TabsTab>
    <TabsTab value="security">Safety</TabsTab>
    <TabsTab value="billing">Bill</TabsTab>
  </TabsList>
  <div className="flex-1">
    <TabsPanel value="general">General settings. </TabsPanel>
    <TabsPanel value="security">Security settings. </TabsPanel>
    <TabsPanel value="billing">Bill settings. </TabsPanel>
  </div>
</Tabs>`,
            render: () => (<Tabs defaultValue="general" orientation="vertical" className="flex w-96 gap-4">
          <TabsList className="flex-col items-stretch border-b-0 border-r border-border">
            <TabsTab value="general">General</TabsTab>
            <TabsTab value="security">Security</TabsTab>
            <TabsTab value="billing">Bill</TabsTab>
          </TabsList>
          <div className="flex-1">
            <TabsPanel value="general">General settings.</TabsPanel>
            <TabsPanel value="security">Security settings.</TabsPanel>
            <TabsPanel value="billing">Billing settings.</TabsPanel>
          </div>
        </Tabs>),
        },
        {
            title: "Cards with auto-advance",
            description: "With TabsList variant=\"card\" each tab is a card with a description; Tabs autoPlay advances at a steady pace while nobody interacts, switching when the bar under the selected card fills, pausing on hover, and stopping once a tab is picked.",
            code: `<Tabs value={tab} onValueChange={setTab} orientation="vertical" autoPlay={5000}>
  <TabsList variant="card" aria-label="Product lines">
    <TabsTab value="components">
      <IconTile tone={tab === "components" ? "brand" : "neutral"} variant={tab === "components" ? "solid" : "soft"}>
        <Component />
      </IconTile>
      <span>
        <Text weight="semibold">Components</Text>
        <Text size="sm" tone="muted">Accessible, themeable building blocks</Text>
      </span>
    </TabsTab>
    \u2026
  </TabsList>
  <TabsPanel value="components">\u2026</TabsPanel>
</Tabs>`,
            render: () => <CardTabsDemo autoPlay={5000}/>,
        },
    ],
    controls: [
        {
            prop: "variant",
            type: "select",
            options: ["underline", "solid", "pill", "card"],
            defaultValue: "underline",
            label: "Skin",
        },
        {
            prop: "size",
            type: "select",
            options: ["sm", "md"],
            defaultValue: "md",
            label: "Size",
        },
        {
            prop: "tone",
            type: "select",
            options: ["brand", "neutral", "success", "warning", "danger"],
            defaultValue: "brand",
            label: "Semantic tones",
        },
        {
            prop: "shape",
            type: "select",
            options: ["rounded", "pill"],
            defaultValue: "rounded",
            label: "Rounded corners",
        },
        {
            prop: "indicator",
            type: "select",
            options: ["text", "dot"],
            defaultValue: "text",
            label: "Indicator mode",
        },
    ],
    states: [
        { name: "underline", render: () => <Demo variant="underline"/> },
        { name: "solid", render: () => <Demo variant="solid"/> },
        { name: "pill \u00B7 shape=pill", render: () => <Demo variant="pill" shape="pill"/> },
        { name: "pill \u00B7 indicator=dot", render: () => <Demo variant="pill" shape="pill" indicator="dot"/> },
        { name: "solid \u00B7 size=sm", render: () => <Demo variant="solid" size="sm"/> },
        { name: "solid \u00B7 tone=neutral", render: () => <Demo variant="solid" tone="neutral"/> },
        { name: "underline \u00B7 tone=danger", render: () => <Demo variant="underline" tone="danger"/> },
        {
            name: "disabled tab",
            render: () => (<Tabs defaultValue="a" className="w-80">
          <TabsList>
            <TabsTab value="a">Available</TabsTab>
            <TabsTab value="b" disabled>
              Disabled
            </TabsTab>
            <TabsTab value="c">Available</TabsTab>
          </TabsList>
          <TabsPanel value="a">First panel.</TabsPanel>
          <TabsPanel value="b">Not reachable.</TabsPanel>
          <TabsPanel value="c">Third panel.</TabsPanel>
        </Tabs>),
        },
    ],
    renderWithProps: (p) => (<Demo variant={(p.variant as TabsVariant) ?? "underline"} size={(p.size as "sm" | "md") ?? "md"} tone={(p.tone as TabsTone) ?? "brand"} shape={(p.shape as TabsShape) ?? "rounded"} indicator={(p.indicator as TabsIndicator) ?? "text"}/>),
    toCode: (p) => {
        const attrs = [
            p.variant && p.variant !== "underline" ? `variant="${p.variant}"` : "",
            p.size && p.size !== "md" ? `size="${p.size}"` : "",
            p.tone && p.tone !== "brand" ? `tone="${p.tone}"` : "",
            p.shape && p.shape !== "rounded" ? `shape="${p.shape}"` : "",
            p.indicator && p.indicator !== "text" ? `indicator="${p.indicator}"` : "",
        ]
            .filter(Boolean)
            .join(" ");
        return `<Tabs defaultValue="account">
  <TabsList${attrs ? ` ${attrs}` : ""}>
    <TabsTab value="account">Account</TabsTab>
    <TabsTab value="password">Password</TabsTab>
  </TabsList>
  <TabsPanel value="account">\u2026</TabsPanel>
  <TabsPanel value="password">\u2026</TabsPanel>
</Tabs>`;
    },
};
