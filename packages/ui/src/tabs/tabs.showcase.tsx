"use client";
import type { ShowcaseSpec } from "../showcase/types";
import { Tabs, TabsList, TabsTab, TabsPanel } from "./tabs";
import type { TabsIndicator, TabsShape, TabsTone } from "./tabs.types";
import { useState } from "react";
import { Blocks, Component, PanelsTopLeft } from "lucide-react";
import { IconTile } from "../icon-tile";
import { Tag } from "../tag";
import { Text } from "../text";

type TabsVariant = "underline" | "solid" | "pill" | "card";

function Demo({
  variant,
  size,
  tone,
  shape,
  indicator,
}: {
  variant: TabsVariant;
  size?: "sm" | "md";
  tone?: TabsTone;
  shape?: TabsShape;
  indicator?: TabsIndicator;
}) {
  return (
    <Tabs defaultValue="account" className="w-80">
      <TabsList variant={variant} size={size} tone={tone} shape={shape} indicator={indicator}>
        <TabsTab value="account">账户</TabsTab>
        <TabsTab value="password">密码</TabsTab>
        <TabsTab value="team" disabled>
          团队
        </TabsTab>
      </TabsList>
      <TabsPanel value="account">管理你的账户资料与偏好设置。</TabsPanel>
      <TabsPanel value="password">在这里修改登录密码。</TabsPanel>
      <TabsPanel value="team">邀请成员、分配角色。</TabsPanel>
    </Tabs>
  );
}

const CARDS = [
  { value: "components", title: "组件", desc: "可访问、可换肤的基础组件", Icon: Component },
  { value: "blocks", title: "区块", desc: "拿来就能拼页面的段落", Icon: Blocks },
  { value: "pages", title: "页面", desc: "成型的整页：仪表盘、设置、登录", Icon: PanelsTopLeft },
];

function CardTabsDemo({ autoPlay }: { autoPlay?: number }) {
  const [tab, setTab] = useState<unknown>("components");
  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      orientation="vertical"
      autoPlay={autoPlay}
      className="grid w-full gap-6 sm:grid-cols-[18rem_1fr]"
    >
      <TabsList variant="card" aria-label="产品线">
        {CARDS.map(({ value, title, desc, Icon }) => (
          <TabsTab key={value} value={value}>
            <IconTile
              tone={tab === value ? "brand" : "neutral"}
              variant={tab === value ? "solid" : "soft"}
            >
              <Icon />
            </IconTile>
            <span className="min-w-0">
              <Text weight="semibold">{title}</Text>
              <Text size="sm" tone="muted">
                {desc}
              </Text>
            </span>
          </TabsTab>
        ))}
      </TabsList>
      {CARDS.map(({ value, title }) => (
        <TabsPanel key={value} value={value} className="mt-0 grid place-items-center rounded-xl border border-border p-8">
          {title}预览
        </TabsPanel>
      ))}
    </Tabs>
  );
}

export const tabsShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "TabsList 装 TabsTab，每个 TabsPanel 用 value 与之对应；defaultValue 设初始选中页。",
      code: `<Tabs defaultValue="account" className="w-80">
  <TabsList>
    <TabsTab value="account">账户</TabsTab>
    <TabsTab value="password">密码</TabsTab>
  </TabsList>
  <TabsPanel value="account">管理你的账户资料与偏好设置。</TabsPanel>
  <TabsPanel value="password">在这里修改登录密码。</TabsPanel>
</Tabs>`,
      render: () => (
        <Tabs defaultValue="account" className="w-80">
          <TabsList>
            <TabsTab value="account">账户</TabsTab>
            <TabsTab value="password">密码</TabsTab>
          </TabsList>
          <TabsPanel value="account">管理你的账户资料与偏好设置。</TabsPanel>
          <TabsPanel value="password">在这里修改登录密码。</TabsPanel>
        </Tabs>
      ),
    },
    {
      title: "分段药丸皮肤",
      description: "TabsList 加 variant=\"solid\" 切换为分段药丸轨道，选中态由滑块平滑滑动。",
      code: `<Tabs defaultValue="account" className="w-80">
  <TabsList variant="solid">
    <TabsTab value="account">账户</TabsTab>
    <TabsTab value="password">密码</TabsTab>
    <TabsTab value="team">团队</TabsTab>
  </TabsList>
  <TabsPanel value="account">账户面板。</TabsPanel>
  <TabsPanel value="password">密码面板。</TabsPanel>
  <TabsPanel value="team">团队面板。</TabsPanel>
</Tabs>`,
      render: () => (
        <Tabs defaultValue="account" className="w-80">
          <TabsList variant="solid">
            <TabsTab value="account">账户</TabsTab>
            <TabsTab value="password">密码</TabsTab>
            <TabsTab value="team">团队</TabsTab>
          </TabsList>
          <TabsPanel value="account">账户面板。</TabsPanel>
          <TabsPanel value="password">密码面板。</TabsPanel>
          <TabsPanel value="team">团队面板。</TabsPanel>
        </Tabs>
      ),
    },
    {
      title: "语义色档（tone）",
      description:
        "TabsList 加 tone 切换选中态语义色：solid / pill 为白底配语义文字，underline 下划线同步变色。默认 brand（品牌色）；需要中性选中态时显式传 tone=\"neutral\"。",
      code: `<Tabs defaultValue="account" className="w-80">
  <TabsList variant="solid" tone="success">
    <TabsTab value="account">账户</TabsTab>
    <TabsTab value="password">密码</TabsTab>
    <TabsTab value="team">团队</TabsTab>
  </TabsList>
  <TabsPanel value="account">账户面板。</TabsPanel>
  <TabsPanel value="password">密码面板。</TabsPanel>
  <TabsPanel value="team">团队面板。</TabsPanel>
</Tabs>`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Tabs defaultValue="account" className="w-80">
            <TabsList variant="solid" tone="success">
              <TabsTab value="account">账户</TabsTab>
              <TabsTab value="password">密码</TabsTab>
              <TabsTab value="team">团队</TabsTab>
            </TabsList>
            <TabsPanel value="account">账户面板。</TabsPanel>
            <TabsPanel value="password">密码面板。</TabsPanel>
            <TabsPanel value="team">团队面板。</TabsPanel>
          </Tabs>
          <Tabs defaultValue="account" className="w-80">
            <TabsList tone="neutral">
              <TabsTab value="account">账户</TabsTab>
              <TabsTab value="password">密码</TabsTab>
              <TabsTab value="team">团队</TabsTab>
            </TabsList>
            <TabsPanel value="account">账户面板。</TabsPanel>
            <TabsPanel value="password">密码面板。</TabsPanel>
            <TabsPanel value="team">团队面板。</TabsPanel>
          </Tabs>
        </div>
      ),
    },
    {
      title: "浮块皮肤与全圆胶囊（variant=pill / shape=pill）",
      description:
        "variant=\"pill\" 去掉外层凹槽底，选中项浮起纯白圆角块；shape=\"pill\" 让轨道、滑块与 tab 均为全圆胶囊（rounded-full）。",
      code: `<Tabs defaultValue="all" className="w-80">
  <TabsList variant="pill" shape="pill">
    <TabsTab value="all">全部</TabsTab>
    <TabsTab value="active">进行中</TabsTab>
    <TabsTab value="done">已完成</TabsTab>
  </TabsList>
  <TabsPanel value="all">全部条目。</TabsPanel>
  <TabsPanel value="active">进行中的条目。</TabsPanel>
  <TabsPanel value="done">已完成的条目。</TabsPanel>
</Tabs>`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Tabs defaultValue="all" className="w-80">
            <TabsList variant="pill" shape="pill">
              <TabsTab value="all">全部</TabsTab>
              <TabsTab value="active">进行中</TabsTab>
              <TabsTab value="done">已完成</TabsTab>
            </TabsList>
            <TabsPanel value="all">全部条目。</TabsPanel>
            <TabsPanel value="active">进行中的条目。</TabsPanel>
            <TabsPanel value="done">已完成的条目。</TabsPanel>
          </Tabs>
          <Tabs defaultValue="all" className="w-80">
            <TabsList variant="solid" shape="pill">
              <TabsTab value="all">全部</TabsTab>
              <TabsTab value="active">进行中</TabsTab>
              <TabsTab value="done">已完成</TabsTab>
            </TabsList>
            <TabsPanel value="all">全部条目。</TabsPanel>
            <TabsPanel value="active">进行中的条目。</TabsPanel>
            <TabsPanel value="done">已完成的条目。</TabsPanel>
          </Tabs>
        </div>
      ),
    },
    {
      title: "圆点指示（indicator=dot）",
      description:
        "indicator=\"dot\" 保持选中文字高对比，在文字左侧渲染随 tone 联动的 6px 圆点，适合克制的胶囊切换或分类栏。",
      code: `<Tabs defaultValue="featured" className="w-80">
  <TabsList variant="pill" shape="pill" indicator="dot">
    <TabsTab value="featured">推荐</TabsTab>
    <TabsTab value="latest">最新</TabsTab>
    <TabsTab value="popular">热门</TabsTab>
  </TabsList>
  <TabsPanel value="featured">推荐内容。</TabsPanel>
  <TabsPanel value="latest">最新内容。</TabsPanel>
  <TabsPanel value="popular">热门内容。</TabsPanel>
</Tabs>`,
      render: () => (
        <Tabs defaultValue="featured" className="w-80">
          <TabsList variant="pill" shape="pill" indicator="dot">
            <TabsTab value="featured">推荐</TabsTab>
            <TabsTab value="latest">最新</TabsTab>
            <TabsTab value="popular">热门</TabsTab>
          </TabsList>
          <TabsPanel value="featured">推荐内容。</TabsPanel>
          <TabsPanel value="latest">最新内容。</TabsPanel>
          <TabsPanel value="popular">热门内容。</TabsPanel>
        </Tabs>
      ),
    },
    {
      title: "行内切换器（size=sm）",
      description:
        "跟标题、搜索框同行时用 sm：纯文字轨道 28px、tab 24px，md 是 40 / 32。计数 Tag 要自己给 size=\"sm\"，否则默认 md 的 24px 会把 tab 顶回去。",
      code: `<div className="flex items-center gap-2">
  <span className="text-sm font-semibold">工单看板</span>
  <Tabs defaultValue="open">
    <TabsList variant="solid" size="sm">
      <TabsTab value="open">待处理<Tag size="sm" className="ml-1.5">2</Tag></TabsTab>
      <TabsTab value="done">已完成<Tag size="sm" className="ml-1.5">7</Tag></TabsTab>
    </TabsList>
    <TabsPanel value="open">待处理的工单。</TabsPanel>
    <TabsPanel value="done">已完成的工单。</TabsPanel>
  </Tabs>
</div>`,
      render: () => (
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">工单看板</span>
          <Tabs defaultValue="open">
            <TabsList variant="solid" size="sm">
              <TabsTab value="open">
                待处理
                <Tag size="sm" className="ml-1.5">
                  2
                </Tag>
              </TabsTab>
              <TabsTab value="done">
                已完成
                <Tag size="sm" className="ml-1.5">
                  7
                </Tag>
              </TabsTab>
            </TabsList>
            <TabsPanel value="open">待处理的工单。</TabsPanel>
            <TabsPanel value="done">已完成的工单。</TabsPanel>
          </Tabs>
        </div>
      ),
    },
    {
      title: "禁用某一页",
      description: "在 TabsTab 上加 disabled，该页不可点也不可键盘聚焦，其余页正常切换。",
      code: `<Tabs defaultValue="a" className="w-80">
  <TabsList>
    <TabsTab value="a">可用</TabsTab>
    <TabsTab value="b" disabled>禁用</TabsTab>
    <TabsTab value="c">可用</TabsTab>
  </TabsList>
  <TabsPanel value="a">第一个面板。</TabsPanel>
  <TabsPanel value="b">不可达。</TabsPanel>
  <TabsPanel value="c">第三个面板。</TabsPanel>
</Tabs>`,
      render: () => (
        <Tabs defaultValue="a" className="w-80">
          <TabsList>
            <TabsTab value="a">可用</TabsTab>
            <TabsTab value="b" disabled>
              禁用
            </TabsTab>
            <TabsTab value="c">可用</TabsTab>
          </TabsList>
          <TabsPanel value="a">第一个面板。</TabsPanel>
          <TabsPanel value="b">不可达。</TabsPanel>
          <TabsPanel value="c">第三个面板。</TabsPanel>
        </Tabs>
      ),
    },
    {
      title: "纵向排布",
      description: "Tabs 加 orientation=\"vertical\"，tab 条竖排，方向键上下切换。",
      code: `<Tabs defaultValue="general" orientation="vertical" className="flex w-96 gap-4">
  <TabsList className="flex-col items-stretch border-b-0 border-r border-border">
    <TabsTab value="general">通用</TabsTab>
    <TabsTab value="security">安全</TabsTab>
    <TabsTab value="billing">账单</TabsTab>
  </TabsList>
  <div className="flex-1">
    <TabsPanel value="general">通用设置。</TabsPanel>
    <TabsPanel value="security">安全设置。</TabsPanel>
    <TabsPanel value="billing">账单设置。</TabsPanel>
  </div>
</Tabs>`,
      render: () => (
        <Tabs defaultValue="general" orientation="vertical" className="flex w-96 gap-4">
          <TabsList className="flex-col items-stretch border-b-0 border-r border-border">
            <TabsTab value="general">通用</TabsTab>
            <TabsTab value="security">安全</TabsTab>
            <TabsTab value="billing">账单</TabsTab>
          </TabsList>
          <div className="flex-1">
            <TabsPanel value="general">通用设置。</TabsPanel>
            <TabsPanel value="security">安全设置。</TabsPanel>
            <TabsPanel value="billing">账单设置。</TabsPanel>
          </div>
        </Tabs>
      ),
    },
    {
      title: "卡片 · 自动轮播",
      description:
        "TabsList variant=\"card\" 每个 tab 是一张带描述的卡；Tabs autoPlay 没人操作时按节奏换档，选中卡底部进度条走满即换，悬停暂停、选过即停。",
      code: `<Tabs value={tab} onValueChange={setTab} orientation="vertical" autoPlay={5000}>
  <TabsList variant="card" aria-label="产品线">
    <TabsTab value="components">
      <IconTile tone={tab === "components" ? "brand" : "neutral"} variant={tab === "components" ? "solid" : "soft"}>
        <Component />
      </IconTile>
      <span>
        <Text weight="semibold">组件</Text>
        <Text size="sm" tone="muted">可访问、可换肤的基础组件</Text>
      </span>
    </TabsTab>
    …
  </TabsList>
  <TabsPanel value="components">…</TabsPanel>
</Tabs>`,
      render: () => <CardTabsDemo autoPlay={5000} />,
    },
  ],
  controls: [
    {
      prop: "variant",
      type: "select",
      options: ["underline", "solid", "pill", "card"],
      defaultValue: "underline",
      label: "皮肤",
    },
    {
      prop: "size",
      type: "select",
      options: ["sm", "md"],
      defaultValue: "md",
      label: "尺寸",
    },
    {
      prop: "tone",
      type: "select",
      options: ["brand", "neutral", "success", "warning", "danger"],
      defaultValue: "brand",
      label: "语义档",
    },
    {
      prop: "shape",
      type: "select",
      options: ["rounded", "pill"],
      defaultValue: "rounded",
      label: "圆角",
    },
    {
      prop: "indicator",
      type: "select",
      options: ["text", "dot"],
      defaultValue: "text",
      label: "指示模式",
    },
  ],
  states: [
    { name: "underline", render: () => <Demo variant="underline" /> },
    { name: "solid", render: () => <Demo variant="solid" /> },
    { name: "pill · shape=pill", render: () => <Demo variant="pill" shape="pill" /> },
    { name: "pill · indicator=dot", render: () => <Demo variant="pill" shape="pill" indicator="dot" /> },
    { name: "solid · size=sm", render: () => <Demo variant="solid" size="sm" /> },
    { name: "solid · tone=neutral", render: () => <Demo variant="solid" tone="neutral" /> },
    { name: "underline · tone=danger", render: () => <Demo variant="underline" tone="danger" /> },
    {
      name: "disabled tab",
      render: () => (
        <Tabs defaultValue="a" className="w-80">
          <TabsList>
            <TabsTab value="a">可用</TabsTab>
            <TabsTab value="b" disabled>
              禁用
            </TabsTab>
            <TabsTab value="c">可用</TabsTab>
          </TabsList>
          <TabsPanel value="a">第一个面板。</TabsPanel>
          <TabsPanel value="b">不可达。</TabsPanel>
          <TabsPanel value="c">第三个面板。</TabsPanel>
        </Tabs>
      ),
    },
  ],
  renderWithProps: (p) => (
    <Demo
      variant={(p.variant as TabsVariant) ?? "underline"}
      size={(p.size as "sm" | "md") ?? "md"}
      tone={(p.tone as TabsTone) ?? "brand"}
      shape={(p.shape as TabsShape) ?? "rounded"}
      indicator={(p.indicator as TabsIndicator) ?? "text"}
    />
  ),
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
    return `<Tabs defaultValue="account">\n  <TabsList${attrs ? ` ${attrs}` : ""}>\n    <TabsTab value="account">账户</TabsTab>\n    <TabsTab value="password">密码</TabsTab>\n  </TabsList>\n  <TabsPanel value="account">…</TabsPanel>\n  <TabsPanel value="password">…</TabsPanel>\n</Tabs>`;
  },
};
