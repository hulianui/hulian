// Vidstack 基础布局样式（等价于 @vidstack/react/player/styles/base.css，去掉污染全局的一条规则）。
//
// 为什么不直接 `import "@vidstack/react/player/styles/base.css"`：
// 上游 base.css 含一条**未分层、未限定作用域**的全局规则：
//   :where(video:not([width]):not([height]), iframe:not([width]):not([height])) {
//     width: 100%;
//     aspect-ratio: 16 / 9;
//   }
// 在 Tailwind v4 中，所有工具类都在 `@layer utilities` 里；按 CSS Cascade Layers 规范，
// 未分层样式优先级永远高于任意 `@layer` —— 即便 `:where()` 特异性为 0。
// 只要页面曾经加载过 Video 组件（例如 SPA 路由访问过 Video 文档页再回首页），全站所有
// 未显式写 HTML width/height 属性的 <iframe> 和 <video> 的 `w-*` / `aspect-*` 工具类都会
// 被强行覆盖为 `width: 100%; aspect-ratio: 16/9`，导致首页模版预览的 `w-[1600px]` 塌成
// 容器宽再被 scale 缩成半屏。
//
// 这里仅保留严格限定在 [data-media-player] / [data-media-provider] / .vds-* 作用域内的
// 规则，并整体包进 `@layer base`，既不污染任何外部 <iframe>/<video>，也让消费方传给
// `<Video className="w-96" />` 的 Tailwind 工具类能正常覆盖默认宽度。

export const VIDSTACK_BASE_STYLE_ATTR = "data-hulian-vidstack-base";

export const VIDSTACK_BASE_CSS = `[data-media-player] {
  width: 100%;
  display: inline-flex;
  align-items: center;
  position: relative;
  contain: style;
  box-sizing: border-box;
  user-select: none;
}
[data-media-player] * {
  box-sizing: border-box;
}
:where([data-media-player][data-view-type="video"]) {
  aspect-ratio: 16 / 9;
}
[data-media-player]:focus,
[data-media-player]:focus-visible {
  outline: none;
}
[data-media-player][data-view-type="video"][data-started]:not([data-controls]) {
  pointer-events: auto;
  cursor: none;
}
[data-media-player] slot {
  display: contents;
}
[data-media-provider] {
  display: flex;
  position: relative;
  box-sizing: border-box;
  align-items: center;
  border-radius: inherit;
  width: 100%;
  aspect-ratio: inherit;
  overflow: hidden;
}
[data-media-player]:not([data-view-type="audio"]) [data-media-provider],
[data-media-player][data-fullscreen] [data-media-provider] {
  height: 100%;
}
[data-media-player][data-view-type="audio"] [data-media-provider] {
  display: contents;
  background-color: unset;
}
[data-media-provider] audio {
  width: 100%;
}
:where([data-media-provider] video),
:where([data-media-provider] iframe) {
  aspect-ratio: inherit;
  display: inline-block;
  height: auto;
  object-fit: contain;
  touch-action: manipulation;
  border-radius: inherit;
  width: 100%;
}
[data-media-provider] iframe {
  height: 100%;
}
[data-media-player][data-view-type="audio"] video,
[data-media-player][data-view-type="audio"] iframe {
  display: none;
}
[data-media-player][data-fullscreen] video {
  height: 100%;
}
[data-media-provider] iframe:not([src]) {
  display: none;
}
iframe.vds-youtube[data-no-controls] {
  height: 1000%;
}
.vds-blocker {
  position: absolute;
  inset: 0;
  width: 100%;
  height: auto;
  aspect-ratio: inherit;
  pointer-events: auto;
  border-radius: inherit;
  z-index: 1;
}
[data-ended] .vds-blocker {
  background-color: black;
}
.vds-icon:focus {
  outline: none;
}
.vds-google-cast {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #dedede;
  font-family: sans-serif;
  font-weight: 500;
}
.vds-google-cast svg {
  --size: max(18%, 40px);
  width: var(--size);
  height: var(--size);
  margin-bottom: 8px;
}
.vds-google-cast-info {
  font-size: calc(var(--media-height) / 100 * 6);
}`;

export function buildVidstackBaseCss(supportsLayers: boolean): string {
  return supportsLayers ? `@layer base {\n${VIDSTACK_BASE_CSS}\n}` : VIDSTACK_BASE_CSS;
}

export function ensureVidstackBaseStyle(): void {
  if (typeof document === "undefined") return;
  const host = document.head ?? document.documentElement;
  if (!host || host.querySelector(`style[${VIDSTACK_BASE_STYLE_ATTR}]`)) return;
  const style = document.createElement("style");
  style.setAttribute(VIDSTACK_BASE_STYLE_ATTR, "");
  // 真实浏览器（支持 Cascade Layers）包进 @layer base，让消费方的 Tailwind 工具类可覆写；
  // jsdom 不认 @layer 会往 stderr 打解析错，检测到无 CSSLayerBlockRule 时回落为裸规则。
  style.textContent = buildVidstackBaseCss(typeof CSSLayerBlockRule === "function");
  host.appendChild(style);
}
