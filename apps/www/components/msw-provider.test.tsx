import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";

const startSpy = vi.fn().mockResolvedValue(undefined);
const pathnameState = { current: "/" };

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameState.current,
}));

vi.mock("@hulianui/mocks/browser", () => ({
  worker: { start: startSpy },
}));

import { MswProvider, isPathWithinMswScope } from "./msw-provider";

const origBasePath = process.env.NEXT_PUBLIC_DOCS_BASE_PATH;

beforeEach(() => {
  startSpy.mockClear();
  process.env.NEXT_PUBLIC_DOCS_BASE_PATH = "/zh";
});

afterEach(() => {
  cleanup();
  process.env.NEXT_PUBLIC_DOCS_BASE_PATH = origBasePath;
});

describe("isPathWithinMswScope", () => {
  it("中文 dev（basePath=/zh）仅放行 /zh/ 下的子路径，排除首页 /zh 与根路径 /", () => {
    expect(isPathWithinMswScope("/zh/components/select", "/zh")).toBe(true);
    expect(isPathWithinMswScope("/zh/demos/ai-chat", "/zh")).toBe(true);
    expect(isPathWithinMswScope("/zh/", "/zh")).toBe(true);
    expect(isPathWithinMswScope("/zh", "/zh")).toBe(false);
    expect(isPathWithinMswScope("/", "/zh")).toBe(false);
    expect(isPathWithinMswScope("/zh-other", "/zh")).toBe(false);
  });

  it("英文 dev（basePath 为空）放行根路径及所有子路径", () => {
    expect(isPathWithinMswScope("/", "")).toBe(true);
    expect(isPathWithinMswScope("/components/select", "")).toBe(true);
  });
});

describe("MswProvider", () => {
  it("在 /zh 首页（scope /zh/ 之外）直接放行渲染且不调用 worker.start，防止 MSW 无限 reload", async () => {
    pathnameState.current = "/";
    window.history.replaceState({}, "", "/zh");
    render(
      <MswProvider>
        <div>home</div>
      </MswProvider>,
    );
    expect(await screen.findByText("home")).toBeTruthy();
    expect(startSpy).not.toHaveBeenCalled();
  });

  it("在 /zh/components/select（scope /zh/ 之内）启动 MSW 并渲染子树", async () => {
    pathnameState.current = "/components/select";
    window.history.replaceState({}, "", "/zh/components/select");
    render(
      <MswProvider>
        <div>select-doc</div>
      </MswProvider>,
    );
    expect(await screen.findByText("select-doc")).toBeTruthy();
    await waitFor(() => {
      expect(startSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          serviceWorker: {
            url: "/zh/mockServiceWorker.js",
            options: { scope: "/zh/" },
          },
        }),
      );
    });
  });
});
