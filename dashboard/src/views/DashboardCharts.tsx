import { ArrowRight, BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { adminApi, ATS_STAGES, creditsApi, fnAtsDashboard, type CreditWallet } from "@pie/api-client";
import { EmptyState, ErrorState, SectionCard, Skeleton } from "@pie/ui";
import { CHART_SAMPLE, WEEKS, creditsUsed, scoreBands, weeklyCounts, type AnalysisPoint } from "./dashboardChartData";

const AXIS = { tick: { fill: "hsl(var(--muted-foreground))", fontSize: 11 }, axisLine: false, tickLine: false } as const;
const TOOLTIP = {
  contentStyle: { background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12 },
  itemStyle: { color: "hsl(var(--foreground))" },
};
function ChartBox({ children }: { children: React.ReactElement }) {
  return <div className="h-[220px] px-4 pb-4 pt-5"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>;
}

function Loading() {
  return <div className="p-6"><Skeleton className="h-[180px] w-full rounded-lg" /></div>;
}

/** CV analyses over time and score distribution, from the latest analyses in the workspace. */
export function PieCharts() {
  const q = useQuery({
    queryKey: ["dashboard-chart-analyses"],
    queryFn: () => adminApi.getAnalyses(1, CHART_SAMPLE),
  });
  const items: AnalysisPoint[] = q.data?.data?.items ?? [];
  const total: number = q.data?.data?.total ?? items.length;
  const sample = total > items.length ? `Latest ${items.length} of ${total} analyses` : `All ${items.length} analyses`;
  const weeks = weeklyCounts(items);
  const bands = scoreBands(items);
  const animate = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches;

  const body = (content: React.ReactNode, empty: boolean, emptyTitle: string) =>
    q.isLoading ? <Loading />
      : q.isError ? <ErrorState title="Couldn't load analyses" error={q.error} onRetry={() => q.refetch()} />
      : empty ? <EmptyState icon={BarChart3} title={emptyTitle} className="h-[220px] py-0" />
      : content;

  return (
    <>
      <SectionCard title="CV analyses over time" description={q.isSuccess ? `Per week, last ${WEEKS} weeks · ${sample}` : `Per week, last ${WEEKS} weeks`}>
        {body(
          <ChartBox>
            <BarChart data={weeks}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="week" {...AXIS} />
              <YAxis width={36} allowDecimals={false} {...AXIS} />
              <Tooltip {...TOOLTIP} cursor={{ fill: "hsl(var(--secondary))" }} />
              <Bar dataKey="analyses" name="CV analyses" fill="hsl(var(--foreground))" radius={[6, 6, 0, 0]} maxBarSize={40} isAnimationActive={!!animate} animationDuration={350} />
            </BarChart>
          </ChartBox>,
          !weeks.some((w) => w.analyses > 0),
          `No CV analyses in the last ${WEEKS} weeks.`,
        )}
      </SectionCard>
      <SectionCard title="Score distribution" description={q.isSuccess ? `Completed analyses by hiring score · ${sample}` : "Completed analyses by hiring score"}>
        {body(
          <ChartBox>
            <BarChart data={bands}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="band" {...AXIS} />
              <YAxis width={36} allowDecimals={false} {...AXIS} />
              <Tooltip {...TOOLTIP} cursor={{ fill: "hsl(var(--secondary))" }} />
              <Bar dataKey="candidates" name="Candidates" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} maxBarSize={40} isAnimationActive={!!animate} animationDuration={350} />
            </BarChart>
          </ChartBox>,
          !bands.some((b) => b.candidates > 0),
          "No scored analyses yet.",
        )}
      </SectionCard>
    </>
  );
}

const stageLabel = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const stageColors = {
  sourced: "text-primary",
  submitted: "text-warning",
  interview: "text-violet-500 dark:text-violet-400",
  offered: "text-info",
  hired: "text-success",
  rejected: "text-muted-foreground",
};

/** Accepted ATS candidates per pipeline stage (PIE Hire). */
export function PipelineChart({ onOpen }: { onOpen: () => void }) {
  const q = useQuery({ queryKey: ["dashboard-chart-pipeline"], queryFn: () => fnAtsDashboard({ data: {} }) });
  const counts: Record<string, number> = q.data?.stageCounts ?? {};
  const rows = ATS_STAGES.map((s) => ({ stage: stageLabel(s), key: s, count: Number(counts[s]) || 0 }));
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const gap = rows.filter(r => r.count).length > 1 ? total * 0.006 : 0;
  let offset = 0;
  return (
    <SectionCard
      title="Pipeline by stage"
      description="Accepted candidates in the ATS"
      actions={<button type="button" onClick={onOpen} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm text-sm font-semibold text-primary hover:underline">
        Open ATS <ArrowRight className="size-4" aria-hidden="true" />
      </button>}
    >
      {q.isLoading ? <Loading />
        : q.isError ? <ErrorState title="Couldn't load the pipeline" error={q.error} onRetry={() => q.refetch()} />
        : !total ? <EmptyState icon={BarChart3} title="No candidates in the pipeline yet." className="h-[220px] py-0" />
        : (
          <div className="grid min-h-[220px] grid-cols-[minmax(0,1fr)_minmax(8rem,1fr)] items-center gap-3 p-4 sm:gap-6 sm:px-6">
            <div className="relative w-full max-w-44 justify-self-center">
              <svg viewBox="0 0 100 100" fill="none" className="w-full -rotate-90" aria-hidden="true">
                {rows.map(({ count, key }) => {
                  if (!count) return null;
                  // One path unit per candidate. Keep a visible arc even for a single application.
                  const start = offset;
                  offset += count;
                  return <circle key={key} cx="50" cy="50" r="44" stroke="currentColor" className={stageColors[key]}
                    strokeWidth="10" pathLength={total} strokeDashoffset={-start}
                    strokeDasharray={`${count - Math.min(count * .2, gap)} ${total}`} />;
                })}
              </svg>
              <div className="absolute inset-0 grid content-center justify-items-center">
                <strong className="font-display text-xl leading-none tabular-nums sm:text-3xl">{total}</strong>
                <span className="mt-1 text-xs text-muted-foreground">Total</span>
              </div>
            </div>
            <dl className="space-y-3 text-sm">
              {rows.map(({ stage, key, count }) => (
                <div key={key} className="flex items-center justify-between gap-1">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <span className={`size-2 shrink-0 rounded-full bg-current ${stageColors[key]}`} aria-hidden="true" />{stage}
                  </dt>
                  <dd className="font-semibold tabular-nums">{count}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
    </SectionCard>
  );
}

/** Credits used (ledger debits less refunds; grants and user allocations excluded) against what is left, per visible wallet. */
export function CreditsChart({ wallets }: { wallets: CreditWallet[] }) {
  const q = useQuery({ queryKey: ["dashboard-chart-ledger"], queryFn: () => creditsApi.getLedger(1, CHART_SAMPLE) });
  const entries = q.data?.items ?? [];
  const total = q.data?.total ?? entries.length;
  const rows = wallets.map((w) => ({
    label: w.label,
    used: creditsUsed(entries, w.credit_type),
    remaining: Math.max(0, w.balance),
  }));
  return (
    <SectionCard
      title="Credits used vs remaining"
      description={q.isSuccess && total > entries.length ? `Used counts the latest ${entries.length} of ${total} ledger entries` : "Used comes from the credit ledger, remaining from each wallet"}
    >
      {wallets.length === 0 ? <EmptyState icon={BarChart3} title="No credit wallets for your plan." className="h-[220px] py-0" />
        : q.isLoading ? <Loading />
        : q.isError ? <ErrorState title="Couldn't load credit usage" error={q.error} onRetry={() => q.refetch()} />
        : (
          <div className="grid min-h-[220px] content-center gap-5 px-4 py-5 sm:px-6">
            {rows.map(({ label, used, remaining }) => (
              <div key={label}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{label}</span>
                  <div className="flex gap-4 text-xs tabular-nums text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-primary" />{used} used</span>
                    <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-foreground/75" />{remaining} left</span>
                  </div>
                </div>
                <div className="flex h-2 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                  <span className="bg-primary" style={{ flex: used }} />
                  <span className="bg-foreground/75" style={{ flex: remaining }} />
                </div>
              </div>
            ))}
          </div>
        )}
    </SectionCard>
  );
}
