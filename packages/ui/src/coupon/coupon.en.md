---
slug: coupon
name: Coupon
category: data-display
group: info
tags: []
exports: [Coupon]
status: enriched
---

# Coupon

> Displays discount value, conditions, validity, and claim or used state. · data-display/info

## When to use

Use Coupon for a complete commerce voucher with value, eligibility, validity, claim, use, or selection actions. Use [[Badge]] or Tag for a simple textual state.

## Import
```ts
import { Coupon } from "@hulianui/ui"
```

## Props

| Name | Type | Default | Description |
|------|------|------|------|
| kind | `"amount" \| "discount" \| "shipping" \| "custom"` | `"amount"` | Amount-off, percentage discount, free shipping, or custom non-denomination privilege voucher. |
| amount | `number` | - | Amount value for amount coupons. |
| discount | `number` | - | Discount such as 8.5 for discount coupons. |
| threshold | `number` | - | Minimum spend; zero or omission means no threshold (omitted on `kind="custom"` hides the threshold line). |
| status | `"available" \| "claimed" \| "used" \| "expired"` | `"available"` | Lifecycle state controlling action and disabled styling. |
| tone | `"brand" \| "danger" \| "neutral"` | `"brand"` | Color tone. |
| size | `"sm" \| "md"` | `"md"` | Size. |
| shine | `boolean` | `false` | Animated claim highlight, automatically off after use or expiry. |
| selected | `boolean` | - | Checkout selection ring. |
| showAction | `boolean` | `true` unless `readOnly` | Controls whether the right-side action/status area is rendered. |
| readOnly | `boolean` | `false` | Read-only preview mode for admin configuration forms: hides the action area by default and disables interactive clicks/selection. |
| actionLabel | `string` | - | Overrides action text. |
| className | `string` | - | Root class. |

## Events

| Event | Type | Description |
|------|------|------|
| onClaim | `() => void` | Available-state action. |
| onUse | `() => void` | Claimed-state action. |
| onSelect | `() => void` | Independent whole-coupon checkout selection. |

## Slots

| Slot | Type | Description |
|------|------|------|
| title* | `ReactNode` | Coupon title. |
| scope | `ReactNode` | Applicable scope. |
| validUntil | `ReactNode` | Validity copy. |
| face | `ReactNode` | Custom left-panel visual node rendered when `kind="custom"`. |
| faceLabel | `ReactNode` | Primary text label in the left panel when `kind="custom"` and `face` is omitted. |
| faceSubLabel | `ReactNode` | Secondary sub-label in the left panel; overrides the default threshold text (pass `null` to hide). |

## Examples
```tsx
<Coupon kind="amount" amount={50} threshold={299} title="Storewide coupon" scope="All categories" validUntil="Valid through 2026-06-30" onClaim={() => {}} />
<Coupon kind="discount" discount={8.5} threshold={199} tone="danger" title="Digital discount" scope="Digital products" onClaim={() => {}} />
<Coupon kind="shipping" tone="neutral" title="Free shipping" scope="Remote regions excluded" onClaim={() => {}} />
```
```tsx
<Coupon kind="amount" amount={30} threshold={199} title="Checkout coupon" status="claimed" selected onSelect={() => {}} />

// Admin preview: custom privilege voucher in read-only mode
<Coupon
  kind="custom"
  faceLabel="Gift"
  faceSubLabel="In-store"
  title="Complimentary spa treatment"
  scope="All flagship stores"
  validUntil="Valid for 30 days"
  readOnly
/>
```

## Usage notes

- Used and expired states disable actions and shine automatically.
- Do not wrap the CSS ticket in overflow-hidden or its punched semicircles are clipped.
- Claim, use, and select map to different states and click regions.
- Built-in action, complete discount values, and eligibility labels follow `ConfigProvider locale`; for example, `discount={8.5}` uses the native Chinese discount notation by default and renders `15% off` with `enUS`. `actionLabel` still has explicit precedence. Older dictionaries without `formatDiscount` safely use the complete Chinese fallback.

## Related
[Sparkline](../sparkline/sparkline.md) · [ImageViewer](../image-viewer/image-viewer.md) · [LiveProductCard](../live-product-card/live-product-card.md) · [DiffStat](../diff-stat/diff-stat.md) · [ScoreRing](../score-ring/score-ring.md) · [Badge](../badge/badge.md)
