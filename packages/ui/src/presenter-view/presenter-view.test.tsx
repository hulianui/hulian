import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SlideDeckItem } from "../slide-deck/slide-deck.types";
import { PresenterView } from "./presenter-view";
import {
  computeNextPreview,
  formatClockTime,
  formatDuration,
} from "./presenter-view-core";

class MockBroadcastChannel {
  static channels = new Map<string, Set<MockBroadcastChannel>>();
  name: string;
  onmessage: ((event: MessageEvent) => void) | null = null;
  closed = false;
  posted: unknown[] = [];

  constructor(name: string) {
    this.name = name;
    let set = MockBroadcastChannel.channels.get(name);
    if (!set) {
      set = new Set();
      MockBroadcastChannel.channels.set(name, set);
    }
    set.add(this);
  }

  postMessage(data: unknown) {
    if (this.closed) return;
    this.posted.push(data);
    const peers = MockBroadcastChannel.channels.get(this.name);
    if (!peers) return;
    for (const peer of peers) {
      if (peer !== this && !peer.closed) {
        peer.onmessage?.({ data } as MessageEvent);
      }
    }
  }

  close() {
    this.closed = true;
    MockBroadcastChannel.channels.get(this.name)?.delete(this);
  }

  static reset() {
    MockBroadcastChannel.channels.clear();
  }
}

const DEMO_SLIDES: SlideDeckItem[] = [
  {
    id: "cover",
    title: "封面",
    content: ({ step }) => (
      <div data-testid="slide-cover">
        封面页 · 步骤 {step}
      </div>
    ),
    stepsCount: 2,
    notes: "开场致谢，先介绍今天分享的三条主线。",
  },
  {
    id: "arch",
    title: "系统架构",
    content: <div data-testid="slide-arch">架构总览</div>,
    notes: "强调前端组件零外部依赖的设计约束。",
  },
  {
    id: "qa",
    title: "致谢与问答",
    content: <div data-testid="slide-qa">谢谢观看</div>,
  },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  MockBroadcastChannel.reset();
});

describe("presenter-view-core", () => {
  it("formatDuration 支持 MM:SS、HH:MM:SS、负超时与非法值兜底", () => {
    expect(formatDuration(0)).toBe("00:00");
    expect(formatDuration(-0)).toBe("00:00");
    expect(formatDuration(65)).toBe("01:05");
    expect(formatDuration(3661)).toBe("01:01:01");
    expect(formatDuration(-75)).toBe("-01:15");
    expect(formatDuration(-3661)).toBe("-01:01:01");
    expect(formatDuration(Number.NaN)).toBe("00:00");
    expect(formatDuration(Number.POSITIVE_INFINITY)).toBe("00:00");
  });

  it("formatClockTime 格式化 24 小时制 HH:MM:SS", () => {
    const morning = new Date(2026, 4, 10, 9, 5, 3);
    const night = new Date(2026, 4, 10, 23, 59, 58);
    expect(formatClockTime(morning)).toBe("09:05:03");
    expect(formatClockTime(night)).toBe("23:59:58");
    expect(formatClockTime(new Date("invalid"))).toBe("00:00:00");
  });

  it("computeNextPreview 依次返回页内下一步、下一页与末页结束态", () => {
    expect(computeNextPreview([], 0, 0)).toEqual({ kind: "end" });
    expect(computeNextPreview(DEMO_SLIDES, 0, 0)).toEqual({
      kind: "step",
      slideIndex: 0,
      step: 1,
      stepsCount: 2,
    });
    expect(computeNextPreview(DEMO_SLIDES, 0, 1)).toEqual({
      kind: "step",
      slideIndex: 0,
      step: 2,
      stepsCount: 2,
    });
    expect(computeNextPreview(DEMO_SLIDES, 0, 2)).toEqual({
      kind: "slide",
      slideIndex: 1,
      step: 0,
      stepsCount: 0,
    });
    expect(computeNextPreview(DEMO_SLIDES, 2, 0)).toEqual({ kind: "end" });
  });
});

describe("PresenterView（#430）", () => {
  it("渲染当前页、下一步/下一页预览与演讲者备注，并支持空备注兜底与末页提示", () => {
    const { container } = render(<PresenterView slides={DEMO_SLIDES} />);

    expect(container.querySelector('[data-slot="presenter-slide-badge"]')?.textContent).toBe(
      "第 1 / 3 页",
    );
    expect(container.querySelector('[data-slot="presenter-step-badge"]')?.textContent).toBe("0/2");

    const currentSection = container.querySelector('[data-slot="presenter-current"]');
    const nextSection = container.querySelector('[data-slot="presenter-next"]');
    expect(currentSection?.textContent).toContain("封面页 · 步骤 0");
    expect(nextSection?.textContent).toContain("下一步预览 (1/2)");
    expect(nextSection?.textContent).toContain("封面页 · 步骤 1");
    expect(container.querySelector('[data-slot="presenter-notes-body"]')?.textContent).toBe(
      "开场致谢，先介绍今天分享的三条主线。",
    );

    // 跳转到末页：展示末页结束态与无备注兜底
    const jump = container.querySelector('[data-slot="presenter-jump"]') as HTMLSelectElement;
    fireEvent.change(jump, { target: { value: "2" } });

    expect(container.querySelector('[data-slot="presenter-slide-badge"]')?.textContent).toBe(
      "第 3 / 3 页",
    );
    expect(container.querySelector('[data-slot="presenter-end"]')?.textContent).toBe("已是最后一页");
    expect(container.querySelector('[data-slot="presenter-notes-empty"]')?.textContent).toBe(
      "本页暂无演讲者备注",
    );
  });

  it("支持备注字号 A+ / A- 调节并在 12..32px 边界处钳制禁用", () => {
    const { container } = render(
      <PresenterView slides={DEMO_SLIDES} defaultNotesFontSize={14} />,
    );
    const smaller = container.querySelector(
      '[data-slot="presenter-notes-smaller"]',
    ) as HTMLButtonElement;
    const larger = container.querySelector(
      '[data-slot="presenter-notes-larger"]',
    ) as HTMLButtonElement;
    const body = container.querySelector('[data-slot="presenter-notes-body"]') as HTMLElement;

    expect(body.style.fontSize).toBe("14px");
    fireEvent.click(smaller);
    expect(body.style.fontSize).toBe("12px");
    expect(smaller.disabled).toBe(true);

    for (let i = 0; i < 12; i += 1) {
      fireEvent.click(larger);
    }
    expect(body.style.fontSize).toBe("32px");
    expect(larger.disabled).toBe(true);
  });

  it("计时器支持开始/暂停/重置与倒计时告警和超时样式", () => {
    vi.useFakeTimers();
    const { container } = render(
      <PresenterView
        slides={DEMO_SLIDES}
        timerMode="countdown"
        countdownSeconds={62}
      />,
    );

    const valueEl = container.querySelector('[data-slot="presenter-timer-value"]') as HTMLElement;
    const toggleBtn = container.querySelector(
      '[data-slot="presenter-timer-toggle"]',
    ) as HTMLButtonElement;
    const resetBtn = container.querySelector(
      '[data-slot="presenter-timer-reset"]',
    ) as HTMLButtonElement;
    const modeBtn = container.querySelector(
      '[data-slot="presenter-timer-mode"]',
    ) as HTMLButtonElement;

    expect(valueEl.textContent).toBe("01:02");
    expect(valueEl.className).not.toContain("text-warning");

    // 启动计时并推进 3 秒 -> 剩余 59 秒，进入 warning
    fireEvent.click(toggleBtn);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(valueEl.textContent).toBe("00:59");
    expect(valueEl.className).toContain("text-warning");

    // 暂停后不再递减
    fireEvent.click(toggleBtn);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(valueEl.textContent).toBe("00:59");

    // 恢复并推进 64 秒 -> 超时 -00:05，进入 danger
    fireEvent.click(toggleBtn);
    act(() => {
      vi.advanceTimersByTime(64_000);
    });
    expect(valueEl.textContent).toBe("-00:05");
    expect(valueEl.className).toContain("text-danger");

    // 切到正计时查看累计耗时 67 秒 -> 01:07
    fireEvent.click(modeBtn);
    expect(valueEl.textContent).toBe("01:07");

    // 重置归零并暂停
    fireEvent.click(resetBtn);
    expect(valueEl.textContent).toBe("00:00");
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(valueEl.textContent).toBe("00:00");
  });

  it("支持上一页/下一页按钮与键盘快捷键，并忽略输入控件内按键", () => {
    const onIndexChange = vi.fn();
    const onStepChange = vi.fn();
    const { container } = render(
      <PresenterView
        slides={DEMO_SLIDES}
        onIndexChange={onIndexChange}
        onStepChange={onStepChange}
        footerExtra={<input data-testid="note-filter" aria-label="筛选" />}
      />,
    );

    const root = container.querySelector('[data-slot="presenter-view"]') as HTMLElement;
    const nextBtn = container.querySelector(
      '[data-slot="presenter-next-btn"]',
    ) as HTMLButtonElement;
    const prevBtn = container.querySelector('[data-slot="presenter-prev"]') as HTMLButtonElement;

    // 第 1 页有 2 步：先推进分步 1 -> 2 -> 翻至第 2 页
    fireEvent.click(nextBtn);
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    fireEvent.keyDown(root, { key: "ArrowRight" });
    expect(onStepChange).toHaveBeenLastCalledWith(2);
    fireEvent.keyDown(root, { key: " " });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(onStepChange).toHaveBeenLastCalledWith(0);

    // End 跳末页，Home 回首页，ArrowLeft / prevBtn 回退
    fireEvent.keyDown(root, { key: "End" });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    fireEvent.keyDown(root, { key: "Home" });
    expect(onIndexChange).toHaveBeenLastCalledWith(0);

    fireEvent.keyDown(root, { key: "PageDown" });
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(prevBtn);
    expect(onStepChange).toHaveBeenLastCalledWith(0);

    // 输入框内按键不应触发翻页
    const input = container.querySelector('[data-testid="note-filter"]') as HTMLInputElement;
    fireEvent.keyDown(input, { key: "ArrowRight" });
    expect(container.querySelector('[data-slot="presenter-step-badge"]')?.textContent).toBe("0/2");
  });

  it("配置 channelName 后挂载请求同步并支持 BroadcastChannel 双向实时同步", () => {
    vi.stubGlobal("BroadcastChannel", MockBroadcastChannel);

    // 模拟主屏 SlideDeck 先已打开在第 2 页（index=1）
    const deckChannel = new MockBroadcastChannel("deck-demo");
    deckChannel.onmessage = (event: MessageEvent) => {
      const data = event.data as { type?: string };
      if (data?.type === "hulian:slide-sync-request") {
        deckChannel.postMessage({
          type: "hulian:slide-sync",
          senderId: "deck-main",
          index: 1,
          step: 0,
          timestamp: Date.now(),
        });
      }
    };

    const { container } = render(
      <PresenterView slides={DEMO_SLIDES} channelName="deck-demo" />,
    );

    // 显示同步标识且已立即同步到第 2 页
    expect(container.querySelector('[data-slot="presenter-sync-badge"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="presenter-slide-badge"]')?.textContent).toBe(
      "第 2 / 3 页",
    );

    // 在演讲者端点击下一页 -> 广播到主屏
    const receivedByDeck: unknown[] = [];
    deckChannel.onmessage = (event: MessageEvent) => {
      receivedByDeck.push(event.data);
    };
    const nextBtn = container.querySelector(
      '[data-slot="presenter-next-btn"]',
    ) as HTMLButtonElement;
    fireEvent.click(nextBtn);

    expect(receivedByDeck).toEqual([
      expect.objectContaining({
        type: "hulian:slide-sync",
        index: 2,
        step: 0,
      }),
    ]);

    // 主屏切回第 1 页第 1 步 -> 演讲者端实时跟进
    act(() => {
      deckChannel.postMessage({
        type: "hulian:slide-sync",
        senderId: "deck-main",
        index: 0,
        step: 1,
        timestamp: Date.now(),
      });
    });

    expect(container.querySelector('[data-slot="presenter-slide-badge"]')?.textContent).toBe(
      "第 1 / 3 页",
    );
    expect(container.querySelector('[data-slot="presenter-step-badge"]')?.textContent).toBe("1/2");
    deckChannel.close();
  });
});
