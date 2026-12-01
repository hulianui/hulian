import type { SlideDeckItem } from "./slide-deck.types";

export interface SlidePosition {
  index: number;
  step: number;
}

/** 钳制页码与分步到合法范围。 */
export function clampSlideState(
  slides: Pick<SlideDeckItem, "stepsCount">[],
  index: number,
  step = 0,
): SlidePosition {
  if (slides.length === 0) return { index: 0, step: 0 };
  const clampedIndex = Math.max(0, Math.min(slides.length - 1, Math.floor(index)));
  const maxStep = Math.max(0, Math.floor(slides[clampedIndex]?.stepsCount ?? 0));
  const clampedStep = Math.max(0, Math.min(maxStep, Math.floor(step)));
  return { index: clampedIndex, step: clampedStep };
}

/** 计算「下一步」：当前页还有未揭示的分步则先 +1，否则翻到下一页第 0 步。 */
export function computeNextSlideState(
  slides: Pick<SlideDeckItem, "stepsCount">[],
  index: number,
  step: number,
  loop = false,
): SlidePosition {
  if (slides.length === 0) return { index: 0, step: 0 };
  const cur = clampSlideState(slides, index, step);
  const maxStep = Math.max(0, Math.floor(slides[cur.index]?.stepsCount ?? 0));
  if (cur.step < maxStep) {
    return { index: cur.index, step: cur.step + 1 };
  }
  if (cur.index < slides.length - 1) {
    return { index: cur.index + 1, step: 0 };
  }
  if (loop) {
    return { index: 0, step: 0 };
  }
  return cur;
}

/** 计算「上一步」：当前页分步 > 0 则先 -1，否则退回上一页的最后一步。 */
export function computePrevSlideState(
  slides: Pick<SlideDeckItem, "stepsCount">[],
  index: number,
  step: number,
  loop = false,
): SlidePosition {
  if (slides.length === 0) return { index: 0, step: 0 };
  const cur = clampSlideState(slides, index, step);
  if (cur.step > 0) {
    return { index: cur.index, step: cur.step - 1 };
  }
  if (cur.index > 0) {
    const prevIdx = cur.index - 1;
    const prevMax = Math.max(0, Math.floor(slides[prevIdx]?.stepsCount ?? 0));
    return { index: prevIdx, step: prevMax };
  }
  if (loop) {
    const lastIdx = slides.length - 1;
    const lastMax = Math.max(0, Math.floor(slides[lastIdx]?.stepsCount ?? 0));
    return { index: lastIdx, step: lastMax };
  }
  return cur;
}

/** 计算当前播放进度百分比（0..100）。 */
export function slideProgress(index: number, total: number): number {
  if (total <= 0) return 0;
  if (total === 1) return 100;
  const clamped = Math.max(0, Math.min(total - 1, index));
  return Math.round(((clamped + 1) / total) * 10000) / 100;
}
