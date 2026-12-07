import type { ScreenResult } from '@pie/hire/utils/cv-screen';
import { hireLink } from "@pie/hire/utils/hire-link";
import { FullScreeningAnalysis } from '@pie/hire/components/screening-insights';
import { Link } from "react-router-dom";

export function ScoreReport({ score, label, screening, reports, candidateId }: {
  score: number | null | undefined;
  label: string | null | undefined;
  screening: Partial<ScreenResult> | null | undefined;
  reports: Array<{ id: string; technical_score: number | null }>;
  candidateId: string;
}) {
  return <section className="space-y-3 border-y border-border py-4">
    <h3 className="font-semibold">Screening &amp; assessment</h3>
    <div className="grid gap-4 sm:grid-cols-2">
      <div><p className="text-sm text-muted-foreground">Screening score (CV vs JD)</p><p className="text-lg font-semibold">{score ?? 'Pending'}{score != null && ' / 100'}</p><p className="text-sm">{label || 'Pending'}</p></div>
      <div><p className="text-sm text-muted-foreground">Assessment score</p>{reports.length ? reports.map(r => <div key={r.id} className="flex flex-wrap items-center gap-3"><span className="text-lg font-semibold">{r.technical_score ?? 'Pending'}{r.technical_score != null && ' / 100'}</span><Link to={hireLink(`/hire/reports/${r.id}`, {  candidate: candidateId  })} className="text-sm text-primary underline">Full assessment report</Link></div>) : <p>Pending</p>}</div>
    </div>
    {screening?.extraction ? <details><summary className="cursor-pointer text-sm text-primary">Screening report</summary><FullScreeningAnalysis s={screening} /></details> : <p className="text-sm text-muted-foreground">Screening report: Pending</p>}
  </section>;
}