// Small helpers for sorting and paging lists that are already loaded in the page.

export type SortState = { key: string; dir: "asc" | "desc" } | null;

/** Click on a column: first ascending, then descending, then back to the original order. */
export function nextSort(current: SortState, key: string): SortState {
  if (!current || current.key !== key) return { key, dir: "asc" };
  if (current.dir === "asc") return { key, dir: "desc" };
  return null;
}

function compare(a: unknown, b: unknown): number {
  const empty = (v: unknown) => v === null || v === undefined || v === "";
  if (empty(a) && empty(b)) return 0;
  if (empty(a)) return 1; // blanks always last
  if (empty(b)) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

/** Returns a sorted copy. `value` picks what to compare for a column key. Blank values stay at the end. */
export function sortRows<T>(rows: T[], sort: SortState, value: (row: T, key: string) => unknown): T[] {
  if (!sort) return rows;
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((x, y) => {
    const a = value(x, sort.key);
    const b = value(y, sort.key);
    const blank = (v: unknown) => v === null || v === undefined || v === "";
    if (blank(a) || blank(b)) return compare(a, b);
    return sign * compare(a, b);
  });
}

/** Keeps rows whose chosen fields contain the search text (case-insensitive). */
export function filterRows<T>(rows: T[], query: string, fields: (row: T) => unknown[]): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((row) => fields(row).some((v) => v !== null && v !== undefined && String(v).toLowerCase().includes(q)));
}

/** "Showing 11–20 of 42" text for a paged list. `page` starts at 1. */
export function rangeText(page: number, pageSize: number, total: number, noun = "results"): string {
  if (total <= 0) return `No ${noun}`;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return `Showing ${from}–${to} of ${total} ${noun}`;
}
