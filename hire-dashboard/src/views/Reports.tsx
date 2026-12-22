import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Download, FileSearch, ShieldAlert } from "lucide-react";
import { BlockSkeleton, Button, EmptyState, ErrorState } from "@pie/ui";
import { AppShell, RecommendationBadge, ScoreBar } from "@pie/hire/components/ui-kit";
import { readSession } from "@pie/hire/utils/session-client";
import { fnGetReport } from "@pie/api-client";
import { fnReportCandidate } from "@pie/api-client";
import { downloadReportPdf } from "@/utils/report-pdf";
import { downloadEvidencePack } from "@/utils/evidence-pack";
import { ProctoringPanel } from "@/components/proctoring-panel";
import { type ForensicsEvent, type LookupCorrelation } from "@pie/hire/utils/forensics";
import { Link, useNavigate, useParams } from "react-router-dom";



function ReportPage() {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [tab, setTab] = useState<"overview" | "authenticity" | "correlation" | "cv" | "transcript" | "evidence">("overview");

  useEffect(() => {
    const s = readSession();
    if (!s) navigate("/");
    else setToken(s.token);
  }, [navigate]);

  const q = useQuery({
    queryKey: ["report", reportId, token],
    enabled: !!token,
    queryFn: () => fnGetReport({ data: { token, reportId } }),
  });

  const r = q.data?.report;
  const association = useQuery({ queryKey: ['report-candidate', token, reportId], enabled: !!token && !!r, queryFn: () => fnReportCandidate({ data: { token, report_id: reportId } }) });
  const candidateId = association.data;
  const details = (r?.details ?? {}) as {
    jd_coverage?: {percentage:number;rows:Array<{skill:string;status:string;score:number|null;questions_asked:number[]}>};
    strengths?: string[];
    concerns?: string[];
    mode_analysis?: Record<string, unknown>;
    proctor?: Record<string, number>;
    terminated?: boolean;
    termination_reason?: string | null;
    evidence?: Array<{ t: string; reason: string; image: string }>;
    forensics_timeline?: ForensicsEvent[];
    lookup_correlations?: LookupCorrelation[];
    evidence_quotes?: Array<{
      drives: string;
      quote: string;
      turn_idx: number;
      question: string;
      why: string;
    }>;
    cv_verdict?: string;
    cv_analysis?: {
      summary?: string;
      years_experience?: string;
      key_skills?: string[];
      companies?: string[];
      highlights?: string[];
      jd_match_score?: number;
      matched_requirements?: string[];
      gaps?: string[];
      probe_areas?: string[];
      red_flags?: string[];
    };
    integrity?: {
      integrity_score: number;
      cheating_detected: boolean;
      severity: string;
      violations: string[];
      verdict: string;
    };
  };
  useEffect(() => {
    if (r?.attempts?.candidate_name) document.title = `${r.attempts.candidate_name} · Report · PIE Hire`;
  }, [r?.attempts?.candidate_name]);
  const SECTION_KEYS = ["overview", "authenticity", "correlation", "cv", "transcript", "evidence"] as const;
  function onSectionKeyDown(e: React.KeyboardEvent) {
    const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!move) return;
    e.preventDefault();
    const next = SECTION_KEYS[(SECTION_KEYS.indexOf(tab) + move + SECTION_KEYS.length) % SECTION_KEYS.length]!;
    setTab(next);
    document.getElementById(`report-tab-${next}`)?.focus();
  }
  const turns = (q.data?.turns ?? []) as Array<{
    idx: number;
    kind: string;
    question: string;
    answer: string | null;
    response_ms: number | null;
    evaluation: unknown;
    signals?: unknown;
  }>;

  return (
    <AppShell subtitle="Candidate Intelligence" back={candidateId ? { label: "Back to candidate", to: `/hire/ats/candidates/${candidateId}` } : { label: "Back to AI interviews", to: "/hire/dashboard" }}>
      {(q.isLoading || !token) && !q.error && (
        <div role="status" aria-label="Loading report" className="space-y-4">
          <BlockSkeleton count={1} className="sm:grid-cols-1 lg:grid-cols-1" />
          <BlockSkeleton count={3} className="sm:grid-cols-3 lg:grid-cols-3" />
        </div>
      )}
      {q.error && (
        <ErrorState className="panel mt-4" title="Couldn't load this report" error={q.error} onRetry={() => void q.refetch()} />
      )}
      {!q.isLoading && !q.error && !!token && !r && (
        <EmptyState
          className="panel mt-4"
          icon={FileSearch}
          title="Report not found"
          description="It may have been removed, or you may not have access to it."
          action={<Button asChild variant="outline"><Link to="/hire/dashboard">Back to console</Link></Button>}
        />
      )}
      {r && (
        <>
          {details.jd_coverage && <section className="panel mt-5 p-(--panel-gutter)"><h2 className="text-lg font-semibold">Job description coverage · {details.jd_coverage.percentage}%</h2><div className="mt-3 grid gap-2 sm:grid-cols-2">{details.jd_coverage.rows.map((row)=><div key={row.skill} className="flex justify-between gap-3 text-sm"><span>{row.skill}</span><span className="text-muted-foreground">{row.status} {row.score === null ? "" : `· ${row.score}/100`}</span></div>)}</div></section>}
          {details.integrity?.cheating_detected && (
            <div role="region" aria-label="Integrity warning" className="panel mt-4 border-primary bg-primary/10 p-(--panel-gutter)">
              <p className="flex items-center gap-2 text-lg font-semibold text-primary">
                <ShieldAlert className="size-5 shrink-0" aria-hidden="true" /> Cheating detected: this candidate breached assessment integrity
              </p>
              <p className="mt-2 text-sm text-foreground">{details.integrity.verdict}</p>
              {details.terminated && (
                <p className="mt-2 text-xs text-foreground/80">
                  The assessment was force-terminated by the proctoring engine.
                  {details.termination_reason ? ` Reason: ${details.termination_reason}` : ""}
                </p>
              )}
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-foreground">
                {details.integrity.violations.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs uppercase tracking-wide text-primary">
                Integrity score {details.integrity.integrity_score}/100 · severity {details.integrity.severity}
              </p>
            </div>
          )}
          <div className="panel mt-4 flex flex-wrap items-center justify-between gap-4 p-(--panel-gutter)">
            <div>
              <p className="label-mono mb-2 text-primary">Candidate report</p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                {r.attempts?.candidate_name}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {r.attempts?.candidate_email} · {r.attempts?.candidate_phone} ·{" "}
                {r.attempts?.experience_years} yrs experience
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {r.interviews?.title} · {r.interviews?.role_type?.replace("_", "-")} ·{" "}
                {r.attempts?.mode} mode
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <RecommendationBadge value={r.recommendation} />
              <Button type="button" onClick={() => downloadReportPdf(r, turns)}>
                <Download aria-hidden="true" /> Download PDF
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  downloadEvidencePack({
                    candidate: r.attempts?.candidate_name ?? "candidate",
                    email: r.attempts?.candidate_email ?? "",
                    assessment: r.interviews?.title ?? "",
                    createdAt: r.created_at,
                    authenticityScore: r.authenticity_score,
                    integrity: details.integrity,
                    terminated: details.terminated,
                    terminationReason: details.termination_reason,
                    proctor: details.proctor ?? {},
                    timeline: details.forensics_timeline ?? [],
                    evidence: details.evidence ?? [],
                  })
                }
              >
                <ShieldAlert aria-hidden="true" /> Evidence pack
              </Button>
            </div>
          </div>

          <div className="mt-6 flex max-w-full flex-wrap gap-2" role="tablist" aria-label="Report sections" onKeyDown={onSectionKeyDown}>
            {(
              [
                ["overview", "Overview"],
                ["authenticity", "Authenticity signals"],
                ["correlation", `Lookup correlation (${(details.lookup_correlations ?? []).length})`],
                ["cv", "CV vs JD fit"],
                ["transcript", `Transcript (${turns.length})`],
                ["evidence", `Evidence (${(details.evidence ?? []).length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`report-tab-${key}`}
                aria-selected={tab === key}
                tabIndex={tab === key ? 0 : -1}
                onClick={() => setTab(key)}
                className={`min-h-10 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  tab === key
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "overview" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="panel space-y-4 p-(--panel-gutter) lg:col-span-2">
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                AI scoring matrix
              </h3>
              <ScoreBar label="Technical score" value={r.technical_score} />
              <ScoreBar label="Communication score" value={r.communication_score} />
              <ScoreBar label="Confidence index" value={r.confidence_index} />
              <ScoreBar label="Authenticity score" value={r.authenticity_score} />
              <ScoreBar label="Offer drop probability" value={r.offer_drop_probability} />
            </div>
            <div className="panel space-y-4 p-(--panel-gutter) text-sm">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Stability risk</p>
                <p className="mt-1 font-display text-lg font-bold capitalize text-foreground">
                  {r.stability_risk}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Cultural fit</p>
                <p className="mt-1 text-muted-foreground">{r.cultural_fit}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Authenticity signals
                </p>
                <ul className="mt-2 space-y-1 font-mono text-xs text-muted-foreground">
                  {Object.entries(details.proctor ?? {}).map(([k, v]) => (
                    <li key={k} className="flex justify-between">
                      <span>{k.replace(/([A-Z])/g, " $1").toLowerCase()}</span>
                      <span className="text-foreground">{String(v)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          )}

          {tab === "overview" && (
          <div className="panel mt-6 p-(--panel-gutter)">
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
              Behavioural summary
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{r.behavioral_summary}</p>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <List title="Strengths" items={details.strengths ?? []} tone="text-chart-4" />
              <List title="Concerns" items={details.concerns ?? []} tone="text-primary" />
            </div>
            {!!Object.keys(details.mode_analysis ?? {}).length && (
              <div className="mt-6">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {r.attempts?.mode} mode analysis
                </p>
                <div className="mt-2 grid gap-2 text-xs text-muted-foreground md:grid-cols-2">
                  {Object.entries(details.mode_analysis ?? {}).map(([k, v]) => (
                    <div key={k} className="rounded-lg border border-border bg-secondary/30 p-3">
                      <span className="capitalize text-foreground">{k.replace(/_/g, " ")}: </span>
                      {String(v)}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!!(details.evidence_quotes ?? []).length && (
              <div className="panel mt-6 p-(--panel-gutter)">
                <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                  Evidence behind the behavioural read
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  The exact lines the candidate said that drive the behavioural summary and confidence index.
                </p>
                <div className="mt-4 space-y-3">
                  {(details.evidence_quotes ?? []).map((e, i) => (
                    <div key={i} className="rounded-lg border border-border bg-secondary/30 p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-primary/50 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                          {e.drives === "confidence_index" ? "Confidence index" : "Behavioural summary"}
                        </span>
                        <span className="text-xs text-muted-foreground">Q{e.turn_idx} · {e.question}</span>
                      </div>
                      <blockquote className="mt-2 border-l-2 border-primary/60 pl-3 text-sm italic text-foreground">
                        “{e.quote}”
                      </blockquote>
                      {!!e.why && <p className="mt-2 text-xs text-muted-foreground">{e.why}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          )}

          {tab === "correlation" && <CorrelationPanel rows={details.lookup_correlations ?? []} />}

          {tab === "cv" && <CvPanel cv={details.cv_analysis ?? {}} verdict={details.cv_verdict ?? ""} />}

          {tab === "authenticity" && <ProctoringPanel token={token} attemptId={r.attempt_id} />}

          {tab === "evidence" && !!(details.evidence ?? []).length && (
            <div className="panel mt-6 p-(--panel-gutter)">
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                Proctoring photo evidence
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Camera stills captured automatically at each integrity event during the assessment.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(details.evidence ?? []).map((e, i) => (
                  <figure key={i} className="overflow-hidden rounded-xl border border-border bg-secondary/25">
                    <img
                      src={e.image}
                      alt={`Proctoring evidence ${i + 1}: ${e.reason}`}
                      className="h-40 w-full object-cover"
                      loading="lazy"
                    />
                    <figcaption className="p-3 text-xs text-muted-foreground">
                      <span className="text-primary">{e.reason}</span>
                      <br />
                      {new Date(e.t).toLocaleTimeString()}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
          {tab === "evidence" && !(details.evidence ?? []).length && (
            <EmptyState className="panel mt-6" icon={ShieldAlert} title="No photo evidence" description="No proctoring stills were captured for this attempt." />
          )}

          {tab === "transcript" && (
          <div className="panel mt-6 p-(--panel-gutter)">
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
              Full Q&amp;A transcript &amp; AI scoring
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Every question asked, the candidate's exact answer, and how PIE HIRE scored it.
            </p>
            <div className="mt-4 space-y-4">
              {turns.map((t) => {
                const ev = (t.evaluation ?? {}) as {
                  score?: number;
                  technical?: number;
                  communication?: number;
                  depth?: number;
                  ai_generated_likelihood?: number;
                  notes?: string;
                };
                const sig = (t.signals ?? {}) as { tests_passed?: number; tests_total?: number };
                return (
                  <div key={t.idx} className="rounded-xl border border-border bg-secondary/25 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      <span>
                        Q{t.idx} · {t.kind}
                      </span>
                      <span className="font-mono">
                        {Math.round((t.response_ms ?? 0) / 1000)}s answer time
                        {sig.tests_total ? ` · tests ${sig.tests_passed ?? 0}/${sig.tests_total}` : ""}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-foreground">{t.question}</p>
                    <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-border/60 bg-background/40 p-3 font-mono text-xs text-muted-foreground">
                      {t.answer || "(no answer)"}
                    </pre>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                      <TurnScore label="Overall" value={ev.score} />
                      <TurnScore label="Technical" value={ev.technical} />
                      <TurnScore label="Communication" value={ev.communication} />
                      <TurnScore label="Depth" value={ev.depth} />
                      <TurnScore label="AI-written risk" value={ev.ai_generated_likelihood} invert />
                    </div>
                    {ev.notes && (
                      <p className="mt-3 rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs text-foreground">
                        <span className="font-semibold text-primary">AI scoring rationale: </span>
                        {ev.notes}
                      </p>
                    )}
                  </div>
                );
              })}
              {!turns.length && (
                <p className="text-xs text-muted-foreground">No answered questions recorded for this attempt.</p>
              )}
            </div>
          </div>
          )}
        </>
      )}
    </AppShell>
  );
}

function CvPanel({
  cv,
  verdict,
}: {
  cv: {
    summary?: string;
    years_experience?: string;
    key_skills?: string[];
    companies?: string[];
    highlights?: string[];
    jd_match_score?: number;
    matched_requirements?: string[];
    gaps?: string[];
    probe_areas?: string[];
    red_flags?: string[];
  };
  verdict: string;
}) {
  const has = !!(cv.summary || (cv.key_skills ?? []).length);
  if (!has) {
    return (
      <p className="panel mt-6 p-6 text-xs text-muted-foreground">
        This candidate did not upload a CV, so no CV-vs-JD analysis is available.
      </p>
    );
  }
  return (
    <div className="panel mt-6 space-y-6 p-(--panel-gutter)">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
            CV vs job description fit
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Extracted from the CV the candidate uploaded before the interview.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">JD match</p>
          <p className="font-display text-3xl font-bold text-primary">{cv.jd_match_score ?? 0}%</p>
        </div>
      </div>
      <ScoreBar label="CV match against the JD" value={cv.jd_match_score ?? 0} />
      {cv.summary && <p className="text-sm leading-relaxed text-muted-foreground">{cv.summary}</p>}
      <div className="grid gap-3 text-xs sm:grid-cols-2">
        <Chip label="Experience on CV" value={cv.years_experience || "—"} />
        <Chip label="Companies" value={(cv.companies ?? []).join(", ") || "—"} />
      </div>
      {!!(cv.key_skills ?? []).length && (
        <div className="flex flex-wrap gap-2">
          {(cv.key_skills ?? []).map((s) => (
            <span
              key={s}
              className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-primary"
            >
              {s}
            </span>
          ))}
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <List title="Matched requirements" items={cv.matched_requirements ?? []} tone="text-chart-4" />
        <List title="Gaps vs the JD" items={cv.gaps ?? []} tone="text-primary" />
        <List title="CV highlights" items={cv.highlights ?? []} tone="text-chart-4" />
        <List title="Areas the AI probed" items={cv.probe_areas ?? []} tone="text-primary" />
      </div>
      {!!(cv.red_flags ?? []).length && (
        <List title="Red flags" items={cv.red_flags ?? []} tone="text-primary" />
      )}
      {verdict && (
        <p className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm text-foreground">
          <span className="font-semibold text-primary">CV vs interview verdict: </span>
          {verdict}
        </p>
      )}
    </div>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-secondary/25 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm text-foreground">{value}</p>
    </div>
  );
}

function List({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
      <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
        {items.length ? (
          items.map((i) => (
            <li key={i} className="flex gap-2">
              <span className={tone}>▸</span>
              {i}
            </li>
          ))
        ) : (
          <li className="text-xs">None recorded.</li>
        )}
      </ul>
    </div>
  );
}

function TurnScore({
  label,
  value,
  invert,
}: {
  label: string;
  value: number | undefined;
  invert?: boolean | undefined;
}) {
  const v = Number.isFinite(Number(value)) ? Number(value) : 0;
  const good = invert ? v <= 40 : v >= 60;
  return (
    <div className="rounded-lg border border-border bg-background/40 p-2.5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`mt-1 font-mono text-sm font-bold ${good ? "text-foreground" : "text-primary"}`}>{v}</p>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-border">
        <div
          className={`h-full ${good ? "bg-foreground/70" : "bg-primary"}`}
          style={{ width: `${Math.min(100, Math.max(0, v))}%` }}
        />
      </div>
    </div>
  );
}

const SEV_CLASS: Record<string, string> = {
  critical: "border-destructive/60 bg-destructive/10 text-destructive-text",
  high: "border-primary/60 bg-primary/10 text-primary",
  medium: "border-amber-500/50 bg-amber-500/10 text-amber-500",
  low: "border-border text-muted-foreground",
};

const clockOf = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/**
 * Explicit camera-event -> answer-segment correlation: what the camera saw, what the
 * candidate typed straight afterwards, and why it was treated as a strike.
 */
function CorrelationPanel({ rows }: { rows: LookupCorrelation[] }) {
  if (!rows.length)
    return (
      <div className="panel mt-6 p-(--panel-gutter)">
        <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
          Lookup → answer correlation
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          No phone or second-screen lookup was followed by a typing burst in this attempt. Nothing to
          correlate — the answers were authored on screen.
        </p>
      </div>
    );
  return (
    <div className="mt-6 space-y-4">
      <div className="panel p-(--panel-gutter)">
        <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
          Lookup → answer correlation ({rows.length})
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Each row links a camera-detected head-down / second-screen event to the exact text the
          candidate produced immediately afterwards, with typing physics and strike reasoning.
        </p>
      </div>
      {rows.map((row, i) => (
        <div key={i} className="panel space-y-3 p-(--panel-gutter)">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                SEV_CLASS[row.severity] ?? SEV_CLASS["low"]
              }`}
            >
              {row.severity}
            </span>
            <span className="font-mono text-xs text-foreground">
              camera {clockOf(row.lookup_at_s)} → typing {clockOf(row.segment_at_s)} (+{row.gap_s}s)
            </span>
            <span className="text-xs text-muted-foreground">
              {new Date(row.lookup_t).toLocaleString()}
            </span>
            {row.strike && (
              <span className="rounded-full border border-destructive/60 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive-text">
                Strike counted
              </span>
            )}
          </div>
          <p className="text-sm text-foreground">
            <span className="text-muted-foreground">Camera event:</span> {row.lookup_reason}
          </p>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {[
              ["Characters", String(row.chars)],
              ["Speed", `${row.wpm} wpm`],
              ["Rhythm CV", row.rhythm_cv.toFixed(2)],
              ["LLM likeness", `${row.llm_score}/100`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-border px-3 py-2">
                <p className="font-mono text-sm font-bold text-foreground">{value}</p>
                <p className="text-xs font-medium uppercase tracking-wide text-primary">{label}</p>
              </div>
            ))}
          </div>
          {!!row.llm_markers.length && (
            <p className="text-xs text-muted-foreground">
              Model-prose markers: {row.llm_markers.join(", ")}
            </p>
          )}
          {!!row.excerpt && (
            <blockquote className="rounded-lg border border-border bg-secondary/40 p-3 text-sm italic text-foreground">
              “{row.excerpt}”
            </blockquote>
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">{row.reasoning}</p>
        </div>
      ))}
    </div>
  );
}

export default ReportPage;
