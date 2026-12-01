export { SlideDeck, SlideFragment, useSlideStep } from "./slide-deck";
export {
  clampSlideState,
  computeNextSlideState,
  computePrevSlideState,
  slideProgress,
} from "./slide-deck-core";
export type { SlidePosition } from "./slide-deck-core";
export { createSlideSyncChannel } from "./slide-deck-sync";
export type {
  SlideSyncHandle,
  SlideSyncPacket,
  SlideSyncPayload,
  SlideSyncRequest,
} from "./slide-deck-sync";
export type {
  SlideDeckApi,
  SlideDeckItem,
  SlideDeckLabels,
  SlideDeckProps,
  SlideDeckRenderContext,
  SlideDeckTransition,
  SlideFragmentProps,
} from "./slide-deck.types";
