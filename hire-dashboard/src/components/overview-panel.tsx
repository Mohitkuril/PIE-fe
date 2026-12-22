import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight } from "lucide-react";
import { Button } from "@pie/ui";
import { RecommendationBadge } from "@pie/hire/components/ui-kit";
import { Link } from "react-router-dom";

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const REC_COLORS: Record<string, string> = {
  "Strong Hire": "var(--chart-4)",
  "Risky Hire": "var(--chart-2)",
  "Not Recommended": "hsl(var(--primary))",
};

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

function Panel({
  title,
  hint,
  children,
  className = "",
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="font-display text-lg font-semibold text-foreground">{title}</h3>
        {hint && <span className="label-mono text-muted-foreground">{hint}</span>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const tooltipStyle = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 12,
  fontSize: 12,
  color: "hsl(var(--foreground))",
} as const;

export function OverviewPanel({
  reports,
  interviews,
  onOpenTab,
}: {
  reports: Row[];
  interviews: Row[];
  onOpenTab: (tab: "jobs" | "interviews" | "reports") => void;
}) {
  const activity = useMemo(() => {
    const days: Array<{ day: string; label: string; assessments: number; flagged: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({
        day: dayKey(d),
        label: d.toLocaleDateString(undefined, { day: "2-digit", month: "short" }),
        assessments: 0,
        flagged: 0,
      });
    }
    for (const r of reports) {
      const key = String(r['created_at'] ?? "").slice(0, 10);
      const slot = days.find((d) => d.day === key);
      if (!slot) continue;
      slot.assessments += 1;
      if (Number(r['authenticity_score']) < 70) slot.flagged += 1;
    }
    return days;
  }, [reports]);

  const recSplit = useMemo(
    () =>
      ["Strong Hire", "Risky Hire", "Not Recommended"]
        .map((label) => ({
          label,
          value: reports.filter((r) => r['recommendation'] === label).length,
        }))
        .filter((s) => s.value > 0),
    [reports],
  );

  const avg = (k: string) =>
    reports.length
      ? Math.round(reports.reduce((s, r) => s + Number(r[k] ?? 0), 0) / reports.length)
      : 0;

  const scoreBars = [
    { label: "Technical", value: avg("technical_score") },
    { label: "Communication", value: avg("communication_score") },
    { label: "Confidence", value: avg("confidence_index") },
    { label: "Authenticity", value: avg("authenticity_score") },
  ];

  const funnel = useMemo(() => {
    const started = interviews.reduce((s, i) => s + Number(i['attempts_total'] ?? 0), 0);
    const completed = interviews.reduce((s, i) => s + Number(i['attempts_completed'] ?? 0), 0);
    return [
      { label: "Invites live", value: interviews.filter((i) => i['is_open']).length },
      { label: "Assessments started", value: started },
      { label: "Completed", value: completed },
      { label: "Strong hires", value: reports.filter((r) => r['recommendation'] === "Strong Hire").length },
    ];
  }, [interviews, reports]);

  const motion = window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches ?? false;
  const funnelMax = Math.max(1, ...funnel.map((f) => f.value));
  const recent = reports.slice(0, 6);
  const topInterviews = [...interviews]
    .sort((a, b) => Number(b['attempts_completed'] ?? 0) - Number(a['attempts_completed'] ?? 0))
    .slice(0, 5);

  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Assessment activity" hint="Last 14 days" className="xl:col-span-2">
          {reports.length === 0 ? (
            <Empty text="No assessments yet. Send an interview link to a candidate and activity shows up here." />
          ) : (
          <div className="h-64" role="img" aria-label="Assessments and flagged candidates per day over the last 14 days">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activity} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                  interval={1}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "hsl(var(--border))" }} />
                <Area
                  animationDuration={300}
                  isAnimationActive={motion}
                  type="monotone"
                  dataKey="assessments"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#gradA)"
                  name="Assessments"
                />
                <Area
                  animationDuration={300}
                  isAnimationActive={motion}
                  type="monotone"
                  dataKey="flagged"
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                  fill="transparent"
                  name="Flagged"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          )}
        </Panel>

        <Panel title="Recommendation split" hint={`${reports.length} reports`}>
          {recSplit.length ? (
            <>
              <div className="h-44" role="img" aria-label={`Recommendation split: ${recSplit.map((s) => `${s.label} ${s.value}`).join(", ")}`}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      animationDuration={300}
                      isAnimationActive={motion}
                      data={recSplit}
                      dataKey="value"
                      nameKey="label"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="hsl(var(--card))"
                    >
                      {recSplit.map((s) => (
                        <Cell key={s.label} fill={REC_COLORS[s.label] ?? "var(--chart-3)"} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 space-y-1.5">
                {recSplit.map((s) => (
                  <div key={s.label} className="flex items-center gap-2 text-xs">
                    <span
                      className="size-2 rounded-full"
                      style={{ background: REC_COLORS[s.label] }}
                    />
                    <span className="flex-1 text-muted-foreground">{s.label}</span>
                    <span className="font-mono text-foreground">{s.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <Empty text="No reports yet — completed assessments appear here." />
          )}
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Average AI scores" hint="Across all reports">
          {reports.length === 0 ? (
            <Empty text="Average scores appear after the first completed assessment." />
          ) : (
          <div className="h-52" role="img" aria-label={`Average scores: ${scoreBars.map((b) => `${b.label} ${b.value}`).join(", ")}`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBars} margin={{ top: 6, right: 6, left: -26, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "hsl(var(--secondary))" }} />
                <Bar animationDuration={300} isAnimationActive={motion} dataKey="value" radius={[6, 6, 0, 0]} fill="hsl(var(--primary))" name="Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          )}
        </Panel>

        <Panel title="Assessment funnel" hint="Live pipeline">
          <div className="space-y-3">
            {funnel.map((f) => (
              <div key={f.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{f.label}</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">{f.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full origin-left rounded-full bg-primary motion-safe:transition-transform motion-safe:duration-300"
                    style={{ transform: `scaleX(${f.value / funnelMax})` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <Button variant="link" compact className="mt-4 h-auto p-0 text-xs" onClick={() => onOpenTab("interviews")}>
            Manage interviews <ArrowRight aria-hidden="true" />
          </Button>
        </Panel>

        <Panel title="Busiest interviews" hint="By completions">
          {topInterviews.length ? (
            <ul className="space-y-3">
              {topInterviews.map((i) => (
                <li key={String(i['id'])} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {String(i['title'])}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {String(i['role_type'] ?? "").replace("_", "-")} · {String(i['difficulty'] ?? "")}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md border border-border px-2 py-1 font-mono text-xs tabular-nums text-foreground" title="Completed of started">
                    {Number(i['attempts_completed'] ?? 0)}/{Number(i['attempts_total'] ?? 0)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty text="No interviews created yet." />
          )}
        </Panel>
      </div>

      <Panel title="Latest candidate intelligence" hint="Most recent reports">
        {recent.length ? (
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Interview</th>
                  <th className="text-right">Technical</th>
                  <th className="text-right">Authenticity</th>
                  <th>Advice</th>
                  <th><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => {
                  const a = (r['attempts'] ?? {}) as Row;
                  const auth = Number(r['authenticity_score'] ?? 0);
                  return (
                    <tr key={String(r['id'])}>
                      <td className="max-w-[220px] truncate text-sm font-semibold text-foreground">{String(a['candidate_name'] ?? "Candidate")}</td>
                      <td className="max-w-[260px] truncate text-sm text-muted-foreground">{String((r['interviews'] as Row)?.['title'] ?? "")}</td>
                      <td className="text-right font-mono text-sm text-foreground">{Number(r['technical_score'] ?? 0)}</td>
                      <td className={`text-right font-mono text-sm ${auth < 70 ? "text-destructive-text" : "text-foreground"}`}>{auth}</td>
                      <td><RecommendationBadge value={String(r['recommendation'] ?? "")} /></td>
                      <td className="text-right">
                        <Link
                          to={`/hire/reports/${String(r['id'])}`}
                          className="inline-flex min-h-8 items-center rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-foreground/30"
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty text="Once candidates finish an assessment, their intelligence reports land here." />
        )}
        <Button variant="link" compact className="mt-4 h-auto p-0 text-xs" onClick={() => onOpenTab("reports")}>
          View all reports <ArrowRight aria-hidden="true" />
        </Button>
      </Panel>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="py-8 text-center text-sm text-muted-foreground">{text}</p>;
}
