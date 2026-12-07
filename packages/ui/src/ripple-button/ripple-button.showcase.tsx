"use client";
import type { ShowcaseSpec } from "../showcase/types";
import { RippleButton } from "./ripple-button";

export const rippleButtonShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "基础用法",
      description: "点击后从落点扩散一圈 Material 风水波纹，动画结束自动移除。",
      code: `<RippleButton>点我看波纹</RippleButton>`,
      render: () => <RippleButton>点我看波纹</RippleButton>,
    },
    {
      title: "形态与语义色",
      description: "variant 支持 solid / soft / outline / ghost，tone 支持 brand / neutral / success / warning / danger，默认波纹色随组合自动匹配。",
      code: `<RippleButton variant="solid">实心</RippleButton>
<RippleButton variant="soft">浅底</RippleButton>
<RippleButton variant="outline">描边</RippleButton>
<RippleButton variant="ghost">幽灵</RippleButton>
<RippleButton tone="success">通过</RippleButton>
<RippleButton tone="warning">驳回</RippleButton>
<RippleButton tone="danger">删除</RippleButton>
<RippleButton tone="neutral">跳过</RippleButton>`,
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <RippleButton variant="solid">实心</RippleButton>
          <RippleButton variant="soft">浅底</RippleButton>
          <RippleButton variant="outline">描边</RippleButton>
          <RippleButton variant="ghost">幽灵</RippleButton>
          <RippleButton tone="success">通过</RippleButton>
          <RippleButton tone="warning">驳回</RippleButton>
          <RippleButton tone="danger">删除</RippleButton>
          <RippleButton tone="neutral">跳过</RippleButton>
        </div>
      ),
    },
    {
      title: "波纹速度",
      description: "duration 控制单次波纹扩散的时长。",
      code: `<RippleButton duration="400ms">快</RippleButton>
<RippleButton duration="900ms">慢</RippleButton>`,
      render: () => (
        <>
          <RippleButton duration="400ms">快</RippleButton>
          <RippleButton duration="900ms">慢</RippleButton>
        </>
      ),
    },
    {
      title: "自定义波纹色",
      description:
        "rippleColor 指定波纹颜色；缺省随 variant × tone 自动匹配（solid 取对应 tone 前景色，outline / ghost / soft 取对应 tone 本色）。",
      code: `<RippleButton rippleColor="rgba(255,255,255,0.7)">高对比波纹</RippleButton>`,
      render: () => <RippleButton rippleColor="rgba(255,255,255,0.7)">高对比波纹</RippleButton>,
    },
  ],
  controls: [
    { prop: "variant", type: "select", options: ["solid", "soft", "outline", "ghost"], defaultValue: "solid" },
    {
      prop: "tone",
      type: "select",
      options: ["brand", "neutral", "success", "warning", "danger"],
      defaultValue: "brand",
    },
    { prop: "duration", type: "select", options: ["400ms", "600ms", "900ms"], defaultValue: "600ms" },
  ],
  states: [{ name: "default（点击落点扩散波纹）", render: () => <RippleButton>点我看波纹</RippleButton> }],
  renderWithProps: (p) => (
    <RippleButton
      variant={p.variant as "solid" | "soft" | "outline" | "ghost"}
      tone={p.tone as "brand" | "neutral" | "success" | "warning" | "danger"}
      duration={p.duration as string}
    >
      点我看波纹
    </RippleButton>
  ),
  toCode: (p) =>
    `<RippleButton variant="${p.variant}" tone="${p.tone}" duration="${p.duration}">点我看波纹</RippleButton>`,
};
