import { ArrowRight, FileCheck2, FileText, Link2 } from "lucide-react";
import { Chip, VisualFrame } from "./shared";

const STAGES = ["Job description", "AI designs the round", "Candidate link", "Report"];

/** Hire: from a job description to the candidate's report, then into the recruitment pipeline. */
export function PipelineVisual() {
  return (
    <VisualFrame>
      <p className="label-mono text-muted-foreground">One link, from job description to decision</p>
      <ol className="mt-5 grid gap-3 sm:grid-cols-4 sm:gap-2">
        {STAGES.map((s, i) => (
          <li key={s} className="relative flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-3 sm:flex-col sm:items-start sm:gap-4 sm:px-3 sm:py-4">
            <span className="label-mono text-primary">{String(i + 1).padStart(2, "0")}</span>
            <span className="text-sm font-medium text-foreground">{s}</span>
            {i < STAGES.length - 1 && (
              <ArrowRight className="absolute -bottom-3.5 left-1/2 size-4 -translate-x-1/2 rotate-90 text-muted-foreground sm:-right-3 sm:bottom-auto sm:left-auto sm:top-1/2 sm:-translate-y-1/2 sm:translate-x-0 sm:rotate-0" />
            )}
          </li>
        ))}
      </ol>

      <div className="mt-7 rounded-lg border border-dashed border-border p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm font-semibold text-foreground"><Link2 className="size-4 text-primary" /> Recruitment pipeline (ATS)</span>
          <Chip icon={FileText}>Public apply link</Chip>
        </div>
        <div className="mt-4 flex items-stretch gap-2">
          {["Pipeline stages", "Offer or rejection"].map((s, i) => (
            <div key={s} className="flex flex-1 items-center gap-2">
              <span className="flex-1 rounded-md border border-border bg-background px-3 py-3 text-center text-xs text-foreground sm:text-sm">{s}</span>
              {i === 0 && <ArrowRight className="size-4 shrink-0 text-muted-foreground" />}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <FileCheck2 className="size-4 text-primary" /> Client access is read-only, with an email and a private access code.
        </div>
      </div>
    </VisualFrame>
  );
}
