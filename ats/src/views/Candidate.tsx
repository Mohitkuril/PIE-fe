import { candidateLink } from "@pie/hire/utils/public-url";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, CalendarPlus, FileText, Mail, Sparkles, Trash2 } from "lucide-react";
import { downloadResume } from "@/utils/resume-download";
import { ScoreReport } from "@/components/score-report";
import { CandidateScreeningAction } from "@/components/candidate-screening-action";
import type { ScreenResult } from "@pie/hire/utils/cv-screen";
import { downloadOfferLetter, type OfferDetails } from "@/utils/offer-letter";
import { AppShell } from "@pie/hire/components/ui-kit";
import { readSession } from "@pie/hire/utils/session-client";
import { handleApiError } from "@pie/hire/utils/api-error";
import { fnDeleteCandidate, fnGetCandidate, fnSaveOffer, fnListRoles, fnMoveStage, fnScheduleInterview, fnSendAiInterview, fnSetFollowUp } from "@pie/api-client";
import { fnGetMyOrganization, fnListInterviews } from "@pie/api-client";
import { workspaceCapabilities } from "@pie/hire/utils/ats-workspace";
import { fnC2hConvert } from "@pie/api-client";
import { STAGES, STAGE_LABEL, type Stage } from "@pie/hire/utils/ats-shared";
import { btnGhost, btnPrimary, ErrorPanel, Field, inputCls, LoadingPanel, Modal, StageBadge } from "@pie/hire/components/ats-ui";
import { money } from "@pie/hire/utils/ats-shared";
import { EmailComposer } from "@/components/email-composer";
import { ApplicationPanel } from '@/components/application-panel';
import { fnApplications } from '@pie/api-client';
import { Link, useNavigate, useParams } from "react-router-dom";
import { PieScoreBadge } from "@/components/pie-crossflow";
import { useCanUsePie } from "@/components/use-pie-access";
import type { HirePieScreening } from "@pie/api-client";
import { ConfirmModal, PromptModal } from "@pie/ui";



function CandidatePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [token, setToken] = useState("");
  const [modal, setModal] = useState<"" | "email" | "schedule" | "ai" | "offer">("");
  useEffect(() => {
    const s = readSession();
    if (!s) navigate("/");
    else setToken(s.token);
  }, [navigate]);
  const q = useQuery({ queryKey: ["ats-cand", token, id], enabled: !!token, queryFn: () => fnGetCandidate({ data: { token, id } }) });
  const roles = useQuery({ queryKey: ["ats-roles", token], enabled: !!token, queryFn: () => fnListRoles({ data: { token } }) });
  const organization = useQuery({ queryKey: ["ats-organization", token], enabled: !!token, queryFn: () => fnGetMyOrganization({ data: { token } }) });
  const capabilities = workspaceCapabilities(organization.data?.business_model);
  const applications=useQuery({queryKey:['candidate-applications',token,id],enabled:!!token,queryFn:()=>fnApplications({data:{token,id}})});
  const hasApplications=applications.isPending||!!applications.data?.length;
  const refresh = () => qc.invalidateQueries({ queryKey: ["ats-cand"] });
  const move = useMutation({
    mutationFn: (v: { stage: Stage; offered_ctc?: number; reason?: string }) => fnMoveStage({ data: { token, id, ...v } }),
    onSuccess: () => { toast.success("Stage updated"); refresh(); },
    onError: (e) => handleApiError(e, "Could not move"),
  });
  const follow = useMutation({ mutationFn: (at: string | null) => fnSetFollowUp({ data: { token, id, at } }), onSuccess: refresh });
  const del = useMutation({ mutationFn: () => fnDeleteCandidate({ data: { token, id } }), onSuccess: () => { toast.success("Candidate deleted"); navigate("/hire/ats"); }, onError: (e: Error) => toast.error(e.message || "Couldn't delete the candidate") });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const { canPie, prefix: piePrefix } = useCanUsePie();

  const back = { label: "Back to candidates", to: "/hire/ats?view=candidates" };
  if (q.isError) return <AppShell subtitle="ATS" title="Candidate profile" back={back}><ErrorPanel title="Couldn't load this candidate" error={q.error} onRetry={() => void q.refetch()} /></AppShell>;
  if (!token || !q.data) return <AppShell subtitle="ATS" title="Candidate profile" back={back}><LoadingPanel /></AppShell>;
  const { candidate: c, activities, scheduled, reports, billing, role, emails } = q.data;
  const offer = ((c as { offer?: unknown }).offer ?? {}) as Partial<OfferDetails>;
  const client = (q.data as { client?: { name: string } | null }).client ?? null;
  const pieScreening = (q.data as { pie_screening?: HirePieScreening | null }).pie_screening ?? null;

  function changeStage(s: Stage) {
    if (s === "offered") setModal("offer");
    else if (s === "rejected") setRejectOpen(true); else move.mutate({ stage: s });
  }

  return (
    <AppShell subtitle="ATS" title="Candidate profile" back={back}>
      <div className="panel mb-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex flex-wrap items-center gap-2 font-display text-2xl font-bold text-foreground">{c.full_name}<PieScoreBadge screening={pieScreening} /></h2>
            <p className="mt-1 text-sm text-muted-foreground">{c.email} · {c.phone} · {c.current_company || "—"} · {Number(c.experience_years)} yrs</p>
            <p className="mt-1 text-xs text-muted-foreground">Role: {role?.title ?? "—"} · Source: <span className="capitalize">{c.source}</span></p>
            {pieScreening && canPie && (
              <p className="mt-1 text-xs text-muted-foreground">
                PIE screening{pieScreening.job_title ? ` for ${pieScreening.job_title}` : ""}: {pieScreening.score ?? "—"}{pieScreening.recommendation ? ` · ${pieScreening.recommendation}` : ""} ·{" "}
                <Link className="text-primary hover:underline" to={`${piePrefix}/report/${pieScreening.analysis_id}${pieScreening.job_description_id ? `/${pieScreening.job_description_id}` : ""}`}>Open PIE report</Link>
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-1">{c.tags.map((t: string) => <span key={t} className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">{t}</span>)}</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={btnPrimary} onClick={() => setModal("ai")}><Sparkles className="size-3.5" /> Send AI interview</button>
            <button className={btnGhost} onClick={() => setModal("schedule")}><CalendarPlus className="size-3.5" /> Schedule</button>
            <button className={btnGhost} onClick={() => setModal("email")}><Mail className="size-3.5" /> Email</button>
            <button aria-label="Delete" className={btnGhost} onClick={() => setConfirmDelete(true)}><Trash2 className="size-3.5" /></button>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {!hasApplications&&STAGES.map((s) => (
            <button key={s} onClick={() => s !== c.stage && changeStage(s)} className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${c.stage === s ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/60"}`}>
              {STAGE_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ApplicationPanel token={token} candidateId={id} />
          {!hasApplications && <ScoreReport score={(c.screening as unknown as Partial<ScreenResult>)?.success_score} label={(c.screening as unknown as Partial<ScreenResult>)?.label} screening={c.screening as unknown as Partial<ScreenResult>} reports={reports} candidateId={id} />}
          {!(c.screening as unknown as Partial<ScreenResult>)?.extraction && !applications.data?.some(a => (a.ats_resume_bank?.screening as unknown as Partial<ScreenResult>)?.extraction) && <CandidateScreeningAction token={token} candidate={c} roles={roles.data ?? []} />}
          <section className="panel p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Activity timeline</h3>
            <ol className="space-y-3 border-l border-border pl-4">
              {activities.map((a) => (
                <li key={a.id} className="relative text-xs">
                  <span className="absolute -left-[21px] top-1 size-2 rounded-full bg-primary" />
                  <p className="text-foreground">{a.summary}</p>
                  <p className="text-muted-foreground">{new Date(a.created_at).toLocaleString()} · {a.actor_email}</p>
                </li>
              ))}
            </ol>
          </section>
          {(c.stage === "offered" || c.stage === "hired") && (
            <section className="panel flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">C2H deployment</h3>
                <p className="text-xs text-muted-foreground">Hand this candidate over to C2H operations — details, offer salary and joining date carry over.</p>
              </div>
              <button className={btnPrimary} onClick={() => fnC2hConvert({ data: { token, candidate_id: c.id } }).then((r) => { toast.success(r.existing ? "Already a C2H worker" : "Converted to C2H worker"); navigate("/hire/c2h"); }).catch((e) => toast.error(e instanceof Error ? e.message : "Failed"))}>Legacy candidate handover</button>
            </section>
          )}
          {c.resume_text && (
            <section className="panel p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Résumé · {c.resume_name}</h3>
                <button className="rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary" onClick={() => downloadResume(c.full_name, c.resume_name, c.resume_text)}>Download CV</button>
              </div>
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">{c.resume_text}</pre>
            </section>
          )}
        </div>
        <div className="space-y-6">
          <section className="panel p-5">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary"><Bell className="size-3.5" /> Follow-up</h3>
            <input type="datetime-local" className={inputCls} defaultValue={c.follow_up_at ? new Date(c.follow_up_at).toISOString().slice(0, 16) : ""}
              onChange={(e) => follow.mutate(e.target.value ? new Date(e.target.value).toISOString() : null)} />
          </section>
          <section className="panel p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Interview rounds</h3>
            <div className="mb-3 space-y-1">
              {q.data.rounds.map((r, i) => {
                const last = scheduled.find((s) => s.round_index === i);
                const done = i < (c.current_round ?? 0) || (c.stage === "offered" || c.stage === "hired");
                return (
                  <div key={i} className="flex items-center justify-between rounded border border-border/70 px-2 py-1 text-xs">
                    <span className={done ? "font-semibold text-primary" : "text-foreground"}>{done ? "✓ " : ""}{r.name}</span>
                    <span className="text-muted-foreground">{last ? (last.outcome ? last.outcome.replace("_", " ") : `${last.status} ${new Date(last.scheduled_at).toLocaleDateString()}`) : "pending"}</span>
                  </div>
                );
              })}
            </div>
            {scheduled.map((s) => (
              <div key={s.id} className="mb-2 text-xs"><p className="text-foreground">{s.round_name ? `${s.round_name} · ` : ""}{new Date(s.scheduled_at).toLocaleString()} · {s.status}</p>{s.feedback && <p className="text-muted-foreground">“{s.feedback}”</p>}<p className="text-muted-foreground">{s.interviewer_name} {s.meeting_link && <a className="text-primary underline" href={s.meeting_link} target="_blank" rel="noreferrer">link</a>}</p></div>
            ))}
            {!scheduled.length && <p className="text-xs text-muted-foreground">None scheduled.</p>}
          </section>
          <section className="panel p-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Emails sent</h3>
            {emails.map((m) => <p key={m.id} className="mb-1 text-xs text-muted-foreground"><span className="text-foreground">{m.subject}</span> · {new Date(m.created_at).toLocaleDateString()}</p>)}
            {!emails.length && <p className="text-xs text-muted-foreground">None yet.</p>}
          </section>
          {billing && capabilities.commercials && (
            <section className="panel p-5 text-xs">
              <h3 className="mb-3 font-semibold uppercase tracking-[0.18em] text-primary">Billing</h3>
              <p>Offered CTC: {money(Number(billing.offered_ctc))}</p><p>Billing: {Number(billing.billing_pct)}% → <b className="text-primary">{money(Number(billing.amount))}</b></p><p>Invoice: {billing.invoice_status}</p>
            </section>
          )}
          {(c.stage === "offered" || c.stage === "hired" || Object.keys(offer).length > 0) && (
            <section className="panel p-5 text-xs">
              <h3 className="mb-3 flex items-center gap-2 font-semibold uppercase tracking-[0.18em] text-primary"><FileText className="size-3.5" /> Offer</h3>
              {offer.designation || offer.offered_ctc ? (
                <div className="space-y-1">
                  <p>Designation: <b>{offer.designation || "—"}</b></p>
                  <p>Annual CTC: <b>{money(Number(offer.offered_ctc || 0))}</b></p>
                  <p>Joining: {offer.joining_date || "—"} · DOB: {offer.dob || "—"}</p>
                  <p>Location: {offer.location || "—"} · Reports to: {offer.reporting_to || "—"}</p>
                </div>
              ) : <p className="text-muted-foreground">No offer details yet.</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button className={btnGhost} onClick={() => setModal("offer")}>{offer.designation ? "Edit offer" : "Add offer details"}</button>
                {offer.designation && <button className={btnPrimary} onClick={() => downloadOfferLetter({ name: c.full_name, email: c.email, company: client?.name ?? "", role: role?.title ?? "", designation: "", offered_ctc: 0, joining_date: "", dob: "", location: "", reporting_to: "", notes: "", ...offer } as OfferDetails)}><FileText className="size-3.5" /> Offer letter</button>}
              </div>
            </section>
          )}
          <div className="text-xs"><StageBadge stage={c.stage} /></div>
        </div>
      </div>

      {modal === "email" && <EmailComposer token={token} candidateIds={[c.id]} roles={roles.data ?? []} defaultRoleId={c.role_id ?? ""} onClose={() => { setModal(""); refresh(); }} />}
      {modal === "schedule" && <ScheduleModal token={token} c={c} onClose={() => { setModal(""); refresh(); }} />}
      {modal === "offer" && <OfferModal token={token} id={c.id} initial={{ designation: offer.designation ?? role?.title ?? "", offered_ctc: Number(offer.offered_ctc ?? c.offered_ctc ?? 0), joining_date: offer.joining_date ?? "", dob: offer.dob ?? (c as { dob?: string | null }).dob ?? "", location: offer.location ?? "", reporting_to: offer.reporting_to ?? "", notes: offer.notes ?? "" }} onClose={() => { setModal(""); refresh(); }} />}
      {modal === "ai" && <AiModal token={token} candidateId={c.id} onClose={() => { setModal(""); refresh(); }} />}
      <PromptModal
        isOpen={rejectOpen}
        onClose={() => setRejectOpen(false)}
        onConfirm={(v) => move.mutate({ stage: "rejected", reason: v.reason.trim() }, { onSettled: () => setRejectOpen(false) })}
        isLoading={move.isPending}
        title="Reject this candidate?"
        confirmText="Reject candidate"
        isDestructive
        fields={[{ name: "reason", label: "Why is this candidate rejected?", required: true, type: "textarea" }]}
      />
      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => del.mutate(undefined, { onSettled: () => setConfirmDelete(false) })}
        isLoading={del.isPending}
        title="Delete this candidate?"
        description="Their profile, applications and notes are removed. This can't be undone."
        confirmText="Delete candidate"
      />
    </AppShell>
  );
}

function ScheduleModal({ token, c, onClose }: { token: string; c: { id: string; full_name: string; email: string }; onClose: () => void }) {
  const [f, setF] = useState({ scheduled_at: "", interviewer_name: "", interviewer_email: "", meeting_link: "", notes: "" });
  const m = useMutation({
    mutationFn: () => fnScheduleInterview({ data: { token, candidate_id: c.id, ...f, scheduled_at: new Date(f.scheduled_at).toISOString() } }),
    onSuccess: () => {
      const when = new Date(f.scheduled_at).toLocaleString();
      const to = [c.email, f.interviewer_email].filter(Boolean).join(",");
      if (to) window.open(`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(`Interview: ${c.full_name} — ${when}`)}&body=${encodeURIComponent(`Interview scheduled for ${when}.\nInterviewer: ${f.interviewer_name}\nJoin: ${f.meeting_link}\n\n${f.notes}`)}`, "_blank");
      toast.success("Interview scheduled — invite opening in your mail app");
      onClose();
    },
    onError: (e) => handleApiError(e, "Could not schedule"),
  });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title={`Schedule interview · ${c.full_name}`} onClose={onClose}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date & time" className="sm:col-span-2"><input type="datetime-local" className={inputCls} value={f.scheduled_at} onChange={set("scheduled_at")} /></Field>
        <Field label="Interviewer"><input className={inputCls} value={f.interviewer_name} onChange={set("interviewer_name")} /></Field>
        <Field label="Interviewer email"><input className={inputCls} value={f.interviewer_email} onChange={set("interviewer_email")} /></Field>
        <Field label="Meeting link (Teams / Meet / Zoom)" className="sm:col-span-2"><input className={inputCls} value={f.meeting_link} onChange={set("meeting_link")} /></Field>
        <Field label="Notes" className="sm:col-span-2"><textarea rows={3} className={inputCls} value={f.notes} onChange={set("notes")} /></Field>
        <button className={`${btnPrimary} justify-self-end sm:col-span-2`} disabled={!f.scheduled_at || m.isPending} onClick={() => m.mutate()}>Schedule & send invite</button>
      </div>
    </Modal>
  );
}

function AiModal({ token, candidateId, onClose }: { token: string; candidateId: string; onClose: () => void }) {
  const list = useQuery({ queryKey: ["interviews", token], queryFn: () => fnListInterviews({ data: { token } }) });
  const [iv, setIv] = useState("");
  const m = useMutation({
    mutationFn: () => fnSendAiInterview({ data: { token, candidate_id: candidateId, interview_id: iv } }),
    onSuccess: async (r) => {
      const link = candidateLink(r.link_token);
      await navigator.clipboard?.writeText(link).catch(() => null);
      if (r.email) window.open(`mailto:${r.email}?subject=${encodeURIComponent(`AI interview: ${r.title}`)}&body=${encodeURIComponent(`Hi ${r.name.split(" ")[0]},\n\nPlease complete your AI first-round interview here:\n${link}\n\nUse this email address when you start.\n\nRegards`)}`, "_blank");
      toast.success("Link copied and email opening. The result will appear on this profile.");
      onClose();
    },
    onError: (e) => handleApiError(e, "Could not send"),
  });
  const open = (list.data ?? []).filter((i) => i.is_open);
  return (
    <Modal title="Send AI interview" onClose={onClose}>
      <div className="space-y-3">
        <Field label="AI interview">
          <select className={inputCls} value={iv} onChange={(e) => setIv(e.target.value)}>
            <option value="">Choose…</option>{open.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
          </select>
        </Field>
        {!open.length && <p className="text-xs text-muted-foreground">No open AI interviews. Create one in the AI console first.</p>}
        <button className={`${btnPrimary} w-full`} disabled={!iv || m.isPending} onClick={() => m.mutate()}>Send link</button>
      </div>
    </Modal>
  );
}

function OfferModal({ token, id, initial, onClose }: { token: string; id: string; initial: Omit<OfferDetails, "name" | "email" | "company" | "role">; onClose: () => void }) {
  const [f, setF] = useState(initial);
  const save = useMutation({
    mutationFn: () => fnSaveOffer({ data: { token, id, ...f } }),
    onSuccess: () => { toast.success("Offer saved — candidate moved to Offered"); onClose(); },
    onError: (e) => handleApiError(e, "Could not save offer"),
  });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: k === "offered_ctc" ? Number(e.target.value.replace(/[^\d.]/g, "")) || 0 : e.target.value });
  return (
    <Modal title="Offer details" onClose={onClose}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Designation" className="sm:col-span-2"><input className={inputCls} value={f.designation} onChange={set("designation")} /></Field>
        <Field label="Annual CTC (₹)"><input className={inputCls} inputMode="numeric" value={f.offered_ctc || ""} onChange={set("offered_ctc")} /></Field>
        <Field label="Date of birth"><input type="date" className={inputCls} value={f.dob} onChange={set("dob")} /></Field>
        <Field label="Joining date"><input type="date" className={inputCls} value={f.joining_date} onChange={set("joining_date")} /></Field>
        <Field label="Location"><input className={inputCls} value={f.location} onChange={set("location")} /></Field>
        <Field label="Reporting to" className="sm:col-span-2"><input className={inputCls} value={f.reporting_to} onChange={set("reporting_to")} /></Field>
        <Field label="Notes / other terms" className="sm:col-span-2"><textarea rows={3} className={inputCls} value={f.notes} onChange={set("notes")} /></Field>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button className={btnGhost} onClick={onClose}>Cancel</button>
        <button className={btnPrimary} disabled={save.isPending || !f.offered_ctc} onClick={() => save.mutate()}>{save.isPending ? "Saving…" : "Save offer"}</button>
      </div>
    </Modal>
  );
}

export default CandidatePage;
