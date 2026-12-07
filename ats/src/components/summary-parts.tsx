import { Bell, Check, ChevronRight, CircleCheck, Inbox, type LucideIcon } from "lucide-react";
import { initials, setupProgress, stageConversion } from "@/utils/ats-summary";
import { hiringPipeline, stageLabel, type HiringModel } from "@pie/hire/utils/ats-workspace";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@pie/ui";

export type SummaryCandidate = { id: string; full_name: string; stage: string; role_id: string | null };
export type SummaryRole = { id: string; title: string };

export function SetupCard({ clients, submissions, interviews, model, onTab }: { clients: number; submissions: number; interviews: number; model: HiringModel; onTab: (tab: string, action?: string) => void }) {
  const consultancy = model === "recruitment_consultancy";
  const progress = setupProgress(clients, submissions, interviews, consultancy);
  if (progress.complete) return null;
  const steps = [
    ...(consultancy ? [{ title: "Add a client", description: "Clients own the roles you recruit for.", done: clients > 0, button: "Add client", tab: "clients", action: "add" }] : []),
    { title: "Submit a candidate", description: consultancy ? "Send a profile to a client for an open role." : "Move a profile forward for an open role.", done: submissions > 0, button: "Open candidates", tab: "candidates", action: undefined },
    { title: "Schedule an interview", description: "Pick a time from a candidate profile.", done: interviews > 0, button: "Open scheduler", tab: "interviews", action: undefined },
  ];
  return <section className="summary-card summary-setup">
    <div className="flex items-center justify-between gap-3"><h2>Get set up</h2><CircleCheck className="size-5 text-muted-foreground" /></div>
    <p className="mt-2 text-sm text-muted-foreground">{consultancy && clients === 0 ? "No client yet. Add one to start submitting candidates." : "Your next steps to keep hiring moving."}</p>
    <div className="my-5 flex items-center gap-3"><progress className="summary-progress flex-1" max={progress.total} value={progress.done} aria-label="Setup progress" /><span className="whitespace-nowrap text-[13px] text-muted-foreground">{progress.done} of {progress.total} done</span></div>
    <ol className="divide-y divide-border">{steps.map((step, index) => <li key={step.title} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
      <span className={`summary-step ${step.done ? "is-done" : ""}`}>{step.done ? <Check className="size-4" /> : index + 1}</span>
      <div className="min-w-0 flex-1"><p className="font-semibold">{step.title}{step.done && <span className="sr-only"> completed</span>}</p><p className="mt-0.5 text-[13px] text-muted-foreground">{step.description}</p></div>
      <Button compact variant={index === 0 && !step.done ? "default" : "outline"} onClick={() => onTab(step.tab, step.action)}>{step.done ? "View" : step.button}</Button>
    </li>)}</ol>
  </section>;
}

export function AttentionCard({ followUps, review, onTab }: { followUps: number; review: number; onTab: (tab: string) => void }) {
  return <section className="summary-card"><h2>Needs attention</h2><div className="mt-5 space-y-3">
    {[{ label: "Follow-ups due", count: followUps, icon: Bell, tab: "candidates" }, { label: "Job-board review", count: review, icon: Inbox, tab: "review" }].map(row => <Button compact key={row.label} variant="ghost" onClick={() => onTab(row.tab)} className="h-14 w-full justify-start px-0 hover:bg-transparent"><span className="summary-icon-chip"><row.icon className="size-5" /></span><span className="flex-1 text-left font-medium">{row.label}</span><span className={`text-2xl font-bold ${row.count ? "text-primary" : "text-summary-zero"}`}>{row.count}</span><ChevronRight className="text-muted-foreground" /></Button>)}
  </div>{followUps === 0 && review === 0 && <p className="mt-5 text-sm text-muted-foreground">Nothing due right now.</p>}</section>;
}

export function KpiTile({ label, value, caption, active, icon: Icon, onClick }: { label: string; value: string | number; caption: string; active: boolean; icon: LucideIcon; onClick: () => void }) {
  return <Button compact variant="ghost" onClick={onClick} className="summary-card summary-kpi h-auto flex-col items-stretch whitespace-normal text-left">
    <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Icon className="size-[18px]" />{label}</span>
    <span className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className={`summary-number ${active ? "text-primary" : "text-summary-zero"}`}>{value}</span><span className="text-[13px] font-normal text-muted-foreground">{caption}</span></span>
  </Button>;
}

export function PipelineCard({ model, counts, candidates, roles, loading, error }: { model: HiringModel; counts: Record<string, number>; candidates: SummaryCandidate[]; roles: SummaryRole[]; loading?: boolean; error?: boolean }) {
  const [view, setView] = useState<"funnel" | "board">("funnel");
  const stages = [...hiringPipeline(model)];
  // Preserve the legacy Offered stage instead of silently folding it into another stage.
  if ((counts["offered"] ?? 0) > 0) stages.splice(stages.indexOf("hired"), 0, "offered");
  const max = Math.max(1, ...Object.values(counts));
  const inProgress = Object.entries(counts).filter(([stage]) => !["hired", "rejected"].includes(stage)).reduce((sum, [, count]) => sum + count, 0);
  return <section className="summary-card"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2>Pipeline</h2><p className="mt-1 text-sm text-muted-foreground">{inProgress} candidates in progress</p></div><div className="summary-segment" role="tablist" aria-label="Pipeline view">{(["funnel", "board"] as const).map(mode => <Button compact key={mode} role="tab" aria-selected={view === mode} aria-controls={`pipeline-${mode}`} id={`tab-${mode}`} variant="ghost" onClick={() => setView(mode)} className={view === mode ? "is-selected" : ""}>{mode === "funnel" ? "Funnel" : "Board"}</Button>)}</div></div>
    {view === "funnel" ? <div id="pipeline-funnel" role="tabpanel" aria-labelledby="tab-funnel" className="mt-6">
      <div className="summary-funnel-row border-b border-border pb-3 text-[13px] text-muted-foreground"><span>Stage</span><span>Candidates</span><span className="text-right">From previous</span></div>
      {stages.map((stage, i) => { const count = counts[stage]; const previousStage = stages[i - 1]; const previous = previousStage ? counts[previousStage] : undefined;
        return <div key={stage} className="summary-funnel-row py-3"><span className="text-sm font-medium">{stageLabel(stage)}</span><div className="flex items-center gap-3"><progress className={`summary-progress ${stage === "rejected" ? "is-rejected" : ""}`} value={count ?? 0} max={max} aria-label={`${stageLabel(stage)} candidates`} /><span className={`w-7 shrink-0 text-right font-bold ${count ? "text-foreground" : "text-summary-zero"}`}>{count ?? "—"}</span></div><span className="text-right text-[13px] text-muted-foreground">{count === undefined ? "–" : stageConversion(count, previous)}</span></div>;
      })}
    </div> : <div id="pipeline-board" role="tabpanel" aria-labelledby="tab-board" className="summary-board mt-6">{stages.map(stage => <section key={stage} className="min-w-0"><h3 className="mb-3 flex items-center justify-between gap-2 text-sm font-semibold">{stageLabel(stage)}<span className="summary-pill">{counts[stage] ?? "—"}</span></h3><div className="space-y-2">{candidates.filter(c => c.stage === stage).map(c => <Link key={c.id} to={`/hire/ats/candidates/${c.id}`} className="summary-candidate"><span className="summary-avatar">{initials(c.full_name)}</span><span className="min-w-0"><span className="block break-words text-sm font-semibold">{c.full_name}</span><span className="mt-1 block break-words text-[13px] text-muted-foreground">{roles.find(r => r.id === c.role_id)?.title ?? "Unassigned role"}</span></span></Link>)}{!candidates.some(c => c.stage === stage) && <p className="summary-board-empty">{loading ? "Loading…" : error ? "Could not load candidates" : counts[stage] === undefined ? "Not available" : (counts[stage] ?? 0) > 0 ? "Profiles not loaded" : "No candidates"}</p>}</div></section>)}</div>}
  </section>;
}