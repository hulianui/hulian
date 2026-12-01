"use client";
import type { MouseEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PillNav } from "@hulianui/ui";
import { useIntlayer } from "next-intlayer";
import { stripDocsBasePath, withDocsBasePath } from "../lib/docs-locale";

// 侧栏顶部「组件 / 主题」切换 —— dogfood 自家 PillNav（胶囊导航 + 悬停圆涨满反相动效）。
// 链接自带 basePath（兼容 /zh 与根路径双语部署）；普通左键点击走 router.push 无刷新切换，
// 修饰键/中键仍保留原生 <a> 新标签页打开能力。
// 注：区块/页面/模板 是独立画廊（/blocks /pages /demos），不在此组件文档切换器内。
export function SectionTabs() {
  const content = useIntlayer("shared-chrome");
  const componentsHref = withDocsBasePath("/components");
  const themeHref = withDocsBasePath("/theme");
  const items = [
    { href: componentsHref, label: content.components },
    { href: themeHref, label: content.theme },
  ];
  const pathname = usePathname();
  const router = useRouter();
  const activeHref = stripDocsBasePath(pathname).startsWith("/theme")
    ? themeHref
    : componentsHref;

  const handleClick = (e: MouseEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const anchor = (e.target as HTMLElement | null)?.closest("a[href]") as HTMLAnchorElement | null;
    const href = anchor?.getAttribute("href");
    if (!href) return;
    e.preventDefault();
    if (href !== activeHref) {
      router.push(stripDocsBasePath(href));
    }
  };

  return (
    <PillNav
      aria-label={content.docsSections}
      items={items}
      activeHref={activeHref}
      initialLoadAnimation={false}
      onClick={handleClick}
      className="w-full [&>ul]:h-9 [&>ul]:w-full [&>ul>li]:flex-1 [&>ul>li>a]:w-full"
    />
  );
}
