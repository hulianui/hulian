import { describe, it, expect, afterEach } from "vitest";
import {
  clearStampedCardTransitions,
  consumeRememberedCard,
  rememberTransitionCard,
  stampCardTransition,
  vtName,
} from "./view-transition";

afterEach(() => {
  document.body.innerHTML = "";
  window.sessionStorage.clear();
});

describe("view-transition helpers（模式 a + b）", () => {
  it("生成合法的 CSS custom-ident 共享名", () => {
    expect(vtName("title", "component-Pro Table")).toBe("hl-vt-title-component-pro-table");
    expect(vtName("preview", "block-hero_split")).toBe("hl-vt-preview-block-hero-split");
  });

  it("打标时始终清除前一张卡片的 viewTransitionName，防止重名中止转场", () => {
    document.body.innerHTML = `
      <div id="c1"><span data-vt-title>A</span><div data-vt-preview></div></div>
      <div id="c2"><span data-vt-title>B</span><div data-vt-preview></div></div>
    `;
    const c1 = document.getElementById("c1")!;
    const c2 = document.getElementById("c2")!;

    stampCardTransition(c1, "component-a");
    expect(c1.querySelector("[data-vt-stamped]")?.getAttribute("data-vt-stamped")).toBe("component-a");

    stampCardTransition(c2, "component-b");
    expect(c1.querySelector("[data-vt-stamped]")).toBeNull();
    expect(c2.querySelectorAll("[data-vt-stamped]")).toHaveLength(2);

    clearStampedCardTransitions();
    expect(document.querySelectorAll("[data-vt-stamped]")).toHaveLength(0);
  });

  it("remember / consume 单次消费源卡片键", () => {
    rememberTransitionCard("block-hero");
    expect(consumeRememberedCard()).toBe("block-hero");
    expect(consumeRememberedCard()).toBeNull();
  });
});
