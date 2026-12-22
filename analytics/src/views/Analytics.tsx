import { BarChart3, FileSearch, UserPlus, Coins, CalendarDays } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { superAdminApi } from "@pie/api-client";
import { BlockSkeleton, EmptyState, ErrorState, InkPanel, MetricGrid, Page, PageHeader, SectionCard } from "@pie/ui";

type Point = { month: string; value: number };

const AXIS = { tick: { fill: "hsl(var(--muted-foreground))", fontSize: 11 }, axisLine: false, tickLine: false } as const;
const TOOLTIP = { contentStyle: { background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12 } };

const sum = (rows: Point[]) => rows.reduce((t, r) => t + (Number(r.value) || 0), 0);

/** One six-month trend: bars or a filled line, or an empty state when every month is zero. */
function Trend({ rows, kind, color, label }: { rows: Point[]; kind: "bar" | "area"; color: string; label: string }) {
  if (!rows.some((r) => r.value > 0)) {
    return <EmptyState icon={BarChart3} title="No data for the last 6 months yet." className="h-[220px] py-0" />;
  }
  return (
    <div className="h-[220px] px-4 pb-4 pt-5">
      <ResponsiveContainer width="100%" height="100%">
        {kind === "bar" ? (
          <BarChart data={rows}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="month" {...AXIS} />
            <YAxis allowDecimals={false} {...AXIS} />
            <Tooltip {...TOOLTIP} cursor={{ fill: "hsl(var(--secondary))" }} formatter={(v: number) => [v, label]} />
            <Bar dataKey="value" fill={color} radius={[6, 6, 0, 0]} maxBarSize={44} />
          </BarChart>
        ) : (
          <AreaChart data={rows}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="month" {...AXIS} />
            <YAxis allowDecimals={false} {...AXIS} />
            <Tooltip {...TOOLTIP} formatter={(v: number) => [v, label]} />
            <Area type="monotone" dataKey="value" stroke={color} fill={color} fillOpacity={0.12} strokeWidth={2} />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

const header = <PageHeader eyebrow="Super Admin · Analytics" title="Analytics" description="Platform usage over the last six months, month by month." />;

export default function AnalyticsPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["super-admin-analytics"],
    queryFn: () => superAdminApi.getAnalytics(),
  });

  if (isLoading) {
    return (
      <Page>
        {header}
        <div className="h-56 animate-pulse rounded-card bg-ink/90" />
        <BlockSkeleton count={4} className="lg:grid-cols-2 [&>*]:h-64" />
      </Page>
    );
  }

  if (isError) {
    return (
      <Page>
        {header}
        <SectionCard><ErrorState title="Couldn't load analytics" error={error} onRetry={() => refetch()} /></SectionCard>
      </Page>
    );
  }

  const apiData = data?.data || data || {};
  const credits: Point[] = (apiData.monthly_revenue ?? []).map((d: { month: string; revenue: number }) => ({ month: d.month, value: d.revenue }));
  const users: Point[] = (apiData.user_growth ?? []).map((d: { month: string; users: number }) => ({ month: d.month, value: d.users }));
  const analyses: Point[] = (apiData.cv_analyses_trend ?? []).map((d: { month: string; analyses: number }) => ({ month: d.month, value: d.analyses }));
  const health: { metric: string; value: number }[] = (apiData.platform_performance ?? []).map((d: { name: string; value: number }) => ({ metric: d.name, value: d.value }));
  const busiest = analyses.reduce<Point | undefined>((best, r) => (r.value > 0 && (!best || r.value > best.value) ? r : best), undefined);

  return (
    <Page>
      {header}

      <InkPanel
        eyebrow="Last 6 months"
        title={`${sum(analyses)} CV analyses · ${sum(users)} new team users`}
        labelledBy="analytics-heading"
      >
        <MetricGrid tone="ink" className="mt-6" items={[
          { label: "CV analyses", icon: FileSearch, value: sum(analyses) },
          { label: "New team users", icon: UserPlus, value: sum(users) },
          { label: "Credits added", icon: Coins, value: sum(credits) },
          { label: "Busiest month", icon: CalendarDays, value: busiest?.month, hint: busiest ? `${busiest.value} analyses` : "no analyses yet" },
        ]} />
      </InkPanel>

      <div className="grid gap-6 xl:grid-cols-3">
        <SectionCard title="CV analyses per month" className="xl:col-span-2">
          <Trend rows={analyses} kind="bar" color="hsl(var(--primary))" label="CV analyses" />
        </SectionCard>

        <SectionCard title="Platform health" description="Computed from the live database">
          <div className="space-y-5 p-(--panel-gutter)">
            {health.length === 0 && <p className="text-sm text-muted-foreground">No platform data yet.</p>}
            {health.map((p) => (
              <div key={p.metric}>
                <div className="mb-1.5 flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{p.metric}</span>
                  <span className="font-mono font-semibold text-foreground">{p.value}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 ${p.value >= 90 ? "bg-success" : "bg-primary"}`} style={{ width: `${Math.min(100, p.value)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Credits added per month">
          <Trend rows={credits} kind="area" color="hsl(var(--primary))" label="Credits added" />
        </SectionCard>
        <SectionCard title="New team users per month">
          <Trend rows={users} kind="area" color="hsl(var(--info))" label="New users" />
        </SectionCard>
      </div>
    </Page>
  );
}
