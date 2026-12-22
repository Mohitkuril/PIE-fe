import { ArrowRight, Building2, Users, FileSearch, MessagesSquare, CreditCard, ChartColumn, Database, ToggleRight, ClipboardList } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { superAdminApi } from "@pie/api-client";
import { useAuth } from "@pie/auth";
import { ErrorState, InkPanel, MetricGrid, Page, PageHeader, SectionCard } from "@pie/ui";

type Summary = {
  total_admins?: number;
  total_users_count?: number;
  total_cv_analyzed?: number;
  total_credits_added?: number;
  total_credits_used?: number;
  active_support_queries?: number;
};

const ratio = (a?: number, b?: number) => (a === undefined || b === undefined || !b ? undefined : Math.round((a / b) * 10) / 10);

const SHORTCUTS = [
  { label: "Admins", icon: Building2, hint: "Companies, credits and plans", to: "/super-admin/admins" },
  { label: "Subscriptions", icon: CreditCard, hint: "Plans and monthly credits", to: "/super-admin/subscriptions" },
  { label: "Analytics", icon: ChartColumn, hint: "Six-month trends", to: "/super-admin/analytics" },
  { label: "Global Database", icon: Database, hint: "Every candidate CV", to: "/super-admin/global-database" },
  { label: "Features", icon: ToggleRight, hint: "Who can use PIE and Hire", to: "/super-admin/features" },
  { label: "Audit logs", icon: ClipboardList, hint: "Sign-ins and admin actions", to: "/super-admin/audit-logs" },
];

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["superAdminDashboard"],
    queryFn: superAdminApi.getDashboard,
  });

  const s: Summary = data?.data || {};
  const added = s.total_credits_added;
  const used = s.total_credits_used === undefined ? undefined : Math.abs(s.total_credits_used);
  const usedPct = added && used !== undefined ? Math.min(100, Math.round((used / added) * 100)) : undefined;
  const left = added !== undefined && used !== undefined ? added - used : undefined;

  return (
    <Page>
      <PageHeader
        eyebrow="Super Admin · Overview"
        title="Platform overview"
        description={`Welcome back, ${user?.name || "Super Admin"}. Companies, people and credits across PIE.`}
      />

      {isError ? (
        <SectionCard><ErrorState title="Couldn't load dashboard data" error={error} onRetry={() => refetch()} /></SectionCard>
      ) : (
        <>
          <InkPanel
            eyebrow="Platform pulse"
            title={isLoading ? "Loading the platform…" : `${s.total_admins ?? "—"} companies · ${s.total_users_count ?? "—"} team users`}
            labelledBy="platform-pulse-heading"
          >
            <MetricGrid tone="ink" loading={isLoading} className="mt-6" items={[
              { label: "Admins", icon: Building2, value: s.total_admins, hint: "one per company", onClick: () => navigate("/super-admin/admins") },
              { label: "Team users", icon: Users, value: s.total_users_count },
              { label: "CVs analysed", icon: FileSearch, value: s.total_cv_analyzed, onClick: () => navigate("/super-admin/analytics") },
              { label: "Open support queries", icon: MessagesSquare, value: s.active_support_queries, tone: s.active_support_queries ? "warn" : undefined },
            ]} />
          </InkPanel>

          <div className="grid gap-6 xl:grid-cols-3">
            <SectionCard title="Credits" description="PIE Report credits added and used across all companies" className="xl:col-span-2">
              <MetricGrid loading={isLoading} className="border-b border-border" items={[
                { label: "Added", value: added },
                { label: "Used", value: used },
                { label: "Still unused", value: left, tone: left !== undefined && left <= 0 ? "warn" : undefined },
              ]} />
              <div className="px-(--panel-gutter) py-5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="label-mono text-muted-foreground">Utilisation</span>
                  <span className="font-mono text-sm text-foreground">{usedPct === undefined ? "—" : `${usedPct}%`}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary" role="presentation">
                  <div className="h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${usedPct ?? 0}%` }} />
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="label-mono text-muted-foreground">Users per company</dt>
                    <dd className="mt-1 font-display text-2xl font-semibold">{ratio(s.total_users_count, s.total_admins) ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="label-mono text-muted-foreground">CVs per company</dt>
                    <dd className="mt-1 font-display text-2xl font-semibold">{ratio(s.total_cv_analyzed, s.total_admins) ?? "—"}</dd>
                  </div>
                </dl>
              </div>
            </SectionCard>

            <SectionCard title="Go to">
              <ul className="divide-y divide-border/70">
                {SHORTCUTS.map((c) => (
                  <li key={c.to}>
                    <button type="button" onClick={() => navigate(c.to)} className="flex w-full cursor-pointer items-center justify-between gap-3 px-(--panel-gutter) py-3.5 text-left transition-colors hover:bg-secondary/60">
                      <c.icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-foreground">{c.label}</span>
                        <span className="block text-xs text-muted-foreground">{c.hint}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>
        </>
      )}
    </Page>
  );
}
