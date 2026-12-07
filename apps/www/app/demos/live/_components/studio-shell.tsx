"use client";
import { copy } from "./studio-shell.content";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Moon, Smartphone, Sun } from "lucide-react";
import {
  AdminLayout,
  Breadcrumb,
  Button,
  User,
  useTheme,
  type AdminTab,
} from "@hulianui/ui";
import { LIVE_ROOT, breadcrumbFor, labelOf, menuItems, selectedKeyFor } from "./nav-config";

function Brand() {
  return (
    <Link href={LIVE_ROOT} className="flex items-center gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-[var(--radius)] bg-primary text-sm font-bold text-primary-foreground">

        {copy("han")}
      </span>
      <span className="text-[15px] font-semibold tracking-tight">{copy("hanlive")}</span>
    </Link>
  );
}

function BrandMark() {
  return (
    <span className="grid size-7 place-items-center rounded-[var(--radius)] bg-primary text-sm font-bold text-primary-foreground">

      {copy("han")}
    </span>
  );
}

function HeaderExtra() {
  const { theme, toggle } = useTheme();
  return (
    <div className="flex items-center gap-1.5">
      <span className="flex items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-1 text-xs font-medium text-danger">
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-danger/70" />
          <span className="relative inline-flex size-1.5 rounded-full bg-danger" />
        </span>

        {copy("live021408")}
      </span>
      <Button
        variant="outline"
        size="sm"
        render={<Link href={`${LIVE_ROOT}/room`} />}
        aria-label={copy("audienceRoom")}
        className="gap-1.5"
      >
        <Smartphone className="size-4" aria-hidden />
        <span className="hidden sm:inline">{copy("audienceRoom")}</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={toggle}
        aria-label={theme === "dark" ? copy("switchToLightTheme") : copy("switchToDarkTheme")}
        className="size-9 px-0"
      >
        {theme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
      </Button>
      <div className="mx-0.5 h-6 w-px bg-border" aria-hidden />
      <User name={copy("anan")} description={copy("commerceHost")} avatarProps={{ fallback: copy("a") }} />
    </div>
  );
}

/** 瀚播主播中控外壳：AdminLayout 侧栏 + 受控页签绑路由（参照 CrmShell）。 */
export function StudioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const selected = selectedKeyFor(pathname) ?? LIVE_ROOT;

  const [tabs, setTabs] = useState<AdminTab[]>([{ key: LIVE_ROOT, label: labelOf(LIVE_ROOT) }]);
  useEffect(() => {
    setTabs((prev) =>
      prev.some((t) => t.key === selected) ? prev : [...prev, { key: selected, label: labelOf(selected) }],
    );
  }, [selected]);

  const go = (key: string) => {
    if (key !== pathname) router.push(key);
  };

  const closeTab = (key: string) => {
    setTabs((prev) => {
      if (prev.length <= 1) return prev;
      const idx = prev.findIndex((t) => t.key === key);
      const next = prev.filter((t) => t.key !== key);
      if (key === selected && next.length) router.push(next[Math.min(idx, next.length - 1)].key);
      return next;
    });
  };

  return (
    <AdminLayout
      menuItems={menuItems}
      logo={<Brand />}
      logoCollapsed={<BrandMark />}
      selectedKey={selected}
      onMenuSelect={(key) => go(key)}
      tabs={tabs}
      activeKey={selected}
      onTabChange={(key) => go(key)}
      onTabClose={closeTab}
      breadcrumb={<Breadcrumb items={breadcrumbFor(pathname)} />}
      headerExtra={<HeaderExtra />}
    >
      {children}
    </AdminLayout>
  );
}
