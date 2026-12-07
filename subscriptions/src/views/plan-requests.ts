import type { ProductScope } from "@pie/api-client";

/** How a plan's product scope reads in a sentence. */
export function scopeSentence(scope: ProductScope | null | undefined): string {
  if (scope === "PIE") return "PIE only";
  if (scope === "HIRE") return "PIE Hire only";
  return "PIE + PIE Hire";
}

/** A request time in India Standard Time, e.g. "07 Dec 2026, 21:40 IST". */
export function formatRequestedAt(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return (
    new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Calcutta", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(date) + " IST"
  );
}
