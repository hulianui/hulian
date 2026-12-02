const STORAGE_KEY = "hl-vt-active-card";

/** 生成合法的 CSS `<custom-ident>` 共享过渡名（同文档与跨文档 View Transitions 共用）。 */
export function vtName(slot: "title" | "preview", key: string): string {
  const safe = key.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
  return `hl-vt-${slot}-${safe || "item"}`;
}

type VtStyle = CSSStyleDeclaration & { viewTransitionName?: string };

/** 清除页面上所有已打标的卡片 view-transition-name，防止多卡重名导致 View Transition 中止。 */
export function clearStampedCardTransitions(root: ParentNode = document): void {
  const stamped = root.querySelectorAll<HTMLElement>("[data-vt-stamped]");
  for (const el of stamped) {
    (el.style as VtStyle).viewTransitionName = "";
    el.removeAttribute("data-vt-stamped");
  }
}

/** 仅给即将进入/返回的唯一一张卡片挂上共享元素名（标题 + 预览框）。 */
export function stampCardTransition(card: HTMLElement, key: string): void {
  clearStampedCardTransitions();
  const titleEl = card.querySelector<HTMLElement>("[data-vt-title]");
  const previewEl = card.querySelector<HTMLElement>("[data-vt-preview]");
  if (titleEl) {
    (titleEl.style as VtStyle).viewTransitionName = vtName("title", key);
    titleEl.setAttribute("data-vt-stamped", key);
  }
  if (previewEl) {
    (previewEl.style as VtStyle).viewTransitionName = vtName("preview", key);
    previewEl.setAttribute("data-vt-stamped", key);
  }
}

export function rememberTransitionCard(key: string): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, key);
  } catch {
    // 隐私模式或受限 WebView 下静默降级
  }
}

export function consumeRememberedCard(): string | null {
  try {
    const key = window.sessionStorage.getItem(STORAGE_KEY);
    if (key) window.sessionStorage.removeItem(STORAGE_KEY);
    return key;
  } catch {
    return null;
  }
}
