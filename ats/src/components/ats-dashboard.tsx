import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Briefcase, Building2, CalendarClock, CircleX, Handshake, Inbox, Users } from "lucide-react";
import { BlockSkeleton, InkPanel, MetricGrid, SectionCard } from "@pie/ui";
import { fnAtsDashboard } from "@pie/api-client";
import { AttentionCard, PipelineCard, SetupCard, type SummaryCandidate, type SummaryRole } from "./summary-parts";
import { ErrorPanel } from "@pie/hire/components/ats-ui";
import { money, STAGES, STAGE_LABEL } from "@pie/hire/utils/ats-shared";
import { workspaceCapabilities, type HiringModel } from "@pie/hire/utils/ats-workspace";
import { Link } from "react-router-dom";

const stageIcons = {
  sourced: Users, submitted: Inbox, interview: CalendarClock, offered: Handshake, hired: BadgeCheck, rejected: CircleX,
};

export function AtsDashboard({ token, model, onTab, candidates, roles, scheduledCount, candidatesLoading, candidatesError }: { token: string; model: HiringModel; onTab: (t: string, action?: string) => void; candidates: SummaryCandidate[]; roles: SummaryRole[]; scheduledCount: number; candidatesLoading?: boolean; candidatesError?: boolean }) {
  const capabilities = workspaceCapabilities(model);
  const q = useQuery({ queryKey: ["ats-dash", token], enabled: !!token, queryFn: () => fnAtsDashboard({ data: { token } }) });
  if (q.isError) return <ErrorPanel title="Couldn't load your summary" error={q.error} onRetry={() => q.refetch()} />;
  if (!q.data) return <BlockSkeleton count={4} className="sm:grid-cols-2 lg:grid-cols-4" />;
  const d = q.data;
  const isSuper = d.role === "super_admin";
  return (
    <div className="ats-summary space-y-6">
      <InkPanel eyebrow="Pipeline" title={`${d.totals.candidates} ${d.totals.candidates === 1 ? "candidate" : "candidates"} · ${d.totals.open_roles} open ${d.totals.open_roles === 1 ? "role" : "roles"}`} labelledBy="ats-pipeline-heading">
        <div className="mt-6" data-testid="ats-stage-strip">
          <MetricGrid tone="ink" items={STAGES.map((s) => ({ icon: stageIcons[s], label: STAGE_LABEL[s], value: d.stageCounts[s] ?? 0, onClick: () => onTab("candidates") }))} />
        </div>
      </InkPanel>
      <div className="summary-today">
        <SetupCard clients={d.totals.clients} submissions={d.totals.submissions} interviews={scheduledCount} model={model} onTab={onTab} />
        <AttentionCard followUps={d.followUps.length} review={d.totals.pending_review} onTab={onTab} />
      </div>
      <SectionCard>
        <MetricGrid items={[
          { label: isSuper ? "Total candidates" : "My candidates", value: d.totals.candidates, icon: Users, hint: "Open candidates", onClick: () => onTab("candidates") },
          { label: "Submissions", value: d.totals.submissions, icon: Inbox, hint: `${d.totals.submissions} of ${d.totals.candidates} candidates submitted`, onClick: () => onTab("candidates") },
          { label: "Interviews", value: d.totals.interviews, icon: CalendarClock, hint: "Open scheduler", onClick: () => onTab("interviews") },
          { label: "Offers and closures", value: `${d.totals.offers} / ${d.totals.closures}`, icon: Handshake, hint: "Offers / closed", onClick: () => onTab("candidates") },
          ...(capabilities.clients ? [{ label: "Clients", value: d.totals.clients, icon: Building2, hint: "Open clients", onClick: () => onTab("clients") }] : []),
          { label: "Open roles", value: `${d.totals.open_roles} / ${d.totals.roles}`, icon: Briefcase, hint: "Open roles", onClick: () => onTab("roles") },
        ]} />
      </SectionCard>
      <PipelineCard model={model} counts={d.stageCounts} candidates={candidates} roles={roles} loading={candidatesLoading ?? false} error={candidatesError ?? false} />
      {(d.followUps.length > 0 || d.upcoming.length > 0) && <section className="summary-card"><h2>Reminders</h2><ul className="mt-4 space-y-3">{d.upcoming.map(u => <li key={u.id} className="flex flex-wrap justify-between gap-2 text-sm"><Link to={`/hire/ats/candidates/${u.candidate_id}`}>Interview · {u.name}</Link><span className="text-muted-foreground">{new Date(u.scheduled_at).toLocaleString()}</span></li>)}{d.followUps.map(f => <li key={f.id} className="flex flex-wrap justify-between gap-2 text-sm"><Link to={`/hire/ats/candidates/${f.id}`}>Follow up · {f.name}</Link><span className="text-muted-foreground">{f.at ? new Date(f.at).toLocaleString() : "—"}</span></li>)}</ul></section>}
      <details className="summary-details"><summary>Performance and revenue</summary><div className="mt-5 space-y-7">
      <section className="summary-card overflow-x-auto">
        <h3 className="mb-4 text-base font-semibold text-foreground">Recruiter performance</h3>
        <table className="w-full text-left text-xs">
          <thead className="text-muted-foreground">
            <tr>{["Recruiter", "Candidates", "Submissions", "Interviews", "Offers", "Closures", "Activities"].map((h) => <th key={h} className="pb-2 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {d.recruiters.map((r) => (
              <tr key={r.id} className="border-t border-border/60">
                <td className="py-2 text-foreground">{r.name}</td>
                <td>{r.candidates}</td><td>{r.submissions}</td><td>{r.interviews}</td><td>{r.offers}</td><td>{r.closures}</td><td>{r.activities}</td>
              </tr>
            ))}
            {!d.recruiters.length && <tr><td colSpan={7} className="py-3 text-muted-foreground">No candidates yet.</td></tr>}
          </tbody>
        </table>
      </section>

      <div className={`grid gap-6 md:grid-cols-2 ${capabilities.clients ? "xl:grid-cols-3" : ""}`}>
        <section className="summary-card">
          <h3 className="mb-3 text-base font-semibold text-foreground">Position aging</h3>
          <ul className="space-y-1.5 text-xs">
            {d.aging.map((a) => (
              <li key={a.id} className="flex justify-between"><span className="text-foreground">{a.title}</span><span className={a.days > 30 ? "text-primary" : "text-muted-foreground"}>{a.days}d · {a.open_positions} open</span></li>
            ))}
            {!d.aging.length && <li className="text-muted-foreground">No open roles.</li>}
          </ul>
        </section>
        <section className="summary-card">
          <h3 className="mb-3 text-base font-semibold text-foreground">Source performance</h3>
          <ul className="space-y-1.5 text-xs">
            {d.sources.map((s) => (
              <li key={s.source} className="flex justify-between"><span className="capitalize text-foreground">{s.source}</span><span className="text-muted-foreground">{s.total} · {s.hired} hired</span></li>
            ))}
            {!d.sources.length && <li className="text-muted-foreground">No data yet.</li>}
          </ul>
        </section>
        {capabilities.clients && <section className="summary-card">
          <h3 className="mb-3 text-base font-semibold text-foreground">Client performance</h3>
          <ul className="space-y-1.5 text-xs">
            {d.clientPerf.map((c) => (
              <li key={c.name} className="flex justify-between"><span className="text-foreground">{c.name}</span><span className="text-muted-foreground">{c.roles} roles · {c.candidates} cand · {c.hires} hired</span></li>
            ))}
            {!d.clientPerf.length && <li className="text-muted-foreground">No clients yet.</li>}
          </ul>
        </section>}
      </div>

      {d.revenue && capabilities.commercials && (
        <section className="summary-card">
          <h3 className="mb-4 text-base font-semibold text-foreground">Monthly revenue</h3>
          <div className="flex h-44 items-end gap-2 overflow-x-auto pb-2">
            {d.revenue.monthly.map((m) => {
              const top = Math.max(1, ...(d.revenue?.monthly ?? []).map((x) => x.amount));
              return (
                <div key={m.month} className="flex min-w-10 flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t bg-primary/80" style={{ height: `${(m.amount / top) * 120}px` }} title={money(m.amount)} />
                  <span className="text-[10px] text-muted-foreground">{m.month.slice(2)}</span>
                </div>
              );
            })}
            {!d.revenue.monthly.length && <p className="text-xs text-muted-foreground">Revenue appears once a candidate reaches Offered.</p>}
          </div>
        </section>
      )}
      </div></details>
    </div>
  );
}
