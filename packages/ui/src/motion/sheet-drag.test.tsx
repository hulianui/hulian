import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { useRef } from "react";
import { useSheetDragDismiss } from "./sheet-drag";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function SheetHarness({ onDismiss }: { onDismiss: () => void }) {
  const popupRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const handlers = useSheetDragDismiss({
    side: "bottom",
    popupRef,
    backdropRef,
    onDismiss,
  });
  return (
    <>
      <div ref={backdropRef} data-testid="backdrop" />
      <div ref={popupRef} data-testid="sheet" {...handlers}>
        内容
      </div>
    </>
  );
}

describe("useSheetDragDismiss（模式 c）", () => {
  it("下拉超过阈值触发关闭，轻拉回弹不关闭", () => {
    const onDismiss = vi.fn();
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const { getByTestId } = render(<SheetHarness onDismiss={onDismiss} />);
    const sheet = getByTestId("sheet");
    vi.spyOn(sheet, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 400,
      width: 390,
      height: 400,
      right: 390,
      bottom: 800,
      x: 0,
      y: 400,
      toJSON() {},
    } as DOMRect);

    // 慢速轻拉 30px → 1:1 跟随但不关闭
    fireEvent.pointerDown(sheet, { pointerId: 1, button: 0, pointerType: "touch", clientX: 100, clientY: 500 });
    now += 200;
    fireEvent.pointerMove(sheet, { pointerId: 1, clientX: 100, clientY: 530 });
    expect(sheet.style.transform).toBe("translate3d(0, 30px, 0)");
    fireEvent.pointerUp(sheet, { pointerId: 1, clientX: 100, clientY: 530 });
    expect(onDismiss).not.toHaveBeenCalled();

    // 下拉 150px 超过阈值 → 触发关闭
    fireEvent.pointerDown(sheet, { pointerId: 2, button: 0, pointerType: "touch", clientX: 100, clientY: 500 });
    now += 150;
    fireEvent.pointerMove(sheet, { pointerId: 2, clientX: 100, clientY: 650 });
    expect(sheet.style.transform).toBe("translate3d(0, 150px, 0)");
    fireEvent.pointerUp(sheet, { pointerId: 2, clientX: 100, clientY: 650 });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
