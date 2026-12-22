import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowRight, Check, ChevronDown, FileSpreadsheet, LayoutGrid, List, Mail, Plus, Upload, X } from "lucide-react";
import { fnScreenSavedCandidate } from "@pie/api-client";
import { fnBulkImport, fnListCandidates, fnListClients, fnListRoles, fnMoveStage, fnReviewCandidate, fnSaveCandidate } from "@pie/api-client";
import { STAGES, STAGE_LABEL, SOURCES, type Stage } from "@pie/hire/utils/ats-shared";
import { extractJdText } from "@pie/hire/utils/jd-file";
import { parseResume } from "@pie/hire/utils/resume-parse";
import { handleApiError } from "@pie/hire/utils/api-error";
import { btnGhost, btnPrimary, Empty, ErrorPanel, Field, inputCls, LoadingPanel, Modal, StageBadge } from "@pie/hire/components/ats-ui";
import { EmailComposer } from "./email-composer";
import { workspaceCapabilities, type HiringModel } from "@pie/hire/utils/ats-workspace";
import { Link } from "react-router-dom";
import { CompareInPieButton, PieScoreBadge } from "./pie-crossflow";
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, nextSort, PromptModal, SearchInput, SortableHead, sortRows, useDebouncedValue, type SortState } from "@pie/ui";

type Cand = Awaited<ReturnType<typeof fnListCandidates>>[number];

const SKILL_WORDS = ["javascript", "typescript", "react", "node", "python", "java", "sql", "aws", "azure", "docker", "kubernetes", "golang", "angular", "excel", "sales", "salesforce", "sap", "tally", "recruitment", "marketing", "seo", "figma"];
const skillsFrom = (text: string) => SKILL_WORDS.filter((s) => new RegExp(`\\b${s}\\b`, "i").test(text)).join(", ");
const expFrom = (text: string) => Number((text.match(/(\d{1,2})\+?\s*(?:years|yrs)/i) ?? [])[1] ?? 0);

export function CandidatesPanel({ token, model = "recruitment_consultancy", review = false, initialRoleId = "", initialAdding = false }: { token: string; model?: HiringModel; review?: boolean; initialRoleId?: string; initialAdding?: boolean }) {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("");
  const [roleId, setRoleId] = useState(initialRoleId);
  const [view, setView] = useState<"list" | "board">("list");
  const [adding, setAdding] = useState(initialAdding);
  const [importing, setImporting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [emailing, setEmailing] = useState(false);
  const [offerFor, setOfferFor] = useState<Cand | null>(null);

  const [sort, setSort] = useState<SortState>(null);
  const qSearch = useDebouncedValue(q.trim());
  const list = useQuery({
    queryKey: ["ats-cands", token, qSearch, stage, roleId, review],
    enabled: !!token,
    queryFn: () =>
      fnListCandidates({ data: { token, ...(qSearch ? { q: qSearch } : {}), ...(stage ? { stage } : {}), ...(roleId ? { role_id: roleId } : {}), ...(review ? { review: "pending" } : {}) } }),
  });
  const roles = useQuery({ queryKey: ["ats-roles", token], enabled: !!token, queryFn: () => fnListRoles({ data: { token } }) });
  const refresh = () => qc.invalidateQueries({ queryKey: ["ats-cands"] }).then(() => qc.invalidateQueries({ queryKey: ["ats-dash"] }));

  const move = useMutation({
    mutationFn: (v: { id: string; stage: Stage; offered_ctc?: number }) => fnMoveStage({ data: { token, ...v } }),
    onSuccess: () => { toast.success("Stage updated"); refresh(); },
    onError: (e) => handleApiError(e, "Could not move candidate"),
  });
  const reviewM = useMutation({
    mutationFn: (v: { id: string; accept: boolean }) => fnReviewCandidate({ data: { token, ...v } }),
    onSuccess: () => refresh(),
  });

  function changeStage(c: Cand, s: Stage) {
    if (c.job_attachment_only) return;
    if (s === "offered") { setOfferFor(c); return; }
    move.mutate({ id: c.id, stage: s });
  }

  const roleName = (id: string | null) => (roles.data ?? []).find((r) => r.id === id)?.title ?? "—";
  const data = sortRows<Cand>(list.data ?? [], sort, (c, key) =>
    key === "name" ? c.full_name : key === "job" ? (c.role_id ? roleName(c.role_id) : "") : key === "exp" ? Number(c.experience_years) : STAGES.indexOf(c.stage as Stage));
  const onSort = (key: string) => setSort((cur) => nextSort(cur, key));
  const filtering = !!(q || stage || roleId);
  const clearFilters = () => { setStage(""); setRoleId(""); setQ(""); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput compact className="min-w-0 basis-52 flex-1 sm:max-w-none" label="Search candidates" placeholder="Search candidates or skills…" value={q} onChange={setQ} />
        {!review && <Button compact onClick={() => setAdding(true)}><Plus />Add candidate</Button>}
        {review && <Button compact onClick={() => setImporting(true)}><Upload />Import applicants</Button>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {!review && (
          <select aria-label="Filter by stage" className={`${inputCls} w-auto max-w-full`} value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="">All stages</option>
            {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
          </select>
        )}
        <select aria-label="Filter by job" className={`${inputCls} w-auto max-w-full sm:max-w-64`} value={roleId} onChange={(e) => setRoleId(e.target.value)}>
          <option value="">All jobs</option>
          {(roles.data ?? []).map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
        {!review && (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button compact variant="ghost" size="sm">More actions<ChevronDown /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem className="gap-2 [&>svg]:size-4 [&>svg]:shrink-0" onSelect={() => setView(view === "list" ? "board" : "list")}>{view === "list" ? <LayoutGrid /> : <List />}{view === "list" ? "Board view" : "List view"}</DropdownMenuItem>
                <DropdownMenuItem className="gap-2 [&>svg]:size-4 [&>svg]:shrink-0" onSelect={() => setImporting(true)}><FileSpreadsheet />Import CVs or spreadsheet</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {selected.length > 0 && <Button compact variant="outline" size="sm" onClick={() => setEmailing(true)}><Mail />Email selected ({selected.length})</Button>}
          </>
        )}
        {roleId && !review && <CompareInPieButton roleId={roleId} candidateIds={selected} />}
        {filtering && <Button compact variant="ghost" size="sm" onClick={clearFilters}><X />Clear filters</Button>}
        {list.isSuccess && <span className="ml-auto text-xs text-muted-foreground" aria-live="polite">{data.length} {review ? "waiting" : data.length === 1 ? "candidate" : "candidates"}</span>}
      </div>

      {list.isPending ? <LoadingPanel rows={6} /> : list.isError ? <ErrorPanel title="Couldn't load candidates. Your records have not changed" error={list.error} onRetry={() => list.refetch()} /> : !data.length ? (
        filtering ? (
          <Empty description="Try another search, stage or job." action={<Button compact variant="outline" size="sm" onClick={clearFilters}>Clear filters</Button>}>No candidates match these filters</Empty>
        ) : review ? (
          <Empty description="Applicants from job boards and imports show here for you to accept or reject." action={<Button compact size="sm" onClick={() => setImporting(true)}><Upload />Import applicants</Button>}>No applicants waiting for review</Empty>
        ) : (
          <Empty description="Add one by hand, or import CVs or a spreadsheet." action={<Button compact size="sm" onClick={() => setAdding(true)}><Plus />Add candidate</Button>}>No candidates yet</Empty>
        )
      ) : view === "board" && !review ? (
        <div className="grid grid-flow-col auto-cols-[minmax(min(82%,224px),1fr)] gap-3 overflow-x-auto pb-3">
          {STAGES.map((s) => (
            <div key={s} className="panel p-3" onDragOver={(e) => e.preventDefault()} onDrop={(e) => {
              const c = data.find((x) => x.id === e.dataTransfer.getData("id"));
              if (c && c.stage !== s) changeStage(c, s);
            }}>
              <p className="label-mono mb-3 flex items-center justify-between gap-2 text-foreground">{STAGE_LABEL[s]}<span>{data.filter((c) => c.stage === s).length}</span></p>
              <div className="space-y-2">
                {data.filter((c) => c.stage === s).map((c) => (
                  <Link key={c.id} to={`/hire/ats/candidates/${c.id}`} draggable={!c.job_attachment_only} onDragStart={(e) => e.dataTransfer.setData("id", c.id)}
                    className="block rounded-lg border border-border bg-background/60 p-3 text-sm transition-colors hover:border-primary/60">
                    <p className="font-medium text-foreground">{c.full_name}</p>
                    <p className="truncate text-muted-foreground">{c.current_company || c.skills || c.email}</p>
                    {c.ai_recommendation && <p className="mt-1 text-[10px] text-primary">AI: {c.ai_recommendation}</p>}
                    <PieScoreBadge screening={c.pie_screening} className="mt-1" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-muted-foreground">
              <tr className="border-b border-border">
                {!review && <th className="p-3"><input aria-label="Select all candidates" type="checkbox" checked={data.every((c) => selected.includes(c.id))} onChange={(e) => setSelected(e.target.checked ? data.map((c) => c.id) : [])} /></th>}
                <SortableHead label="Candidate" sortKey="name" sort={sort} onSort={onSort} className="p-3" />
                <SortableHead label="Job" sortKey="job" sort={sort} onSort={onSort} className="p-3" />
                <th className="p-3 font-medium">AI match</th>
                {review ? <th className="p-3 font-medium">Review</th> : <SortableHead label="Hiring stage" sortKey="stage" sort={sort} onSort={onSort} className="p-3" />}
                <th className="p-3"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {data.map((c) => (
                <tr key={c.id} className="border-b border-border/50 hover:bg-secondary/30">
                  {!review && <td className="p-3"><input aria-label={`Select ${c.full_name}`} type="checkbox" checked={selected.includes(c.id)} onChange={(e) => setSelected(e.target.checked ? [...selected, c.id] : selected.filter((x) => x !== c.id))} /></td>}
                  <td className="p-3">
                    <div className="flex flex-wrap items-center gap-1.5"><Link to={`/hire/ats/candidates/${c.id}`} className="font-medium text-foreground hover:text-primary">{c.full_name}</Link><PieScoreBadge screening={c.pie_screening} /></div>
                    <p className="mt-1 text-muted-foreground">{Number(c.experience_years)} years · {c.current_company || "Company not added"}</p>
                    <details className="mt-1 text-muted-foreground"><summary className="cursor-pointer">Contact & source</summary><p className="mt-1 break-all">{c.email || "No email"}<br />{c.phone || "No phone"}<br />Source: {c.source}</p></details>
                    <div className="mt-1 flex flex-wrap gap-1">{c.tags.slice(0, 3).map((t) => <span key={t} className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">{t}</span>)}</div>
                  </td>
                  <td className="p-3 text-muted-foreground">{roleName(c.role_id)}</td>
                  <td className="p-3"><MatchCell token={token} c={c} roles={roles.data ?? []} onDone={refresh} /></td>
                  <td className="p-3">
                    {review ? (
                      <div className="flex gap-1">
                        <button className={btnGhost} onClick={() => reviewM.mutate({ id: c.id, accept: true })}><Check className="size-3.5" /> Accept</button>
                        <button className={btnGhost} onClick={() => reviewM.mutate({ id: c.id, accept: false })}><X className="size-3.5" /> Reject</button>
                      </div>
                    ) : c.job_attachment_only ? <span className="text-muted-foreground">Sourced</span> : (
                      <select aria-label={`Hiring stage for ${c.full_name}`} disabled={move.isPending} className="min-h-9 rounded border border-border bg-background px-2 py-1 text-xs" value={c.stage} onChange={(e) => changeStage(c, e.target.value as Stage)}>
                        {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
                      </select>
                    )}
                  </td>
                  <td className="p-3"><Button compact asChild variant="ghost" size="sm"><Link to={`/hire/ats/candidates/${c.id}`}>Open<ArrowRight /></Link></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!review && view === "list" && data.length > 0 && <div className="flex flex-wrap gap-2">{STAGES.map((s) => <span key={s} className="flex items-center gap-1 text-[11px] text-muted-foreground"><StageBadge stage={s} /> {data.filter((c) => c.stage === s).length}</span>)}</div>}

      {adding && <AddCandidate token={token} model={model} roles={roles.data ?? []} onClose={() => setAdding(false)} onSaved={refresh} />}
      {importing && <ImportModal token={token} roles={roles.data ?? []} defaultSource={review ? "naukri" : "excel"} onClose={() => setImporting(false)} onDone={refresh} />}
      <PromptModal
        isOpen={!!offerFor}
        onClose={() => setOfferFor(null)}
        onConfirm={(v) => offerFor && move.mutate({ id: offerFor.id, stage: "offered", offered_ctc: Number(v.ctc.replace(/[^\d.]/g, "")) || 0 }, { onSettled: () => setOfferFor(null) })}
        isLoading={move.isPending}
        title={`Offer for ${offerFor?.full_name ?? "this candidate"}`}
        confirmText="Move to offered"
        fields={[{ name: "ctc", label: "Offered annual CTC (₹)", defaultValue: String(offerFor?.offered_ctc || ""), required: true, hint: "Numbers only, for example 1200000", validate: (val) => Number.isFinite(Number(val.replace(/[^\d.]/g, ""))) ? null : "Enter a valid amount" }]}
      />
      {emailing && <EmailComposer token={token} candidateIds={selected} roles={roles.data ?? []} onClose={() => { setEmailing(false); setSelected([]); }} />}
    </div>
  );
}

type RoleLite = { id: string; title: string; jd_text?: string; client_id?: string | null };

function AddCandidate({ token, model, roles, onClose, onSaved }: { token: string; model: HiringModel; roles: RoleLite[]; onClose: () => void; onSaved: () => void }) {
  const capabilities = workspaceCapabilities(model);
  const [f, setF] = useState({ full_name: "", email: "", phone: "", current_company: "", experience_years: 0, skills: "", source: "manual", role_id: "", resume_text: "", resume_name: "" });
  const [clientId, setClientId] = useState("");
  const clients = useQuery({ queryKey: ["ats-clients", token], enabled: !!token, queryFn: () => fnListClients({ data: { token } }) });
  const clientList = (clients.data ?? []) as Array<{ id: string; name: string }>;
  const shownRoles = clientId ? roles.filter((r) => r.client_id === clientId) : roles;
  const [parsing, setParsing] = useState(false);
  const [dup, setDup] = useState<{ full_name: string; email: string } | null>(null);
  const save = useMutation({
    mutationFn: (force: boolean) => fnSaveCandidate({ data: { token, ...f, role_id: f.role_id || null, force } }),
    onSuccess: async (r) => {
      if (r.duplicate) { setDup(r.duplicate); return; }
      toast.success("Candidate added");
      const id = r.candidate?.id;
      if (id && f.role_id && f.resume_text.trim().length >= 30) {
        toast.promise(fnScreenSavedCandidate({ data: { token, candidate_id: id, role_id: f.role_id } }).then(onSaved), { loading: "Matching CV to JD…", success: "AI match score saved", error: (e) => (e instanceof Error ? e.message : "Could not score CV") });
      }
      onSaved();
      onClose();
    },
    onError: (e) => handleApiError(e, "Could not save candidate"),
  });
  async function onFile(file: File) {
    setParsing(true);
    try {
      const text = await extractJdText(file);
      const p = parseResume(text);
      setF((x) => ({ ...x, full_name: p.name || x.full_name, email: p.email || x.email, phone: p.phone || x.phone, current_company: p.company || x.current_company, skills: skillsFrom(text) || x.skills, experience_years: expFrom(text) || x.experience_years, resume_text: text, resume_name: file.name, source: "resume" }));
      toast.success("Résumé read — check the fields");
    } catch { toast.error("Could not read that file"); }
    setParsing(false);
  }
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title="Add candidate" onClose={onClose}>
      <div className="space-y-3">
        <label className={`${btnGhost} w-full cursor-pointer`}>
          <Upload className="size-3.5" /> {parsing ? "Reading résumé…" : f.resume_name || "Upload résumé (PDF / DOCX) to auto-fill"}
          <input type="file" hidden accept=".pdf,.doc,.docx,.txt" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" className="sm:col-span-2"><input className={inputCls} value={f.full_name} onChange={set("full_name")} /></Field>
          <Field label="Email"><input className={inputCls} value={f.email} onChange={set("email")} /></Field>
          <Field label="Phone"><input className={inputCls} value={f.phone} onChange={set("phone")} /></Field>
          <Field label="Current company"><input className={inputCls} value={f.current_company} onChange={set("current_company")} /></Field>
          <Field label="Experience (years)"><input type="number" className={inputCls} value={f.experience_years} onChange={(e) => setF({ ...f, experience_years: Number(e.target.value) })} /></Field>
          <Field label="Skills" className="sm:col-span-2"><input className={inputCls} value={f.skills} onChange={set("skills")} placeholder="comma separated" /></Field>
          {capabilities.clients && <Field label="Sourced for client"><select className={inputCls} value={clientId} onChange={(e) => { setClientId(e.target.value); setF({ ...f, role_id: "" }); }}><option value="">All clients…</option>{clientList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
          <Field label="Role"><select className={inputCls} value={f.role_id} onChange={(e) => { const r = roles.find((x) => x.id === e.target.value); setF({ ...f, role_id: e.target.value }); if (r?.client_id) setClientId(r.client_id); }}><option value="">—</option>{shownRoles.map((r) => <option key={r.id} value={r.id}>{r.title}{!clientId && r.client_id ? ` · ${clientList.find((c) => c.id === r.client_id)?.name ?? ""}` : ""}</option>)}</select></Field>
          {clientId && !shownRoles.length && <p className="sm:col-span-2 text-xs text-muted-foreground">This client has no roles yet — add one in the Roles tab so the candidate can be linked to it.</p>}
          <Field label="Source" className="sm:col-span-2"><select className={inputCls} value={f.source} onChange={set("source")}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        </div>
        {dup && (
          <div className="rounded-lg border border-primary/60 bg-primary/10 p-3 text-xs text-foreground">
            Possible duplicate: <b>{dup.full_name}</b> ({dup.email}) already exists.
            <button className="ml-2 underline" onClick={() => save.mutate(true)}>Save anyway</button>
          </div>
        )}
        <button className={`${btnPrimary} w-full`} disabled={!f.full_name || save.isPending} onClick={() => save.mutate(false)}>Save candidate</button>
      </div>
    </Modal>
  );
}

const pick = (row: Record<string, unknown>, ...keys: string[]) => {
  for (const k of Object.keys(row)) if (keys.some((x) => k.toLowerCase().replace(/[^a-z]/g, "").includes(x))) return String(row[k] ?? "").trim();
  return "";
};

function ImportModal({ token, roles, defaultSource, onClose, onDone }: { token: string; roles: RoleLite[]; defaultSource: string; onClose: () => void; onDone: () => void }) {
  const [source, setSource] = useState(defaultSource);
  const [roleId, setRoleId] = useState("");
  const [rows, setRows] = useState<Array<{ full_name: string; email: string; phone: string; current_company: string; experience_years: number; skills: string; resume_text?: string; resume_name?: string }>>([]);
  const [busy, setBusy] = useState(false);

  async function onSheet(file: File) {
    const XLSX = await import("xlsx");
    const wb = XLSX.read(await file.arrayBuffer());
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]!]!);
    setRows(json.map((r) => ({
      full_name: pick(r, "name", "candidate"),
      email: pick(r, "email", "mail"),
      phone: pick(r, "phone", "mobile", "contact"),
      current_company: pick(r, "company", "employer", "organization"),
      experience_years: Number(pick(r, "experience", "exp").replace(/[^\d.]/g, "")) || 0,
      skills: pick(r, "skill", "keyskills"),
    })).filter((r) => r.full_name));
  }
  async function onResumes(files: FileList) {
    setBusy(true);
    const out: typeof rows = [];
    for (const file of Array.from(files).slice(0, 50)) {
      try {
        const text = await extractJdText(file);
        const p = parseResume(text);
        out.push({ full_name: p.name || file.name.replace(/\.[^.]+$/, ""), email: p.email, phone: p.phone, current_company: p.company, experience_years: expFrom(text), skills: skillsFrom(text), resume_text: text, resume_name: file.name });
      } catch { /* skip unreadable */ }
    }
    setRows(out);
    setSource(source === "excel" ? "bulk" : source);
    setBusy(false);
  }
  const run = useMutation({
    mutationFn: () => fnBulkImport({ data: { token, rows: rows.map((r) => ({ ...r, source })), source, role_id: roleId || null } }),
    onSuccess: (r) => {
      toast.success(`${r.created} imported${r.skipped.length ? `, ${r.skipped.length} duplicates skipped` : ""}`);
      onDone();
      onClose();
    },
    onError: (e) => handleApiError(e, "Import failed"),
  });
  return (
    <Modal title="Import candidates" onClose={onClose} wide>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Source"><select className={inputCls} value={source} onChange={(e) => setSource(e.target.value)}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Link to role"><select className={inputCls} value={roleId} onChange={(e) => setRoleId(e.target.value)}><option value="">—</option>{roles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</select></Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={`${btnGhost} cursor-pointer py-6`}><FileSpreadsheet className="size-4" /> Excel / CSV (Naukri, LinkedIn exports)
            <input type="file" hidden accept=".xlsx,.xls,.csv" onChange={(e) => e.target.files?.[0] && onSheet(e.target.files[0])} />
          </label>
          <label className={`${btnGhost} cursor-pointer py-6`}><Upload className="size-4" /> {busy ? "Reading résumés…" : "Many résumés (PDF / DOCX)"}
            <input type="file" hidden multiple accept=".pdf,.doc,.docx,.txt" onChange={(e) => e.target.files && onResumes(e.target.files)} />
          </label>
        </div>
        <p className="text-[11px] text-muted-foreground">Columns are matched automatically: Name, Email, Phone/Mobile, Company, Experience, Skills. Naukri and LinkedIn imports go to the review queue first. Duplicates (same email or phone) are skipped.</p>
        {rows.length > 0 && (
          <div className="max-h-64 overflow-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-background text-muted-foreground"><tr>{["Name", "Email", "Phone", "Company", "Exp"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
              <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-border/50"><td className="p-2 text-foreground">{r.full_name}</td><td className="p-2">{r.email}</td><td className="p-2">{r.phone}</td><td className="p-2">{r.current_company}</td><td className="p-2">{r.experience_years}</td></tr>)}</tbody>
            </table>
          </div>
        )}
        <button className={`${btnPrimary} w-full`} disabled={!rows.length || run.isPending} onClick={() => run.mutate()}>Import {rows.length} candidates</button>
      </div>
    </Modal>
  );
}

function MatchCell({ token, c, roles, onDone }: { token: string; c: Cand; roles: RoleLite[]; onDone: () => void }) {
  const [job, setJob] = useState("");
  const run = useMutation({
    mutationFn: (role_id: string) => fnScreenSavedCandidate({ data: { token, candidate_id: c.id, role_id } }),
    onSuccess: (r) => { toast.success(`AI match: ${r.score ?? "saved"}`); onDone(); },
    onError: (e) => handleApiError(e, "Could not score CV"),
  });
  if (c.ai_score !== null && c.ai_score !== undefined) return <span className="text-primary">{c.ai_recommendation ? `${c.ai_recommendation} · ` : ""}{Number(c.ai_score)}</span>;
  if ((c.resume_text ?? "").trim().length < 30) return <span className="text-muted-foreground" title="Upload a CV to get a match score">No CV</span>;
  if (run.isPending) return <span className="text-muted-foreground">Matching…</span>;
  if (c.role_id) return <Button compact size="sm" variant="outline" onClick={() => run.mutate(c.role_id!)}>Score now</Button>;
  return (
    <div className="flex min-w-40 flex-col gap-1">
      <select aria-label={`Job to analyse ${c.full_name} against`} className="min-h-8 rounded border border-border bg-background px-2 text-xs" value={job} onChange={(e) => setJob(e.target.value)}>
        <option value="">Select JD…</option>
        {roles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
      </select>
      <Button compact size="sm" variant="outline" disabled={!job} onClick={() => run.mutate(job)}>Analyse for JD</Button>
    </div>
  );
}
