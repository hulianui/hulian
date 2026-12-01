"use client";
import type { ShowcaseSpec } from "../showcase/types";
import type { SlideDeckItem } from "../slide-deck/slide-deck.types";
import { PresenterView } from "./presenter-view";
import type { PresenterTimerMode } from "./presenter-view.types";

const DEMO_SLIDES: SlideDeckItem[] = [
  {
    id: "opening",
    title: "季度产品发布概览",
    stepsCount: 2,
    notes:
      "开场控制在 2 分钟内：\n1. 先回顾上季度用户反馈的三大痛点。\n2. 按回车依次展示本次发布的两个核心升级点。",
    content: ({ step }) => (
      <div className="flex h-full w-full flex-col justify-between bg-surface p-20 text-fg">
        <div className="text-3xl font-medium text-primary">2026 Q4 产品评审</div>
        <div className="space-y-8">
          <h2 className="text-7xl font-bold tracking-tight">双屏演示与实时协同工作台</h2>
          <div className="flex gap-6 text-3xl">
            <span
              className={
                step >= 1
                  ? "rounded-xl border border-primary/40 bg-primary/10 px-6 py-3 text-primary"
                  : "rounded-xl border border-border px-6 py-3 text-muted-foreground opacity-35"
              }
            >
              01 · 自适应缩放舞台
            </span>
            <span
              className={
                step >= 2
                  ? "rounded-xl border border-primary/40 bg-primary/10 px-6 py-3 text-primary"
                  : "rounded-xl border border-border px-6 py-3 text-muted-foreground opacity-35"
              }
            >
              02 · 跨窗口同步提词
            </span>
          </div>
        </div>
        <div className="text-2xl text-muted-foreground">主讲人：产品设计团队</div>
      </div>
    ),
  },
  {
    id: "metrics",
    title: "关键性能与交付指标",
    notes:
      "重点强调零外部依赖与 60fps 渲染表现。\n如果现场有人问离线投屏，补充说明全部预览基于本地 BroadcastChannel。",
    content: (
      <div className="flex h-full w-full flex-col justify-between bg-surface p-20 text-fg">
        <div className="text-3xl font-medium text-primary">核心指标</div>
        <div className="grid grid-cols-3 gap-10">
          <div className="rounded-2xl border border-border bg-bg p-10">
            <div className="text-2xl text-muted-foreground">首屏渲染</div>
            <div className="mt-4 text-7xl font-bold text-primary">42ms</div>
          </div>
          <div className="rounded-2xl border border-border bg-bg p-10">
            <div className="text-2xl text-muted-foreground">外部依赖</div>
            <div className="mt-4 text-7xl font-bold text-primary">0</div>
          </div>
          <div className="rounded-2xl border border-border bg-bg p-10">
            <div className="text-2xl text-muted-foreground">同步延迟</div>
            <div className="mt-4 text-7xl font-bold text-primary">&lt;5ms</div>
          </div>
        </div>
        <div className="text-2xl text-muted-foreground">数据来源：内部压测基准</div>
      </div>
    ),
  },
  {
    id: "closing",
    title: "路线图与现场问答",
    notes: "预留 5 分钟给现场问答，结束后提醒扫码获取演示讲义。",
    content: (
      <div className="flex h-full w-full flex-col items-center justify-center gap-8 bg-surface p-20 text-center text-fg">
        <div className="text-7xl font-bold">感谢聆听 · 欢迎交流</div>
        <div className="text-3xl text-muted-foreground">下一阶段将开放批注回放与多语种提词</div>
      </div>
    ),
  },
];

export const presenterViewShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "标准演讲者控制台",
      description:
        "左侧呈现当前放映画面，右侧同步预览下一步/下一页并展示可调字号的演讲者备注，底栏支持翻页与快速跳页。",
      code: `<PresenterView slides={slides} channelName="q4-keynote" />`,
      render: () => <PresenterView slides={DEMO_SLIDES} channelName="showcase-keynote" />,
    },
    {
      title: "倒计时模式与超时提醒",
      description:
        "切换至倒计时后，剩余不足 1 分钟自动高亮告警色，超时转为负数与警示色，便于把控演讲节奏。",
      code: `<PresenterView slides={slides} timerMode="countdown" countdownSeconds={900} />`,
      render: () => (
        <PresenterView
          slides={DEMO_SLIDES}
          defaultIndex={1}
          timerMode="countdown"
          countdownSeconds={900}
        />
      ),
    },
  ],
  controls: [
    {
      prop: "timerMode",
      type: "select",
      options: ["elapsed", "countdown"],
      defaultValue: "elapsed",
      label: "计时模式",
    },
    {
      prop: "keyboard",
      type: "boolean",
      defaultValue: true,
      label: "键盘快捷键",
    },
  ],
  states: [
    {
      name: "正计时（默认）",
      render: () => <PresenterView slides={DEMO_SLIDES} timerMode="elapsed" />,
    },
    {
      name: "倒计时（15 分钟）",
      render: () => (
        <PresenterView
          slides={DEMO_SLIDES}
          timerMode="countdown"
          countdownSeconds={900}
        />
      ),
    },
  ],
  renderWithProps: (p) => (
    <PresenterView
      slides={DEMO_SLIDES}
      timerMode={(p.timerMode as PresenterTimerMode) ?? "elapsed"}
      keyboard={Boolean(p.keyboard ?? true)}
      countdownSeconds={900}
    />
  ),
  toCode: (p) =>
    `<PresenterView slides={slides} timerMode="${p.timerMode}"${p.keyboard === false ? " keyboard={false}" : ""} />`,
};
