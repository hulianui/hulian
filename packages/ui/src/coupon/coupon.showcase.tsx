"use client";
import { Gift } from "lucide-react";
import type { ShowcaseSpec } from "../showcase/types";
import { Coupon } from "./coupon";
import type { CouponKind, CouponStatus, CouponTone } from "./coupon.types";

export const couponShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "券类型",
      description: "kind 决定面额区主视觉：amount 满减 / discount 折扣 / shipping 包邮 / custom 自定义权益。",
      code: `<div className="grid max-w-md gap-3">
  <Coupon kind="amount" amount={50} threshold={299} title="全场通用满减券" scope="支持全部品类" validUntil="2026.06.30 前有效" onClaim={() => {}} />
  <Coupon kind="discount" discount={8.5} threshold={199} tone="danger" title="数码专享折扣券" scope="仅限数码 3C" validUntil="本周内有效" onClaim={() => {}} />
  <Coupon kind="shipping" tone="neutral" title="全国包邮券" scope="偏远地区除外" validUntil="长期有效" onClaim={() => {}} />
</div>`,
      render: () => (
        <div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={50} threshold={299} title="全场通用满减券" scope="支持全部品类" validUntil="2026.06.30 前有效" onClaim={() => {}} />
          <Coupon kind="discount" discount={8.5} threshold={199} tone="danger" title="数码专享折扣券" scope="仅限数码 3C" validUntil="本周内有效" onClaim={() => {}} />
          <Coupon kind="shipping" tone="neutral" title="全国包邮券" scope="偏远地区除外" validUntil="长期有效" onClaim={() => {}} />
        </div>
      ),
    },
    {
      title: "状态流转",
      description: "status 驱动操作区文案与置灰：可领 → 已领待用 → 已使用 / 已过期。",
      code: `<div className="grid max-w-md gap-3">
  <Coupon kind="amount" amount={20} threshold={99} title="可领取" status="available" onClaim={() => {}} />
  <Coupon kind="amount" amount={20} threshold={99} title="已领待用" status="claimed" onUse={() => {}} />
  <Coupon kind="amount" amount={20} threshold={99} title="已使用" status="used" />
  <Coupon kind="amount" amount={20} threshold={99} title="已过期" status="expired" />
</div>`,
      render: () => (
        <div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={20} threshold={99} title="可领取" status="available" onClaim={() => {}} />
          <Coupon kind="amount" amount={20} threshold={99} title="已领待用" status="claimed" onUse={() => {}} />
          <Coupon kind="amount" amount={20} threshold={99} title="已使用" status="used" />
          <Coupon kind="amount" amount={20} threshold={99} title="已过期" status="expired" />
        </div>
      ),
    },
    {
      title: "扫光引导",
      description: "shine 让面额区周期性掠过高光带，引导用户领取；已用 / 过期券自动不播。",
      code: `<Coupon kind="amount" amount={50} threshold={299} title="限时满减券" scope="支持全部品类" validUntil="2026.06.30 前有效" shine onClaim={() => {}} />`,
      render: () => (
        <div className="max-w-md">
          <Coupon kind="amount" amount={50} threshold={299} title="限时满减券" scope="支持全部品类" validUntil="2026.06.30 前有效" shine onClaim={() => {}} />
        </div>
      ),
    },
    {
      title: "结算选券",
      description: "传 onSelect 让整券可点，selected 高亮 ring，用于结算页选券。",
      code: `<div className="grid max-w-md gap-3">
  <Coupon kind="amount" amount={30} threshold={199} title="结算选券（选中）" status="claimed" selected onSelect={() => {}} />
  <Coupon kind="discount" discount={9} threshold={0} title="结算选券（未选）" status="claimed" onSelect={() => {}} />
</div>`,
      render: () => (
        <div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={30} threshold={199} title="结算选券（选中）" status="claimed" selected onSelect={() => {}} />
          <Coupon kind="discount" discount={9} threshold={0} title="结算选券（未选）" status="claimed" onSelect={() => {}} />
        </div>
      ),
    },
    {
      title: "自定义权益与只读预览",
      description: 'kind="custom" 支持 face / faceLabel / faceSubLabel 自定义左侧面额区；readOnly 默认隐藏操作区并屏蔽交互，也可通过 showAction 单独控制操作区显隐。',
      code: `<div className="grid max-w-md gap-3">
  <Coupon
    kind="custom"
    faceLabel="护理券"
    faceSubLabel="到店兑换"
    title="肩颈舒缓护理体验 1 次"
    scope="全国直营门店通用"
    validUntil="领取后 30 天内有效"
    readOnly
  />
  <Coupon
    kind="custom"
    tone="neutral"
    face={<Gift className="size-6" />}
    faceSubLabel="会员专享"
    title="生日礼盒兑换券"
    scope="线上商城与门店通用"
    showAction={false}
  />
</div>`,
      render: () => (
        <div className="grid max-w-md gap-3">
          <Coupon
            kind="custom"
            faceLabel="护理券"
            faceSubLabel="到店兑换"
            title="肩颈舒缓护理体验 1 次"
            scope="全国直营门店通用"
            validUntil="领取后 30 天内有效"
            readOnly
          />
          <Coupon
            kind="custom"
            tone="neutral"
            face={<Gift className="size-6" />}
            faceSubLabel="会员专享"
            title="生日礼盒兑换券"
            scope="线上商城与门店通用"
            showAction={false}
          />
        </div>
      ),
    },
  ],
  controls: [
    { prop: "kind", type: "select", options: ["amount", "discount", "shipping", "custom"], defaultValue: "amount" },
    { prop: "tone", type: "select", options: ["brand", "danger", "neutral"], defaultValue: "brand" },
    { prop: "status", type: "select", options: ["available", "claimed", "used", "expired"], defaultValue: "available" },
    { prop: "shine", type: "boolean", defaultValue: false },
  ],
  states: [
    {
      name: "kinds",
      render: () => (
        <div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={50} threshold={299} title="全场通用满减券" scope="支持全部品类" validUntil="2026.06.30 前有效" onClaim={() => {}} />
          <Coupon kind="discount" discount={8.5} threshold={199} tone="danger" title="数码专享折扣券" scope="仅限数码 3C" validUntil="本周内有效" onClaim={() => {}} />
          <Coupon kind="shipping" tone="neutral" title="全国包邮券" scope="偏远地区除外" validUntil="长期有效" onClaim={() => {}} />
        </div>
      ),
    },
    {
      name: "status",
      render: () => (
        <div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={20} threshold={99} title="可领取" status="available" onClaim={() => {}} />
          <Coupon kind="amount" amount={20} threshold={99} title="已领待用" status="claimed" onUse={() => {}} />
          <Coupon kind="amount" amount={20} threshold={99} title="已使用" status="used" />
          <Coupon kind="amount" amount={20} threshold={99} title="已过期" status="expired" />
        </div>
      ),
    },
    {
      name: "shine（扫光引导领取）",
      render: () => (
        <div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={50} threshold={299} title="全场通用满减券" scope="支持全部品类" validUntil="2026.06.30 前有效" shine onClaim={() => {}} />
          <Coupon kind="discount" discount={8.5} threshold={199} tone="danger" title="数码专享折扣券" scope="仅限数码 3C" validUntil="本周内有效" shine onClaim={() => {}} />
        </div>
      ),
    },
    {
      name: "selectable",
      render: () => (
        <div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={30} threshold={199} title="结算选券（选中）" status="claimed" selected onSelect={() => {}} />
          <Coupon kind="discount" discount={9} threshold={0} title="结算选券（未选）" status="claimed" onSelect={() => {}} />
        </div>
      ),
    },
  ],
  renderWithProps: (p) => {
    const kind = (p.kind as CouponKind) ?? "amount";
    return (
      <div className="max-w-md">
        <Coupon
          kind={kind}
          tone={(p.tone as CouponTone) ?? "brand"}
          status={(p.status as CouponStatus) ?? "available"}
          shine={Boolean(p.shine)}
          amount={50}
          discount={8.5}
          threshold={299}
          faceLabel={kind === "custom" ? "护理券" : undefined}
          faceSubLabel={kind === "custom" ? "到店兑换" : undefined}
          title="全场通用券"
          scope="支持全部品类"
          validUntil="2026.06.30 前有效"
          onClaim={() => {}}
          onUse={() => {}}
        />
      </div>
    );
  },
  toCode: (p) => {
    const kind = (p.kind as CouponKind) ?? "amount";
    const kindProps =
      kind === "discount"
        ? " discount={8.5} threshold={299}"
        : kind === "shipping"
          ? ""
          : kind === "custom"
            ? ' faceLabel="护理券" faceSubLabel="到店兑换"'
            : " amount={50} threshold={299}";
    return `<Coupon kind="${kind}"${p.tone && p.tone !== "brand" ? ` tone="${p.tone}"` : ""}${kindProps} title="全场通用券" status="${p.status ?? "available"}"${p.shine ? " shine" : ""} onClaim={() => {}} />`;
  },
};
