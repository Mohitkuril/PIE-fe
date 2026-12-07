import type { ScreenResult } from "../utils/cv-screen";

const riskTone = (n: number) => (n >= 7 ? "text-primary" : n >= 4 ? "text-foreground" : "text-muted-foreground");

export function FullScreeningAnalysis({ s }: { s: Partial<ScreenResult> | null | undefined }) {
  const x = s?.extraction;
  if (!x) return null;
  return (
    <section className="panel space-y-5 p-5">
      <h3 className="text-sm font-semibold text-primary">AI CV analysis</h3>
      <p className="text-sm text-foreground">{x.summary}</p>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[["Overall match", s?.success_score], ["Required skills", s?.must_have_score], ["Extra skills", s?.additional_score], ["Fit for the job", s?.role_fit_score]].map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-xl font-semibold text-foreground">{value ?? "—"}<span className="text-xs text-muted-foreground"> / 100</span></dd></div>)}
      </dl>
      <ScreeningInsights s={s} />
      <div className="border-t border-border pt-4">
        <h4 className="mb-3 text-sm font-semibold">Skills and evidence from the CV</h4>
        <ul className="space-y-3 text-xs">{(x.must_have ?? []).map((skill) => <li key={skill.skill}><p className="font-semibold text-foreground">{skill.skill} <span className="font-normal capitalize text-muted-foreground">· {skill.proficiency}</span></p><p className="mt-1 text-muted-foreground">{skill.evidence || "No supporting evidence provided."}</p></li>)}{(x.additional ?? []).map((skill) => <li key={skill.skill} className="text-muted-foreground">{skill.skill} · {skill.status}</li>)}</ul>
      </div>
      <div className="grid gap-5 border-t border-border pt-4 sm:grid-cols-2">
        <div><h4 className="mb-2 text-sm font-semibold">Strengths</h4><ul className="list-inside list-disc space-y-1 text-xs text-muted-foreground">{(x.strengths ?? []).map((v) => <li key={v}>{v}</li>)}</ul></div>
        <div><h4 className="mb-2 text-sm font-semibold">Gaps to check</h4><ul className="list-inside list-disc space-y-1 text-xs text-muted-foreground">{(x.gaps ?? []).map((v) => <li key={v}>{v}</li>)}</ul></div>
        {x.market && <div className="space-y-2 text-xs"><h4 className="text-sm font-semibold">Hiring market</h4><p className="text-muted-foreground">Demand: {x.market.demand_trend} · Talent scarcity: {x.market.talent_scarcity}/10 · Hiring difficulty: {x.market.hiring_difficulty}/10 · Competition: {x.market.competition_level}/10</p><p className="text-muted-foreground">{x.market.insights}</p></div>}
        {x.authenticity && <div className="space-y-2 text-xs"><h4 className="text-sm font-semibold">CV reliability</h4><p className="text-muted-foreground">Time in each job: {x.authenticity.tenure_consistency}</p><p className="text-muted-foreground">Career growth: {x.authenticity.career_progression}</p><p className="text-muted-foreground">Employment gaps: {x.authenticity.gap_detection}</p><p className="text-muted-foreground">Analysis confidence: {s?.overall_confidence ?? "—"}%</p></div>}
      </div>
      {!!s?.gates?.length && <ul className="space-y-1 text-xs text-destructive-text">{s.gates.map((v) => <li key={v}>{v}</li>)}</ul>}
      {!!s?.penalties?.length && <ul className="space-y-1 text-xs text-muted-foreground">{s.penalties.map((v) => <li key={v.label}>{v.label}: {v.points} points</li>)}</ul>}
    </section>
  );
}

// Joining %, risk and the recruiter's CTC/notice context from a CV screening.
export function ScreeningInsights({ s, compact = false }: { s: Partial<ScreenResult> | null | undefined; compact?: boolean }) {
  const x = s?.extraction;
  if (!s || !x?.risk) return null;
  const i = s.inputs ?? {};
  const ctx: Array<[string, string | undefined]> = [
    ["Current CTC", i.current_ctc], ["Expected CTC", i.expected_ctc], ["Notice", i.notice_period],
    ["Offers in hand", i.offers_in_hand], ["Actively looking", i.actively_looking], ["Salary fit", i.salary_alignment],
  ];
  const shown = ctx.filter(([, v]) => v);
  const joining = x.risk.joining_probability;
  return (
    <div className={`rounded-lg border border-border ${compact ? "p-2" : "p-3"} text-xs`}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div><p className="text-muted-foreground">Joining chance</p><p className={`font-display text-lg font-bold ${joining < 50 ? "text-primary" : "text-foreground"}`}>{joining}%</p></div>
        <div><p className="text-muted-foreground">Offer-drop risk</p><p className={`font-display text-lg font-bold ${riskTone(x.risk.offer_drop_risk)}`}>{x.risk.offer_drop_risk}/10</p></div>
        <div><p className="text-muted-foreground">Counter-offer risk</p><p className={`font-display text-lg font-bold ${riskTone(x.risk.counter_offer_risk)}`}>{x.risk.counter_offer_risk}/10</p></div>
        <div><p className="text-muted-foreground">Retention</p><p className="font-display text-lg font-bold text-foreground">{s.retention_probability ?? "—"}%</p></div>
      </div>
      {shown.length > 0 ? (
        <p className="mt-2 text-muted-foreground">{shown.map(([k, v]) => <span key={k} className="mr-3"><span className="text-foreground">{k}:</span> {v}</span>)}</p>
      ) : !compact && <p className="mt-2 text-muted-foreground">No CTC / notice details were added — risk is estimated from the CV only.</p>}
      {!compact && i.notes && <p className="mt-1 text-muted-foreground">Notes: {i.notes}</p>}
    </div>
  );
}
