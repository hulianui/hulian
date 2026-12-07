"use client";
import { Gift } from "lucide-react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Coupon } from "../../../../packages/ui/src/coupon/coupon";
import type { CouponKind, CouponStatus, CouponTone } from "../../../../packages/ui/src/coupon/coupon.types";
export const couponShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Coupon type",
            description: "kind determines the main visual of the value area: amount (threshold discount) / discount (percentage off) / shipping (free shipping) / custom (custom benefit).",
            code: `<div className="grid max-w-md gap-3">
  <Coupon kind="amount" amount={50} threshold={299} title="Universal discount coupon for the entire site" scope="Supports all categories" validUntil="Valid before 2026.06.30" onClaim={() => {}} />
  <Coupon kind="discount" discount={8.5} threshold={199} tone="danger" title="Digital exclusive discount coupon" scope="Digital only 3C" validUntil="Valid within this week" onClaim={() => {}} />
  <Coupon kind="shipping" tone="neutral" title="Nationwide free shipping coupon" scope="Except for remote areas" validUntil="Long-term effective" onClaim={() => {}} />
</div>`,
            render: () => (<div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={50} threshold={299} title="General discount coupons for the entire site" scope="Supports all categories" validUntil="Valid until 2026.06.30" onClaim={() => { }}/>
          <Coupon kind="discount" discount={8.5} threshold={199} tone="danger" title="Digital exclusive discount coupon" scope="Digital only 3C" validUntil="Valid this week" onClaim={() => { }}/>
          <Coupon kind="shipping" tone="neutral" title="Nationwide free shipping coupon" scope="Except for remote areas" validUntil="Valid for a long time" onClaim={() => { }}/>
        </div>),
        },
        {
            title: "Status transfer",
            description: "status Driver operating area copy and gray: Available \u2192 Received and ready for use \u2192 Used / Expired.",
            code: `<div className="grid max-w-md gap-3">
  <Coupon kind="amount" amount={20} threshold={99} title="Can be collected" status="available" onClaim={() => {}} />
  <Coupon kind="amount" amount={20} threshold={99} title="Received and ready for use" status="claimed" onUse={() => {}} />
  <Coupon kind="amount" amount={20} threshold={99} title="Already used" status="used" />
  <Coupon kind="amount" amount={20} threshold={99} title="Expired" status="expired" />
</div>`,
            render: () => (<div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={20} threshold={99} title="Available for collection" status="available" onClaim={() => { }}/>
          <Coupon kind="amount" amount={20} threshold={99} title="Already received and ready for use" status="claimed" onUse={() => { }}/>
          <Coupon kind="amount" amount={20} threshold={99} title="Used" status="used"/>
          <Coupon kind="amount" amount={20} threshold={99} title="Expired" status="expired"/>
        </div>),
        },
        {
            title: "Scanning guide",
            description: "shine allows the denomination area to periodically pass through the highlight band to guide users to receive it; used/expired coupons are automatically not displayed.",
            code: `<Coupon kind="amount" amount={50} threshold={299} title="Limited time discount coupon" scope="Supports all categories" validUntil="Valid before 2026.06.30" shine onClaim={() => {}} />`,
            render: () => (<div className="max-w-md">
          <Coupon kind="amount" amount={50} threshold={299} title="Limited time discount coupons" scope="Supports all categories" validUntil="Valid until 2026.06.30" shine onClaim={() => { }}/>
        </div>),
        },
        {
            title: "Settlement and Selection",
            description: "Pass onSelect to make the entire coupon clickable, and selected to highlight ring for coupon selection on the settlement page.",
            code: `<div className="grid max-w-md gap-3">
  <Coupon kind="amount" amount={30} threshold={199} title="Settlement Selection (Selected)" status="claimed" selected onSelect={() => {}} />
  <Coupon kind="discount" discount={9} threshold={0} title="Settlement Selection (Not Selected)" status="claimed" onSelect={() => {}} />
</div>`,
            render: () => (<div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={30} threshold={199} title="Settlement Selection (Selected)" status="claimed" selected onSelect={() => { }}/>
          <Coupon kind="discount" discount={9} threshold={0} title="Settlement ticket selection (not selected)" status="claimed" onSelect={() => { }}/>
        </div>),
        },
        {
            title: "Custom Benefit & Read-Only Preview",
            description: "kind=\"custom\" supports face / faceLabel / faceSubLabel to customize the left value area; readOnly hides the action area and disables interaction by default, or use showAction to control action visibility independently.",
            code: `<div className="grid max-w-md gap-3">
  <Coupon
    kind="custom"
    faceLabel="Care Voucher"
    faceSubLabel="In-store redemption"
    title="1x Neck & Shoulder Relief Care Session"
    scope="Valid at all directly operated stores nationwide"
    validUntil="Valid for 30 days after claiming"
    readOnly
  />
  <Coupon
    kind="custom"
    tone="neutral"
    face={<Gift className="size-6" />}
    faceSubLabel="Members only"
    title="Birthday Gift Box Voucher"
    scope="Valid online and in-store"
    showAction={false}
  />
</div>`,
            render: () => (<div className="grid max-w-md gap-3">
          <Coupon kind="custom" faceLabel="Care Voucher" faceSubLabel="In-store redemption" title="1x Neck & Shoulder Relief Care Session" scope="Valid at all directly operated stores nationwide" validUntil="Valid for 30 days after claiming" readOnly/>
          <Coupon kind="custom" tone="neutral" face={<Gift className="size-6"/>} faceSubLabel="Exclusive for members" title="Birthday Gift Box Voucher" scope="Valid online and in-store" showAction={false}/>
        </div>),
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
            render: () => (<div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={50} threshold={299} title="General discount coupons for the entire site" scope="Supports all categories" validUntil="Valid until 2026.06.30" onClaim={() => { }}/>
          <Coupon kind="discount" discount={8.5} threshold={199} tone="danger" title="Digital exclusive discount coupon" scope="Digital only 3C" validUntil="Valid this week" onClaim={() => { }}/>
          <Coupon kind="shipping" tone="neutral" title="Nationwide free shipping coupon" scope="Except for remote areas" validUntil="Valid for a long time" onClaim={() => { }}/>
        </div>),
        },
        {
            name: "status",
            render: () => (<div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={20} threshold={99} title="Available for collection" status="available" onClaim={() => { }}/>
          <Coupon kind="amount" amount={20} threshold={99} title="Already received and ready for use" status="claimed" onUse={() => { }}/>
          <Coupon kind="amount" amount={20} threshold={99} title="Used" status="used"/>
          <Coupon kind="amount" amount={20} threshold={99} title="Expired" status="expired"/>
        </div>),
        },
        {
            name: "shine (scanning guide to collect)",
            render: () => (<div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={50} threshold={299} title="General discount coupons for the entire site" scope="Supports all categories" validUntil="Valid until 2026.06.30" shine onClaim={() => { }}/>
          <Coupon kind="discount" discount={8.5} threshold={199} tone="danger" title="Digital exclusive discount coupon" scope="Digital only 3C" validUntil="Valid this week" shine onClaim={() => { }}/>
        </div>),
        },
        {
            name: "selectable",
            render: () => (<div className="grid max-w-md gap-3">
          <Coupon kind="amount" amount={30} threshold={199} title="Settlement Selection (Selected)" status="claimed" selected onSelect={() => { }}/>
          <Coupon kind="discount" discount={9} threshold={0} title="Settlement ticket selection (not selected)" status="claimed" onSelect={() => { }}/>
        </div>),
        },
    ],
    renderWithProps: (p) => {
        const kind = (p.kind as CouponKind) ?? "amount";
        return (<div className="max-w-md">
        <Coupon kind={kind} tone={(p.tone as CouponTone) ?? "brand"} status={(p.status as CouponStatus) ?? "available"} shine={Boolean(p.shine)} amount={50} discount={8.5} threshold={299} faceLabel={kind === "custom" ? "Care Voucher" : undefined} faceSubLabel={kind === "custom" ? "In-store redemption" : undefined} title="All tickets" scope="Supports all categories" validUntil="Valid until 2026.06.30" onClaim={() => { }} onUse={() => { }}/>
      </div>);
    },
    toCode: (p) => {
        const kind = (p.kind as CouponKind) ?? "amount";
        const kindProps = kind === "discount"
            ? " discount={8.5} threshold={299}" : kind === "shipping"
            ? "" : kind === "custom"
            ? " faceLabel=\"Care Voucher\" faceSubLabel=\"In-store redemption\"" : " amount={50} threshold={299}";
        return `<Coupon kind="${kind}"${p.tone && p.tone !== "brand" ? ` tone="${p.tone}"` : ""}${kindProps} title="Storewide Voucher" status="${p.status ?? "available"}"${p.shine ? " shine" : ""} onClaim={() => {}} />`;
    },
};
