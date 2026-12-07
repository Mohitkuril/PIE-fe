import type { AuditLogEntry } from "@pie/api-client";

export const IST = "Asia/Calcutta";

/** Format a backend UTC instant (trailing Z) in India Standard Time. */
export function formatAuditTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso.endsWith("Z") || iso.includes("+") ? iso : `${iso}Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date) + " IST";
}

export function shortAction(action: string): string {
  return action.replace(/^super_admin\./, "").replace(/^auth\./, "");
}

export function detailsText(details: AuditLogEntry["details"]): string {
  if (!details || typeof details !== "object") return "";
  try {
    return JSON.stringify(details);
  } catch {
    return "";
  }
}
