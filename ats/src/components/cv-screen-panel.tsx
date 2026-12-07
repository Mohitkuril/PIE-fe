import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload, RefreshCw, Check, AlertTriangle } from "lucide-react";
import { fnUploadJobCv, fnListJobScreenings, fnLinkJobScreening, fnCheckCvDuplicates } from "@pie/api-client";
import { extractTextWithReport } from "@pie/hire/utils/jd-file";
import type { ScreenResult } from "@pie/hire/utils/cv-screen";
import { FullScreeningAnalysis } from "@pie/hire/components/screening-insights";
import { Link } from "react-router-dom";
import { Button } from "@pie/ui";

type Duplicate = { id: string; full_name: string; match: string; role_title?: string };
type Item = { id: string; name: string; status: string; error?: string | undefined; result?: ScreenResult; screeningId?: string; candidateId?: string | undefined; duplicates?: Duplicate[]; file?: File };

export function CvScreenPanel({ token, roleId }: { token: string; roleId: string }) {
  const qc = useQueryClient();
  const upload = fnUploadJobCv;
  const attach = fnLinkJobScreening;
  const checkDuplicates = fnCheckCvDuplicates;
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const history = useQuery({ queryKey: ["job-screenings", token, roleId], queryFn: () => fnListJobScreenings({ data: { token, role_id: roleId } }) });
  const patch = (id: string, values: Partial<Item>) => setItems(rows => rows.map(row => row.id === id ? { ...row, ...values } : row));
  const refresh = () => Promise.all(["job-screenings", "ats-cands", "ats-roles", "ats-talent", "ats-dash"].map(key => qc.invalidateQueries({ queryKey: [key] })));

  async function process(item: Item) {
    if (!item.file) return;
    patch(item.id, { status: "Reading CV", error: undefined });
    try {
      const { text } = await extractTextWithReport(item.file, (_pct, label) => patch(item.id, { status: label }));
      if (text.length < 30) throw new Error("The CV contains too little readable text.");
      if (text.length > 40000) throw new Error("The CV is too long. Upload a shorter version.");
      patch(item.id, { status: "Checking duplicates · screening · saving" });
      const response = await upload({ data: { token, role_id: roleId, cv_text: text, resume_name: item.file.name } });
      patch(item.id, { name: response.candidate?.full_name || response.duplicates[0]?.full_name || item.file.name, status: response.candidate ? "Saved · Sourced" : "Duplicate review required", result: response.result, screeningId: response.result.screening_id, candidateId: response.candidate?.id, duplicates: response.duplicates });
      await refresh();
    } catch (error) {
      patch(item.id, { status: "Failed", error: error instanceof Error ? error.message : "CV processing failed" });
    }
  }
  async function onFiles(files: File[]) {
    setBusy(true);
    const queue = files.map(file => ({ id: crypto.randomUUID(), name: file.name, status: "Queued", file }));
    setItems(rows => [...rows, ...queue]);
    try { for (const item of queue) await process(item); } finally { setBusy(false); }
  }
  async function link(item: Item, candidateId: string) {
    if (!item.screeningId) return;
    patch(item.id, { status: "Attaching", error: undefined });
    try {
      await attach({ data: { token, role_id: roleId, screening_id: item.screeningId, candidate_id: candidateId } });
      patch(item.id, { status: "Saved · Linked to job", candidateId, duplicates: [] });
      await refresh();
    } catch (error) { patch(item.id, { status: "Duplicate review required", error: error instanceof Error ? error.message : "Could not attach candidate" }); }
  }
  async function review(item: Item, email: string, phone: string) {
    try {
      const response = await checkDuplicates({ data: { token, email, phone, name: item.name } });
      setItems(rows => rows.some(row => row.id === item.id) ? rows.map(row => row.id === item.id ? { ...row, duplicates: response.candidates } : row) : [...rows, { ...item, duplicates: response.candidates }]);
    } catch (error) { setItems(rows => [...rows, { ...item, error: error instanceof Error ? error.message : "Could not check duplicates" }]); }
  }
  const shownIds = new Set(items.map(item => item.screeningId));
  const saved: Item[] = (history.data ?? []).filter(row => !shownIds.has(row.id)).map(row => ({ id: row.id, name: row.full_name || row.resume_name, status: row.candidate_id ? "Saved · Sourced" : "Duplicate review required", screeningId: row.id, candidateId: row.candidate_id ?? undefined, result: row.screening as unknown as ScreenResult }));
  return <section className="space-y-4 border-t border-border pt-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="text-base font-semibold">CV screening</h3>
      <Button compact asChild disabled={busy}><label className={busy ? "pointer-events-none" : "cursor-pointer"}><Upload />{busy ? "Processing CVs…" : "Upload CVs"}<input aria-label="Upload CVs" type="file" hidden multiple disabled={busy} accept=".pdf,.doc,.docx,.txt" onChange={event => { const files = Array.from(event.target.files ?? []); event.target.value = ""; if (files.length) void onFiles(files); }} /></label></Button>
    </div>
    <p className="text-sm text-muted-foreground">Upload CVs to get an AI score and report automatically.</p>
    {history.isError && <p className="text-sm text-destructive-text">Could not load saved screenings. <Button compact variant="ghost" onClick={() => history.refetch()}>Retry</Button></p>}
    {!items.length && !saved.length && <p className="py-5 text-sm text-muted-foreground">No CVs screened for this job yet.</p>}
    {[...items, ...saved].map(item => <article key={item.id} className="space-y-3 rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0"><p className="break-words font-semibold">{item.name}</p><p className="text-xs text-muted-foreground">{item.status}</p></div>
        {item.result && <div className="text-right"><p className="text-2xl font-semibold">{item.result.success_score}<span className="text-xs text-muted-foreground"> / 100</span></p><p className="text-xs text-primary">{item.result.label}</p></div>}
      </div>
      {item.error && <p className="break-words text-sm text-destructive-text">{item.error}</p>}
      {item.status === "Failed" && item.file && <Button compact variant="outline" disabled={busy} onClick={async () => { setBusy(true); try { await process(item); } finally { setBusy(false); } }}><RefreshCw />Retry</Button>}
      {item.result?.extraction ? <><p className="text-sm text-muted-foreground">{item.result.extraction.summary}</p><div className="grid gap-2 text-xs sm:grid-cols-3"><p><b>Matched skills:</b> {(item.result.extraction.must_have ?? []).filter(s => s.proficiency !== "missing").map(s => s.skill).join(", ") || "None"}</p><p><b>Missing skills:</b> {(item.result.extraction.must_have ?? []).filter(s => s.proficiency === "missing").map(s => s.skill).join(", ") || "None"}</p><p><b>Experience / role fit:</b> {item.result.role_fit_score}/100</p></div><Button compact variant="ghost" size="sm" onClick={() => setExpanded(expanded === item.id ? null : item.id)}>{expanded === item.id ? "Hide insights" : "Screening insights"}</Button></> : item.result && <p className="text-sm text-muted-foreground">Screening report: Pending</p>}
      {item.candidateId ? <Button compact variant="outline" size="sm" asChild><Link to={`/hire/ats/candidates/${item.candidateId}`}><Check />Open candidate</Link></Button> : item.screeningId && <div className="space-y-2 border-t border-border pt-3"><p className="flex items-center gap-2 text-xs text-primary"><AlertTriangle className="size-4" />Possible duplicate — confirm identity before attaching.</p>{item.duplicates?.map(candidate => <div key={candidate.id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{candidate.full_name} · {candidate.match}{candidate.role_title ? ` · ${candidate.role_title}` : ""}</span><Button compact size="sm" variant="outline" disabled={item.status === "Attaching"} onClick={() => link(item, candidate.id)}>Attach to this job</Button></div>)}{!item.duplicates?.length && <Button compact variant="outline" size="sm" onClick={() => { const row = history.data?.find(r => r.id === item.screeningId); if (row) void review(item, row.email, row.phone); }}>Review existing candidates</Button>}</div>}
      {expanded === item.id && item.result && <FullScreeningAnalysis s={item.result} />}
    </article>)}
  </section>;
}
