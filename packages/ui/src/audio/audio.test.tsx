import { describe, it, expect, vi, afterEach } from "vitest";
import { render, fireEvent, cleanup } from "@testing-library/react";
import { ConfigProvider } from "../config/config-provider";
import { enUS } from "../config/locale";
import { Audio } from "./audio";
import { calcAudioProgress, formatAudioTime } from "./audio-core";

afterEach(cleanup);

describe("audio-core", () => {
  it("formatAudioTime 格式化 mm:ss 与 h:mm:ss，非法值回落 00:00", () => {
    expect(formatAudioTime(0)).toBe("00:00");
    expect(formatAudioTime(65)).toBe("01:05");
    expect(formatAudioTime(3661)).toBe("1:01:01");
    expect(formatAudioTime(-5)).toBe("00:00");
    expect(formatAudioTime(Number.NaN)).toBe("00:00");
  });

  it("calcAudioProgress 安全夹在 0–100", () => {
    expect(calcAudioProgress(30, 120)).toBe(25);
    expect(calcAudioProgress(150, 120)).toBe(100);
    expect(calcAudioProgress(10, 0)).toBe(0);
  });
});

describe("Audio（#419）", () => {
  it("渲染播放/静音/进度条与默认时长，支持 size=sm 紧凑档与 size=md 标题", () => {
    const { container, rerender } = render(
      <Audio src="/demo/bgm.mp3" title="活动背景音乐" defaultDuration={125} />,
    );
    expect(container.querySelector('[data-slot="audio"]')?.getAttribute("data-size")).toBe("md");
    expect(container.textContent).toContain("活动背景音乐");
    expect(container.querySelector('[data-slot="audio-time"]')?.textContent).toBe("00:00 / 02:05");

    rerender(<Audio src="/demo/bgm.mp3" size="sm" title="活动背景音乐" defaultDuration={65} />);
    expect(container.querySelector('[data-slot="audio"]')?.getAttribute("data-size")).toBe("sm");
    expect(container.textContent).not.toContain("活动背景音乐");
    expect(container.querySelector('[data-slot="audio-time"]')?.textContent).toBe("00:00 / 01:05");
  });

  it("点击播放/暂停调用原生 audio.play / pause，状态随事件同步", () => {
    const onPlay = vi.fn();
    const onPause = vi.fn();
    const { container } = render(
      <Audio src="/demo/bgm.mp3" defaultDuration={60} onPlay={onPlay} onPause={onPause} />,
    );
    const audioEl = container.querySelector("audio") as HTMLAudioElement;
    const playSpy = vi.spyOn(audioEl, "play").mockResolvedValue(undefined);
    const pauseSpy = vi.spyOn(audioEl, "pause").mockImplementation(() => {});
    Object.defineProperty(audioEl, "paused", { configurable: true, get: () => true });

    const playBtn = container.querySelector('[data-slot="audio-play"]') as HTMLButtonElement;
    fireEvent.click(playBtn);
    expect(playSpy).toHaveBeenCalledTimes(1);

    fireEvent.play(audioEl);
    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(playBtn.getAttribute("aria-pressed")).toBe("true");

    Object.defineProperty(audioEl, "paused", { configurable: true, get: () => false });
    fireEvent.click(playBtn);
    expect(pauseSpy).toHaveBeenCalledTimes(1);

    fireEvent.pause(audioEl);
    expect(onPause).toHaveBeenCalledTimes(1);
    expect(playBtn.getAttribute("aria-pressed")).toBe("false");
  });

  it("拖动进度条更新 currentTime 与显示时间", () => {
    const { container } = render(<Audio src="/demo/bgm.mp3" defaultDuration={100} />);
    const range = container.querySelector('[data-slot="audio-progress"]') as HTMLInputElement;
    fireEvent.change(range, { target: { value: "45" } });
    expect(container.querySelector('[data-slot="audio-time"]')?.textContent).toBe("00:45 / 01:40");
  });

  it("点击静音按钮切换 muted 状态", () => {
    const { container } = render(<Audio src="/demo/bgm.mp3" />);
    const muteBtn = container.querySelector('[data-slot="audio-mute"]') as HTMLButtonElement;
    expect(muteBtn.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(muteBtn);
    expect(muteBtn.getAttribute("aria-pressed")).toBe("true");
    expect(muteBtn.getAttribute("aria-label")).toBe("取消静音");
  });

  it("文案跟随 ConfigProvider（enUS）", () => {
    const { getByRole } = render(
      <ConfigProvider locale={enUS}>
        <Audio src="/demo/bgm.mp3" />
      </ConfigProvider>,
    );
    expect(getByRole("button", { name: "Play" })).toBeTruthy();
    expect(getByRole("button", { name: "Mute" })).toBeTruthy();
  });
});
