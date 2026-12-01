import { clampSlideState } from "../slide-deck/slide-deck-core";
import type { SlideDeckItem } from "../slide-deck/slide-deck.types";
import type { PresenterNextPreview } from "./presenter-view.types";

const pad2 = (n: number) => String(n).padStart(2, "0");

/** 备注字号允许区间（px）。 */
export const NOTES_FONT_MIN = 12;
export const NOTES_FONT_MAX = 32;

/** 将秒数格式化为 MM:SS 或 HH:MM:SS；支持负超时（如 -75 -> "-01:15"）。 */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return "00:00";
  const total = Math.floor(Math.abs(seconds));
  const sign = seconds < 0 && total > 0 ? "-" : "";
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) {
    return `${sign}${pad2(hours)}:${pad2(minutes)}:${pad2(secs)}`;
  }
  return `${sign}${pad2(minutes)}:${pad2(secs)}`;
}

/** 将 Date 格式化为 24 小时制时钟 HH:MM:SS。 */
export function formatClockTime(date: Date): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "00:00:00";
  }
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

/** 计算演讲者视图的「下一项预览」目标（页内下一步 / 下一页 / 已是末页）。 */
export function computeNextPreview(
  slides: Pick<SlideDeckItem, "stepsCount">[],
  index: number,
  step: number,
): PresenterNextPreview {
  if (slides.length === 0) return { kind: "end" };
  const cur = clampSlideState(slides, index, step);
  const currentStepsCount = Math.max(0, Math.floor(slides[cur.index]?.stepsCount ?? 0));
  if (cur.step < currentStepsCount) {
    return {
      kind: "step",
      slideIndex: cur.index,
      step: cur.step + 1,
      stepsCount: currentStepsCount,
    };
  }
  if (cur.index < slides.length - 1) {
    const nextIndex = cur.index + 1;
    const nextStepsCount = Math.max(0, Math.floor(slides[nextIndex]?.stepsCount ?? 0));
    return {
      kind: "slide",
      slideIndex: nextIndex,
      step: 0,
      stepsCount: nextStepsCount,
    };
  }
  return { kind: "end" };
}

/** 将备注字号安全钳制在 12..32px。 */
export function clampNotesFontSize(size: number): number {
  if (!Number.isFinite(size)) return 16;
  return Math.max(NOTES_FONT_MIN, Math.min(NOTES_FONT_MAX, Math.round(size)));
}
