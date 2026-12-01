"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { SlideDeck, SlideFragment } from "./slide-deck";
import type { SlideDeckItem, SlideDeckTransition } from "./slide-deck.types";

const demoSlides: SlideDeckItem[] = [
  {
    id: "cover",
    title: "封面：2026 产品年度发布",
    notes: "欢迎各位来到年度发布会，先用 30 秒介绍今年的核心主线。",
    content: (
      <div className="flex h-full w-full flex-col justify-between bg-surface p-24 text-fg">
        <div className="text-[28px] font-medium tracking-wide text-primary">HULIAN PRESENTATIONS</div>
        <div className="space-y-6">
          <h1 className="text-[84px] font-bold leading-tight">在线 HTML 增强幻灯片引擎</h1>
          <p className="text-[36px] text-muted-foreground">
            等比画幅 · 分步揭示 · 网格总览 · 双屏同步
          </p>
        </div>
        <div className="text-[26px] text-muted-foreground">按方向键 / 空格翻页 · 按 G 打开总览</div>
      </div>
    ),
  },
  {
    id: "fragments",
    title: "页内分步揭示（Fragments）",
    stepsCount: 3,
    notes: "依次点击三次揭示三大核心指标，强调交互组件直接在幻灯片内运行。",
    content: (
      <div className="flex h-full w-full flex-col justify-center gap-12 bg-surface p-24 text-fg">
        <h2 className="text-[64px] font-bold">页内分步揭示示例</h2>
        <div className="grid grid-cols-3 gap-10">
          <SlideFragment step={1} mode="fade-up">
            <div className="rounded-3xl border border-border bg-bg p-12">
              <div className="text-[28px] text-muted-foreground">步骤 1</div>
              <div className="mt-4 text-[68px] font-bold text-primary">16:9</div>
              <div className="mt-2 text-[28px] text-muted-foreground">等比自适应缩放</div>
            </div>
          </SlideFragment>
          <SlideFragment step={2} mode="fade-up">
            <div className="rounded-3xl border border-border bg-bg p-12">
              <div className="text-[28px] text-muted-foreground">步骤 2</div>
              <div className="mt-4 text-[68px] font-bold text-success">5 种</div>
              <div className="mt-2 text-[28px] text-muted-foreground">可配转场动画</div>
            </div>
          </SlideFragment>
          <SlideFragment step={3} mode="fade-up">
            <div className="rounded-3xl border border-border bg-bg p-12">
              <div className="text-[28px] text-muted-foreground">步骤 3</div>
              <div className="mt-4 text-[68px] font-bold text-warning">双屏</div>
              <div className="mt-2 text-[28px] text-muted-foreground">实时演讲者同步</div>
            </div>
          </SlideFragment>
        </div>
      </div>
    ),
  },
  {
    id: "summary",
    title: "总结与问答",
    notes: "最后一页留出 5 分钟互动问答时间。",
    content: (
      <div className="flex h-full w-full flex-col items-center justify-center gap-8 bg-surface p-24 text-center text-fg">
        <div className="text-[80px] font-bold">感谢聆听</div>
        <div className="text-[34px] text-muted-foreground">按 G 键切换网格总览，快速跳转任意页面</div>
      </div>
    ),
  },
];

function BasicDeckDemo({ transition = "fade" }: { transition?: SlideDeckTransition }) {
  return (
    <div className="aspect-video w-full max-w-3xl overflow-hidden rounded-[var(--radius)] border border-border">
      <SlideDeck slides={demoSlides} transition={transition} autoHideControlsMs={0} />
    </div>
  );
}

function OverviewDemo() {
  const [overview, setOverview] = useState(true);
  return (
    <div className="aspect-video w-full max-w-3xl overflow-hidden rounded-[var(--radius)] border border-border">
      <SlideDeck
        slides={demoSlides}
        overview={overview}
        onOverviewChange={setOverview}
        autoHideControlsMs={0}
      />
    </div>
  );
}

export const slideDeckShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础放映与分步揭示",
      description:
        "内部复用 FitScreen 保持 16:9 等比缩放；第 2 页内置 3 步 SlideFragment 渐显，支持键盘方向键/空格翻页与悬浮控制条。",
      code: `<div className="aspect-video w-full overflow-hidden rounded border border-border">
  <SlideDeck
    slides={[
      { id: "cover", title: "封面", content: <CoverSlide /> },
      {
        id: "agenda",
        title: "议程",
        stepsCount: 2,
        content: (
          <div>
            <SlideFragment step={1}>第一项</SlideFragment>
            <SlideFragment step={2}>第二项</SlideFragment>
          </div>
        ),
      },
    ]}
    transition="fade"
  />
</div>`,
      render: () => <BasicDeckDemo />,
    },
    {
      title: "网格总览快速跳页",
      description: "按 G 键或点击控制条总览按钮平铺所有幻灯片缩略图，点击任意卡片即刻跳转。",
      code: `<SlideDeck slides={slides} defaultOverview />`,
      render: () => <OverviewDemo />,
    },
  ],
  controls: [
    {
      prop: "transition",
      type: "select",
      options: ["none", "fade", "slide", "zoom", "cube"],
      defaultValue: "fade",
      label: "转场动效",
    },
  ],
  states: [
    { name: "放映态（fade）", render: () => <BasicDeckDemo transition="fade" /> },
    { name: "网格总览", render: () => <OverviewDemo /> },
  ],
  renderWithProps: (p) => <BasicDeckDemo transition={(p.transition as SlideDeckTransition) ?? "fade"} />,
  toCode: (p) => `<SlideDeck slides={slides} transition="${p.transition ?? "fade"}" />`,
};
