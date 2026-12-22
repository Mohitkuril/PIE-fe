import { useMemo, useState } from "react";
import { fnGetReport, fnPromoteReport } from "@pie/api-client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Activity, ArrowRight, ArrowUpDown, Columns3, Download, FileText, X } from "lucide-react";
import { BlockSkeleton, Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, EmptyState, ErrorState, Field, SearchInput } from "@pie/ui";
import { RecommendationBadge } from "@pie/hire/components/ui-kit";
import { downloadReportPdf } from "@/utils/report-pdf";
import { fnSaveOutcome } from "@pie/api-client";
import { handleApiError } from "@pie/hire/utils/api-error";
import { Link, useNavigate } from "react-router-dom";

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export type ReportFilter = "all" | "flagged" | "strong" | "reports";

const OUTCOMES = [
  { id: "pending", label: "Pending with client" },
  { id: "cleared", label: "Cleared client round" },
  { id: "rejected", label: "Rejected by client" },
  { id: "on_hold", label: "On hold" },
  { id: "dropped", label: "Candidate dropped out" },
];

type SortKey =
  | "created_at"
  | "technical_score"
  | "authenticity_score"
  | "current_ctc"
  | "expected_ctc"
  | "notice_days";

function money(v: string) {
  const n = Number(String(v ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function ReportsPanel({
  token,
  rows,
  loading,
  error,
  onRetry,
  onSendInterview,
  filter,
  onFilterChange,
}: {
  token: string;
  rows: Row[];
  loading: boolean;
  error?: unknown;
  onRetry?: () => void;
  onSendInterview?: () => void;
  filter: ReportFilter;
  onFilterChange: (f: ReportFilter) => void;
}) {
  const qc = useQueryClient();
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({
    key: "created_at",
    dir: "desc",
  });
  const [search, setSearch] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const exportPdf = useMutation({
    mutationFn: async (reportId: string) => {
      const detail = await fnGetReport({ data: { reportId } });
      await downloadReportPdf(detail.report, detail.turns);
    },
    onError: (error) => handleApiError(error, "Could not download the report"),
  });
  const [compare, setCompare] = useState<string[]>([]);
  const [outcomeFor, setOutcomeFor] = useState<Row | null>(null);
  const [outcomeForm, setOutcomeForm] = useState({ result: "pending", notes: "" });

  const navigate = useNavigate();
  const promote = useMutation({
    mutationFn: (v: { report_id: string; stage: "sourced" | "submitted" | "interview" }) => fnPromoteReport({ data: { token, ...v } }),
    onSuccess: (res, v) => {
      toast.success(v.stage === "interview" ? "Moved to Interview — schedule it on Meet, Teams or Zoom" : "Added to recruitment", {
        action: { label: "Open", onClick: () => navigate(`/hire/ats/candidates/${res.id}`) },
      });
    },
    onError: (e) => handleApiError(e, "Couldn't move the candidate"),
  });
  const saveOutcome = useMutation({
    mutationFn: () =>
      fnSaveOutcome({
        data: {
          token,
          attemptId: String(outcomeFor?.["attempt_id"]),
          result: outcomeForm.result as "pending",
          notes: outcomeForm.notes,
        },
      }),
    onSuccess: () => {
      toast.success("Outcome logged");
      setOutcomeFor(null);
      qc.invalidateQueries({ queryKey: ["reports"] });
    },
    onError: (e) => handleApiError(e, "Couldn't save the outcome"),
  });

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = rows.filter((r) => {
      if (filter === "flagged" && Number(r["authenticity_score"]) >= 70) return false;
      if (filter === "strong" && r["recommendation"] !== "Strong Hire") return false;
      if (!q) return true;
      return `${r["attempts"]?.candidate_name ?? ""} ${r["attempts"]?.candidate_email ?? ""} ${r["interviews"]?.title ?? ""}`
        .toLowerCase()
        .includes(q);
    });
    const val = (r: Row) => {
      switch (sort.key) {
        case "current_ctc":
          return money(r["attempts"]?.current_ctc);
        case "expected_ctc":
          return money(r["attempts"]?.expected_ctc);
        case "notice_days":
          return Number(r["attempts"]?.notice_days ?? 0);
        case "created_at":
          return new Date(r["created_at"]).getTime();
        default:
          return Number(r[sort.key] ?? 0);
      }
    };
    list = [...list].sort((a, b) => (sort.dir === "asc" ? val(a) - val(b) : val(b) - val(a)));
    return list;
  }, [rows, filter, search, sort]);

  const pageSize = 20;
  const pageCount = Math.ceil(visible.length / pageSize);
  const page = Math.min(pageIndex, Math.max(0, pageCount - 1));
  const currentRows = visible.slice(page * pageSize, (page + 1) * pageSize);
  const compareRows = visible.filter((r) => compare.includes(String(r["id"])));

  function toggleSort(key: SortKey) {
    setPageIndex(0);
    setSort((s) => ({ key, dir: s.key === key && s.dir === "desc" ? "asc" : "desc" }));
  }

  const SortBtn = ({ k, label }: { k: SortKey; label: string }) => {
    const active = sort.key === k;
    return (
      <button
        type="button"
        onClick={() => toggleSort(k)}
        aria-pressed={active}
        aria-label={active ? `Sort by ${label}, ${sort.dir === "asc" ? "ascending" : "descending"}. Click to reverse.` : `Sort by ${label}`}
        className={`inline-flex min-h-8 items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs transition ${
          active
            ? "border-primary/60 bg-primary/10 text-primary"
            : "border-border text-muted-foreground hover:text-foreground"
        }`}
      >
        <ArrowUpDown className="size-3" aria-hidden="true" /> {label}
        {active ? (sort.dir === "asc" ? " ↑" : " ↓") : ""}
      </button>
    );
  };

  const filterNote = filter === "flagged" ? "Showing only reports that need review" : filter === "strong" ? "Showing only strong hires" : "";

  return (
    <section className="mt-6 space-y-4" aria-labelledby="reports-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="reports-heading" className="text-lg font-semibold tracking-tight">Candidate reports</h2>
          {!loading && !error && (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {visible.length === rows.length
                ? `${rows.length} ${rows.length === 1 ? "report" : "reports"}`
                : `${visible.length} of ${rows.length} reports`}
              {filterNote ? ` · ${filterNote}` : ""}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={search} onChange={value => { setSearch(value); setPageIndex(0); }} label="Search reports" placeholder="Search candidate, email or role" compact />
          {filter !== "all" && (
            <Button type="button" variant="outline" size="sm" compact onClick={() => { setPageIndex(0); onFilterChange("all"); }}>
              <X aria-hidden="true" /> Clear filter
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sort reports">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Sort by</span>
        <SortBtn k="created_at" label="Newest" />
        <SortBtn k="technical_score" label="Technical" />
        <SortBtn k="authenticity_score" label="Authenticity" />
        <SortBtn k="current_ctc" label="Current CTC" />
        <SortBtn k="expected_ctc" label="Expected CTC" />
        <SortBtn k="notice_days" label="Notice period" />
        {compare.length >= 2 && (
          <span className="ml-auto inline-flex items-center gap-1 rounded-md border border-primary/50 bg-primary/10 px-2.5 py-1.5 text-xs text-primary">
            <Columns3 className="size-3" aria-hidden="true" /> Comparing {compare.length}
          </span>
        )}
      </div>
      {compare.length === 1 && <p className="text-xs text-muted-foreground">Tick one more candidate to compare side by side (up to 4).</p>}

      {compareRows.length >= 2 && (
        <div className="panel overflow-x-auto p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Side-by-side comparison</h3>
            <Button type="button" variant="ghost" size="sm" compact onClick={() => setCompare([])}>
              Clear comparison
            </Button>
          </div>
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="label-mono text-muted-foreground">
              <tr>
                <th scope="col" className="py-2 pr-4">Metric</th>
                {compareRows.map((r) => (
                  <th scope="col" key={String(r["id"])} className="py-2 pr-4">
                    {r["attempts"]?.candidate_name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              {[
                ["Recommendation", (r: Row) => String(r["recommendation"])],
                ["Technical", (r: Row) => String(r["technical_score"])],
                ["Communication", (r: Row) => String(r["communication_score"])],
                ["Confidence", (r: Row) => String(r["confidence_index"])],
                ["Authenticity", (r: Row) => String(r["authenticity_score"])],
                ["Experience", (r: Row) => `${r["attempts"]?.experience_years ?? 0} yrs`],
                ["Current CTC", (r: Row) => r["attempts"]?.current_ctc || "—"],
                ["Expected CTC", (r: Row) => r["attempts"]?.expected_ctc || "—"],
                ["Notice period", (r: Row) => r["attempts"]?.notice_period || "—"],
                ["Client outcome", (r: Row) => r["outcome"]?.client_result ?? "not logged"],
              ].map(([label, get]) => (
                <tr key={String(label)} className="border-t border-border/60">
                  <th scope="row" className="py-2 pr-4 font-semibold text-foreground">{String(label)}</th>
                  {compareRows.map((r) => (
                    <td key={String(r["id"])} className="py-2 pr-4">
                      {(get as (x: Row) => string)(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {loading ? (
        <BlockSkeleton count={3} className="sm:grid-cols-1 lg:grid-cols-1" />
      ) : error ? (
        <ErrorState className="panel" title="Couldn't load reports" error={error} onRetry={onRetry} />
      ) : !visible.length ? (
        <EmptyState
          className="panel"
          icon={FileText}
          title={rows.length ? "No reports match" : "No completed assessments yet"}
          description={
            rows.length
              ? "Try a different search, or clear the filter to see every report."
              : "When a candidate finishes an interview, their report shows up here. Send an interview link to get started."
          }
          action={
            rows.length ? (
              <Button
                variant="outline"
                onClick={() => {
                  setPageIndex(0);
                  setSearch("");
                  onFilterChange("all");
                }}
              >
                Clear search and filter
              </Button>
            ) : onSendInterview ? (
              <Button onClick={onSendInterview}>Go to Send interview <ArrowRight aria-hidden="true" /></Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-3">
          {currentRows.map((r) => {
            const name = String(r["attempts"]?.candidate_name ?? "Candidate");
            return (
              <li key={String(r["id"])} className="panel flex flex-wrap items-center justify-between gap-4 p-5">
                <label className="flex min-w-[220px] items-start gap-3">
                  <input
                    type="checkbox"
                    checked={compare.includes(String(r["id"]))}
                    onChange={(e) =>
                      setCompare((c) =>
                        e.target.checked
                          ? [...c, String(r["id"])].slice(-4)
                          : c.filter((x) => x !== String(r["id"])),
                      )
                    }
                    className="mt-1 size-4 accent-primary"
                    aria-label={`Compare ${name}`}
                  />
                  <span>
                    <span className="block font-semibold text-foreground">{name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {r["interviews"]?.title} · {r["attempts"]?.mode} mode
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {r["attempts"]?.experience_years ?? 0} yrs · CTC {r["attempts"]?.current_ctc || "—"} → {r["attempts"]?.expected_ctc || "—"} · Notice {r["attempts"]?.notice_period || "—"}
                    </span>
                  </span>
                </label>
                <dl className="flex gap-5 text-xs text-muted-foreground">
                  {(
                    [
                      ["Technical", r["technical_score"]],
                      ["Comm.", r["communication_score"]],
                      ["Confidence", r["confidence_index"]],
                      ["Authenticity", r["authenticity_score"]],
                    ] as const
                  ).map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd className="font-mono text-sm font-semibold tabular-nums text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
                <RecommendationBadge value={String(r["recommendation"])} />
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    compact
                    onClick={() => {
                      setOutcomeFor(r);
                      setOutcomeForm({
                        result: r["outcome"]?.client_result ?? "pending",
                        notes: r["outcome"]?.notes ?? "",
                      });
                    }}
                  >
                    {r["outcome"]?.client_result && r["outcome"].client_result !== "pending"
                      ? `Outcome: ${OUTCOMES.find((o) => o.id === r["outcome"].client_result)?.label ?? r["outcome"].client_result}`
                      : "Log outcome"}
                  </Button>
                  <Button asChild variant="outline" size="sm" compact>
                    <Link to={`/hire/reports/${String(r["id"])}`} aria-label={`Open report for ${name}`}>
                      <Activity aria-hidden="true" /> Open
                    </Link>
                  </Button>
                  <select
                    defaultValue=""
                    aria-label={`Move ${name} to recruitment`}
                    disabled={promote.isPending}
                    onChange={(e) => {
                      const v = e.target.value as "sourced" | "submitted" | "interview";
                      e.target.value = "";
                      if (v) promote.mutate({ report_id: String(r["id"]), stage: v });
                    }}
                    className="h-8 rounded-md border border-border bg-background px-3 text-xs text-foreground"
                  >
                    <option value="">Move to recruitment…</option>
                    <option value="sourced">Add to pipeline (Sourced)</option>
                    <option value="submitted">Submit to client</option>
                    <option value="interview">Move to Interview round</option>
                  </select>
                  <Button type="button" variant="secondary" size="sm" compact onClick={() => exportPdf.mutate(String(r["id"]))} disabled={exportPdf.isPending} aria-label={`Download PDF report for ${name}`}>
                    <Download aria-hidden="true" /> PDF
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!loading && !error && pageCount > 1 && (
        <nav aria-label="Report pages" className="flex flex-wrap items-center justify-end gap-3">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPageIndex(page - 1)}>Previous</Button>
          <span aria-live="polite" className="text-sm tabular-nums text-muted-foreground">
            Page {page + 1} of {pageCount}
          </span>
          <Button variant="outline" size="sm" disabled={page + 1 >= pageCount} onClick={() => setPageIndex(page + 1)}>Next</Button>
        </nav>
      )}

      <Dialog open={!!outcomeFor} onOpenChange={(o) => { if (!o) setOutcomeFor(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Client outcome: {outcomeFor?.["attempts"]?.candidate_name}</DialogTitle>
            <DialogDescription>
              Log the client's real decision to see how accurate the AI recommendation was.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              saveOutcome.mutate();
            }}
          >
            <Field id="outcome-result" label="Result">
              <select
                value={outcomeForm.result}
                onChange={(e) => setOutcomeForm({ ...outcomeForm, result: e.target.value })}
                className="h-10 w-full rounded-lg border border-border bg-secondary/30 px-3 text-sm text-foreground outline-none focus:border-primary/60"
              >
                {OUTCOMES.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="outcome-notes" label="Notes (optional)">
              <textarea
                value={outcomeForm.notes}
                onChange={(e) => setOutcomeForm({ ...outcomeForm, notes: e.target.value })}
                rows={3}
                placeholder="What did the client say?"
                className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary/60"
              />
            </Field>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOutcomeFor(null)}>Cancel</Button>
              <Button type="submit" write loading={saveOutcome.isPending}>
                {saveOutcome.isPending ? "Saving…" : "Save outcome"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
