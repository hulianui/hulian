"use client";
import {
  Activity,
  AlertTriangle,
  Archive,
  Bell,
  RefreshCw,
  ShoppingCart,
  Users,
} from "lucide-react";
import type { ShowcaseSpec } from "../showcase/types";
import { Sparkline } from "../sparkline";
import { Stat } from "./stat";

export const statShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "传入 label 与 value 即成一张 KPI 指标卡。",
      code: `<Stat label="注册用户" value="8,021" />`,
      render: () => <Stat label="注册用户" value="8,021" className="w-64" />,
    },
    {
      title: "环比趋势",
      description: "delta>=0 升（text-primary）/ <0 降（text-danger），配 deltaLabel 说明口径。",
      code: `<>
  <Stat label="本月 GMV" value="¥128,400" delta={12.5} deltaLabel="较上月" />
  <Stat label="退款率" value="2.3%" delta={-4.1} deltaLabel="较上月" />
</>`,
      render: () => (
        <div className="flex flex-wrap gap-4">
          <Stat label="本月 GMV" value="¥128,400" delta={12.5} deltaLabel="较上月" className="w-64" />
          <Stat label="退款率" value="2.3%" delta={-4.1} deltaLabel="较上月" className="w-64" />
        </div>
      ),
    },
    {
      title: "带图标",
      description: "icon 插槽渲染在右上角，弱化为 muted 色。",
      code: `<Stat
  label="本月 GMV"
  value="¥128,400"
  delta={12.5}
  deltaLabel="较上月"
  icon={<Activity className="size-4" />}
/>`,
      render: () => (
        <Stat
          label="本月 GMV"
          value="¥128,400"
          delta={12.5}
          deltaLabel="较上月"
          icon={<Activity className="size-4" />}
          className="w-64"
        />
      ),
    },
    {
      title: "语义色底座",
      description:
        "tone 只给 icon 底座上色（浅底 + 语义色文字），value 与趋势的颜色一律不动。一排同构 KPI 卡靠底座颜色分辨类别，不必自己叠一层底座去盖住组件的。默认 neutral 即中性灰；不传 icon 时 tone 没有落点。",
      code: `<div className="grid grid-cols-3 gap-4">
  <Stat label="订阅用户" value="8,021" tone="brand" icon={<Users className="size-4" />} />
  <Stat label="在线设备" value="1,284" tone="success" icon={<Activity className="size-4" />} />
  <Stat label="待处理告警" value="7" tone="warning" icon={<Bell className="size-4" />} />
  <Stat label="故障节点" value="2" tone="danger" icon={<AlertTriangle className="size-4" />} />
  <Stat label="待同步" value="19" tone="info" icon={<RefreshCw className="size-4" />} />
  <Stat label="已归档" value="431" tone="neutral" icon={<Archive className="size-4" />} />
</div>`,
      render: () => (
        <div className="grid w-[52rem] max-w-full grid-cols-3 gap-4">
          <Stat label="订阅用户" value="8,021" tone="brand" icon={<Users className="size-4" />} />
          <Stat
            label="在线设备"
            value="1,284"
            tone="success"
            icon={<Activity className="size-4" />}
          />
          <Stat label="待处理告警" value="7" tone="warning" icon={<Bell className="size-4" />} />
          <Stat
            label="故障节点"
            value="2"
            tone="danger"
            icon={<AlertTriangle className="size-4" />}
          />
          <Stat label="待同步" value="19" tone="info" icon={<RefreshCw className="size-4" />} />
          <Stat label="已归档" value="431" tone="neutral" icon={<Archive className="size-4" />} />
        </div>
      ),
    },
    {
      title: "注脚 hint",
      description:
        "与趋势无关的一行说明用 hint，独立于 delta 渲染；两者同时存在时趋势行在上、注脚在下。注意 deltaLabel 依附于 delta，不传 delta 时它不会渲染。",
      code: `<>
  <Stat label="题篮题数" value="12" hint="上限 200 题" />
  <Stat label="参考人数" value="38" delta={6.4} deltaLabel="较上场" hint="2 人未交卷" />
</>`,
      render: () => (
        <div className="flex flex-wrap gap-4">
          <Stat label="题篮题数" value="12" hint="上限 200 题" className="w-64" />
          <Stat
            label="参考人数"
            value="38"
            delta={6.4}
            deltaLabel="较上场"
            hint="2 人未交卷"
            className="w-64"
          />
        </div>
      ),
    },
    {
      title: "行内趋势 / 注脚与图表插槽",
      description:
        '通过 chart 嵌入走势图；deltaPlacement="inline" 与 hintPlacement="inline" 可将趋势或注脚排到数值同一行右侧，让图表独占卡底。',
      code: `<div className="flex flex-wrap gap-4">
  <Stat
    label="本周活跃"
    value="12,480"
    delta={8.2}
    deltaLabel="较上周"
    deltaPlacement="inline"
    chart={<Sparkline data={[32, 38, 35, 44, 52, 58, 72]} variant="area" width={220} height={40} />}
    className="w-72"
  />
  <Stat
    label="题篮题数"
    value="12"
    hint="上限 200 题"
    hintPlacement="inline"
    className="w-64"
  />
</div>`,
      render: () => (
        <div className="flex flex-wrap gap-4">
          <Stat
            label="本周活跃"
            value="12,480"
            delta={8.2}
            deltaLabel="较上周"
            deltaPlacement="inline"
            chart={
              <Sparkline
                data={[32, 38, 35, 44, 52, 58, 72]}
                variant="area"
                width={220}
                height={40}
              />
            }
            className="w-72"
          />
          <Stat
            label="题篮题数"
            value="12"
            hint="上限 200 题"
            hintPlacement="inline"
            className="w-64"
          />
        </div>
      ),
    },
    {
      title: "网格排布",
      description: "多张指标卡可直接用网格布局拼成看板。",
      code: `<div className="grid grid-cols-2 gap-4">
  <Stat label="注册用户" value="8,021" delta={5.2} deltaLabel="较上月" icon={<Users className="size-4" />} />
  <Stat label="订单数" value="1,204" delta={-2.1} deltaLabel="较上月" icon={<ShoppingCart className="size-4" />} />
</div>`,
      render: () => (
        <div className="grid w-[34rem] max-w-full grid-cols-2 gap-4">
          <Stat label="注册用户" value="8,021" delta={5.2} deltaLabel="较上月" icon={<Users className="size-4" />} />
          <Stat label="订单数" value="1,204" delta={-2.1} deltaLabel="较上月" icon={<ShoppingCart className="size-4" />} />
        </div>
      ),
    },
  ],
  controls: [{ prop: "delta", type: "number", defaultValue: 12, label: "环比 %" }],
  states: [
    {
      name: "上升",
      render: () => (
        <Stat
          label="本月 GMV"
          value="¥128,400"
          delta={12.5}
          deltaLabel="较上月"
          icon={<Activity className="size-4" />}
          className="w-64"
        />
      ),
    },
    {
      name: "下降",
      render: () => (
        <Stat
          label="退款率"
          value="2.3%"
          delta={-4.1}
          deltaLabel="较上月"
          icon={<ShoppingCart className="size-4" />}
          className="w-64"
        />
      ),
    },
    {
      name: "无趋势",
      render: () => (
        <Stat label="注册用户" value="8,021" icon={<Users className="size-4" />} className="w-64" />
      ),
    },
    {
      name: "仅注脚",
      render: () => (
        <Stat label="题篮题数" value="12" hint="上限 200 题" icon={<Users className="size-4" />} className="w-64" />
      ),
    },
    {
      name: "趋势 + 注脚",
      render: () => (
        <Stat
          label="参考人数"
          value="38"
          delta={6.4}
          deltaLabel="较上场"
          hint="2 人未交卷"
          icon={<Activity className="size-4" />}
          className="w-64"
        />
      ),
    },
  ],
  renderWithProps: (p) => (
    <Stat label="本月 GMV" value="¥128,400" delta={Number(p.delta)} deltaLabel="较上月" className="w-64" />
  ),
  toCode: (p) => `<Stat label="本月 GMV" value="¥128,400" delta={${p.delta}} deltaLabel="较上月" />`,
};
