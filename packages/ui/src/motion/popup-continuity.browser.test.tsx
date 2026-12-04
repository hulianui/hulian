import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { usePopupContinuity } from "./popup-continuity";

afterEach(() => {
  cleanup();
});

function DisabledStaggerPopup() {
  const { popupRef } = usePopupContinuity({
    itemSelector: '[role="menuitem"]',
  });
  return (
    <div ref={popupRef} data-testid="popup">
      <div role="menuitem" data-testid="enabled-item">
        正常操作
      </div>
      <div
        role="menuitem"
        data-disabled=""
        data-testid="disabled-item"
        style={{ opacity: 0.5 }}
      >
        企微资料
      </div>
    </div>
  );
}

describe("usePopupContinuity 禁用项交错淡入（真实浏览器）", () => {
  it("禁用条目在交错淡入全程不超过底层 opacity（0.5），不会先亮成 1 再骤然置灰", () => {
    const { getByTestId } = render(<DisabledStaggerPopup />);
    const enabledItem = getByTestId("enabled-item");
    const disabledItem = getByTestId("disabled-item");

    const enabledAnim = enabledItem.getAnimations()[0];
    const disabledAnim = disabledItem.getAnimations()[0];
    expect(enabledAnim).toBeTruthy();
    expect(disabledAnim).toBeTruthy();

    enabledAnim.pause();
    disabledAnim.pause();

    const enabledDelay = Number(enabledAnim.effect?.getTiming().delay ?? 0);
    const disabledDelay = Number(disabledAnim.effect?.getTiming().delay ?? 0);

    // 延迟阶段（fill: backwards）：两项均从 opacity 0 起步
    disabledAnim.currentTime = Math.max(0, disabledDelay - 10);
    expect(Number(getComputedStyle(disabledItem).opacity)).toBeCloseTo(0, 2);

    // 淡入中段与临近结束（90%）：禁用项始终 <= 0.5，绝不冲到 1
    for (const progress of [0.25, 0.5, 0.75, 0.9, 0.99]) {
      disabledAnim.currentTime = disabledDelay + 160 * progress;
      const op = Number(getComputedStyle(disabledItem).opacity);
      expect(op).toBeGreaterThan(0);
      expect(op).toBeLessThanOrEqual(0.501);
    }

    // 正常项淡入至接近 1
    enabledAnim.currentTime = enabledDelay + 160 * 0.99;
    expect(Number(getComputedStyle(enabledItem).opacity)).toBeGreaterThan(0.9);

    // 动画结束后：禁用项平稳停在 0.5，无跳变
    disabledAnim.finish();
    expect(Number(getComputedStyle(disabledItem).opacity)).toBeCloseTo(0.5, 2);
  });
});
