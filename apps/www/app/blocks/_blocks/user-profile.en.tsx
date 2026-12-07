"use client";
import { ChevronRight, MapPin, Settings, ShoppingBag } from "lucide-react";
import { Avatar, Button, List, ListItem, Progress, Statistic, Tag, Tabs, TabsList, TabsPanel, TabsTab, Text, toast, } from "@hulianui/ui";
const LEVELS = [
    { name: "Bronze Member", min: 0, max: 999, gradient: "from-warning-subtle via-surface to-surface", tone: "warning" as const },
    { name: "Silver Member", min: 1000, max: 4999, gradient: "from-primary-subtle via-surface to-surface", tone: "neutral" as const },
    { name: "Gold Member", min: 5000, max: 19999, gradient: "from-warning-subtle via-surface to-surface", tone: "warning" as const },
    { name: "Diamond Member", min: 20000, max: Infinity, gradient: "from-info-subtle via-surface to-surface", tone: "brand" as const },
];
const MOCK_POINTS = 2680;
const MOCK_BALANCE = 188.5;
const MOCK_COUPONS = 3;
const MOCK_FAVORITES = 27;
function getLevelInfo(points: number) {
    let idx = 0;
    for (let i = LEVELS.length - 1; i >= 0; i--) {
        if (points >= LEVELS[i].min) {
            idx = i;
            break;
        }
    }
    const level = LEVELS[idx];
    const next = LEVELS[idx + 1];
    const progress = next
        ? Math.min(100, Math.round(((points - level.min) / (next.min - level.min)) * 100))
        : 100;
    return { level, next, progress };
}
type OrderStatus = "Pending payment" | "Awaiting shipment" | "Awaiting receipt" | "Completed" | "Canceled";
const STATUS_TONE: Record<OrderStatus, "warning" | "brand" | "success" | "neutral" | "danger"> = {
    "Pending payment": "warning",
    "Awaiting shipment": "brand",
    "Awaiting receipt": "brand",
    "Completed": "success",
    "Canceled": "neutral",
};
interface Order {
    id: string;
    name: string;
    price: number;
    qty: number;
    status: OrderStatus;
    date: string;
    gradient: string;
}
const ORDERS: Order[] = [
    { id: "o1", name: "Premium Reversible Mulberry Silk Pillowcase \u00D7 2", price: 596, qty: 2, status: "Awaiting receipt", date: "2026-06-02", gradient: "from-rose-200 to-pink-100" },
    { id: "o2", name: "Ergonomic Office Chair with Adjustable Lumbar Support", price: 1299, qty: 1, status: "Completed", date: "2026-05-18", gradient: "from-slate-200 to-gray-100" },
    { id: "o3", name: "OLED Eye-Care Desk Lamp Pro Max", price: 459, qty: 1, status: "Completed", date: "2026-05-10", gradient: "from-amber-200 to-yellow-100" },
    { id: "o4", name: "3-Piece Quick-Dry Bamboo Bath Towel Set", price: 128, qty: 1, status: "Pending payment", date: "2026-06-04", gradient: "from-emerald-200 to-teal-100" },
];
const ADDRESSES = [
    { id: "a1", name: "Zhang Wei", phone: "138****8866", addr: "HanCloud Building, 969 Wenyi West Road, Yuhang District, Hangzhou, Zhejiang", isDefault: true },
    { id: "a2", name: "Zhang Wei (company)", phone: "138****8866", addr: "No. 588 Gudun Road, Xihu District, Hangzhou City, Zhejiang Province", isDefault: false },
];
function formatPrice(n: number) {
    return `\u00A5${n.toLocaleString("zh-CN", { minimumFractionDigits: 2 })}`;
}
function OrdersTab() {
    return (<List grid={{ cols: 1, gap: 3 }}>
      {ORDERS.map((order) => (<ListItem key={order.id} className="overflow-hidden rounded-xl p-0">
          <button type="button" onClick={() => toast({ title: `View order ${order.id} (demo)`, tone: "info" })} className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">

            <div className={`size-14 shrink-0 rounded-lg bg-gradient-to-br ${order.gradient}`} aria-hidden/>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{order.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{order.date}</p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">{formatPrice(order.price)}</span>
                <Tag tone={STATUS_TONE[order.status]} size="sm" variant="soft">
                  {order.status}
                </Tag>
              </div>
            </div>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden/>
          </button>
        </ListItem>))}
    </List>);
}
function AddressTab() {
    return (<div className="space-y-3">
      {ADDRESSES.map((addr) => (<div key={addr.id} className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden/>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">{addr.name}</span>
                  <span className="text-sm text-muted-foreground">{addr.phone}</span>
                  {addr.isDefault && (<span className="rounded-sm bg-primary/12 px-1.5 py-0.5 text-xs font-medium text-primary">
                      Default
                    </span>)}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{addr.addr}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => toast({ title: `Edit address: ${addr.name} (demo)`, tone: "info" })}>
              Edit
            </Button>
          </div>
        </div>))}
      <Button variant="outline" className="w-full border-dashed" onClick={() => toast({ title: "Add shipping address (demo)", tone: "info" })}>
        + Add a new shipping address
      </Button>
    </div>);
}
function SettingsTab() {
    const fields = [
        { label: "Nickname", value: "HanSelect Member" },
        { label: "Mobile phone number", value: "138****8866" },
        { label: "Email", value: "user@hulian.dev" },
        { label: "Login password", value: "Configured" },
    ];
    return (<div className="space-y-3">
      {fields.map((f) => (<div key={f.label} className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3">
          <div>
            <Text size="xs" tone="muted">{f.label}</Text>
            <Text size="sm" className="font-medium text-foreground">{f.value}</Text>
          </div>
          <Button variant="ghost" size="sm" aria-label={`Edit ${f.label}`} onClick={() => toast({ title: `Edit ${f.label} (demo)`, tone: "info" })}>
            <Settings className="size-4" aria-hidden/>
          </Button>
        </div>))}
    </div>);
}
export function UserProfileBlock() {
    const { level, next, progress } = getLevelInfo(MOCK_POINTS);
    return (<div className="mx-auto w-full max-w-2xl">

      <div className={`mb-6 overflow-hidden rounded-2xl border border-border bg-gradient-to-br p-6 text-foreground shadow-sm ${level.gradient}`}>

        <div className="flex items-start gap-4">
          <Avatar fallback="U" size="lg" className="ring-2 ring-border"/>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-lg font-bold text-foreground">HanSelect Member</span>
              <Tag size="sm" tone={level.tone} variant="soft">
                {level.name}
              </Tag>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">UID: HS10086001</p>


            <div className="mt-3">
              <div className="mb-1.5 flex flex-wrap justify-between gap-x-2 text-xs text-muted-foreground">
                <span>{level.name}</span>
                {next ? (<span>Earn another {(next.min - MOCK_POINTS).toLocaleString()} points to reach {next.name}</span>) : (<span>Reached the highest level</span>)}
              </div>
              <Progress value={progress} tone="primary"/>
            </div>
          </div>
        </div>


        <div className="mt-5 grid grid-cols-2 gap-y-4 border-t border-border pt-4 sm:grid-cols-4 sm:divide-x sm:divide-border">
          <Statistic align="center" className="px-2" value={MOCK_POINTS} title={<span className="text-xs text-muted-foreground">Points</span>} animate/>
          <Statistic align="center" className="px-2" value={MOCK_COUPONS} suffix={<span className="text-xs text-muted-foreground">coupons</span>} title={<span className="text-xs text-muted-foreground">Coupons</span>}/>
          <Statistic align="center" className="px-2" value={MOCK_FAVORITES} title={<span className="text-xs text-muted-foreground">Favorites</span>}/>
          <Statistic align="center" className="px-2" value={MOCK_BALANCE} prefix={<span className="text-sm text-muted-foreground">¥</span>} precision={2} title={<span className="text-xs text-muted-foreground">Balance</span>}/>
        </div>
      </div>


      <Tabs defaultValue="orders">
        <TabsList className="mb-5">
          <TabsTab value="orders" className="inline-flex items-center gap-1.5">
            <ShoppingBag className="size-4 shrink-0" aria-hidden/>
            My orders
          </TabsTab>
          <TabsTab value="address" className="inline-flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0" aria-hidden/>
            Shipping address
          </TabsTab>
          <TabsTab value="settings" className="inline-flex items-center gap-1.5">
            <Settings className="size-4 shrink-0" aria-hidden/>
            Account settings
          </TabsTab>
        </TabsList>

        <TabsPanel value="orders">
          <OrdersTab />
        </TabsPanel>
        <TabsPanel value="address">
          <AddressTab />
        </TabsPanel>
        <TabsPanel value="settings">
          <SettingsTab />
        </TabsPanel>
      </Tabs>
    </div>);
}
