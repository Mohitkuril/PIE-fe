import { Brain, ArrowRight, FileText, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@pie/api-client";
import type { AnalysisRecord, TeamUser } from "@pie/api-client";
import { hasFeature, canWrite, useAuth } from "@pie/auth";
import { Badge, Button, EmptyState, ErrorState, MetricGrid, Page, PageHeader, SectionCard, TableSkeleton, initials, type Metric } from "@pie/ui";
import HiringClassificationBadge from "@pie/ui/charts/HiringClassificationBadge";
import { UnifiedOverview } from "./UnifiedOverview";

function scoreColor(score: number) {
  if (score >= 80) return "text-success";
  if (score >= 65) return "text-foreground";
  return "text-destructive-text";
}

function formatDate(value?: string | null) {
  return value ? new Date(value).toLocaleDateString() : "—";
}

function TeamTable({ users }: { users: TeamUser[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="data-table min-w-[640px]">
        <thead><tr><th>Member</th><th>Status</th><th className="text-right">Allocated credits</th><th>Joined</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id || u.email}>
              <td>
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-xs font-semibold text-ink-foreground" aria-hidden="true">{initials(u.name || u.email || "")}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{u.name || "Unnamed user"}</p>
                    <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                  </div>
                </div>
              </td>
              <td><Badge variant={u.is_active ? "success" : "destructive"}>{u.is_active ? "Active" : "Inactive"}</Badge></td>
              <td className="text-right font-display text-lg font-semibold text-foreground">{u.allocated_credits || 0}</td>
              <td className="whitespace-nowrap text-sm text-muted-foreground">{formatDate(u.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AnalysesTable({ analyses, onOpen }: { analyses: AnalysisRecord[]; onOpen: (a: AnalysisRecord) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="data-table min-w-[720px]">
        <thead><tr><th>Candidate</th><th className="text-right">Score</th><th>Decision</th><th className="text-right">Success</th><th>Date</th></tr></thead>
        <tbody>
          {analyses.map((a) => {
            const score = a.score ?? a.overall_score;
            const success = a.success_pct ?? a.success_probability;
            return (
              <tr
                key={a.analysis_id || a.id}
                onClick={() => onOpen(a)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(a); } }}
                tabIndex={0}
                aria-label={`Open report for ${a.candidate_name || "candidate"}`}
                className="cursor-pointer focus-visible:bg-secondary/60"
              >
                <td className="max-w-[320px]">
                  <p className="truncate text-sm font-semibold text-foreground">{a.candidate_name || "Unnamed candidate"}</p>
                  <p className="truncate text-xs text-muted-foreground">{a.job_title || "No job linked"}</p>
                </td>
                <td className="text-right">{score === undefined || score === null ? "—" : <span className={`font-display text-lg font-semibold ${scoreColor(score)}`}>{score}</span>}</td>
                <td><HiringClassificationBadge classification={a.decision || "N/A"} /></td>
                <td className="text-right font-mono text-sm text-foreground">{success === undefined || success === null ? "—" : `${success}%`}</td>
                <td className="whitespace-nowrap text-sm text-muted-foreground">{formatDate(a.created_at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const canAnalyze = canWrite(user) && hasFeature(user, "PIE");
  const isViewer = user?.originalRole?.toUpperCase() === "VIEWER";
  const base = isAdmin ? "/admin" : "/user";

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["dashboard", user?.role],
    queryFn: () => (isAdmin ? adminApi.getTeamDashboard() : adminApi.getDashboard()),
  });

  const d = data?.data || {};
  const value = (v: unknown) => (isError ? undefined : (v as string | number | null | undefined));
  const stats: Metric[] = isAdmin
    ? [
      { label: "Total users", value: value(d.summary?.total_users) },
      { label: "Active users", value: value(d.summary?.active_users) },
      { label: "Assigned credits", value: value(d.summary?.total_assigned_credits) },
      { label: "Remaining slots", value: value(d.summary?.remaining_slots) },
    ]
    : [
      { label: "JDs uploaded", value: value(d.jds_uploaded) },
      { label: "CVs analysed", value: value(d.cvs_analysed) },
      { label: "Avg hiring score", value: value(d.avg_hiring_score) },
      { label: "Credits remaining", value: value(d.credits_remaining), tone: !isError && d.credits_remaining === 0 ? "warn" : undefined },
    ];

  const recentAnalyses: AnalysisRecord[] = d.recent_analyses ?? [];
  const teamUsers: TeamUser[] = d.users ?? [];
  const rows = isAdmin ? teamUsers : recentAnalyses;

  const openReport = (a: AnalysisRecord) => {
    const jdId = a.job_description_id || a.job_description?.id;
    navigate(`${base}/report/${a.analysis_id || a.id}${jdId ? "/" + jdId : ""}`);
  };

  return (
    <Page>
      <PageHeader
        eyebrow="PIE · Overview"
        title="Hiring Command Center"
        description="Job descriptions, candidates, screening and hiring in one place."
        actions={canAnalyze && <Button onClick={() => navigate(`${base}/analysis`)} className="gap-2"><Brain className="h-4 w-4" aria-hidden="true" />New CV analysis</Button>}
      />

      <UnifiedOverview base={base} canAnalyze={canAnalyze} />

      <SectionCard
        title={isAdmin ? "Team" : "Your activity"}
        description={isAdmin ? "Who has access and the credits each person holds" : "Your latest CV analyses. Open one to read the full report"}
        actions={(!isViewer || isAdmin) && (
          <button type="button" onClick={() => navigate(isAdmin ? "/admin/team-management" : "/user/compare")}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm text-sm font-semibold text-primary hover:underline">
            {isAdmin ? "Manage Team" : "Compare Candidates"} <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        )}
      >
        <MetricGrid items={stats} loading={isLoading} className="border-b border-border" />
        {isLoading ? (
          <TableSkeleton rows={4} columns={isAdmin ? 4 : 5} />
        ) : isError ? (
          <ErrorState title={`Couldn't load ${isAdmin ? "team members" : "recent analyses"}`} error={error} onRetry={() => refetch()} />
        ) : rows.length === 0 ? (
          isAdmin
            ? <EmptyState icon={Users} title="No team members yet" description="Invite teammates from Team Management." action={<Button size="sm" variant="outline" onClick={() => navigate("/admin/team-management")}>Open Team Management</Button>} />
            : <EmptyState icon={FileText} title="No analyses yet" description="Run your first CV analysis to see it here." action={canAnalyze && <Button size="sm" onClick={() => navigate(`${base}/analysis`)}>New CV analysis</Button>} />
        ) : isAdmin ? (
          <TeamTable users={teamUsers} />
        ) : (
          <AnalysesTable analyses={recentAnalyses} onOpen={openReport} />
        )}
      </SectionCard>
    </Page>
  );
}
