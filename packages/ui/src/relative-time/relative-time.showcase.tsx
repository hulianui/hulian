"use client";
import { useEffect, useState } from "react";
import type { ShowcaseSpec } from "../showcase/types";
import { RelativeTime } from "./relative-time";
import type { RelativeTimeLocale } from "./relative-time.types";

// 固定基准，保证文档静态示例可复现（不随渲染时刻漂移）。
const BASE = new Date("2026-06-05T12:00:00");
const ago = (sec: number) => new Date(BASE.getTime() - sec * 1000);
const after = (sec: number) => new Date(BASE.getTime() + sec * 1000);

// 演示实时刷新就得用「真的现在」，但渲染期读时钟会把构建时刻烤进 dateTime / title 属性
// （组件自己的首帧已经安全了，value 是消费方给的，这里的消费方就是本示例）。挂载后再取。
function LiveExample() {
  const [publishedAt, setPublishedAt] = useState<Date | null>(null);
  useEffect(() => {
    setPublishedAt(new Date(Date.now() - 90 * 1000));
  }, []);
  return (
    <p className="text-sm text-muted-foreground">
      发布于{" "}
      {publishedAt == null ? (
        <span className="tabular-nums text-foreground">—</span>
      ) : (
        <RelativeTime value={publishedAt} className="text-foreground" />
      )}
      ，悬停看绝对时间
    </p>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-border py-1.5 text-sm last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{children}</span>
    </div>
  );
}

export const relativeTimeShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "传时间戳渲成「3 分钟前」，省略 base 则实时刷新，悬停看绝对时间。",
      code: `<RelativeTime value={publishedAt} />`,
      render: () => <RelativeTime value={ago(20 * 60)} base={BASE} />,
    },
    {
      title: "固定基准",
      description: "传 base 固定参照「现在」，SSR/列表统一基准、不走实时 tick。",
      code: `<>
  <RelativeTime value={ago(45)} base={now} />
  <RelativeTime value={ago(5 * 3600)} base={now} />
  <RelativeTime value={ago(8 * 86400)} base={now} />
</>`,
      render: () => (
        <div className="flex flex-col gap-1 text-sm">
          <RelativeTime value={ago(45)} base={BASE} />
          <RelativeTime value={ago(5 * 3600)} base={BASE} />
          <RelativeTime value={ago(8 * 86400)} base={BASE} />
        </div>
      ),
    },
    {
      title: "未来时间",
      description: "目标时间晚于基准时渲成「10 分钟后 / 明天」。",
      code: `<>
  <RelativeTime value={after(10 * 60)} base={now} />
  <RelativeTime value={after(86400 + 60)} base={now} />
</>`,
      render: () => (
        <div className="flex flex-col gap-1 text-sm">
          <RelativeTime value={after(10 * 60)} base={BASE} />
          <RelativeTime value={after(86400 + 60)} base={BASE} />
        </div>
      ),
    },
    {
      title: "英文 locale",
      description: "locale=\"en\" 输出「5m ago / in 5m」紧凑英文格式。",
      code: `<RelativeTime value={publishedAt} locale="en" />`,
      render: () => (
        <div className="flex flex-col gap-1 text-sm">
          <RelativeTime value={ago(5 * 60)} base={BASE} locale="en" />
          <RelativeTime value={after(5 * 60)} base={BASE} locale="en" />
        </div>
      ),
    },
  ],
  controls: [{ prop: "locale", type: "select", options: ["auto", "zh", "en"], defaultValue: "auto" }],
  states: [
    {
      name: "过去（固定基准）",
      render: () => (
        <div className="w-72">
          <Row label="3 秒前"><RelativeTime value={ago(3)} base={BASE} /></Row>
          <Row label="45 秒前"><RelativeTime value={ago(45)} base={BASE} /></Row>
          <Row label="20 分钟前"><RelativeTime value={ago(20 * 60)} base={BASE} /></Row>
          <Row label="5 小时前"><RelativeTime value={ago(5 * 3600)} base={BASE} /></Row>
          <Row label="1 天前"><RelativeTime value={ago(86400 + 60)} base={BASE} /></Row>
          <Row label="8 天前"><RelativeTime value={ago(8 * 86400)} base={BASE} /></Row>
          <Row label="3 个月前"><RelativeTime value={ago(95 * 86400)} base={BASE} /></Row>
          <Row label="2 年前"><RelativeTime value={ago(800 * 86400)} base={BASE} /></Row>
        </div>
      ),
    },
    {
      name: "未来",
      render: () => (
        <div className="w-72">
          <Row label="10 分钟后"><RelativeTime value={after(10 * 60)} base={BASE} /></Row>
          <Row label="明天"><RelativeTime value={after(86400 + 60)} base={BASE} /></Row>
          <Row label="3 天后"><RelativeTime value={after(3 * 86400)} base={BASE} /></Row>
        </div>
      ),
    },
    {
      name: "英文 locale",
      render: () => (
        <div className="w-72">
          <Row label="5 分钟前"><RelativeTime value={ago(5 * 60)} base={BASE} locale="en" /></Row>
          <Row label="2 小时前"><RelativeTime value={ago(2 * 3600)} base={BASE} locale="en" /></Row>
          <Row label="in 5m"><RelativeTime value={after(5 * 60)} base={BASE} locale="en" /></Row>
        </div>
      ),
    },
    {
      name: "实时刷新（无 base · 每分钟自动更新）",
      render: () => <LiveExample />,
    },
  ],
  renderWithProps: (p) => (
    <RelativeTime
      value={ago(20 * 60)}
      base={BASE}
      locale={p.locale === "zh" || p.locale === "en" ? (p.locale as RelativeTimeLocale) : undefined}
    />
  ),
  toCode: (p) =>
    `<RelativeTime value={publishedAt}${p.locale === "zh" || p.locale === "en" ? ` locale="${p.locale}"` : ""} />`,
};
