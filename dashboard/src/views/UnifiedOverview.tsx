import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Brain, BriefcaseBusiness, CalendarClock, CircleAlert, Coins, FileCheck2, FileSearch, GitCompare, LayoutDashboard, Users, Workflow } from "lucide-react";
import { hasFeature, useAuth } from "@pie/auth";
import { creditsApi, visibleWallets, type UnifiedDashboard } from "@pie/api-client";
import { BlockSkeleton, ErrorState, InkPanel, MetricGrid, SectionCard, type Metric } from "@pie/ui";
import { CreditsChart, PieCharts, PipelineChart } from "./DashboardCharts";

const fmtDate = (v: string | null) => (v ? new Date(v).toLocaleDateString() : "—");
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function OpenAll({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm text-sm font-semibold text-primary hover:underline">
      {label} <ArrowRight className="size-4" aria-hidden="true" />
    </button>
  );
}

function Product({ testId, children }: { testId: string; children: ReactNode }) {
  return <div data-testid={testId} className="min-w-0">{children}</div>;
}

/**
 * Workspace pulse (shared numbers, credits and shortcuts), charts from the live API (analyses per week, score bands,
 * credits used vs remaining, Hire pipeline by stage), then a PIE Screening and a PIE Hire card for the features the account has.
 */
export function UnifiedOverview({ base, canAnalyze }: { base: "/admin" | "/user"; canAnalyze: boolean }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canPie = hasFeature(user, "PIE");
  const canHire = hasFeature(user, "HIRE");

  const { data, isLoading, isError, error, refetch } = useQuery<UnifiedDashboard>({
    queryKey: ["dashboard-unified"],
    queryFn: () => creditsApi.getUnifiedDashboard(),
  });

  if (isLoading) {
    return (
      <div data-testid="unified-loading" className="space-y-6">
        <div className="h-56 animate-pulse rounded-card bg-ink/90" />
        <BlockSkeleton count={2} className="sm:grid-cols-1 lg:grid-cols-2 [&>*]:h-64" />
      </div>
    );
  }
  if (isError || !data) {
    return (
      <SectionCard>
        <ErrorState title="Couldn't load the overview" error={error} onRetry={() => refetch()} />
      </SectionCard>
    );
  }

  const jobs = data.shared.job_descriptions;
  const pool = data.shared.candidate_pool.total;
  const wallets = visibleWallets(data.shared.credits, (c) => hasFeature(user, c));
  const shared: Metric[] = [
    { label: "Job Descriptions", icon: BriefcaseBusiness, value: jobs.total, hint: `${jobs.open} open`, onClick: () => navigate(`${base}/jobs`) },
    { label: "Candidate Pool", icon: Users, value: pool, hint: "All candidates", onClick: () => navigate(`${base}/candidates`) },
    ...wallets.map<Metric>((w) => ({
      label: `${w.label} credits`,
      icon: w.credit_type === "ai_interview" ? CalendarClock : w.credit_type === "ai_screening" ? Brain : FileSearch,
      value: w.balance,
      hint: w.balance <= 0 ? "out of credits" : w.monthly_allowance ? `${w.monthly_allowance}/month allowance` : "balance",
      tone: w.balance <= 0 ? "warn" : undefined,
      onClick: base === "/admin" ? () => navigate("/admin/credits") : undefined,
    })),
  ];

  const pie = canPie ? data.pie : undefined;
  const hire = canHire ? data.hire : undefined;
  const quickLinks = [
    { label: "Job Descriptions", icon: BriefcaseBusiness, to: `${base}/jobs`, show: true },
    { label: "Candidate Pool", icon: Users, to: `${base}/candidates`, show: true },
    { label: "New CV Analysis", icon: Brain, to: `${base}/analysis`, show: !!pie && canAnalyze },
    { label: "Compare", icon: GitCompare, to: `${base}/compare`, show: !!pie && canAnalyze },
    { label: "Hire Dashboard", icon: LayoutDashboard, to: "/hire/dashboard", show: !!hire },
    { label: "ATS", icon: Workflow, to: "/hire/ats", show: !!hire },
    { label: "Credits", icon: Coins, to: "/admin/credits", show: base === "/admin" },
  ].filter((q) => q.show);
  const openReport = (id: number, jdId?: number | null) => navigate(`${base}/report/${id}${jdId ? `/${jdId}` : ""}`);

  return (
    <div data-testid="unified-overview" className="space-y-6">
      <div data-testid="unified-shared">
        <InkPanel
          eyebrow="Workspace pulse"
          title={`${plural(jobs.open, "open role", "open roles")} · ${plural(pool, "candidate", "candidates")} in the pool`}
          labelledBy="pulse-heading"
        >
          {quickLinks.length > 0 && (
            <nav aria-label="Quick links" data-testid="unified-quick-links" className="grid grid-cols-2 gap-2 px-(--panel-gutter) pt-5 sm:flex sm:flex-wrap">
              {quickLinks.map(({ label, icon: Icon, to }) => (
                <button
                  key={to}
                  type="button"
                  onClick={() => navigate(to)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-3 py-1 text-left text-xs font-medium sm:rounded-full sm:text-sm text-ink-foreground transition-colors hover:border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral sm:min-h-9"
                >
                  <Icon className="size-4 text-coral" aria-hidden="true" />{label}
                </button>
              ))}
            </nav>
          )}
          <MetricGrid tone="ink" items={shared} className="mt-6" />
        </InkPanel>
      </div>

      {pie && <div data-testid="unified-pie-charts" className="grid gap-6 xl:grid-cols-2"><PieCharts /></div>}

      <div className={`grid gap-6 ${hire?.organization_id ? "xl:grid-cols-2" : ""}`}>
        <CreditsChart wallets={wallets} />
        {hire?.organization_id && <PipelineChart onOpen={() => navigate("/hire/ats")} />}
      </div>

      {(pie || hire) && (
        <div className={`grid gap-6 ${pie && hire ? "xl:grid-cols-2" : ""}`}>
          {pie && (
            <Product testId="unified-pie">
              <SectionCard
                title="PIE Screening"
                description={`${pie.analyses.completed} of ${pie.analyses.total} analyses completed`}
                actions={canAnalyze && <OpenAll label="New analysis" onClick={() => navigate(`${base}/analysis`)} />}
                className="h-full"
              >
                <MetricGrid items={[
                  { label: "CV analyses", value: pie.analyses.total, icon: FileSearch },
                  { label: "In progress", value: pie.analyses.pending, icon: Workflow },
                  { label: "Failed", value: pie.analyses.failed, tone: pie.analyses.failed ? "warn" : undefined, icon: CircleAlert },
                  { label: "Avg score", value: pie.average_score, icon: FileCheck2 },
                ]} className="border-b border-border" />
                <div className="overflow-x-auto">
                  <table className="data-table min-w-[520px]">
                    <thead><tr><th>Candidate</th><th className="text-right">Score</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      {pie.recent.length === 0 ? (
                        <tr><td colSpan={4} className="text-center text-sm text-muted-foreground">No CV analyses yet.</td></tr>
                      ) : pie.recent.map((a) => (
                        <tr
                          key={a.analysis_id}
                          onClick={() => openReport(a.analysis_id, a.job_description_id)}
                          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openReport(a.analysis_id, a.job_description_id); } }}
                          tabIndex={0}
                          aria-label={`Open report for ${a.candidate_name || "candidate"}`}
                          className="cursor-pointer focus-visible:bg-secondary/60"
                        >
                          <td className="max-w-[260px]">
                            <p className="truncate text-sm font-semibold text-foreground">{a.candidate_name || "Unnamed candidate"}</p>
                            <p className="truncate text-xs text-muted-foreground">{a.job_title || "No job linked"}</p>
                          </td>
                          <td className="text-right font-display text-lg font-semibold text-foreground">{a.score ?? "—"}</td>
                          <td className="font-mono text-xs uppercase text-muted-foreground">{a.status}</td>
                          <td className="whitespace-nowrap text-sm text-muted-foreground">{fmtDate(a.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            </Product>
          )}

          {hire && (
            <Product testId="unified-hire">
              <SectionCard
                title="PIE Hire"
                description={hire.organization_id ? `${plural(hire.candidates.pending_review, "candidate", "candidates")} waiting for review` : "Open PIE Hire once to set up your hiring workspace."}
                actions={<OpenAll label="Open ATS" onClick={() => navigate("/hire/ats")} />}
                className="h-full"
              >
                <MetricGrid items={[
                  { label: "Active roles", icon: BriefcaseBusiness, value: hire.roles.active, hint: `${hire.roles.total} total`, onClick: () => navigate("/hire/ats") },
                  { label: "Pipeline", icon: Workflow, value: hire.candidates.total, hint: `${hire.candidates.pending_review} to review`, onClick: () => navigate("/hire/ats") },
                  { label: "Interviews", icon: CalendarClock, value: hire.interviews.upcoming, hint: "upcoming", onClick: () => navigate("/hire/dashboard") },
                  { label: "AI assessments", icon: Brain, value: hire.assessments.open, hint: `${hire.assessments.in_progress} live · ${hire.assessments.completed} done`, onClick: () => navigate("/hire/dashboard") },
                ]} className="border-b border-border" />
                <div className="px-4 py-4 sm:px-6">
                  <p className="label-mono text-muted-foreground">Recent hiring activity</p>
                  {hire.recent_activity.length === 0 ? (
                    <p className="py-4 text-sm text-muted-foreground">No hiring activity yet.</p>
                  ) : (
                    <ul className="mt-2 divide-y divide-border/70">
                      {hire.recent_activity.map((e) => (
                        <li key={e.id} className="flex flex-col items-start justify-between gap-1 py-3 sm:flex-row sm:gap-3">
                          <span className="min-w-0 text-sm text-foreground [overflow-wrap:anywhere]">
                            <span className="font-semibold">{e.candidate_name}</span>
                            <span className="text-muted-foreground"> · {e.summary || e.kind}</span>
                          </span>
                          <span className="shrink-0 font-mono text-xs text-muted-foreground">{fmtDate(e.created_at)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </SectionCard>
            </Product>
          )}
        </div>
      )}
    </div>
  );
}
