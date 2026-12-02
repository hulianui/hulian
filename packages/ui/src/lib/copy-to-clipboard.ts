/**
 * 兼容非 HTTPS（非安全上下文）的剪贴板写入原语（#457）。
 *
 * 优先走 `navigator.clipboard.writeText`；当安全上下文不可用（内网 HTTP 调试/预览页里
 * `navigator.clipboard` 为 `undefined`）或权限被拒抛错时，自动降级到离屏只读 `<textarea>` +
 * `document.execCommand("copy")`。
 *
 * 返回是否真正写入成功，避免在两条路径都失败时仍把按钮切到「已复制」对勾误导用户。
 */
export function copyTextWithExecCommand(text: string): boolean {
  if (typeof document === "undefined" || !document.body) return false;
  if (typeof document.execCommand !== "function") return false;

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.width = "1px";
  textarea.style.height = "1px";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";

  const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  document.body.appendChild(textarea);

  let ok = false;
  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(textarea);
    prevFocus?.focus?.({ preventScroll: true });
  }
  return ok;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && typeof navigator.clipboard?.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 安全上下文拒绝 / iframe 权限策略拦截时走下方 execCommand 兜底
    }
  }
  return copyTextWithExecCommand(text);
}
