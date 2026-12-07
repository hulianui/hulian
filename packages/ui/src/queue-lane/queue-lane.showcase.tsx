"use client";
import type { ShowcaseSpec } from "../showcase/types";
import { QueueLane } from "./queue-lane";
import type { QueueLaneDef, QueueItem } from "./queue-lane.types";

interface Job extends QueueItem {
  title: string;
  wait: string; // 已等待
  executor: string;
}

// —— 优先级队列（P0-P3） ——
const priorityLanes: QueueLaneDef[] = [
  { id: "p0", label: "P0 紧急", tone: "var(--color-chart-3)", meta: "均等 0.4s" },
  { id: "p1", label: "P1 高", tone: "var(--color-chart-4)", meta: "均等 1.2s" },
  { id: "p2", label: "P2 普通", tone: "var(--color-primary)", meta: "均等 3.5s" },
  { id: "p3", label: "P3 低", tone: "var(--color-muted-foreground)", meta: "均等 12s" },
];

const priorityJobs: Job[] = [
  { id: "t1", laneId: "p0", title: "实时风控审批", wait: "0.2s", executor: "Sonnet 4.6" },
  { id: "t2", laneId: "p0", title: "支付异常诊断", wait: "0.5s", executor: "Opus 4.7" },
  { id: "t3", laneId: "p1", title: "工单意图分类", wait: "0.9s", executor: "Haiku 4.5" },
  { id: "t4", laneId: "p1", title: "代码评审建议", wait: "1.4s", executor: "Sonnet 4.6" },
  { id: "t5", laneId: "p1", title: "合同条款抽取", wait: "1.8s", executor: "Opus 4.7" },
  { id: "t6", laneId: "p2", title: "周报摘要生成", wait: "3.1s", executor: "Haiku 4.5" },
  { id: "t7", laneId: "p2", title: "图像内容审核", wait: "4.0s", executor: "DeepSeek V4" },
  { id: "t8", laneId: "p2", title: "FAQ 向量召回", wait: "2.7s", executor: "Haiku 4.5" },
  { id: "t9", laneId: "p2", title: "翻译批处理", wait: "5.2s", executor: "DeepSeek V4" },
  { id: "t10", laneId: "p3", title: "历史日志归档分析", wait: "11s", executor: "Haiku 4.5" },
  { id: "t11", laneId: "p3", title: "离线知识库重建", wait: "18s", executor: "DeepSeek V4" },
];

// —— 分类队列（按任务类型） ——
const categoryLanes: QueueLaneDef[] = [
  { id: "text", label: "文本生成", tone: "var(--color-primary)", meta: "吞吐 42/min" },
  { id: "code", label: "代码", tone: "var(--color-chart-4)", meta: "吞吐 18/min" },
  { id: "image", label: "图像", tone: "var(--color-chart-3)", meta: "吞吐 9/min" },
  { id: "rag", label: "检索增强", tone: "var(--color-chart-2)", meta: "吞吐 65/min" },
];

const categoryJobs: Job[] = [
  { id: "c1", laneId: "text", title: "营销文案改写", wait: "0.8s", executor: "Sonnet 4.6" },
  { id: "c2", laneId: "text", title: "邮件草拟", wait: "1.1s", executor: "Haiku 4.5" },
  { id: "c3", laneId: "code", title: "单测补全", wait: "1.6s", executor: "Sonnet 4.6" },
  { id: "c4", laneId: "code", title: "SQL 优化建议", wait: "2.2s", executor: "Opus 4.7" },
  { id: "c5", laneId: "image", title: "海报生成", wait: "4.5s", executor: "图像编排器" },
  { id: "c6", laneId: "rag", title: "政策问答召回", wait: "0.3s", executor: "Haiku 4.5" },
  { id: "c7", laneId: "rag", title: "工单相似检索", wait: "0.5s", executor: "Haiku 4.5" },
];

function JobCard({ job, index }: { job: Job; index: number }) {
  return (
    <div className="rounded-[var(--radius)] border border-border bg-surface px-3 py-2 shadow-xs transition-colors hover:border-primary/40">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[13px] font-medium text-foreground">{job.title}</span>
        {/* 队列位次徽标：0 = 队首（FIFO） */}
        <span className="shrink-0 rounded-full bg-subtle px-1.5 text-[11px] tabular-nums text-muted-foreground">
          #{index + 1}
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="truncate">{job.executor}</span>
        <span className="shrink-0 tabular-nums">等 {job.wait}</span>
      </div>
    </div>
  );
}

function QueueLaneDemo({
  variant,
  maxVisible,
  orientation = "horizontal",
}: {
  variant: "priority" | "category";
  maxVisible?: number;
  orientation?: "horizontal" | "vertical";
}) {
  const lanes = variant === "priority" ? priorityLanes : categoryLanes;
  const items = variant === "priority" ? priorityJobs : categoryJobs;
  return (
    <QueueLane<Job>
      lanes={lanes}
      items={items}
      maxVisible={maxVisible}
      orientation={orientation}
      onItemClick={() => {}}
      renderItem={(job, index) => <JobCard job={job} index={index} />}
    />
  );
}

export const queueLaneShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description:
        "lanes 定义泳道（id/label/tone 色条/meta 指标），items 按 laneId 分组，道内顺序即 FIFO。道头缺省渲染条数 + meta。",
      code: `<QueueLane
  lanes={[
    { id: "p0", label: "P0 紧急", tone: "var(--color-chart-3)", meta: "均等 0.4s" },
    { id: "p1", label: "P1 高", tone: "var(--color-chart-4)", meta: "均等 1.2s" },
    { id: "p2", label: "P2 普通", tone: "var(--color-primary)", meta: "均等 3.5s" },
  ]}
  items={jobs}
  renderItem={(job, i) => <JobCard job={job} index={i} />}
/>`,
      render: () => <QueueLaneDemo variant="priority" />,
    },
    {
      title: "超长队列折叠",
      description: "maxVisible 限制每道直显条数，超出折叠为「还有 N 条」。",
      code: `<QueueLane
  lanes={lanes}
  items={jobs}
  maxVisible={2}
  renderItem={(job, i) => <JobCard job={job} index={i} />}
/>`,
      render: () => <QueueLaneDemo variant="priority" maxVisible={2} />,
    },
    {
      title: "纵向堆叠（vertical）",
      description: "orientation=\"vertical\" 将泳道竖向堆叠，适合窄屏或侧栏监视。",
      code: `<QueueLane
  lanes={lanes}
  items={jobs}
  orientation="vertical"
  maxVisible={2}
  renderItem={(job, i) => <JobCard job={job} index={i} />}
/>`,
      render: () => (
        <div className="w-full max-w-md">
          <QueueLaneDemo variant="priority" orientation="vertical" maxVisible={2} />
        </div>
      ),
    },
    {
      title: "点击下钻",
      description:
        "卡片默认只读；传 onItemClick 后卡片可点击 / 键盘可达（Enter / Space），用于查看详情，不改变队列顺序。",
      code: `<QueueLane
  lanes={lanes}
  items={jobs}
  onItemClick={(job) => openDetail(job.id)}
  renderItem={(job, i) => <JobCard job={job} index={i} />}
/>`,
      render: () => <QueueLaneDemo variant="category" />,
    },
  ],
  controls: [
    {
      prop: "variant",
      type: "select",
      options: ["priority", "category"],
      defaultValue: "priority",
      label: "泳道维度",
    },
    {
      prop: "orientation",
      type: "select",
      options: ["horizontal", "vertical"],
      defaultValue: "horizontal",
      label: "方向",
    },
    { prop: "maxVisible", type: "number", defaultValue: 2, label: "每道直显条数" },
  ],
  states: [
    {
      name: "优先级队列（P0-P3 · 道头聚合平均等待 · 超 2 条折叠）",
      render: () => <QueueLaneDemo variant="priority" maxVisible={2} />,
    },
    {
      name: "分类队列（按任务类型 · 道头聚合吞吐）",
      render: () => <QueueLaneDemo variant="category" />,
    },
    {
      name: "纵向堆叠（vertical）",
      render: () => (
        <div className="w-full max-w-md">
          <QueueLaneDemo variant="priority" orientation="vertical" maxVisible={2} />
        </div>
      ),
    },
  ],
  renderWithProps: (p) => (
    <QueueLaneDemo
      variant={(p.variant as "priority" | "category") ?? "priority"}
      orientation={(p.orientation as "horizontal" | "vertical") ?? "horizontal"}
      maxVisible={p.maxVisible as number}
    />
  ),
  toCode: (p) => {
    const variant = (p.variant as "priority" | "category") ?? "priority";
    const orientation = (p.orientation as "horizontal" | "vertical") ?? "horizontal";
    const maxVisible = p.maxVisible ?? 2;
    const lanesBlock =
      variant === "category"
        ? `  lanes={[
    { id: "text", label: "文本生成", tone: "var(--color-primary)", meta: "吞吐 42/min" },
    { id: "code", label: "代码", tone: "var(--color-chart-4)", meta: "吞吐 18/min" },
  ]}`
        : `  lanes={[
    { id: "p0", label: "P0 紧急", tone: "var(--color-chart-3)", meta: "均等 0.4s" },
    { id: "p1", label: "P1 高", tone: "var(--color-chart-4)", meta: "均等 1.2s" },
  ]}`;
    const orientationLine = orientation !== "horizontal" ? `\n  orientation="${orientation}"` : "";
    return `<QueueLane
${lanesBlock}
  items={queue}
  maxVisible={${maxVisible}}${orientationLine}
  onItemClick={(job) => openDetail(job.id)}
  renderItem={(job, i) => <JobCard job={job} index={i} />}
/>`;
  },
};
