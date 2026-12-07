import { BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { adminApi, ATS_STAGES, creditsApi, fnAtsDashboard, type CreditWallet } from "@pie/api-client";
import { EmptyState, ErrorState, SectionCard, Skeleton } from "@pie/ui";
import { CHART_SAMPLE, WEEKS, creditsUsed, scoreBands, weeklyCounts, type AnalysisPoint } from "./dashboardChartData";

const AXIS = { tick: { fill: "hsl(var(--muted-foreground))", fontSize: 11 }, axisLine: false, tickLine: false } as const;
const TOOLTIP = { contentStyle: { background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12 } };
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
              <YAxis allowDecimals={false} {...AXIS} />
              <Tooltip {...TOOLTIP} cursor={{ fill: "hsl(var(--secondary))" }} />
              <Bar dataKey="analyses" name="CV analyses" fill="hsl(var(--ink))" radius={[6, 6, 0, 0]} maxBarSize={40} />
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
              <YAxis allowDecimals={false} {...AXIS} />
              <Tooltip {...TOOLTIP} cursor={{ fill: "hsl(var(--secondary))" }} />
              <Bar dataKey="candidates" name="Candidates" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} maxBarSize={40} />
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

/** Accepted ATS candidates per pipeline stage (PIE Hire). */
export function PipelineChart({ onOpen }: { onOpen: () => void }) {
  const q = useQuery({ queryKey: ["dashboard-chart-pipeline"], queryFn: () => fnAtsDashboard({ data: {} }) });
  const counts: Record<string, number> = q.data?.stageCounts ?? {};
  const rows = ATS_STAGES.map((s) => ({ stage: stageLabel(s), key: s, count: Number(counts[s]) || 0 }));
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <SectionCard
      title="Pipeline by stage"
      description="Accepted candidates in the ATS"
      actions={<button type="button" onClick={onOpen} className="cursor-pointer text-xs font-semibold text-primary hover:underline">Open ATS</button>}
    >
      {q.isLoading ? <Loading />
        : q.isError ? <ErrorState title="Couldn't load the pipeline" error={q.error} onRetry={() => q.refetch()} />
        : !rows.some((r) => r.count > 0) ? <EmptyState icon={BarChart3} title="No candidates in the pipeline yet." className="h-[220px] py-0" />
        : (
          <ul className="space-y-3 p-6">
            {rows.map((r) => (
              <li key={r.key} className="grid grid-cols-[88px_1fr_40px] items-center gap-3 text-sm">
                <span className="text-muted-foreground">{r.stage}</span>
                <span className="h-2 overflow-hidden rounded-full bg-secondary">
                  <span
                    className={`block h-full rounded-full ${r.key === "rejected" ? "bg-muted-foreground/50" : r.key === "hired" ? "bg-success" : "bg-ink"}`}
                    style={{ width: `${(r.count / max) * 100}%` }}
                  />
                </span>
                <span className="text-right font-mono font-semibold text-foreground">{r.count}</span>
              </li>
            ))}
          </ul>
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
          <ChartBox>
            <BarChart data={rows} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" allowDecimals={false} {...AXIS} />
              <YAxis type="category" dataKey="label" width={96} {...AXIS} />
              <Tooltip {...TOOLTIP} cursor={{ fill: "hsl(var(--secondary))" }} />
              <Bar dataKey="used" name="Used" stackId="c" fill="hsl(var(--primary))" maxBarSize={22} />
              <Bar dataKey="remaining" name="Remaining" stackId="c" fill="hsl(var(--ink))" radius={[0, 6, 6, 0]} maxBarSize={22} />
            </BarChart>
          </ChartBox>
        )}
    </SectionCard>
  );
}
