import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import siteShellContent from "../app/site-shell.content";
import { manifest } from "../lib/manifest";
import { UI_VERSION } from "../lib/ui-version";
import { SiteNavbar } from "./site-navbar";

beforeAll(() => {
  if (!("IntersectionObserver" in window)) {
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  }
  if (!window.matchMedia) {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  }
});

type Locale = "zh-CN" | "en";
let activeLocale: Locale = "zh-CN";

function resolveDictionary(node: unknown, locale: Locale): unknown {
  if (
    node &&
    typeof node === "object" &&
    "nodeType" in node &&
    (node as { nodeType?: unknown }).nodeType === "translation" &&
    "translation" in node
  ) {
    return (node as { translation: Record<Locale, unknown> }).translation[locale];
  }
  if (node && typeof node === "object" && !Array.isArray(node)) {
    return Object.fromEntries(
      Object.entries(node).map(([k, v]) => [k, resolveDictionary(v, locale)]),
    );
  }
  return node;
}

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("next-intlayer", () => ({
  useIntlayer: () => resolveDictionary(siteShellContent.content, activeLocale),
}));

vi.mock("./docs-search", () => ({
  DocsSearch: () => <div data-testid="docs-search" />,
}));

afterEach(() => {
  cleanup();
  activeLocale = "zh-CN";
});

describe("SiteNavbar", () => {
  it("renders the animated component count badge right after the version pill in zh-CN", () => {
    render(<SiteNavbar />);

    const versionLink = screen.getByRole("link", {
      name: `当前版本 v${UI_VERSION}，查看更新日志`,
    });
    const countLink = screen.getByRole("link", {
      name: `当前共 ${manifest.length} 个组件，浏览全部组件`,
    });

    expect(versionLink.getAttribute("href")).toBe("/changelog");
    expect(versionLink.textContent).toBe(`v${UI_VERSION}`);
    expect(versionLink.querySelector("span")?.className).toContain("hulian-shiny-text");
    expect(countLink.getAttribute("href")).toBe("/components");
    expect(versionLink.nextElementSibling).toBe(countLink);
    expect(countLink.textContent).toContain(`${manifest.length} 组件`);
  });

  it("localizes the component count badge in English", () => {
    activeLocale = "en";
    render(<SiteNavbar />);

    const countLink = screen.getByRole("link", {
      name: `${manifest.length} components; browse all components`,
    });

    expect(countLink.getAttribute("href")).toBe("/components");
    expect(countLink.textContent).toContain(`${manifest.length} components`);
  });

  it("renders a solid surface navbar without frosted blur", () => {
    const { container } = render(<SiteNavbar />);
    const nav = container.querySelector("nav")!;

    expect(nav.className).toContain("bg-surface");
    expect(nav.className).toContain("backdrop-blur-none");
    expect(nav.className).not.toContain("backdrop-blur-md");
    expect(nav.className).not.toContain("bg-bg/75");
  });
});
