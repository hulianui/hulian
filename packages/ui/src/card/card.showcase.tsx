"use client";
import type { ShowcaseSpec } from "../showcase/types";
import { Button } from "../button";
import { Tag } from "../tag";
import { Progress } from "../progress";
import { Text } from "../text";
import { ChevronRight } from "../_icons";
import { Card, CardHeader, CardBody, CardFooter } from "./card";

type CardVariant = "outline" | "elevated" | "featured" | "primary" | "plain";

function Demo(props: {
  variant?: CardVariant;
  size?: "sm" | "md";
  divided?: boolean;
  interactive?: boolean;
  withFooter?: boolean;
}) {
  return (
    <Card
      variant={props.variant}
      size={props.size}
      divided={props.divided}
      interactive={props.interactive}
      className="w-64"
    >
      <CardHeader>瑚琏卡片</CardHeader>
      <CardBody>宗庙玉器，至美又大用。颜值 + 好用是第一生产力。</CardBody>
      {props.withFooter && <CardFooter>footer 区</CardFooter>}
    </Card>
  );
}

export const cardShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "outline 描边卡片，由 CardHeader / CardBody / CardFooter 三段组成。",
      code: `<Card variant="outline" className="w-64">
  <CardHeader>瑚琏卡片</CardHeader>
  <CardBody>宗庙玉器，至美又大用。颜值 + 好用是第一生产力。</CardBody>
  <CardFooter>footer 区</CardFooter>
</Card>`,
      render: () => <Demo variant="outline" withFooter />,
    },
    {
      title: "浮起卡片",
      description: "elevated 用阴影替代实线边框，hover 时阴影加深。",
      code: `<Card variant="elevated" className="w-64">
  <CardHeader>瑚琏卡片</CardHeader>
  <CardBody>宗庙玉器，至美又大用。颜值 + 好用是第一生产力。</CardBody>
  <CardFooter>footer 区</CardFooter>
</Card>`,
      render: () => <Demo variant="elevated" withFooter />,
    },
    {
      title: "默认与紧凑密度",
      description:
        "md 默认；sm 同时收紧三个分区的间距。CardBody 不再指定字号，文本由内容自己决定。",
      code: `<div className="flex flex-wrap gap-4">
  <Card className="w-64">
    <CardHeader title="运行指标" />
    <CardBody><Text size="lg">98.7%</Text></CardBody>
    <CardFooter>最近 5 分钟</CardFooter>
  </Card>
  <Card size="sm" className="w-64">
    <CardHeader title="运行指标" />
    <CardBody><Text size="lg">98.7%</Text></CardBody>
    <CardFooter>最近 5 分钟</CardFooter>
  </Card>
</div>`,
      render: () => (
        <div className="flex flex-wrap gap-4">
          <Card className="w-64">
            <CardHeader title="运行指标" />
            <CardBody>
              <Text size="lg">98.7%</Text>
            </CardBody>
            <CardFooter>最近 5 分钟</CardFooter>
          </Card>
          <Card size="sm" className="w-64">
            <CardHeader title="运行指标" />
            <CardBody>
              <Text size="lg">98.7%</Text>
            </CardBody>
            <CardFooter>最近 5 分钟</CardFooter>
          </Card>
        </div>
      ),
    },
    {
      title: "高亮卡片",
      description: "featured 用 primary 双线描边突出推荐项，网格内对齐不偏移。",
      code: `<Card variant="featured" className="w-64">
  <CardHeader>瑚琏卡片</CardHeader>
  <CardBody>宗庙玉器，至美又大用。颜值 + 好用是第一生产力。</CardBody>
  <CardFooter>footer 区</CardFooter>
</Card>`,
      render: () => <Demo variant="featured" withFooter />,
    },
    {
      title: "不画皮",
      description:
        "plain 不画边框/底色/阴影，只留圆角与插槽语义。外皮由外层容器提供时用它，否则会双重描边。",
      code: `{/* 外皮归外层容器，结构归 Card */}
<div className="rounded-[var(--radius)] border border-primary/40 bg-primary/5 p-1">
  <Card variant="plain" className="w-64">
    <CardHeader>瑚琏卡片</CardHeader>
    <CardBody>宗庙玉器，至美又大用。颜值 + 好用是第一生产力。</CardBody>
  </Card>
</div>`,
      render: () => (
        <div className="rounded-[var(--radius)] border border-primary/40 bg-primary/5 p-1">
          <Demo variant="plain" withFooter={false} />
        </div>
      ),
    },
    {
      title: "无 footer",
      description: "三段皆可选，仅 Header + Body 也成立。",
      code: `<Card variant="outline" className="w-64">
  <CardHeader>瑚琏卡片</CardHeader>
  <CardBody>宗庙玉器，至美又大用。颜值 + 好用是第一生产力。</CardBody>
</Card>`,
      render: () => <Demo variant="outline" withFooter={false} />,
    },
    {
      title: "去掉分区分隔线",
      description: "divided={false} 让标题区与正文成为同一块，并顺带收掉分隔线撑着的那段内边距。",
      code: `<Card divided={false} className="w-64">
  <CardHeader>待办审批</CardHeader>
  <CardBody>三条待办等待处理。</CardBody>
</Card>`,
      render: () => (
        <div className="flex gap-4">
          <Card className="w-56">
            <CardHeader>有分隔线</CardHeader>
            <CardBody>默认形态，标题与正文被一条线切开。</CardBody>
          </Card>
          <Card divided={false} className="w-56">
            <CardHeader>无分隔线</CardHeader>
            <CardBody>标题与正文是同一块。</CardBody>
          </Card>
        </div>
      ),
    },
    {
      title: "标题 / 副标题 / 右侧操作",
      description:
        "CardHeader 传 title 后标题有自己的元素：同一行的图标与标签不再被 header 的 font-medium 染成标题字重，extra 自己对齐右侧。",
      code: `<Card className="w-80">
  <CardHeader
    title={<>指派任务<Tag>按角色</Tag></>}
    description="按角色批量指派，指派后立即生效"
    extra={<Button variant="ghost" size="sm">展开</Button>}
  />
  <CardBody>三条待办等待处理。</CardBody>
</Card>`,
      render: () => (
        <Card className="w-80">
          <CardHeader
            title={
              <>
                指派任务
                <Tag tone="brand" size="sm">
                  按角色
                </Tag>
              </>
            }
            description="按角色批量指派，指派后立即生效"
            extra={
              <Button variant="ghost" size="sm">
                展开
              </Button>
            }
          />
          <CardBody>三条待办等待处理。</CardBody>
        </Card>
      ),
    },
    {
      title: "主色卡",
      description:
        "variant=\"primary\" 主色渐变底，自动挂 data-surface=\"inverse\"：卡里的文字与标签自动反色，进度条用 tone=\"inverse\"。",
      code: `<Card variant="primary" className="w-72">
  <CardBody className="space-y-4">
    <Tag size="sm">进行中</Tag>
    <Text weight="semibold">整站色系跟随主题变化</Text>
    <Text size="sm" tone="muted">负责人 · Abel</Text>
    <Progress value={68} showValue tone="inverse" />
  </CardBody>
</Card>`,
      render: () => (
        <Card variant="primary" className="w-72">
          <CardBody className="space-y-4">
            <Tag size="sm">进行中</Tag>
            <Text weight="semibold">整站色系跟随主题变化</Text>
            <Text size="sm" tone="muted">
              负责人 · Abel
            </Text>
            <Progress value={68} showValue tone="inverse" aria-label="进度" />
          </CardBody>
        </Card>
      ),
    },
    {
      title: "整卡可点",
      description: "interactive 悬停上浮、键盘焦点给环；render 把整卡渲染成链接，卡里不要再放别的链接或按钮。",
      code: `<Card variant="elevated" interactive render={<a href="/docs" />}>
  <CardHeader title="瑚琏文档" description="hulian.dev" />
  <CardBody>组件、区块、页面与模版。</CardBody>
</Card>`,
      render: () => (
        <Card id="card" variant="elevated" interactive render={<a href="#card" />} className="w-64">
          <CardHeader title="瑚琏文档" description="hulian.dev" />
          <CardBody>组件、区块、页面与模版。</CardBody>
        </Card>
      ),
    },
  ],
  controls: [
    {
      prop: "variant",
      type: "select",
      options: ["outline", "elevated", "featured", "primary", "plain"],
      defaultValue: "outline",
    },
    { prop: "size", type: "select", options: ["md", "sm"], defaultValue: "md", label: "密度" },
    { prop: "divided", type: "boolean", defaultValue: true, label: "分隔线" },
    { prop: "interactive", type: "boolean", defaultValue: false, label: "可点击" },
    { prop: "withFooter", type: "boolean", defaultValue: true, label: "显示 footer" },
  ],
  states: [
    { name: "outline", render: () => <Demo variant="outline" withFooter /> },
    { name: "elevated", render: () => <Demo variant="elevated" withFooter /> },
    { name: "featured", render: () => <Demo variant="featured" withFooter /> },
    {
      name: "plain（不画皮）",
      render: () => (
        <div className="rounded-[var(--radius)] border border-primary/40 bg-primary/5 p-1">
          <Demo variant="plain" withFooter={false} />
        </div>
      ),
    },
    { name: "无 footer", render: () => <Demo variant="outline" withFooter={false} /> },
    {
      name: "标题 / 副标题 / 右侧操作",
      render: () => (
        <Card className="w-80">
          <CardHeader
            title={
              <>
                指派任务
                <Tag tone="brand" size="sm">
                  按角色
                </Tag>
              </>
            }
            description="按角色批量指派，指派后立即生效"
            extra={
              <Button variant="ghost" size="sm">
                展开
              </Button>
            }
          />
          <CardBody>三条待办等待处理。</CardBody>
        </Card>
      ),
    },
    {
      // #263：这一格盯的是「换行判据不看内容长度」——两张卡只差描述字数，箭头必须停在同一行。
      name: "长描述不把右侧操作挤下去",
      render: () => (
        <div className="flex w-[34rem] flex-col gap-3">
          {["每日汇总", "每日汇总各门店的成交额、客单价与退款率，按战区分组后同步至企业微信群"].map(
            (desc) => (
              <Card key={desc}>
                <CardHeader
                  title={<span className="truncate">销售日报</span>}
                  description={<span className="line-clamp-1">{desc}</span>}
                  extra={<ChevronRight className="size-4 text-muted-foreground" />}
                />
                <CardBody>点开看今天的明细。</CardBody>
              </Card>
            ),
          )}
        </div>
      ),
    },
    {
      name: "divided={false}（分区无线）",
      render: () => (
        <Card divided={false} className="w-64">
          <CardHeader>待办审批</CardHeader>
          <CardBody>标题区与内容区在视觉上是同一块。</CardBody>
          <CardFooter>共 3 条</CardFooter>
        </Card>
      ),
    },
  ],
  renderWithProps: (p) => (
    <Demo
      variant={p.variant as CardVariant}
      size={(p.size as "sm" | "md") ?? "md"}
      divided={p.divided !== false}
      interactive={Boolean(p.interactive)}
      withFooter={p.withFooter as boolean}
    />
  ),
  toCode: (p) => {
    const attrs = [
      `variant="${p.variant}"`,
      p.size && p.size !== "md" ? `size="${p.size}"` : null,
      p.divided === false ? "divided={false}" : null,
      p.interactive ? "interactive" : null,
    ]
      .filter(Boolean)
      .join(" ");
    return `<Card ${attrs}>\n  <CardHeader>瑚琏卡片</CardHeader>\n  <CardBody>...</CardBody>${
      p.withFooter ? "\n  <CardFooter>footer 区</CardFooter>" : ""
    }\n</Card>`;
  },
};
