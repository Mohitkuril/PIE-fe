import { useState } from "react";
import { CvScreenPanel } from "./cv-screen-panel";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import {
  fnDeleteClient, fnDeleteRole, fnListBilling, fnListCandidates, fnListClients, fnListRoles, fnListScheduled,
  fnSaveClient, fnSaveRole, fnScheduleInterview, fnSetScheduledStatus, fnUpdateBilling,
} from "@pie/api-client";
import { fnListJobs } from "@pie/api-client";
import { handleApiError } from "@pie/hire/utils/api-error";
import { publicOrigin } from "@pie/hire/utils/public-url";
import { btnGhost, btnPrimary, Empty, ErrorPanel, Field, inputCls, LoadingPanel, Modal } from "@pie/hire/components/ats-ui";
import { money } from "@pie/hire/utils/ats-shared";
import { workspaceCapabilities, hiringPipeline, stageLabel, type HiringModel } from "@pie/hire/utils/ats-workspace";
import { Link } from "react-router-dom";
import { CompareInPieButton } from "./pie-crossflow";
import { Button, ConfirmModal, PromptModal } from "@pie/ui";

// ---------------- Clients ----------------
type ClientRow = Awaited<ReturnType<typeof fnListClients>>[number];
type ProcRound = { name: string; type: "online" | "in_person" | "ai_assessment" };
const defaultProcess = (): ProcRound[] => [{ name: "R1 Technical", type: "online" }, { name: "R2 Manager", type: "online" }, { name: "HR round", type: "online" }];
const blankClient = { name: "", industry: "", spoc_name: "", spoc_email: "", spoc_phone: "", billing_pct: 8.33, notes: "", interview_process: defaultProcess() };
const ROUND_TYPES = [["online", "Online (Meet/Teams/Zoom)"], ["in_person", "In person"], ["ai_assessment", "AI assessment"]] as const;

export function ClientsPanel({ token, initialAdding = false }: { token: string; initialAdding?: boolean }) {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["ats-clients", token], enabled: !!token, queryFn: () => fnListClients({ data: { token } }) });
  const [edit, setEdit] = useState<(typeof blankClient & { id?: string }) | null>(initialAdding ? { ...blankClient, interview_process: defaultProcess() } : null);
  const save = useMutation({
    mutationFn: () => fnSaveClient({ data: { token, ...edit!, interview_process: edit!.interview_process.filter((r) => r.name.trim()) } }),
    onSuccess: () => { toast.success("Client saved"); setEdit(null); qc.invalidateQueries({ queryKey: ["ats-clients"] }); },
    onError: (e) => handleApiError(e, "Could not save client"),
  });
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const del = useMutation({
    mutationFn: (id: string) => fnDeleteClient({ data: { token, id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ats-clients"] }),
  });
  const set = (k: keyof typeof blankClient) => (e: { target: { value: string } }) => setEdit({ ...edit!, [k]: k === "billing_pct" ? Number(e.target.value) : e.target.value });
  const procOf = (c: ClientRow): ProcRound[] => (Array.isArray(c.interview_process) && c.interview_process.length ? (c.interview_process as ProcRound[]) : defaultProcess());
  const setRound = (i: number, patch: Partial<ProcRound>) => setEdit({ ...edit!, interview_process: edit!.interview_process.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
  const moveRound = (i: number, d: number) => {
    const p = [...edit!.interview_process]; const j = i + d;
    if (j < 0 || j >= p.length) return;
    [p[i], p[j]] = [p[j]!, p[i]!]; setEdit({ ...edit!, interview_process: p });
  };
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><button className={btnPrimary} onClick={() => setEdit({ ...blankClient, interview_process: defaultProcess() })}><Plus className="size-3.5" /> New client</button></div>
      {list.isLoading ? <LoadingPanel /> : list.isError ? <ErrorPanel title="Couldn't load clients" error={list.error} onRetry={() => list.refetch()} /> : !list.data?.length ? <Empty>No clients yet.</Empty> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.data.map((c: ClientRow) => (
            <div key={c.id} className="panel p-5">
              <div className="flex items-start justify-between">
                <div><p className="font-display text-base font-semibold text-foreground">{c.name}</p><p className="text-xs text-muted-foreground">{c.industry || "—"}</p></div>
                <div className="flex gap-1">
                  <button aria-label="Edit" className="text-muted-foreground hover:text-foreground" onClick={() => setEdit({ ...c, billing_pct: Number(c.billing_pct), interview_process: procOf(c) })}><Pencil className="size-3.5" /></button>
                  <button aria-label="Delete" className="text-muted-foreground hover:text-primary" onClick={() => setPendingDelete({ id: c.id, name: c.name })}><Trash2 className="size-3.5" /></button>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">SPOC: <span className="text-foreground">{c.spoc_name || "—"}</span> {c.spoc_email} {c.spoc_phone}</p>
              <p className="mt-1 text-xs text-muted-foreground">Billing: <span className="font-semibold text-primary">{Number(c.billing_pct)}%</span></p>
              <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px]">
                <span className="text-muted-foreground">Process:</span>
                {procOf(c).map((r, i) => <span key={i} className="rounded border border-border px-1.5 py-0.5 font-semibold text-foreground">{i > 0 && "→ "}{r.name}</span>)}
              </div>
              {c.notes && <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">{c.notes}</p>}
              <Button compact variant="outline" size="sm" className="mt-3" asChild><Link to={`/hire/ats/clients/${c.id}`}>Client profile and access</Link></Button>
            </div>
          ))}
        </div>
      )}
      {edit && (
        <Modal title={edit.id ? "Edit client" : "New client"} onClose={() => setEdit(null)} wide>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" className="sm:col-span-2"><input className={inputCls} value={edit.name} onChange={set("name")} /></Field>
            <Field label="Industry"><input className={inputCls} value={edit.industry} onChange={set("industry")} /></Field>
            <Field label="Billing %"><input type="number" step="0.01" className={inputCls} value={edit.billing_pct} onChange={set("billing_pct")} /></Field>
            <Field label="SPOC name"><input className={inputCls} value={edit.spoc_name} onChange={set("spoc_name")} /></Field>
            <Field label="SPOC phone"><input className={inputCls} value={edit.spoc_phone} onChange={set("spoc_phone")} /></Field>
            <Field label="SPOC email" className="sm:col-span-2"><input className={inputCls} value={edit.spoc_email} onChange={set("spoc_email")} /></Field>
            <Field label="Interview process (in order)" className="sm:col-span-2">
              <div className="space-y-2">
                {edit.interview_process.map((r, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-6 text-center text-xs font-semibold text-primary">{i + 1}</span>
                    <input aria-label={`Round ${i + 1} name`} className={inputCls} value={r.name} onChange={(e) => setRound(i, { name: e.target.value })} placeholder="e.g. Client round" />
                    <select aria-label={`Round ${i + 1} type`} className={`${inputCls} max-w-[200px]`} value={r.type} onChange={(e) => setRound(i, { type: e.target.value as ProcRound["type"] })}>
                      {ROUND_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                    <button type="button" className={btnGhost} onClick={() => moveRound(i, -1)} disabled={i === 0}>↑</button>
                    <button type="button" className={btnGhost} onClick={() => moveRound(i, 1)} disabled={i === edit.interview_process.length - 1}>↓</button>
                    <button aria-label="Delete" type="button" className={btnGhost} disabled={edit.interview_process.length <= 1} onClick={() => setEdit({ ...edit, interview_process: edit.interview_process.filter((_, j) => j !== i) })}><Trash2 className="size-3.5" /></button>
                  </div>
                ))}
                <button type="button" className={btnGhost} onClick={() => setEdit({ ...edit, interview_process: [...edit.interview_process, { name: `R${edit.interview_process.length + 1}`, type: "online" }] })}><Plus className="size-3.5" /> Add round</button>
              </div>
            </Field>
            <Field label="Notes" className="sm:col-span-2"><textarea rows={3} className={inputCls} value={edit.notes} onChange={set("notes")} /></Field>
            <button className={`${btnPrimary} justify-self-end sm:col-span-2`} disabled={!edit.name || save.isPending} onClick={() => save.mutate()}>Save client</button>
          </div>
        </Modal>
      )}
      <ConfirmModal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && del.mutate(pendingDelete.id, { onSettled: () => setPendingDelete(null) })}
        isLoading={del.isPending}
        title={`Delete ${pendingDelete?.name ?? "this client"}?`}
        description="The client and its contact details are removed. This can't be undone."
        confirmText="Delete client"
      />
    </div>
  );
}

// ---------------- Roles ----------------
const blankRole = { title: "", client_id: "", job_id: "", skills: "", location: "", exp_min: 0, exp_max: 0, open_positions: 1, status: "open" as "open" | "on_hold" | "closed", jd_text: "" };

export function RolesPanel({ token, model = "recruitment_consultancy", onPipeline }: { token: string; model?: HiringModel; onPipeline: (roleId: string) => void }) {
  const capabilities = workspaceCapabilities(model);
  const qc = useQueryClient();
  const roles = useQuery({ queryKey: ["ats-roles", token], enabled: !!token, queryFn: () => fnListRoles({ data: { token } }) });
  const clients = useQuery({ queryKey: ["ats-clients", token], enabled: !!token, queryFn: () => fnListClients({ data: { token } }) });
  const jobs = useQuery({ queryKey: ["jobs", token], enabled: !!token, queryFn: () => fnListJobs({ data: { token } }) });
  const [edit, setEdit] = useState<(typeof blankRole & { id?: string }) | null>(null);
  const [screenRole, setScreenRole] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: () => fnSaveRole({ data: { token, ...edit!, client_id: edit!.client_id || null, job_id: edit!.job_id || null } }),
    onSuccess: () => { toast.success("Role saved"); setEdit(null); qc.invalidateQueries({ queryKey: ["ats-roles"] }); },
    onError: (e) => handleApiError(e, "Could not save role"),
  });
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);
  const del = useMutation({ mutationFn: (id: string) => fnDeleteRole({ data: { token, id } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["ats-roles"] }) });
  const set = (k: keyof typeof blankRole) => (e: { target: { value: string } }) =>
    setEdit({ ...edit!, [k]: ["exp_min", "exp_max", "open_positions"].includes(k) ? Number(e.target.value) : e.target.value });
  function linkJob(id: string) {
    const j = (jobs.data ?? []).find((x) => x.id === id);
    setEdit({ ...edit!, job_id: id, ...(j ? { title: edit!.title || j.title, skills: edit!.skills || j.skills, location: edit!.location || j.location, jd_text: edit!.jd_text || j.jd_text } : {}) });
  }
  const clientName = (id: string | null) => (clients.data ?? []).find((c) => c.id === id)?.name ?? "No client";
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><button className={btnPrimary} onClick={() => setEdit({ ...blankRole })}><Plus className="size-3.5" /> New role</button></div>
      {roles.isLoading ? <LoadingPanel /> : roles.isError ? <ErrorPanel title="Couldn't load jobs" error={roles.error} onRetry={() => roles.refetch()} /> : !roles.data?.length ? <Empty>{capabilities.clients ? "No jobs yet. Create one for a client." : "No jobs yet."}</Empty> : (
        <div className="space-y-3">
          {roles.data.map((r) => (
            <div key={r.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-base font-semibold text-foreground">{r.title} <span className="ml-2 rounded-full border border-border px-2 py-0.5 text-[10px] uppercase text-muted-foreground">{r.status.replace("_", " ")}</span></p>
                  <p className="text-xs text-muted-foreground">{capabilities.clients && `${clientName(r.client_id)} · `}{r.location || "Any location"} · {Number(r.exp_min)}–{Number(r.exp_max)} yrs · {r.open_positions} open · <span className={r.aging_days > 30 ? "text-primary" : ""}>{r.aging_days}d old</span></p>
                  {r.skills && <p className="mt-1 text-xs text-muted-foreground">{r.skills}</p>}
                </div>
                <div className="flex gap-2">
                  <Button compact variant="outline" size="sm" onClick={() => setScreenRole(screenRole === r.id ? null : r.id)}>{screenRole === r.id ? "Close job" : "Open job · Upload CVs"}</Button>
                  <button className={btnGhost} onClick={() => onPipeline(r.id)}>Pipeline</button>
                  <CompareInPieButton roleId={r.id} />
                  <button aria-label="Edit" className={btnGhost} onClick={() => setEdit({ ...blankRole, ...r, client_id: r.client_id ?? "", job_id: r.job_id ?? "", exp_min: Number(r.exp_min), exp_max: Number(r.exp_max), status: r.status as "open" })}><Pencil className="size-3.5" /></button>
                  <button aria-label="Delete" className={btnGhost} onClick={() => setPendingDelete({ id: r.id, title: r.title })}><Trash2 className="size-3.5" /></button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {[...hiringPipeline(model), ...(r.pipeline['offered'] ? ['offered' as const] : [])].map((s) => (
                  <div key={s} className="rounded-lg border border-border/70 bg-background/40 p-2 text-center">
                    <p className="font-display text-lg font-bold text-foreground">{r.pipeline[s]}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{stageLabel(s)}</p>
                  </div>
                ))}
              </div>
              {screenRole === r.id && <CvScreenPanel token={token} roleId={r.id} />}
            </div>
          ))}
        </div>
      )}
      {edit && (
        <Modal title={edit.id ? "Edit role" : "New role"} onClose={() => setEdit(null)} wide>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Link existing JD (optional)" className="sm:col-span-2">
              <select className={inputCls} value={edit.job_id} onChange={(e) => linkJob(e.target.value)}><option value="">—</option>{(jobs.data ?? []).map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}</select>
            </Field>
            <Field label="Title"><input className={inputCls} value={edit.title} onChange={set("title")} /></Field>
            {capabilities.clients && <Field label="Client"><select className={inputCls} value={edit.client_id} onChange={set("client_id")}><option value="">—</option>{(clients.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
            <Field label="Skills" className="sm:col-span-2"><input className={inputCls} value={edit.skills} onChange={set("skills")} /></Field>
            <Field label="Location"><input className={inputCls} value={edit.location} onChange={set("location")} /></Field>
            <Field label="Status"><select className={inputCls} value={edit.status} onChange={set("status")}><option value="open">Open</option><option value="on_hold">On hold</option><option value="closed">Closed</option></select></Field>
            <Field label="Min exp (yrs)"><input type="number" className={inputCls} value={edit.exp_min} onChange={set("exp_min")} /></Field>
            <Field label="Max exp (yrs)"><input type="number" className={inputCls} value={edit.exp_max} onChange={set("exp_max")} /></Field>
            <Field label="Open positions"><input type="number" className={inputCls} value={edit.open_positions} onChange={set("open_positions")} /></Field>
            <Field label="Job description" className="sm:col-span-2"><textarea rows={6} className={inputCls} value={edit.jd_text} onChange={set("jd_text")} /></Field>
            <button className={`${btnPrimary} justify-self-end sm:col-span-2`} disabled={!edit.title || save.isPending} onClick={() => save.mutate()}>Save role</button>
          </div>
        </Modal>
      )}
      <ConfirmModal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && del.mutate(pendingDelete.id, { onSettled: () => setPendingDelete(null) })}
        isLoading={del.isPending}
        title={`Delete ${pendingDelete?.title ?? "this job"}?`}
        description="The job and its pipeline are removed. This can't be undone."
        confirmText="Delete job"
      />
    </div>
  );
}

// ---------------- Interview scheduler list ----------------
const PLATFORMS = [
  { id: "instant", label: "Instant video link", start: "", match: /meet\.jit\.si/ },
  { id: "meet", label: "Google Meet", start: "https://meet.google.com/new", match: /meet\.google/ },
  { id: "teams", label: "Microsoft Teams", start: "https://teams.microsoft.com/l/meeting/new", match: /teams\.(microsoft|live)/ },
  { id: "zoom", label: "Zoom", start: "https://zoom.us/meeting/schedule", match: /zoom\.us/ },
] as const;
type PlatformId = (typeof PLATFORMS)[number]["id"];
const instantLink = () => `https://meet.jit.si/PieHire-${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
const platformOf = (link: string) => PLATFORMS.find((p) => p.match.test(link));

function calLinks(title: string, startIso: string, mins: number, details: string, emails: string) {
  const s = new Date(startIso), e = new Date(s.getTime() + mins * 60000);
  const g = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${g(s)}/${g(e)}&details=${encodeURIComponent(details)}&add=${encodeURIComponent(emails)}`;
  const outlook = `https://outlook.office.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&startdt=${s.toISOString()}&enddt=${e.toISOString()}&body=${encodeURIComponent(details)}&to=${encodeURIComponent(emails)}`;
  return { google, outlook };
}

type Outcome = "" | "next_round" | "cleared" | "on_hold" | "rejected" | "r1_selected" | "r2_selected";
const OUTCOME_LABEL: Record<string, string> = { next_round: "Selected – next round", cleared: "Final round cleared", on_hold: "On hold", rejected: "Rejected", r1_selected: "Selected in R1", r2_selected: "Selected in R2" };
type Round = { name: string; type: string };
const DEFAULT_ROUNDS: Round[] = [{ name: "R1 Technical", type: "online" }, { name: "R2 Manager", type: "online" }, { name: "HR round", type: "online" }];

function RoundSteps({ rounds, current }: { rounds: Round[]; current: number }) {
  return (
    <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px]">
      {rounds.map((r, i) => (
        <span key={i} className={`rounded px-1.5 py-0.5 font-semibold ${i < current ? "bg-primary/15 text-primary" : i === current ? "border border-primary text-primary" : "border border-border text-muted-foreground"}`}>{i < current ? "✓ " : ""}{r.name}</span>
      ))}
    </div>
  );
}

export function InterviewsPanel({ token, initialAdding = false }: { token: string; initialAdding?: boolean }) {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["ats-sched", token], enabled: !!token, queryFn: () => fnListScheduled({ data: { token } }) });
  const cands = useQuery({ queryKey: ["ats-cands-pick", token], enabled: !!token, queryFn: () => fnListCandidates({ data: { token } }) });
  const roles = useQuery({ queryKey: ["ats-roles-pick", token], enabled: !!token, queryFn: () => fnListRoles({ data: { token } }) });
  const clientsQ = useQuery({ queryKey: ["ats-clients", token], enabled: !!token, queryFn: () => fnListClients({ data: { token } }) });
  const [form, setForm] = useState<null | { candidate_id: string; role_id: string; date: string; time: string; mins: number; platform: PlatformId; interviewer_name: string; interviewer_email: string; meeting_link: string; notes: string }>(initialAdding ? { candidate_id: "", role_id: "", date: new Date().toISOString().slice(0, 10), time: "11:00", mins: 45, platform: "instant", interviewer_name: "", interviewer_email: "", meeting_link: instantLink(), notes: "" } : null);
  const upd = useMutation({
    mutationFn: (v: { id: string; status: "scheduled" | "completed" | "cancelled" | "no_show"; outcome?: Outcome; feedback?: string }) => fnSetScheduledStatus({ data: { token, ...v } }),
    onSuccess: () => { setFb(null); qc.invalidateQueries({ queryKey: ["ats-sched"] }); qc.invalidateQueries({ queryKey: ["ats-cands-pick"] }); qc.invalidateQueries({ queryKey: ["ats-cands"] }); },
    onError: (e) => handleApiError(e, "Could not update interview"),
  });
  const [fb, setFb] = useState<null | { id: string; name: string; round: string; next: string; outcome: Outcome; feedback: string }>(null);
  const roleList = (roles.data ?? []) as Array<{ id: string; title: string; client_id: string | null }>;
  const roundsOf = (roleId: string | null): Round[] => {
    const cid = roleList.find((r) => r.id === roleId)?.client_id;
    const p = (clientsQ.data ?? []).find((c) => c.id === cid)?.interview_process as Round[] | undefined;
    return Array.isArray(p) && p.length ? p : DEFAULT_ROUNDS;
  };
  const candList = (cands.data ?? []) as Array<{ id: string; full_name: string; email: string; role_id: string | null; stage: string; current_round?: number }>;
  const openFb = (r: { id: string; candidate_id: string; round_index?: number; round_name?: string; outcome?: string | null; feedback?: string | null; candidate?: { full_name: string } | null }) => {
    const rs = roundsOf(candList.find((c) => c.id === r.candidate_id)?.role_id ?? null);
    const idx = r.round_index ?? 0;
    setFb({ id: r.id, name: r.candidate?.full_name ?? "Candidate", round: r.round_name || rs[idx]?.name || "", next: rs[idx + 1]?.name ?? "", outcome: (r.outcome as Outcome) || "", feedback: r.feedback ?? "" });
  };
  const save = useMutation({
    mutationFn: () => {
      const f = form!;
      if (!f.candidate_id) throw new Error("Pick a candidate");
      if (!f.meeting_link) throw new Error("Add a meeting link");
      if (!f.date || !f.time) throw new Error("Pick a date and time");
      const at = new Date(`${f.date}T${f.time}`).toISOString();
      return fnScheduleInterview({ data: { token, candidate_id: f.candidate_id, role_id: f.role_id || null, scheduled_at: at, interviewer_name: f.interviewer_name, interviewer_email: f.interviewer_email, meeting_link: f.meeting_link, notes: f.notes } });
    },
    onSuccess: () => { toast.success("Interview scheduled — send the calendar invite below"); setForm(null); qc.invalidateQueries({ queryKey: ["ats-sched"] }); },
    onError: (e) => handleApiError(e, "Could not schedule interview"),
  });
  const now = Date.now();
  const data = list.data ?? [];
  const isUpcoming = (d: (typeof data)[number]) => d.status === "scheduled" && new Date(d.scheduled_at).getTime() >= now - 3600000;
  const upcoming = data.filter(isUpcoming);
  const past = data.filter((d) => !isUpcoming(d)).reverse();
  const today = new Date().toISOString().slice(0, 10);
  const openNew = () => setForm({ candidate_id: "", role_id: "", date: today, time: "11:00", mins: 45, platform: "instant", interviewer_name: "", interviewer_email: "", meeting_link: instantLink(), notes: "" });
  const scheduledIds = new Set(upcoming.map((u) => u.candidate_id));
  const waiting = candList.filter((c) => c.stage === "interview" && !scheduledIds.has(c.id));
  const readyOffer = candList.filter((c) => c.stage === "offered");
  const roleTitle = (id: string | null) => roleList.find((r) => r.id === id)?.title ?? "No role";
  const plat = form ? PLATFORMS.find((p) => p.id === form.platform)! : null;

  const Row = ({ r }: { r: (typeof data)[number] }) => {
    const p = platformOf(r.meeting_link || "");
    const cal = calLinks(`Interview: ${r.candidate?.full_name ?? "Candidate"}`, r.scheduled_at, 45, `Join: ${r.meeting_link || "link to follow"}\n${r.notes ?? ""}`, [r.candidate?.email, r.interviewer_email].filter(Boolean).join(","));
    const d = new Date(r.scheduled_at);
    return (
      <div className="flex flex-wrap items-center gap-4 p-4">
        <div className="w-16 shrink-0 rounded-lg border border-border bg-secondary/40 py-2 text-center">
          <p className="text-[10px] uppercase tracking-wider text-primary">{d.toLocaleDateString(undefined, { month: "short" })}</p>
          <p className="font-display text-xl font-bold text-foreground">{d.getDate()}</p>
        </div>
        <div className="min-w-[180px] flex-1">
          <Link to={`/hire/ats/candidates/${r.candidate_id}`} className="text-sm font-semibold text-foreground hover:text-primary">{r.candidate?.full_name ?? "Candidate"}</Link>
          {r.round_name && <span className="ml-2 rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">{r.round_name}</span>}
          <p className="text-xs text-muted-foreground">{d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · with {r.interviewer_name || "—"} · {p?.label ?? (r.meeting_link ? "Online" : "No link yet")}</p>
          {(r.outcome || r.feedback) && <p className="mt-1 text-xs text-foreground">{r.outcome && <span className={`mr-2 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${r.outcome === "rejected" ? "bg-destructive/15 text-destructive-text" : "bg-primary/10 text-primary"}`}>{OUTCOME_LABEL[r.outcome] ?? r.outcome}</span>}{r.feedback}</p>}
          {r.status === "completed" && <button className="mt-1 text-[11px] text-primary underline" onClick={() => openFb(r)}>{r.outcome || r.feedback ? "Edit feedback" : "Add feedback"}</button>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {r.meeting_link && <a href={r.meeting_link} target="_blank" rel="noreferrer" className={btnPrimary}><ExternalLink className="size-3.5" /> Join</a>}
          <a href={cal.google} target="_blank" rel="noreferrer" className={btnGhost}>Google invite</a>
          <a href={cal.outlook} target="_blank" rel="noreferrer" className={btnGhost}>Outlook invite</a>
          <select aria-label="Status" className="rounded-lg border border-border bg-background px-2 py-2 text-xs" value={r.status} onChange={(e) => e.target.value === "completed" ? openFb(r) : upd.mutate({ id: r.id, status: e.target.value as "cancelled" })}>
            <option value="scheduled">Scheduled</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option><option value="no_show">No-show</option>
          </select>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-foreground">Interviews</h2>
          <p className="text-xs text-muted-foreground">Schedule on Google Meet, Microsoft Teams or Zoom and send calendar invites in one place.</p>
        </div>
        <button className={btnPrimary} onClick={openNew}><Plus className="size-4" /> Schedule interview</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[["Upcoming", upcoming.length], ["Completed", data.filter((d) => d.status === "completed").length], ["Cancelled / no-show", data.filter((d) => d.status === "cancelled" || d.status === "no_show").length]].map(([l, v]) => (
          <div key={l as string} className="panel p-5"><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{l}</p><p className="mt-2 font-display text-2xl font-bold text-foreground">{v}</p></div>
        ))}
      </div>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Waiting to be scheduled · {waiting.length}</h3>
        <div className="panel divide-y divide-border/60">
          {waiting.map((c) => {
            const rs = roundsOf(c.role_id);
            const ri = Math.min(c.current_round ?? 0, rs.length - 1);
            return (
              <div key={c.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="min-w-[180px] flex-1">
                  <Link to={`/hire/ats/candidates/${c.id}`} className="text-sm font-semibold text-foreground hover:text-primary">{c.full_name}</Link>
                  <p className="text-xs text-muted-foreground">{c.email || "—"} · {roleTitle(c.role_id)}</p>
                  <RoundSteps rounds={rs} current={ri} />
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">Waiting for {rs[ri]?.name}</span>
                <button className={btnPrimary} onClick={() => { openNew(); setForm((f) => f && { ...f, candidate_id: c.id, role_id: c.role_id ?? "" }); }}><Plus className="size-3.5" /> Schedule {rs[ri]?.name}</button>
              </div>
            );
          })}
          {!waiting.length && <p className="p-6 text-center text-xs text-muted-foreground">Candidates moved to the Interview stage appear here for scheduling.</p>}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Ready for offer · {readyOffer.length}</h3>
        <div className="panel divide-y divide-border/60">
          {readyOffer.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-[180px] flex-1">
                <Link to={`/hire/ats/candidates/${c.id}`} className="text-sm font-semibold text-foreground hover:text-primary">{c.full_name}</Link>
                <p className="text-xs text-muted-foreground">{roleTitle(c.role_id)} · all interview rounds cleared</p>
              </div>
              <Link to={`/hire/ats/candidates/${c.id}`} className={btnPrimary}>Enter offer / mark Hired</Link>
            </div>
          ))}
          {!readyOffer.length && <p className="p-6 text-center text-xs text-muted-foreground">Candidates who clear the final round appear here.</p>}
        </div>
      </section>

      {list.isLoading ? <LoadingPanel /> : list.isError ? <ErrorPanel title="Couldn't load interviews" error={list.error} onRetry={() => list.refetch()} /> : (
        [["Upcoming", upcoming], ["Completed & past", past]].map(([label, rows]) => (
          <section key={label as string}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">{label as string} · {(rows as typeof data).length}</h3>
            <div className="panel divide-y divide-border/60">
              {(rows as typeof data).map((r) => <Row key={r.id} r={r} />)}
              {!(rows as typeof data).length && <p className="p-6 text-center text-xs text-muted-foreground">{label === "Upcoming" ? "Nothing scheduled. Click “Schedule interview” to add one." : "None yet."}</p>}
            </div>
          </section>
        ))
      )}

      {fb && (
        <Modal title={`${fb.round || "Interview"} feedback — ${fb.name}`} onClose={() => setFb(null)}>
          <div className="space-y-4">
            <Field label="Result">
              <div className="grid grid-cols-2 gap-2">
                {([fb.next ? ["next_round", `Selected – send to ${fb.next}`] : ["cleared", "Selected – final round cleared"], ["on_hold", "On hold"], ["rejected", "Rejected"]] as Array<[Outcome, string]>).map(([v, l]) => (
                  <button key={v} type="button" onClick={() => setFb({ ...fb, outcome: v })} className={`rounded-lg border px-3 py-2 text-sm font-medium ${fb.outcome === v ? (v === "rejected" ? "border-destructive bg-destructive/10 text-destructive-text" : "border-primary bg-primary/10 text-primary") : "border-border text-muted-foreground hover:text-foreground"}`}>{l}</button>
                ))}
              </div>
            </Field>
            <Field label="Feedback"><textarea className={`${inputCls} min-h-[120px]`} value={fb.feedback} onChange={(e) => setFb({ ...fb, feedback: e.target.value })} placeholder="Strengths, concerns, next steps…" /></Field>
            {fb.outcome === "rejected" && <p className="text-xs text-muted-foreground">The candidate will be moved to the Rejected stage.</p>}
            {fb.outcome === "next_round" && <p className="text-xs text-muted-foreground">The candidate goes back to “Waiting to be scheduled” for {fb.next}.</p>}
            {fb.outcome === "cleared" && <p className="text-xs text-muted-foreground">All rounds cleared — the candidate moves to Offered and shows under “Ready for offer”.</p>}
            <button className={`${btnPrimary} w-full`} disabled={!fb.outcome || upd.isPending} onClick={() => upd.mutate({ id: fb.id, status: "completed", outcome: fb.outcome, feedback: fb.feedback })}>Save &amp; mark completed</button>
          </div>
        </Modal>
      )}

      {form && plat && (
        <Modal title="Schedule interview" onClose={() => setForm(null)} wide>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Role">
              <select className={inputCls} value={form.role_id} onChange={(e) => setForm({ ...form, role_id: e.target.value, candidate_id: "" })}>
                <option value="">All roles…</option>
                {((roles.data ?? []) as Array<{ id: string; title: string }>).map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
              </select>
            </Field>
            <Field label="Candidate">
              <select className={inputCls} value={form.candidate_id} onChange={(e) => { const c = (cands.data ?? []).find((x) => x.id === e.target.value); setForm({ ...form, candidate_id: e.target.value, role_id: form.role_id || (c?.role_id ?? "") }); }}>
                <option value="">Select a candidate…</option>
                {(cands.data ?? []).filter((c) => !form.role_id || c.role_id === form.role_id || !c.role_id).map((c) => <option key={c.id} value={c.id}>{c.full_name}{c.email ? ` · ${c.email}` : ""}</option>)}
              </select>
            </Field>
            <Field label="Date"><input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Time"><input type="time" className={inputCls} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></Field>
            <Field label="Platform" className="sm:col-span-2">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PLATFORMS.map((p) => (
                  <button type="button" key={p.id} onClick={() => setForm({ ...form, platform: p.id, meeting_link: p.id === "instant" ? instantLink() : (platformOf(form.meeting_link)?.id === p.id ? form.meeting_link : "") })} className={`rounded-lg border px-3 py-3 text-xs font-semibold transition ${form.platform === p.id ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>{p.label}</button>
                ))}
              </div>
            </Field>
            <Field label="Meeting link" className="sm:col-span-2">
              <div className="flex gap-2">
                <input className={inputCls} readOnly={plat.id === "instant"} placeholder={`Paste the ${plat.label} link`} value={form.meeting_link} onChange={(e) => setForm({ ...form, meeting_link: e.target.value })} />
                {plat.id === "instant"
                  ? <button type="button" className={btnGhost} onClick={() => setForm({ ...form, meeting_link: instantLink() })}>New link</button>
                  : <a href={plat.start} target="_blank" rel="noreferrer" className={btnGhost}>Create on {plat.label.split(" ").pop()}</a>}
              </div>
              <span className="text-[11px] text-muted-foreground">{plat.id === "instant" ? "Link created automatically — candidate and interviewer join in the browser, no account needed." : "Click “Create”, start the meeting in the new tab, copy its link and paste it here."}</span>
            </Field>
            <Field label="Interviewer name"><input className={inputCls} value={form.interviewer_name} onChange={(e) => setForm({ ...form, interviewer_name: e.target.value })} /></Field>
            <Field label="Interviewer email"><input className={inputCls} value={form.interviewer_email} onChange={(e) => setForm({ ...form, interviewer_email: e.target.value })} /></Field>
            <Field label="Notes" className="sm:col-span-2"><textarea rows={3} className={inputCls} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button className={btnGhost} onClick={() => setForm(null)}>Cancel</button>
            <button className={btnPrimary} disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? "Scheduling…" : "Schedule"}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------------- Job boards ----------------
export function JobBoardsBar({ token }: { token: string }) {
  const roles = useQuery({ queryKey: ["ats-roles", token], enabled: !!token, queryFn: () => fnListRoles({ data: { token } }) });
  const [roleId, setRoleId] = useState("");
  const [linkToCopy, setLinkToCopy] = useState<string | null>(null);
  const role = (roles.data ?? []).find((r) => r.id === roleId);
  const applyLink = role ? `${publicOrigin()}/hire/apply/${role.id}` : "";
  const post = async (url: string, name: string) => {
    if (role) {
      const text = `${role.title}${role.location ? ` — ${role.location}` : ""}\nExperience: ${role.exp_min}-${role.exp_max} yrs\nSkills: ${role.skills}\n\n${role.jd_text ?? ""}\n\nApply here: ${applyLink}`;
      try { await navigator.clipboard.writeText(text); toast.success(`Job details copied — paste them into ${name}`); } catch { /* ignore */ }
    }
    window.open(url, "_blank", "noopener");
  };
  const copyLink = async () => {
    if (!role) { toast.error("Choose a role first"); return; }
    try { await navigator.clipboard.writeText(applyLink); toast.success("Apply link copied — applicants appear in Job-board review"); } catch { setLinkToCopy(applyLink); }
  };
  return (
    <>
    <div className="panel mb-6 p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-foreground">Job boards · Naukri, LinkedIn & apply link</h3>
          <p className="text-xs text-muted-foreground">Official posting is not connected. Manual employer pages are available below.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select className={`${inputCls} w-56`} value={roleId} onChange={(e) => setRoleId(e.target.value)}>
            <option value="">Choose role…</option>
            {(roles.data ?? []).map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
          </select>
          <button className={btnGhost} onClick={copyLink}>Copy apply link</button>
          <Button compact variant="outline" onClick={() => post("https://recruit.naukri.com/", "Naukri")}>Naukri · manual posting</Button>
          <Button compact variant="outline" onClick={() => post("https://www.linkedin.com/talent/post-a-job", "LinkedIn")}>LinkedIn · manual posting</Button>
        </div>
      </div>
    </div>
      <PromptModal
        isOpen={!!linkToCopy}
        onClose={() => setLinkToCopy(null)}
        title="Copy this apply link"
        description="The browser blocked automatic copy. Select the link, or press Copy."
        confirmText="Copy"
        fields={[{ name: "link", label: "Apply link", defaultValue: linkToCopy ?? "", readOnly: true }]}
        onConfirm={async (v) => {
          try { await navigator.clipboard.writeText(v.link); toast.success("Apply link copied — applicants appear in Job-board review"); }
          catch { toast.error("Select the link and copy it yourself"); }
          setLinkToCopy(null);
        }}
      />
    </>
  );
}

// ---------------- Billing ----------------
export function BillingPanel({ token }: { token: string }) {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["ats-billing", token], enabled: !!token, queryFn: () => fnListBilling({ data: { token } }) });
  const upd = useMutation({
    mutationFn: (v: { id: string; invoice_status: "pending" | "raised" | "paid"; offered_ctc?: number; billing_pct?: number }) => fnUpdateBilling({ data: { token, ...v } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["ats-billing"] }); qc.invalidateQueries({ queryKey: ["ats-dash"] }); },
    onError: (e) => handleApiError(e, "Could not update billing"),
  });
  const data = list.data ?? [];
  if (!data.length) return <Empty>Billing records appear automatically when a candidate reaches Offered.</Empty>;
  const sum = (f: (b: (typeof data)[number]) => boolean) => data.filter(f).reduce((s, b) => s + Number(b.amount), 0);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Total billed", sum(() => true)], ["Paid", sum((b) => b.invoice_status === "paid")], ["Expected", sum((b) => b.invoice_status !== "paid")]].map(([l, v]) => (
          <div key={l as string} className="panel p-5"><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{l}</p><p className="mt-2 font-display text-2xl font-bold text-foreground">{money(v as number)}</p></div>
        ))}
      </div>
      <div className="panel overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-muted-foreground"><tr className="border-b border-border">{["Candidate", "Client", "Offered CTC", "Billing %", "Amount", "Invoice", "Paid on"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {data.map((b) => (
              <tr key={b.id} className="border-b border-border/50">
                <td className="p-3"><Link to={`/hire/ats/candidates/${b.candidate_id}`} className="text-foreground hover:text-primary">{b.candidate?.full_name}</Link></td>
                <td className="p-3 text-muted-foreground">{b.client?.name ?? "—"}</td>
                <td className="p-3"><input type="number" defaultValue={Number(b.offered_ctc)} className="w-28 rounded border border-border bg-background px-2 py-1" onBlur={(e) => Number(e.target.value) !== Number(b.offered_ctc) && upd.mutate({ id: b.id, invoice_status: b.invoice_status as "pending", offered_ctc: Number(e.target.value) })} /></td>
                <td className="p-3"><input type="number" step="0.01" defaultValue={Number(b.billing_pct)} className="w-20 rounded border border-border bg-background px-2 py-1" onBlur={(e) => Number(e.target.value) !== Number(b.billing_pct) && upd.mutate({ id: b.id, invoice_status: b.invoice_status as "pending", billing_pct: Number(e.target.value) })} /></td>
                <td className="p-3 font-semibold text-primary">{money(Number(b.amount))}</td>
                <td className="p-3">
                  <select className="rounded border border-border bg-background px-2 py-1" value={b.invoice_status} onChange={(e) => upd.mutate({ id: b.id, invoice_status: e.target.value as "paid" })}>
                    <option value="pending">Pending</option><option value="raised">Raised</option><option value="paid">Paid</option>
                  </select>
                </td>
                <td className="p-3 text-muted-foreground">{b.paid_at ? new Date(b.paid_at).toLocaleDateString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
