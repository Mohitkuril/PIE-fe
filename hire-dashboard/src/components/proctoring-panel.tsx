import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Download, Image as ImageIcon, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { fnGetObservations, fnReviewObservation, fnObservationEvidence } from "@pie/api-client";
import { Badge, BlockSkeleton, Button, EmptyState, ErrorState } from "@pie/ui";

function riskVariant(level: string) {
  const l = level.toLowerCase();
  return l.includes("high") ? "destructive" : l.includes("med") ? "warning" : l.includes("low") ? "success" : "muted";
}

export function ProctoringPanel({ token, attemptId }: { token: string; attemptId?: string }) {
  const qc = useQueryClient();
  const [selected, setSelected] = useState("");
  const [comments, setComments] = useState<Record<string, string>>({});
  const [image, setImage] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["observations", token, attemptId],
    enabled: !!token,
    queryFn: () => fnGetObservations({ data: { token, attemptId } }),
    refetchInterval: 15000,
  });
  const rows = q.data ?? [];
  const current = rows.find((a) => a.id === selected) ?? rows[0];

  const review = useMutation({
    mutationFn: (id: string) => {
      const saved = current?.events.find((e) => e.id === id)?.reviewer_comment ?? "";
      return fnReviewObservation({ data: { token, id, comment: comments[id] ?? saved } });
    },
    onSuccess: () => {
      toast.success("Observation marked as reviewed");
      void qc.invalidateQueries({ queryKey: ["observations"] });
    },
    onError: (e: Error) => toast.error(e.message || "Couldn't save the review"),
  });

  async function evidence(id: string) {
    try {
      const result = await fnObservationEvidence({ data: { token, id } });
      setImage(result.image);
      if (!result.image) toast.info("No consented screenshot for this observation");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Evidence unavailable");
    }
  }

  function download() {
    if (!current) return;
    const blob = new Blob([JSON.stringify(current, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "PIE-HIRE-proctoring-findings.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  const minutes = current
    ? Math.max(0, Math.round((Date.parse(current.completed_at ?? new Date().toISOString()) - Date.parse(current.started_at)) / 60000))
    : 0;

  return (
    <section className="mt-6 space-y-4" aria-labelledby="proctoring-heading">
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <h2 id="proctoring-heading" className="text-lg font-semibold tracking-tight">Proctoring review</h2>
          <p className="text-sm text-muted-foreground">Observations are for human review. They are not proof of cheating.</p>
        </div>
        <Button compact size="sm" variant="outline" disabled={!current} onClick={download}>
          <Download aria-hidden="true" /> Export findings
        </Button>
      </div>

      {q.isPending ? (
        <BlockSkeleton count={2} className="sm:grid-cols-2 lg:grid-cols-2" />
      ) : q.error ? (
        <ErrorState className="panel" title="Couldn't load observations" error={q.error} onRetry={() => void q.refetch()} />
      ) : !rows.length ? (
        <EmptyState
          className="panel"
          icon={ShieldCheck}
          title="No assessment sessions yet"
          description="When a candidate starts an interview, their proctoring observations appear here."
        />
      ) : (
        <>
          <div className="space-y-1.5">
            <label htmlFor="proctoring-session" className="text-xs font-medium text-foreground">Candidate session</label>
            <select
              id="proctoring-session"
              className="block h-10 w-full max-w-xl rounded-lg border border-border bg-background px-3 text-sm"
              value={current?.id ?? ""}
              onChange={(e) => {
                setSelected(e.target.value);
                setImage(null);
              }}
            >
              {rows.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.candidate_name} · {a.title}
                </option>
              ))}
            </select>
          </div>

          {current && (
            <>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-4 text-sm">
                <span className="flex items-center gap-2">
                  <Badge variant={riskVariant(current.risk.level)} className="capitalize">{current.risk.level} risk</Badge>
                </span>
                <span><span className="font-semibold tabular-nums">{current.events.length}</span> observations</span>
                <span><span className="font-semibold tabular-nums">{current.risk.phone_events}</span> visible-phone observations</span>
                <span className="text-muted-foreground"><span className="tabular-nums">{minutes}</span> min · {current.status}</span>
              </div>
              <p className="text-xs text-muted-foreground">{current.risk.explanation}</p>

              {!!image && (
                <div className="space-y-2">
                  <img src={image} alt="Consented observation evidence" className="max-h-96 max-w-full rounded border border-border" />
                  <Button compact size="sm" variant="ghost" onClick={() => setImage(null)}>Close evidence</Button>
                </div>
              )}

              {!current.events.length ? (
                <EmptyState
                  className="panel"
                  icon={ShieldCheck}
                  title="No retained observations"
                  description="This session has none recorded. Older assessments may not have used this monitoring system."
                />
              ) : (
                <ol className="divide-y divide-border">
                  {current.events.map((e) => (
                    <li key={e.id} className="space-y-2 py-4">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <time dateTime={e.observed_at}>{new Date(e.observed_at).toLocaleString()}</time>
                        <span>{e.source}</span>
                        <Badge variant={riskVariant(e.severity)} className="capitalize">{e.severity}</Badge>
                        <span>{e.confidence === null ? "Confidence not calibrated" : `${Math.round(e.confidence * 100)}% model confidence`}</span>
                        <span className="tabular-nums">{Math.round(e.duration_ms / 1000)}s</span>
                        {e.reviewed_at && <Badge variant="success">Reviewed</Badge>}
                      </div>
                      <p className="text-sm">{e.detail}</p>
                      <div className="flex flex-wrap gap-2">
                        <input
                          aria-label={`Comment for ${e.kind}`}
                          className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-sm"
                          placeholder="Recruiter comment"
                          value={comments[e.id] ?? e.reviewer_comment}
                          onChange={(x) => setComments({ ...comments, [e.id]: x.target.value })}
                        />
                        <Button
                          compact
                          variant="outline"
                          size="sm"
                          aria-label="View permitted evidence"
                          title="View permitted evidence"
                          onClick={() => void evidence(e.id)}
                        >
                          <ImageIcon aria-hidden="true" />
                        </Button>
                        <Button compact variant="outline" size="sm" write loading={review.isPending && review.variables === e.id} disabled={review.isPending} onClick={() => review.mutate(e.id)}>
                          <Check aria-hidden="true" /> {e.reviewed_at ? "Update review" : "Mark reviewed"}
                        </Button>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
