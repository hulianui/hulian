import { afterEach, describe, expect, it, vi } from "vitest";
import { copyToClipboard } from "./copy-to-clipboard";

describe("copyToClipboard", () => {
  const originalClipboard = navigator.clipboard;
  const originalExecCommand = document.execCommand;

  afterEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: originalClipboard,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(document, "execCommand", {
      value: originalExecCommand,
      configurable: true,
      writable: true,
    });
  });

  it("优先调用 navigator.clipboard.writeText 并返回 true", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
      writable: true,
    });

    await expect(copyToClipboard("hello")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("hello");
  });

  it("非安全上下文（navigator.clipboard 缺失）时降级到 textarea + execCommand('copy')", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
      writable: true,
    });
    let captured = "";
    const execCommand = vi.fn((cmd: string) => {
      if (cmd !== "copy") return false;
      const el = document.activeElement as HTMLTextAreaElement | null;
      captured = el?.value ?? "";
      return true;
    });
    Object.defineProperty(document, "execCommand", {
      value: execCommand,
      configurable: true,
      writable: true,
    });

    await expect(copyToClipboard("ord_20261202")).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(captured).toBe("ord_20261202");
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("clipboard.writeText 拒绝时自动降级到 execCommand('copy')", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("NotAllowedError"));
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
      writable: true,
    });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, "execCommand", {
      value: execCommand,
      configurable: true,
      writable: true,
    });

    await expect(copyToClipboard("fallback-text")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("fallback-text");
    expect(execCommand).toHaveBeenCalledWith("copy");
  });

  it("两种方式均不可用或失败时返回 false", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(document, "execCommand", {
      value: vi.fn().mockReturnValue(false),
      configurable: true,
      writable: true,
    });

    await expect(copyToClipboard("nope")).resolves.toBe(false);
  });
});
