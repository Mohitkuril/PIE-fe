import { AlertTriangle, Bug, CheckCircle2, CircleSlash, Info } from "lucide-react";
import type { PhraseAnalysis } from "@/utils/jd-phrase";

const inputCls =
  "w-full rounded-lg border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/25";

const KIND_STYLE: Record<string, string> = {
  exact: "border-primary/60 text-primary",
  synonym: "border-border text-foreground",
  partial: "border-border/60 text-muted-foreground",
};

export function JdPhrasePanel({
  phrase,
  onPhraseChange,
  analysis,
}: {
  phrase: string;
  onPhraseChange: (v: string) => void;
  analysis: PhraseAnalysis;
}) {
  const tone =
    analysis.status === "invalid" || analysis.status === "no-match"
      ? "text-primary"
      : analysis.status === "weak"
        ? "text-foreground"
        : "text-muted-foreground";
  const Icon =
    analysis.status === "ok"
      ? CheckCircle2
      : analysis.status === "empty"
        ? Info
        : analysis.status === "no-match" || analysis.status === "invalid"
          ? CircleSlash
          : AlertTriangle;

  return (
    <div className="grid gap-3 rounded-lg border border-border/70 bg-secondary/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          JD focus phrase (optional)
        </p>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Bug className="size-3.5" /> live parsing debug
        </span>
      </div>

      <input
        value={phrase}
        onChange={(e) => onPhraseChange(e.target.value)}
        placeholder="e.g. distributed systems, API performance, stakeholder communication"
        className={inputCls}
      />

      <p className={`inline-flex items-start gap-2 text-xs ${tone}`}>
        <Icon className="mt-0.5 size-3.5 shrink-0" /> <span>{analysis.message}</span>
      </p>

      {analysis.warnings.map((w, i) => (
        <p key={i} className="text-xs text-muted-foreground">
          ⚠ {w}
        </p>
      ))}
      {analysis.errors.map((e, i) => (
        <p key={i} className="text-xs text-primary">
          ✕ {e}
        </p>
      ))}

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Extracted keywords ({analysis.keywords.length})
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {analysis.keywords.length ? (
              analysis.keywords.map((k) => (
                <span
                  key={k}
                  className={`rounded-md border px-2 py-0.5 font-mono text-xs ${
                    analysis.unmatched.includes(k)
                      ? "border-border/50 text-muted-foreground line-through"
                      : "border-primary/50 text-foreground"
                  }`}
                >
                  {k}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">—</span>
            )}
          </div>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            JD sections detected ({analysis.sections.length})
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {analysis.sections.length ? (
              analysis.sections.map((s, i) => (
                <span key={i} className="rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground">
                  {s.heading}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">—</span>
            )}
          </div>
        </div>
      </div>

      {analysis.matches.length > 0 && (
        <div className="grid gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Matched sections</p>
          {analysis.matches.slice(0, 4).map((m, i) => (
            <div key={i} className="rounded-md border border-border/70 bg-background/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-foreground">{m.heading}</p>
                <span className="shrink-0 font-mono text-xs text-primary">{m.score}% match</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {m.hits.map((h, j) => (
                  <span
                    key={j}
                    className={`rounded border px-1.5 py-0.5 font-mono text-xs ${KIND_STYLE[h.kind]}`}
                    title={`${h.keyword} → ${h.matched} (${h.kind})`}
                  >
                    {h.keyword}
                    {h.kind !== "exact" ? ` → ${h.matched}` : ""}
                  </span>
                ))}
              </div>
              {m.snippet && <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{m.snippet}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}