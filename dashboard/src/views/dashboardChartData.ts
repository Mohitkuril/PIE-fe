// Pure helpers that turn API rows into chart series for the admin dashboard (kept apart so they are easy to test).

/** How many recent analyses the PIE charts read (the API's largest page). */
export const CHART_SAMPLE = 100;
export const WEEKS = 8;
const DAY = 86_400_000;

const SCORE_BANDS = [
  { label: "0–39", min: 0, max: 39 },
  { label: "40–59", min: 40, max: 59 },
  { label: "60–74", min: 60, max: 74 },
  { label: "75–89", min: 75, max: 89 },
  { label: "90–100", min: 90, max: 100 },
];

export type AnalysisPoint = { score: number | null; status?: string; created_at?: string | null };

/** Monday 00:00 (local time) of the week containing `d`. */
function weekStart(d: Date): Date {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  return s;
}

/** Analyses per week for the last `WEEKS` weeks, oldest first, including empty weeks. */
export function weeklyCounts(items: AnalysisPoint[], now = new Date()): { week: string; analyses: number }[] {
  const first = weekStart(new Date(now.getTime() - (WEEKS - 1) * 7 * DAY));
  const buckets = Array.from({ length: WEEKS }, (_, i) => {
    const start = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i * 7);
    return { start: start.getTime(), week: start.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), analyses: 0 };
  });
  for (const a of items) {
    if (!a.created_at) continue;
    const t = new Date(a.created_at).getTime();
    const i = Math.floor((t - first.getTime()) / (7 * DAY));
    if (i >= 0 && i < WEEKS) buckets[i].analyses += 1;
  }
  return buckets.map(({ week, analyses }) => ({ week, analyses }));
}

/** Completed analyses with a score, counted into score bands. */
export function scoreBands(items: AnalysisPoint[]): { band: string; candidates: number }[] {
  const scored = items.filter((a) => typeof a.score === "number" && (a.status ?? "COMPLETED").toUpperCase() === "COMPLETED");
  return SCORE_BANDS.map((b) => ({ band: b.label, candidates: scored.filter((a) => (a.score as number) >= b.min && (a.score as number) <= b.max).length }));
}

/** Ledger actions that add credits or move them between the company and its users; everything else is usage. */
const NOT_USAGE = new Set(["opening_balance", "top_up", "plan_grant", "allowance_set", "user_allocation", "user_allocation_reclaim"]);

type LedgerPoint = { credit_type: string; action_type?: string; delta: number };

/** Credits spent on one wallet: debits for real work, less refunds; grants and user allocations are left out. */
export function creditsUsed(entries: LedgerPoint[], creditType: string): number {
  const net = entries
    .filter((e) => e.credit_type === creditType && !NOT_USAGE.has(e.action_type ?? ""))
    .reduce((t, e) => t - e.delta, 0);
  return Math.max(0, net);
}
