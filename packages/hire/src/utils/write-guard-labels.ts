/**
 * Labels used to hide write controls for view-only Hire users. UI only; the backend still 403s writes.
 */
/** Labels that are clearly navigation / chrome, even if they contain a verb we otherwise treat as a write. */
export const READ_OK_RE = /^(clear filters|go to|filtering|cancel|close|back|next|previous|prev|show|hide|view|open|copy(?: link)?|download|refresh|search|dismiss|filter|sort|select|expand|collapse|see all|learn more|sign in)/i;

/** Verb that marks a control as a write (start or anywhere in the label). */
export const WRITE_RE =
  /\b(add(?: a)?|create|new\s|delete|save|upload|invite|remove|archive|suspend|revoke|grant|send|start|edit|update|deactivate|activate|generate|assign|block|unblock|confirm|replace|reject|approve|screen|link|unlink|publish|duplicate|schedule|move to|restore)\b/i;

export function isWriteControlLabel(label: string): boolean {
  const text = label.replace(/\s+/g, " ").trim();
  if (!text) return false;
  if (READ_OK_RE.test(text)) return false;
  return WRITE_RE.test(text);
}

export function controlLabel(el: HTMLElement): string {
  return (el.getAttribute("aria-label") || el.getAttribute("title") || el.textContent || "").replace(/\s+/g, " ").trim();
}

export function shouldHideWriteControl(el: HTMLElement): boolean {
  if (el.closest("[data-allow-readonly]")) return false;
  const flag = el.getAttribute("data-write");
  if (flag === "false") return false;
  if (flag === "true" || el.dataset.write === "") return true;
  return isWriteControlLabel(controlLabel(el));
}
