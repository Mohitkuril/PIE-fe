import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Plus, RefreshCw, Sparkles } from "lucide-react";
import { JobBoardPanel } from "@/components/job-board-panel";
import { OverviewPanel } from "@/components/overview-panel";
import { ShareLink } from "@/components/share-link";
import { VoiceDiagnostics } from "@/components/voice-diagnostics";
import { AssessmentSettings } from "@/components/assessment-settings";
import { ProctoringPanel } from "@/components/proctoring-panel";
import { AppShell } from "@pie/hire/components/ui-kit";
import { StepChecklist } from "@/components/step-guide";
import { ReportsPanel, type ReportFilter } from "@/components/reports-panel";
import { clearSession, readSession } from "@pie/hire/utils/session-client";
import { handleApiError, isAuthError } from "@pie/hire/utils/api-error";
import {
  fnCreateInterview,
  fnListInterviews,
  fnListJobs,
  fnListReports,
  fnRegenerateQuestionSet,
  fnSetInterviewOpen,
  fnSaveProctorPolicy,
  fnUpdateInterviewPlan,
} from "@pie/api-client";
import { useNavigate } from "react-router-dom";
import { Badge, BlockSkeleton, Button, EmptyState, ErrorState, Field, SEGMENT_LIST, segmentClass } from "@pie/ui";

type Tab = "overview" | "jobs" | "interviews" | "reports" | "proctoring";
const TABS: Array<{ id: Tab; label: string }> = [
  { id: "overview", label: "Summary" },
  { id: "jobs", label: "Add job" },
  { id: "interviews", label: "Send interview" },
  { id: "reports", label: "See results" },
  { id: "proctoring", label: "Proctoring" },
];

function RecruiterDashboard() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [token, setToken] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [reportFilter, setReportFilter] = useState<ReportFilter>("all");
  const [creating, setCreating] = useState(false);
  const [jobId, setJobId] = useState("");
  const [form, setForm] = useState({
    title: "",
    role_type: "coding" as "coding" | "non_tech" | "hybrid",
    modes: ["video"] as string[],
    skills: "",
    difficulty: "mid" as "junior" | "mid" | "senior",
  });

  useEffect(() => {
    const s = readSession();
    if (!s) navigate("/");
    else if (s.user.role === "super_admin") navigate("/hire/admin");
    else setToken(s.token);
  }, [navigate]);

  const interviews = useQuery({
    queryKey: ["interviews", token],
    refetchInterval: 15000,
    enabled: !!token,
    queryFn: () => fnListInterviews({ data: { token } }),
  });
  const reports = useQuery({
    queryKey: ["reports", token],
    refetchInterval: 15000,
    enabled: !!token,
    queryFn: () => fnListReports({ data: { token } }),
  });
  const jobs = useQuery({
    queryKey: ["jobs", token],
    enabled: !!token,
    queryFn: () => fnListJobs({ data: { token } }),
  });

  const queryError = interviews.error ?? reports.error ?? jobs.error;
  useEffect(() => {
    if (queryError && isAuthError(queryError)) {
      clearSession();
      toast.error("Your session expired. Sign in again to continue.");
      navigate("/");
    }
  }, [queryError, navigate]);

  const create = useMutation({
    mutationFn: () =>
      fnCreateInterview({
        data: {
          token,
          ...form,
          modes: form.modes as ("text" | "audio" | "video")[],
          ...(jobId ? { jobId } : {}),
        },
      }),
    onSuccess: () => {
      toast.success("AI interview created — link generated");
      setCreating(false);
      setForm({ ...form, title: "", skills: "" });
      setJobId("");
      qc.invalidateQueries({ queryKey: ["interviews"] });
    },
    onError: (err) => handleApiError(err, "Couldn't create the interview"),
  });

  function pickJob(id: string) {
    setJobId(id);
    const job = (jobs.data ?? []).find((j) => j.id === id);
    if (!job) return;
    setForm((f) => ({
      ...f,
      title: `${job.title} — AI First Round`.slice(0, 120),
      skills: (job.skills ?? "").slice(0, 300),
      role_type: (job.suggested_role_type as typeof f.role_type) ?? f.role_type,
      difficulty: (job.suggested_difficulty as typeof f.difficulty) ?? f.difficulty,
    }));
  }

  const toggle = useMutation({
    mutationFn: (v: { id: string; open: boolean }) => fnSetInterviewOpen({ data: { token, ...v } }),
    onSuccess: (_data, v) => {
      toast.success(v.open ? "Interview link reopened" : "Interview link closed");
      void qc.invalidateQueries({ queryKey: ["interviews"] });
    },
    onError: (err) => handleApiError(err, "Couldn't update the interview link"),
  });
  const updatePlan = useMutation({
    mutationFn: (v: {id:string;question_count:number;duration_min:number}) => fnUpdateInterviewPlan({data:{token,...v}}),
    onSuccess: () => {toast.success("Assessment duration saved");void qc.invalidateQueries({queryKey:["interviews"]});},
    onError: (err) => handleApiError(err,"Couldn't save the assessment duration"),
  });

  const regenerate = useMutation({
    mutationFn: (id: string) => fnRegenerateQuestionSet({ data: { token, id } }),
    onSuccess: () =>
      toast.success(
        "New unique question set armed — the next candidate gets a fresh test from the same JD",
      ),
    onError: (err) => handleApiError(err, "Couldn't regenerate the question set"),
  });

  const savePolicy = useMutation({
    mutationFn: (v: { id: string; preset: "lenient" | "balanced" | "strict" }) =>
      fnSaveProctorPolicy({ data: { token, ...v } }),
    onSuccess: () => {
      toast.success("Breach sensitivity updated for this interview");
      void qc.invalidateQueries({ queryKey: ["interviews"] });
    },
    onError: (err) => handleApiError(err, "Couldn't update the sensitivity"),
  });

  function onTabKeyDown(e: React.KeyboardEvent) {
    const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!move) return;
    e.preventDefault();
    const next = TABS[(TABS.findIndex((t) => t.id === tab) + move + TABS.length) % TABS.length]!;
    setTab(next.id);
    document.getElementById(`hire-tab-${next.id}`)?.focus();
  }

  const rows = reports.data ?? [];
  const interviewList = interviews.data ?? [];
  const jobList = jobs.data ?? [];
  const titleTooShort = form.title.trim().length < 2;
  const canCreate = !create.isPending && !titleTooShort && form.modes.length > 0;
  const loading = !token || interviews.isLoading || reports.isLoading || jobs.isLoading;
  const loadError = queryError && !isAuthError(queryError) ? queryError : null;
  const retryAll = () => {
    void interviews.refetch();
    void reports.refetch();
    void jobs.refetch();
  };
  const avg = (k: "technical_score" | "confidence_index" | "authenticity_score") =>
    rows.length ? Math.round(rows.reduce((s, r) => s + Number(r[k]), 0) / rows.length) : 0;
  const strongHires = rows.filter((r) => r.recommendation === "Strong Hire").length;
  const needsReview = rows.filter((r) => Number(r.authenticity_score) < 70).length;
  const openLinks = interviewList.filter((x) => x.is_open).length;
  const started = interviewList.reduce((s, i) => s + Number(i.attempts_total ?? 0), 0);
  const completed = interviewList.reduce((s, i) => s + Number(i.attempts_completed ?? 0), 0);
  const completionRate = started ? Math.round((completed / started) * 100) : 0;
  const headline = needsReview
    ? `${needsReview} ${needsReview === 1 ? "candidate needs" : "candidates need"} a closer look`
    : rows.length
      ? `${strongHires} strong ${strongHires === 1 ? "hire" : "hires"} from ${rows.length} ${rows.length === 1 ? "report" : "reports"}`
      : interviewList.length
        ? "Waiting for the first candidate to finish"
        : "Send your first AI interview";
  const openReports = (filter: ReportFilter) => {
    setReportFilter(filter);
    setTab("reports");
  };
  const pulse: Array<{ label: string; value: number; hint: string; onClick: () => void }> = [
    { label: "AI interviews", value: interviewList.length, hint: `${openLinks} with an open link`, onClick: () => setTab("interviews") },
    { label: "Candidate reports", value: rows.length, hint: `${completionRate}% of started finished`, onClick: () => openReports("all") },
    { label: "Strong hires", value: strongHires, hint: `Avg technical ${avg("technical_score")}`, onClick: () => openReports("strong") },
    { label: "Needs review", value: needsReview, hint: `Avg authenticity ${avg("authenticity_score")}`, onClick: () => openReports("flagged") },
  ];

  return (
    <AppShell
      subtitle="Recruiter Console"
      tabs={
        <div className={SEGMENT_LIST} role="tablist" aria-label="AI interview views" onKeyDown={onTabKeyDown}>
          {TABS.map((t) => (
            <button
              type="button"
              key={t.id}
              role="tab"
              id={`hire-tab-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={segmentClass(tab === t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      }
    >
      {tab === "overview" && loadError && (
        <ErrorState className="panel" title="Couldn't load your dashboard" error={loadError} onRetry={retryAll} />
      )}
      {tab === "overview" && !loadError && loading && <BlockSkeleton />}

      {tab === "overview" && !loadError && !loading && (
        <section aria-labelledby="pulse-heading" className="overflow-hidden rounded-card bg-ink text-ink-foreground shadow-card">
          <div className="flex flex-wrap items-end justify-between gap-4 px-6 pt-6 sm:px-8">
            <div className="min-w-0">
              <p className="label-mono text-ink-muted">Hiring pulse · live</p>
              <h2 id="pulse-heading" className="mt-2 font-display text-2xl font-semibold leading-tight sm:text-[28px]">{headline}</h2>
            </div>
            <Button write onClick={() => { setTab("interviews"); setCreating(true); }}>
              <Plus aria-hidden="true" /> New AI interview
            </Button>
          </div>
          <div className="mt-6 grid grid-cols-2 border-t border-white/10 lg:grid-cols-4">
            {pulse.map((m, index) => (
              <button
                key={m.label}
                type="button"
                onClick={m.onClick}
                className={`group cursor-pointer border-white/10 px-6 py-5 text-left transition-colors duration-150 hover:bg-white/5 focus-visible:bg-white/5 sm:px-8 ${index % 2 ? "border-l" : ""} ${index > 1 ? "border-t lg:border-t-0" : ""} ${index === 2 ? "lg:border-l" : ""}`}
              >
                <span className="label-mono flex items-center justify-between gap-2 text-ink-muted">
                  {m.label}
                  <ArrowRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                </span>
                <span className="mt-2 block font-display text-4xl font-semibold leading-none tabular-nums">{m.value}</span>
                <span className="mt-2 block font-mono text-xs text-ink-muted">{m.hint}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {tab === "overview" && !loadError && !loading && (
        <StepChecklist items={[
          { label: "Add a job", done: jobList.length > 0, status: jobList.length ? `${jobList.length} ${jobList.length === 1 ? "job" : "jobs"} added` : "No job yet. Add one", onClick: () => setTab("jobs") },
          { label: "Create & send an interview", done: openLinks > 0, status: interviewList.length ? `${openLinks} of ${interviewList.length} interview ${interviewList.length === 1 ? "link" : "links"} open` : "No interview created yet", onClick: () => setTab("interviews") },
          { label: "Read a result", done: rows.length > 0, status: rows.length ? `${rows.length} ${rows.length === 1 ? "report" : "reports"} ready` : "Waiting for a candidate to finish", onClick: () => setTab("reports") },
        ]} />
      )}

      {tab === "overview" && !loadError && !loading && (
        <OverviewPanel
          reports={rows as unknown as Array<Record<string, unknown>>}
          interviews={(interviews.data ?? []) as unknown as Array<Record<string, unknown>>}
          onOpenTab={(t) => setTab(t)}
        />
      )}

      {tab === "jobs" && (
        <JobBoardPanel token={token} onOpenInterviews={() => setTab("interviews")} />
      )}

      {tab === "interviews" && (
        <section className="space-y-4" aria-labelledby="interviews-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="interviews-heading" className="font-display text-xl font-semibold tracking-tight">Candidate interviews</h2>
              {!interviews.isLoading && !interviews.error && (
                <p className="text-sm text-muted-foreground" aria-live="polite">
                  {interviewList.length === 1 ? "1 interview" : `${interviewList.length} interviews`} · {interviewList.filter((x) => x.is_open).length} with an open link
                </p>
              )}
            </div>
            <Button write aria-expanded={creating} aria-controls="new-interview-form" onClick={() => setCreating((v) => !v)}>
              <Plus aria-hidden="true" /> New AI interview
            </Button>
          </div>

          {creating && (
            <form
              id="new-interview-form"
              aria-label="New AI interview"
              className="panel grid gap-4 p-6 md:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (canCreate) create.mutate();
              }}
            >
              <div className="md:col-span-2">
                <Field
                  id="new-interview-jd"
                  label="Use an uploaded job description (optional)"
                  hint={
                    jobId
                      ? "Questions will be generated strictly from this job description."
                      : jobList.length
                        ? "Pick a job description to fill in the setup and match every question to it."
                        : "No job descriptions yet. Add one in the Add job tab."
                  }
                >
                  <select value={jobId} onChange={(e) => pickJob(e.target.value)} className={inputCls}>
                    <option value="">No job description — set up manually</option>
                    {jobList.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title}
                        {j.company ? ` · ${j.company}` : ""} ({j.seniority})
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field id="new-interview-title" label="Assessment title" required hint={titleTooShort ? "Add a title of at least 2 characters to continue." : undefined}>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Senior Backend Engineer — Round 1"
                  autoComplete="off"
                  className={inputCls}
                />
              </Field>
              <Field id="new-interview-skills" label="Skills focus">
                <input
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder="Node.js, system design, SQL"
                  autoComplete="off"
                  className={inputCls}
                />
              </Field>
              <Field id="new-interview-role" label="Role type">
                <select
                  value={form.role_type}
                  onChange={(e) => setForm({ ...form, role_type: e.target.value as typeof form.role_type })}
                  className={inputCls}
                >
                  <option value="coding">Coding</option>
                  <option value="non_tech">Non-tech</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </Field>
              <Field id="new-interview-difficulty" label="Difficulty">
                <select
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value as typeof form.difficulty })}
                  className={inputCls}
                >
                  <option value="junior">Junior</option>
                  <option value="mid">Mid</option>
                  <option value="senior">Senior</option>
                </select>
              </Field>
              <p className="text-xs text-muted-foreground md:col-span-2">
                Candidates answer by video, audio and text with camera, microphone and screen share on. The number of questions and the time limit come from the job description, role type and seniority.
              </p>
              <div className="flex flex-wrap items-center justify-end gap-2 md:col-span-2">
                <Button type="button" variant="ghost" onClick={() => setCreating(false)}>Cancel</Button>
                <Button type="submit" write disabled={!canCreate} loading={create.isPending}>
                  {create.isPending ? "Generating link…" : "Create AI interview & generate link"}
                </Button>
              </div>
            </form>
          )}

          {interviews.isLoading ? (
            <BlockSkeleton count={2} className="sm:grid-cols-1 lg:grid-cols-1" />
          ) : interviews.error ? (
            <ErrorState className="panel" title="Couldn't load interviews" error={interviews.error} onRetry={() => void interviews.refetch()} />
          ) : !interviewList.length ? (
            !creating && (
              <EmptyState
                className="panel"
                icon={Sparkles}
                title="No AI interviews yet"
                description="Create one to get a link you can send to candidates."
                action={<Button write onClick={() => setCreating(true)}><Plus aria-hidden="true" /> New AI interview</Button>}
              />
            )
          ) : (
            <ul className="grid gap-4">
              {interviewList.map((i) => (
                <li key={i.id} className="panel p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-foreground">{i.title}</h3>
                        <Badge variant={i.is_open ? "success" : "muted"}>{i.is_open ? "Link open" : "Link closed"}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {i.role_type.replace("_", "-")} · {i.difficulty} · {i.modes.join(" / ")}
                      </p>
                      {i.skills && <p className="mt-1 text-xs text-muted-foreground">Focus: {i.skills}</p>}
                    </div>
                    <div className="space-y-2 text-right text-xs text-muted-foreground">
                      <p>
                        <span className="font-mono text-sm font-semibold tabular-nums text-foreground">{i.attempts_completed}</span> completed of{" "}
                        <span className="font-mono tabular-nums">{i.attempts_total}</span> started
                      </p>
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          size="sm"
                          compact
                          variant="outline"
                          write
                          disabled={toggle.isPending}
                          onClick={() => toggle.mutate({ id: i.id, open: !i.is_open })}
                        >
                          {i.is_open ? "Close link" : "Reopen link"}
                        </Button>
                        <Button
                          size="sm"
                          compact
                          variant="outline"
                          write
                          onClick={() => regenerate.mutate(i.id)}
                          loading={regenerate.isPending}
                          title="Every candidate already gets a unique set; this rotates the generation seed so future sets differ even more."
                        >
                          {!regenerate.isPending && <RefreshCw aria-hidden="true" />} Regenerate question set
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <label className="flex items-center gap-2">
                        Questions
                        <input
                          aria-label={`Questions for ${i.title}`}
                          type="number"
                          min={5}
                          max={10}
                          defaultValue={i.question_count}
                          className="h-9 w-16 rounded-md border border-border bg-background px-2 text-sm tabular-nums text-foreground"
                          onBlur={(e) => {
                            const n = Number(e.target.value);
                            if (n !== i.question_count && n >= 5 && n <= 10) updatePlan.mutate({ id: i.id, question_count: n, duration_min: i.duration_min });
                          }}
                        />
                      </label>
                      <label className="flex items-center gap-2">
                        Duration (minutes)
                        <input
                          key={`${i.id}-${i.duration_min}`}
                          aria-label={`Duration for ${i.title}`}
                          type="number"
                          min={10}
                          max={120}
                          defaultValue={i.duration_min}
                          className="h-9 w-20 rounded-md border border-border bg-background px-2 text-sm tabular-nums text-foreground"
                          onBlur={(e) => {
                            const value = Number(e.target.value);
                            if (value !== i.duration_min && value >= 10 && value <= 120) updatePlan.mutate({ id: i.id, question_count: i.question_count, duration_min: value });
                          }}
                        />
                      </label>
                      <span>5–10 questions, 10–120 minutes. Saves when you leave the field.</span>
                    </div>
                    <code className="block truncate rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-xs text-muted-foreground">
                      /a/{i.link_token}
                    </code>
                    <ShareLink linkToken={i.link_token} title={i.title} />
                  </div>
                  <details className="mt-4 border-t border-border pt-3">
                    <summary className="cursor-pointer text-sm font-medium text-muted-foreground">Interview settings and audio checks</summary>
                    <div className="mt-3 rounded-lg border border-border bg-secondary/20 p-3">
                      <AssessmentSettings token={token} id={i.id} initial={i.engine_settings} />
                      <p className="text-sm font-medium text-foreground">Focus and tab-switch sensitivity</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label={`Sensitivity for ${i.title}`}>
                        {(
                          [
                            ["lenient", "Lenient", "12s focus grace · human review"],
                            ["balanced", "Balanced", "5s focus grace · human review"],
                            ["strict", "Strict", "1.5s focus grace · human review"],
                          ] as const
                        ).map(([preset, label, hint]) => {
                          const current = ((i as { proctor_policy?: { preset?: string } }).proctor_policy?.preset ?? "balanced") === preset;
                          return (
                            <button
                              key={preset}
                              type="button"
                              title={hint}
                              aria-pressed={current}
                              disabled={savePolicy.isPending}
                              onClick={() => savePolicy.mutate({ id: i.id, preset })}
                              className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                                current
                                  ? "border-primary bg-primary/15 text-primary"
                                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                        <span className="text-xs text-muted-foreground">
                          How forgiving the proctor is when a candidate looks away or leaves the window.
                        </span>
                      </div>
                    </div>
                    <VoiceDiagnostics token={token} interviewId={i.id} />
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "proctoring" && <ProctoringPanel token={token} />}
      {tab === "reports" && (
        <ReportsPanel
          token={token}
          rows={rows as unknown as Array<Record<string, unknown>>}
          loading={!token || reports.isLoading}
          error={reports.error && !isAuthError(reports.error) ? reports.error : null}
          onRetry={() => void reports.refetch()}
          onSendInterview={() => setTab("interviews")}
          filter={reportFilter}
          onFilterChange={setReportFilter}
        />
      )}
    </AppShell>
  );
}

const inputCls =
  "w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-ring focus:ring-[3px] focus:ring-ring/15";

export default RecruiterDashboard;
