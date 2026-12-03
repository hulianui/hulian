"use client";
import { useState, type SVGProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useIntlayer } from "next-intlayer";
import {
  AnimatedGradientText,
  AnimatedShinyText,
  AnimatedThemeToggler,
  Brand,
  Button,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuToggle,
  NumberTicker,
  Separator,
  Tag,
} from "@hulianui/ui";
import { manifest } from "../lib/manifest";
import { UI_VERSION } from "../lib/ui-version";
import { DocsSearch } from "./docs-search";
import { LanguageSwitcher } from "./language-switcher";
import { withDocsBasePath } from "../lib/docs-locale";

// 站点统一顶栏(dogfood @hulianui/ui Navbar)—— 首页 + 区块/页面画廊共用。
// 品牌回首页 + 五档导航(开始/组件/区块/页面/模版)+ 更新日志 + 主题切换;移动端折叠菜单。
const REPO = "https://github.com/hulianui/hulian";
// 组件数直接从 manifest 现算，增删组件自动同步，与首页统计 / 搜索框 / 组件目录保持同源。
const COMPONENT_COUNT = manifest.length;
// 流光渐变停靠色：围绕 --hl-accent-hue 左右偏 40°，在首页随 AccentScope 实时换色，
// 其余页面走默认品牌色相 256；亮色压低明度保可读，暗色抬高明度保通透。
const countGradientStop = (offset: number) =>
  `light-dark(oklch(0.46 0.19 calc(var(--hl-accent-hue) + ${offset})), oklch(0.78 0.15 calc(var(--hl-accent-hue) + ${offset})))`;
const COUNT_GRADIENT_COLORS = [countGradientStop(0), countGradientStop(40), countGradientStop(-40)];

// GitHub mark 内联在这里，不进 packages/ui/src/_icons —— 那个图标集只收「组件运行时真正
// 需要的」结构性图标，品牌 logo 不属于此列，进去会白白撑大每个消费方的产物。
// 也不能用 lucide-react：v1 起移除了全部品牌图标，本版（1.28）确实没有 Github 导出。
// 官方 mark 是实心填充，与顶栏其余 stroke 图标风格不同，但品牌标识不宜改画。
function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 .5C5.37.5 0 5.78 0 12.292c0 5.211 3.438 9.63 8.205 11.188.6.111.82-.254.82-.567 0-.28-.01-1.022-.015-2.005-3.338.711-4.042-1.582-4.042-1.582-.546-1.361-1.335-1.725-1.335-1.725-1.087-.731.084-.716.084-.716 1.205.084 1.838 1.215 1.838 1.215 1.07 1.803 2.809 1.282 3.495.98.108-.762.417-1.282.76-1.577-2.665-.295-5.466-1.309-5.466-5.827 0-1.287.465-2.339 1.235-3.164-.135-.298-.54-1.497.105-3.121 0 0 1.005-.316 3.3 1.209.96-.262 1.98-.392 3-.398 1.02.006 2.04.136 3 .398 2.28-1.525 3.285-1.209 3.285-1.209.645 1.624.24 2.823.12 3.121.765.825 1.23 1.877 1.23 3.164 0 4.53-2.805 5.527-5.475 5.817.42.354.81 1.077.81 2.182 0 1.578-.015 2.846-.015 3.229 0 .309.21.678.825.56C20.565 21.917 24 17.5 24 12.292 24 5.78 18.627.5 12 .5z" />
    </svg>
  );
}

export function SiteNavbar() {
  const content = useIntlayer("site-shell");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (m: string) => pathname === m || pathname.startsWith(`${m}/`);
  const tiers = [
    { href: "/start", label: content.nav.start, match: "/start" },
    { href: "/components", label: content.nav.components, match: "/components" },
    { href: "/blocks", label: content.nav.blocks, match: "/blocks" },
    { href: "/pages", label: content.nav.pages, match: "/pages" },
    { href: "/demos", label: content.nav.demos, match: "/demos" },
    { href: "/changelog", label: content.nav.changelog, match: "/changelog" },
  ];

  return (
    <>
      {/* 布局：左「品牌 + 导航」、右「搜索 + 工具」—— 导航紧贴品牌，宽屏上不再隔着半个屏幕。
          右侧工具统一 32px 高、无边框的轻按钮，只有搜索框是实底，视觉重心落在「品牌」和「搜索」两处。 */}
      <Navbar sticky size="sm" variant="surface" className="bg-surface backdrop-blur-none xl:gap-3">
        <NavbarMenuToggle
          isOpen={open}
          onToggle={() => setOpen((v) => !v)}
          aria-label={open ? content.closeMenu : content.openMenu}
          breakpoint="xl"
        />
        {/* grow={false}：品牌区按内容宽，导航紧跟其后。min-w-0 让品牌名在最窄屏可以 truncate，
            否则会把最右的主题切换钮顶出视口。 */}
        <NavbarBrand grow={false} className="min-w-0">
          {/* logo 按 logo.svg 的形状着主色（maskSrc），跟着首页的主题色（AccentScope）走。
              版本徽标点进更新日志。必须与品牌链接并列而非嵌套——<a> 套 <a> 会 hydration 报错。 */}
          <Brand
            variant="bare"
            maskSrc={withDocsBasePath("/logo.svg")}
            name={content.brand}
            render={<Link href="/" />}
          />
          <Tag
            variant="outline"
            size="sm"
            shape="pill"
            aria-label={content.currentVersion.replace("{version}", UI_VERSION)}
            render={<Link href="/changelog" />}
            className="ml-2 hidden lg:inline-flex xl:hidden 2xl:inline-flex"
          >
            {/* 扫光高光：中性描边胶囊用 AnimatedShinyText 银色扫光，与右侧品牌流光计数胶囊形成主次呼应；
                color 带 /65 透明通道，让 bg-clip-text 的高光带从字形背后透出。 */}
            <AnimatedShinyText
              shimmerWidth={48}
              className="font-medium tabular-nums text-muted-foreground/65"
            >
              v{UI_VERSION}
            </AnimatedShinyText>
          </Tag>
          <Tag
            variant="soft"
            tone="brand"
            size="sm"
            shape="pill"
            aria-label={content.componentCountAria.replace("{count}", String(COMPONENT_COUNT))}
            render={<Link href="/components" />}
            className="hidden lg:inline-flex xl:hidden 2xl:inline-flex"
          >
            {/* 幽灵占位锁死胶囊终态宽度，避免 NumberTicker 从 1 位滚到 3 位时顶动右侧导航项；
                NumberTicker 覆写为 inline + text-transparent，让外层 AnimatedGradientText 的
                bg-clip-text 在 Safari / Chromium 都能无缝透出流光渐变。 */}
            <span aria-hidden className="inline-grid">
              <span className="invisible col-start-1 row-start-1 select-none font-semibold tabular-nums">
                {COMPONENT_COUNT} {content.componentCountUnit}
              </span>
              <AnimatedGradientText
                colors={COUNT_GRADIENT_COLORS}
                speed={1.2}
                className="col-start-1 row-start-1 font-semibold tabular-nums"
              >
                <NumberTicker
                  value={COMPONENT_COUNT}
                  duration={0.9}
                  className="inline text-transparent"
                />{" "}
                {content.componentCountUnit}
              </AnimatedGradientText>
            </span>
          </Tag>
        </NavbarBrand>

        <NavbarContent justify="start" className="ml-2 hidden gap-0.5 sm:gap-0.5 xl:flex 2xl:ml-4">
          {tiers.map((t) => (
            <NavbarItem key={t.href} variant="soft" isActive={isActive(t.match)}>
              <Link href={t.href}>{t.label}</Link>
            </NavbarItem>
          ))}
        </NavbarContent>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          {/* 全站搜索：跨 页面/区块/组件/模版/指南 的统一入口，⌘K 唤起；全断点常驻。 */}
          <DocsSearch />
          <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />
          {/* 语言切换在 sm 以上常驻，最窄屏让位给品牌 + 搜索 + 主题切换，改由折叠菜单承接。
              实测 375px：顶栏子项合计 402px，其中语言切换器独占 156px —— 英文站
              「Chinese」「English」两段各 72px，中文站「中文」「EN」只要 108px。
              顶栏是 w-full、右侧工具簇 shrink-0，多出来的 27px 只能顶出去，
              把最右的主题切换钮推到视口外（正是文档横向溢出的那 402）。 */}
          <LanguageSwitcher pathname={pathname} className="max-sm:hidden" />
          {/* 开源入口在 sm 以上常驻；最窄屏让位给品牌名，改由折叠菜单承接。 */}
          <Button
            variant="ghost"
            muted
            size="iconSm"
            aria-label={content.github}
            className="max-sm:hidden"
            render={<a href={REPO} target="_blank" rel="noreferrer" />}
          >
            <GithubIcon className="size-4" />
          </Button>
          <AnimatedThemeToggler variant="ghost" size="sm" aria-label={content.toggleTheme} />
        </div>
      </Navbar>

      <NavbarMenu isOpen={open} breakpoint="xl" className="bg-surface">
        {tiers.map((t) => (
          <NavbarItem
            key={t.href}
            variant="soft"
            isActive={isActive(t.match)}
            onClick={() => setOpen(false)}
          >
            <Link href={t.href}>{t.label}</Link>
          </NavbarItem>
        ))}
        <NavbarItem variant="soft" className="sm:hidden" onClick={() => setOpen(false)}>
          <a href={REPO} target="_blank" rel="noreferrer">
            <GithubIcon className="mr-2 inline size-4 align-[-3px]" />
            GitHub
          </a>
        </NavbarItem>
        {/* 与顶栏那份 `max-sm:hidden` 正好互补：任一宽度上只出现一份语言切换。
            直接复用 LanguageSwitcher 而不是另写两个链接 —— 切语言要同时写 localStorage
            和 hl_locale cookie（中文镜像的 nginx 靠它判断「读者是主动选英文」），
            这份逻辑只该有一处。 */}
        <li className="sm:hidden">
          <LanguageSwitcher pathname={pathname} />
        </li>
      </NavbarMenu>
    </>
  );
}
