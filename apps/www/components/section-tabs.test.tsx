import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sharedChromeContent } from "./shared-chrome.data";

const mocks = vi.hoisted(() => ({
  locale: "en" as "en" | "zh-CN",
  pathname: "/components",
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("next-intlayer", () => ({
  useIntlayer: () => sharedChromeContent[mocks.locale],
}));

vi.mock("../lib/docs-locale", async () => {
  const actual = await vi.importActual<typeof import("../lib/docs-locale")>("../lib/docs-locale");
  return {
    ...actual,
    get DOCS_LOCALE() {
      return mocks.locale;
    },
    withDocsBasePath: (path: string) =>
      mocks.locale === "zh-CN" ? `/zh${path === "/" ? "" : path}` : path,
  };
});

import { SectionTabs } from "./section-tabs";

afterEach(() => {
  cleanup();
  mocks.locale = "en";
  mocks.pathname = "/components";
});

describe("SectionTabs", () => {
  it("uses content-proportional sizing and compact text-xs in English so uppercase labels fit 240px sider", () => {
    mocks.locale = "en";
    mocks.pathname = "/components";
    const { container } = render(<SectionTabs />);
    const nav = container.querySelector("nav");

    expect(nav).not.toBeNull();
    expect(nav!.className).toContain("[&>ul>li]:flex-auto");
    expect(nav!.className).toContain("[&>ul>li]:min-w-0");
    expect(nav!.className).toContain("[&>ul>li>a]:px-3");
    expect(nav!.className).toContain("[&>ul>li>a]:text-xs");
    expect(nav!.className).not.toContain("[&>ul>li]:flex-1");
  });

  it("keeps default text-sm in Chinese while preserving flex-auto and min-w-0", () => {
    mocks.locale = "zh-CN";
    mocks.pathname = "/zh/theme";
    const { container } = render(<SectionTabs />);
    const nav = container.querySelector("nav");

    expect(nav).not.toBeNull();
    expect(nav!.className).toContain("[&>ul>li]:flex-auto");
    expect(nav!.className).toContain("[&>ul>li]:min-w-0");
    expect(nav!.className).toContain("[&>ul>li>a]:px-3");
    expect(nav!.className).not.toContain("[&>ul>li>a]:text-xs");
  });
});
