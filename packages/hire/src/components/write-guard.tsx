/**
 * View-only Hire workspace.
 *
 * `/me` `permissions.can_write` (via `canWrite`) is a UI hint: write buttons and labels are hidden
 * or disabled here. pie-backend still 403s any write the UI misses.
 *
 * Public candidate / client routes are not wrapped, so they stay usable when nobody is signed in.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { canWrite, useAuth } from "@pie/auth";
import { shouldHideWriteControl } from "../utils/write-guard-labels";

/** True when the signed-in principal may change Hire data. Signed-out (public pages) is treated as allowed. */
function useHireCanWrite(): boolean {
  const { user } = useAuth();
  return !user || canWrite(user);
}

/** Render children only when the signed-in user may write. */
export function WriteOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return useHireCanWrite() ? <>{children}</> : <>{fallback}</>;
}

function hideWrites(root: HTMLElement, hide: boolean) {
  const nodes = root.querySelectorAll<HTMLElement>("button, [role='button'], label, input[type='file']");
  nodes.forEach((el) => {
    const marked = el.hasAttribute("data-hire-write-hidden");
    if (hide && shouldHideWriteControl(el)) {
      el.hidden = true;
      el.setAttribute("aria-disabled", "true");
      if (el instanceof HTMLInputElement || el instanceof HTMLButtonElement) el.disabled = true;
      el.setAttribute("data-hire-write-hidden", "true");
    } else if (marked && !hide) {
      el.hidden = false;
      el.removeAttribute("aria-disabled");
      if (el instanceof HTMLInputElement || el instanceof HTMLButtonElement) el.disabled = false;
      el.removeAttribute("data-hire-write-hidden");
    }
  });
}

/**
 * Wraps the authenticated Hire workspace: a view-only banner, plus automatic hiding of write
 * buttons/labels (by caption, aria-label, or `data-write`). Explicit `data-allow-readonly` keeps a control.
 */
export function HireWriteAccess({ children }: { children: ReactNode }) {
  const allowed = useHireCanWrite();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const apply = () => hideWrites(root, !allowed);
    apply();
    const obs = new MutationObserver(apply);
    obs.observe(root, { childList: true, subtree: true, characterData: true });
    return () => obs.disconnect();
  }, [allowed]);

  return (
    <div ref={ref} data-hire-workspace="" data-view-only={allowed ? undefined : "true"}>
      {!allowed && (
        <div
          role="status"
          data-testid="hire-view-only-banner"
          className="mx-4 mt-4 rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground sm:mx-6 sm:mt-6 lg:mx-8 lg:mt-8 xl:mx-10"
        >
          Your account is view-only. You can browse PIE Hire, but adding, editing, or deleting records is turned off.
        </div>
      )}
      {children}
    </div>
  );
}
