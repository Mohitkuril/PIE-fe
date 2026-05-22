import { Upload, FileText, BarChart3, TrendingUp, ArrowUpRight, Brain, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { mockCandidates } from "@/data/mockCandidateData";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";
import { Button } from "@/components/ui/button";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isViewer = user?.originalRole?.toUpperCase() === "VIEWER";

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", user?.role],
    queryFn: () => isAdmin ? adminApi.getTeamDashboard() : adminApi.getDashboard(),
  });

  const dashboardData = data?.data || {};

  const stats = isAdmin ? [
    { title: "Total Users", value: dashboardData.summary?.total_users ?? "0", change: "", up: true, icon: FileText },
    { title: "Active Users", value: dashboardData.summary?.active_users ?? "0", change: "", up: true, icon: Upload },
    { title: "Assigned Credits", value: dashboardData.summary?.total_assigned_credits ?? "0", change: "", up: true, icon: BarChart3 },
    { title: "Remaining Slots", value: dashboardData.summary?.remaining_slots ?? "0", change: "", up: false, icon: TrendingUp },
  ] : [
    { title: "JDs Uploaded", value: dashboardData.jds_uploaded ?? dashboardData.total_jds ?? "0", change: "", up: true, icon: FileText },
    { title: "CVs Analyzed", value: dashboardData.cvs_analysed ?? dashboardData.cvs_analyzed ?? dashboardData.total_analyses ?? "0", change: "", up: true, icon: Upload },
    { title: "Avg. Hiring Score", value: dashboardData.avg_hiring_score ?? dashboardData.avg_score ?? "0", change: "", up: true, icon: BarChart3 },
    { title: "Credits Remaining", value: dashboardData.credits_remaining ?? dashboardData.current_balance ?? "0", change: "", up: false, icon: TrendingUp },
  ];

  const recentAnalyses = dashboardData.recent_analyses || dashboardData.analyses || mockCandidates;
  const teamUsers = dashboardData.users || [];

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Hiring Intelligence</h1>
        <p className="text-muted-foreground mt-1">AI-powered hiring decisions, not just scoring</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.title} className="p-6 rounded-xl bg-card border border-border hover:shadow-sm transition-all relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <s.icon className="h-5 w-5 text-primary" />
              <span className={`flex items-center gap-1 text-xs font-medium ${s.up ? "text-success" : "text-muted-foreground"}`}>
                {s.up && <ArrowUpRight className="h-3 w-3" />}
                {s.change}
              </span>
            </div>
            <div className="mt-1 min-h-[32px] flex items-center">
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              ) : (
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-1">{s.title}</p>
          </div>
        ))}
      </div>

      {/* Quick action */}
      {!isViewer && (
        <div className="mb-8 p-6 rounded-xl bg-secondary border border-border">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center">
              <Brain className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Start New Analysis</h3>
              <p className="text-sm text-muted-foreground">Upload a JD and CV to get deep hiring intelligence — not just scores</p>
            </div>
            <Button onClick={() => navigate(isAdmin ? "/admin/analysis" : "/user/analysis")}>
              Analyze Now
            </Button>
          </div>
        </div>
      )}

      {/* Recent analyses / Team */}
      <div className="rounded-xl bg-card border border-border">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {isAdmin ? "Team Members" : "Recent Analyses"}
          </h2>
          {(!isViewer || isAdmin) && (
            <button onClick={() => navigate(isAdmin ? "/admin/team-management" : "/user/compare")} className="text-xs text-primary hover:underline flex items-center gap-1">
              {isAdmin ? "Manage Team" : "Compare Candidates"} <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              {isAdmin ? (
                <tr className="border-b border-border">
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Allocated Credits</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Date Joined</th>
                </tr>
              ) : (
                <tr className="border-b border-border">
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Candidate</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Job Description</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Decision</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Success %</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
                </tr>
              )}
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading...
                  </td>
                </tr>
              ) : isAdmin ? (
                teamUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                      No team members found.
                    </td>
                  </tr>
                ) : teamUsers.map((u: any) => (
                  <tr
                    key={u.id || u.email}
                    className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{u.name || "N/A"}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${u.is_active ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{u.allocated_credits || 0}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{u.created_at ? new Date(u.created_at).toLocaleDateString() : "-"}</td>
                  </tr>
                ))
              ) : (
                recentAnalyses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                      No recent analyses found.
                    </td>
                  </tr>
                ) : recentAnalyses.map((a: any) => {
                  const analysisId = a.analysis_id || a.id;
                  const jdId = a.job_description_id || a.job_description?.id;
                  const score = a.score ?? a.overall_score ?? a.overallScore ?? 0;
                  const successProbability = a.success_pct ?? a.success_probability ?? a.hiringDecision?.successProbability ?? 0;

                  return (
                    <tr
                      key={analysisId}
                      onClick={() => {
                        navigate(`/${isAdmin ? 'admin' : 'user'}/report/${analysisId}${jdId ? '/' + jdId : ''}`);
                      }}
                      className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{a.candidate_name || a.candidate || "N/A"}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{a.job_title || a.jd || "N/A"}</td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-bold ${
                          score >= 80 ? "text-success" : score >= 65 ? "text-primary" : "text-destructive"
                        }`}>{score}</span>
                      </td>
                      <td className="px-6 py-4">
                        <HiringClassificationBadge classification={a.decision || a.hiringDecision?.classification || "Unknown"} />
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{successProbability}%</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{a.created_at ? new Date(a.created_at).toLocaleDateString() : a.date || "-"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
