import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, ChevronDown, Loader2, RefreshCw } from "lucide-react";
import { fnVoiceDiagnostics } from "@pie/api-client";

type VoiceEvent = {
  id: string;
  candidate_name: string;
  stage: string;
  state: string;
  message: string;
  detail: Record<string, unknown> | null;
  created_at: string;
};

const STATE_TONE: Record<string, string> = {
  playing: "border-chart-4/50 bg-chart-4/10 text-chart-4",
  ok: "border-chart-4/50 bg-chart-4/10 text-chart-4",
  ended: "border-border bg-secondary/40 text-muted-foreground",
  started: "border-border bg-secondary/40 text-foreground",
  stopped: "border-border bg-secondary/40 text-muted-foreground",
  requested: "border-border bg-secondary/40 text-muted-foreground",
  retrying: "border-amber-500/50 bg-amber-500/10 text-amber-500",
  watchdog_reset: "border-amber-500/50 bg-amber-500/10 text-amber-500",
  empty: "border-amber-500/50 bg-amber-500/10 text-amber-500",
  failed: "border-primary/50 bg-primary/10 text-primary",
  error: "border-primary/50 bg-primary/10 text-primary",
  autoplay_blocked: "border-primary/50 bg-primary/10 text-primary",
  permission_error: "border-primary/50 bg-primary/10 text-primary",
  fallback_text: "border-primary/50 bg-primary/10 text-primary",
};

function when(iso: string) {
  const d = new Date(iso);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
}

/** Recruiter-facing voice health log: last state, timestamps and browser errors per interview. */
export function VoiceDiagnostics({ token, interviewId }: { token: string; interviewId: string }) {
  const [open, setOpen] = useState(false);
  const q = useQuery({
    queryKey: ["voice-diagnostics", interviewId],
    queryFn: () => fnVoiceDiagnostics({ data: { token, interviewId } }) as Promise<VoiceEvent[]>,
    enabled: open,
  });
  const rows = q.data ?? [];
  const last = rows[0];
  const problems = rows.filter((r) =>
    ["failed", "error", "autoplay_blocked", "permission_error", "fallback_text", "watchdog_reset"].includes(r.state),
  );

  return (
    <div className="mt-3 rounded-xl border border-border bg-secondary/20 p-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <Activity className="size-3.5 text-primary" /> Voice diagnostics
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          {open && q.isFetching ? <Loader2 className="size-3 animate-spin" /> : null}
          {open ? "Hide" : "Show"}
          <ChevronDown className={`size-3.5 transition ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`rounded-full border px-2.5 py-1 font-semibold ${
                last ? (STATE_TONE[last.state] ?? "border-border text-foreground") : "border-border text-muted-foreground"
              }`}
            >
              Last state: {last ? `${last.stage} · ${last.state}` : "no voice activity yet"}
            </span>
            {last && <span className="text-muted-foreground">{when(last.created_at)}</span>}
            <span className="text-muted-foreground">
              {problems.length} issue{problems.length === 1 ? "" : "s"} in the last {rows.length} events
            </span>
            <button
              onClick={() => void q.refetch()}
              className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
            >
              <RefreshCw className={`size-3 ${q.isFetching ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>

          {q.isError && (
            <p className="text-xs text-primary">Could not load the voice log for this interview.</p>
          )}
          {!q.isLoading && !rows.length && (
            <p className="text-xs text-muted-foreground">
              No voice events recorded yet — they appear as soon as a candidate runs a voice interview.
            </p>
          )}

          {!!rows.length && (
            <div className="max-h-64 overflow-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-secondary/70 text-muted-foreground">
                  <tr>
                    <th className="px-2 py-1.5 font-medium">Time</th>
                    <th className="px-2 py-1.5 font-medium">Candidate</th>
                    <th className="px-2 py-1.5 font-medium">Stage</th>
                    <th className="px-2 py-1.5 font-medium">State</th>
                    <th className="px-2 py-1.5 font-medium">Browser message</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-t border-border/60 align-top">
                      <td className="whitespace-nowrap px-2 py-1.5 font-mono text-muted-foreground">
                        {when(r.created_at)}
                      </td>
                      <td className="px-2 py-1.5 text-foreground">{r.candidate_name || "—"}</td>
                      <td className="px-2 py-1.5 text-muted-foreground">{r.stage}</td>
                      <td className="px-2 py-1.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 font-semibold ${
                            STATE_TONE[r.state] ?? "border-border text-foreground"
                          }`}
                        >
                          {r.state}
                        </span>
                      </td>
                      <td className="px-2 py-1.5 text-muted-foreground">
                        {r.message || "—"}
                        {typeof r.detail?.["ua"] === "string" && (
                          <span className="block truncate text-xs opacity-70">
                            {String(r.detail["ua"])}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}