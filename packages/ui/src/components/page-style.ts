// Class strings shared by the page kit (page.tsx) and screens that build their own frame or tabs.
import { cn } from "../lib/utils";

/**
 * The one spacing rule for workspace screens (PIE, PIE Hire, Admin and Super Admin): content starts the
 * same distance from the sidebar on every page (16px phone, 24px tablet, 32px laptop and 40px desktop; 32px top and bottom
 * on desktop) and uses all the width beside the sidebar. There is no width cap, so the header row
 * (title, description, primary action) and everything below it (filters, tables, cards, empty states) end
 * at the same right edge on any screen. Put a cap on a single text block (`max-w-2xl`), not on the page.
 * `Page` and PIE Hire's `PlatformShell` both use it.
 */
export const PAGE_FRAME = "pie-page min-w-0 w-full p-4 sm:p-6 lg:px-8 lg:py-8 xl:px-10";

/** Segmented tab bar (pill track). Pair with `segmentClass` on each role="tab" button. */
export const SEGMENT_LIST = "inline-flex min-w-0 max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border bg-secondary/70 p-1";

/** One segment: the selected tab sits on a raised card; others only darken their text on hover. */
export function segmentClass(active: boolean) {
  return cn(
    "h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors duration-150 focus-visible:-outline-offset-2",
    active ? "bg-card text-primary shadow-card" : "text-muted-foreground hover:text-foreground",
  );
}
