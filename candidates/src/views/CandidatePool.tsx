import { useState } from "react";
import type { ChangeEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Briefcase, ChevronLeft, ChevronRight, FileSearch, GitCompare, Loader2, RefreshCw, Send, Upload, UserPlus, Users } from "lucide-react";
import { Badge, Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, EmptyState, ErrorState, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, TableSkeleton, initials, rangeText, SearchInput, useDebouncedValue } from "@pie/ui";
import { buildCompareUrl, candidatePoolApi, hireRpc } from "@pie/api-client";
import type { PoolCandidate } from "@pie/api-client";
import { hasFeature, useAuth } from "@pie/auth";

interface HireRole {
  id: string;
  title: string;
  status?: string;
}

const PAGE_SIZE = 20;

function scoreClass(score: number | null | undefined) {
  if (score == null) return "bg-muted text-muted-foreground";
  if (score >= 75) return "bg-success/12 text-success";
  if (score >= 50) return "bg-warning/12 text-warning";
  return "bg-destructive/10 text-destructive-text";
}

export function ScoreBadge({ score, label = "PIE" }: { score: number | null | undefined; label?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums ${scoreClass(score)}`} data-testid="pie-score">
      {label} {score ?? "—"}
    </span>
  );
}

function refreshCandidateData(client: ReturnType<typeof useQueryClient>) {
  void client.invalidateQueries({ queryKey: ["dashboard-unified"] });
  void client.invalidateQueries({ queryKey: ["candidate-pool"] });
}

export function AddCandidateDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const qc = useQueryClient();
  const [mode, setMode] = useState<"manual" | "cv">("manual");
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", current_company: "", skills: "" });
  const [file, setFile] = useState<File | null>(null);

  const reset = () => {
    setForm({ full_name: "", email: "", phone: "", current_company: "", skills: "" });
    setFile(null);
  };

  const save = useMutation({
    mutationFn: () => {
      const trimmed = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
      if (mode === "cv") {
        if (!file) throw new Error("Choose a CV file");
        return candidatePoolApi.upload(file, { full_name: trimmed.full_name, email: trimmed.email, phone: trimmed.phone });
      }
      if (!trimmed.full_name) throw new Error("Full name is required");
      return candidatePoolApi.create(trimmed as { full_name: string });
    },
    onSuccess: (c) => {
      toast.success(c.created ? `${c.full_name} added to the candidate pool` : `${c.full_name} already exists — record reused`);
      refreshCandidateData(qc);
      reset();
      onOpenChange(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Candidate</DialogTitle>
          <DialogDescription>Saved once to the common pool and usable in PIE screening and PIE Hire.</DialogDescription>
        </DialogHeader>
        <div role="group" aria-label="Add candidate using" className="flex flex-wrap gap-2">
          <Button type="button" size="sm" aria-pressed={mode === "manual"} variant={mode === "manual" ? "secondary" : "outline"} onClick={() => setMode("manual")}>
            <UserPlus aria-hidden="true" /> Enter details
          </Button>
          <Button type="button" size="sm" aria-pressed={mode === "cv"} variant={mode === "cv" ? "secondary" : "outline"} onClick={() => setMode("cv")}>
            <Upload aria-hidden="true" /> Upload CV
          </Button>
        </div>
        <form
          className="space-y-3"
          onSubmit={(e) => { e.preventDefault(); save.mutate(); }}
          data-testid="add-candidate-form"
        >
          {mode === "cv" && (
            <div className="space-y-1">
              <Label htmlFor="pool-cv">CV (PDF / DOCX)</Label>
              <Input id="pool-cv" type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <p className="text-xs text-muted-foreground">Email and phone are read from the CV when left blank.</p>
            </div>
          )}
          <div className="space-y-1">
            <Label htmlFor="pool-name">Full name{mode === "manual" ? " *" : ""}</Label>
            <Input id="pool-name" value={form.full_name} onChange={set("full_name")} maxLength={120} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="pool-email">Email</Label>
              <Input id="pool-email" type="email" value={form.email} onChange={set("email")} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="pool-phone">Phone</Label>
              <Input id="pool-phone" value={form.phone} onChange={set("phone")} maxLength={30} />
            </div>
          </div>
          {mode === "manual" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="pool-company">Current company</Label>
                <Input id="pool-company" value={form.current_company} onChange={set("current_company")} maxLength={120} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="pool-skills">Skills</Label>
                <Input id="pool-skills" value={form.skills} onChange={set("skills")} placeholder="python, sql" maxLength={600} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Loader2 className="h-4 w-4 mr-1 animate-spin" />} Save to pool
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SendToAtsDialog({ candidate, onClose }: { candidate: PoolCandidate | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [roleId, setRoleId] = useState("");
  const [analysisId, setAnalysisId] = useState("auto");
  const roles = useQuery({
    queryKey: ["pool-hire-roles"],
    queryFn: () => hireRpc<HireRole[]>("fnListRoles", {}),
    enabled: !!candidate,
  });
  const completed = (candidate?.screening.history || []).filter((h) => h.status === "COMPLETED");
  const send = useMutation({
    mutationFn: () => candidatePoolApi.sendToAts(candidate!.id, roleId, analysisId === "auto" ? null : Number(analysisId)),
    onSuccess: (r) => {
      toast.success(`${candidate?.full_name} added to ${r.role_title || "the role"}${r.analysis_id ? " with their PIE score" : ""}`);
      refreshCandidateData(qc);
      setRoleId("");
      setAnalysisId("auto");
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const roleList = (Array.isArray(roles.data) ? roles.data : []).filter((r) => r.status !== "closed");

  return (
    <Dialog open={!!candidate} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send to ATS Role</DialogTitle>
          <DialogDescription>
            Add {candidate?.full_name} to a PIE Hire pipeline — no re-upload; the PIE screening travels with them.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Role</Label>
            <Select value={roleId} onValueChange={setRoleId} disabled={roles.isLoading}>
              <SelectTrigger data-testid="ats-role-picker">
                <SelectValue placeholder={roles.isLoading ? "Loading roles..." : "Choose a role"} />
              </SelectTrigger>
              <SelectContent>
                {roleList.map((r) => (
                  <SelectItem key={r.id} value={r.id}>{r.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {roles.isError && <p className="text-xs text-destructive-text">Could not load ATS roles.</p>}
            {!roles.isLoading && !roles.isError && roleList.length === 0 && (
              <p className="text-xs text-muted-foreground">No open roles yet — create one in PIE Hire or enable hiring on a JD.</p>
            )}
          </div>
          {completed.length > 0 && (
            <div className="space-y-1">
              <Label>Attach PIE screening</Label>
              <Select value={analysisId} onValueChange={setAnalysisId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Best match for the role (automatic)</SelectItem>
                  {completed.map((h) => (
                    <SelectItem key={h.analysis_id} value={String(h.analysis_id)}>
                      {h.job_title || "Screening"} · score {h.score ?? "—"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => send.mutate()} disabled={!roleId || send.isPending} data-testid="send-to-ats-submit">
            {send.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Send className="h-4 w-4 mr-1" />} Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function CandidatePool() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const prefix = pathname.startsWith("/user") ? "/user" : "/admin";
  const { user } = useAuth();
  const canPie = hasFeature(user, "PIE");
  const canHire = hasFeature(user, "HIRE");
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [sending, setSending] = useState<PoolCandidate | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim());

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["candidate-pool", page, debouncedSearch],
    queryFn: () => candidatePoolApi.list(page, PAGE_SIZE, debouncedSearch || undefined),
  });
  const sync = useMutation({
    mutationFn: () => candidatePoolApi.syncFromScreening(),
    onSuccess: (r) => {
      toast.success(r.linked ? `Added ${r.linked} screened CV${r.linked === 1 ? "" : "s"} to the pool` : "All screened CVs are already in the pool");
      refreshCandidateData(qc);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const cols = 3 + (canPie ? 1 : 0) + (canHire ? 1 : 0);

  return (
    <div data-testid="candidate-pool" className="@container">
      <div className="mb-4 flex flex-col gap-3 @3xl:flex-row @3xl:items-center">
        <SearchInput
          className="min-w-0 sm:max-w-none @3xl:flex-1"
          label="Search candidate pool"
          placeholder="Search name, email, phone, skills or company…"
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
        />
        <div className="flex flex-wrap gap-2">
          {canPie && (
            <Button variant="outline" onClick={() => sync.mutate()} disabled={sync.isPending} title="Link CVs analysed before the common pool existed">
              {sync.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RefreshCw aria-hidden="true" />} Import screened CVs
            </Button>
          )}
          <Button onClick={() => setAdding(true)} data-testid="add-candidate">
            <UserPlus aria-hidden="true" /> Add candidate
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-card border border-border bg-card shadow-card">
        <table className="data-table @max-4xl:block @max-4xl:[&_tbody]:block @max-4xl:[&_tr:has(td[colspan])]:block @max-4xl:[&_td]:block">
          <thead className="@max-4xl:sr-only">
            <tr>
              <th>Candidate</th>
              <th>Contact</th>
              {canPie && <th>PIE Screening</th>}
              {canHire && <th>Hire Roles</th>}
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={cols}><TableSkeleton rows={5} columns={Math.min(cols, 6)} /></td></tr>
            ) : isError ? (
              <tr><td colSpan={cols}><ErrorState title="Couldn't load candidates" error={error} onRetry={() => refetch()} /></td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={cols}>
                {debouncedSearch ? (
                  <EmptyState title="No candidates match your search" description="Try a name, email or skill."
                    action={<Button size="sm" variant="outline" onClick={() => { setSearch(""); setPage(1); }}>Clear search</Button>} />
                ) : (
                  <EmptyState icon={Users} title="No candidates yet"
                    description="Add one here, analyse CVs in PIE, or add candidates in PIE Hire. They all land in this pool."
                    action={<Button size="sm" onClick={() => setAdding(true)}>Add candidate</Button>} />
                )}
              </td></tr>
            ) : (
              items.map((c) => {
                const latest = c.screening.latest;
                return (
                  <tr key={c.id} className="[overflow-wrap:anywhere] @max-4xl:grid @max-4xl:gap-3 @max-4xl:border-b @max-4xl:border-border @max-4xl:p-4 @max-4xl:last:border-0 @max-4xl:[&>td]:border-0 @max-4xl:[&>td]:p-0 @lg:grid-cols-2" data-testid="pool-row">
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-xs font-semibold text-ink-foreground" aria-hidden="true">{initials(c.full_name)}</span>
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground">{c.full_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {[c.current_company, c.source?.toLowerCase().replace(/_/g, " ")].filter(Boolean).join(" · ")}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="text-sm text-muted-foreground @max-lg:-mt-2 @max-lg:ml-12">
                      <div>{c.email || "—"}</div>
                      {c.phone && <div className="text-xs">{c.phone}</div>}
                    </td>
                    {canPie && (
                      <td>
                        <p aria-hidden="true" className="label-mono mb-1 text-muted-foreground @4xl:hidden">PIE screening</p>
                        {latest ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <ScoreBadge score={latest.score} />
                              <span className="text-xs text-muted-foreground">{latest.job_title}</span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {c.screening.count} screening{c.screening.count === 1 ? "" : "s"}
                              {c.screening.best_score != null && c.screening.count > 1 ? ` · best ${c.screening.best_score}` : ""}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">{c.screening.count ? "Analysis in progress" : "Not screened"}</span>
                        )}
                      </td>
                    )}
                    {canHire && (
                      <td>
                        <p aria-hidden="true" className="label-mono mb-1 text-muted-foreground @4xl:hidden">Hire roles</p>
                        <div className="flex flex-wrap gap-1">
                          {c.hire.filter((h) => h.role_id).length === 0 ? (
                            <span className="text-xs text-muted-foreground">{c.hire.length ? "In ATS (no role)" : "—"}</span>
                          ) : (
                            c.hire.filter((h) => h.role_id).map((h) => (
                              <Badge key={`${h.hire_candidate_id}-${h.role_id}`} variant="secondary" className="whitespace-normal text-xs" data-testid="hire-role-badge">
                                <Briefcase className="mr-1 size-3 shrink-0" aria-hidden="true" /> {h.role_title || "Role"} · {h.stage}
                                {h.review_status === "pending" ? " (review)" : ""}
                              </Badge>
                            ))
                          )}
                        </div>
                      </td>
                    )}
                    <td className="col-span-full @4xl:w-[230px]">
                      <div className="flex flex-wrap gap-1 @4xl:justify-end [&_button]:gap-1.5 [&_button]:px-2.5 [&_svg]:mr-0">
                        {canPie && latest && (
                          <Button size="sm" variant="ghost" title="Open CV analysis report"
                            onClick={() => navigate(`${prefix}/report/${latest.analysis_id}${latest.job_description_id ? `/${latest.job_description_id}` : ""}`)}>
                            <FileSearch className="h-4 w-4 mr-1" /> Report
                          </Button>
                        )}
                        {canPie && latest?.job_description_id && (
                          <Button size="sm" variant="ghost" title="Compare with other candidates for this JD"
                            onClick={() => navigate(buildCompareUrl(prefix, [latest.analysis_id], latest.job_description_id))}>
                            <GitCompare className="h-4 w-4 mr-1" /> Compare
                          </Button>
                        )}
                        {canPie && !latest && (
                          <Button size="sm" variant="ghost" onClick={() => navigate(`${prefix}/analysis`)} title="Run CV analysis">
                            <FileSearch className="h-4 w-4 mr-1" /> Analyse CV
                          </Button>
                        )}
                        {canHire && (
                          <Button size="sm" variant="outline" onClick={() => setSending(c)} data-testid="send-to-ats">
                            <Send className="h-4 w-4 mr-1" /> Send to ATS Role
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!isLoading && !isError && total > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground" aria-live="polite">{rangeText(page, PAGE_SIZE, total, "candidates")}</span>
          {totalPages > 1 && <div className="flex items-center gap-1">
            <Button aria-label="Previous page" variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs text-muted-foreground px-2">Page {page} of {totalPages}</span>
            <Button aria-label="Next page" variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>}
        </div>
      )}

      <AddCandidateDialog open={adding} onOpenChange={setAdding} />
      {canHire && <SendToAtsDialog candidate={sending} onClose={() => setSending(null)} />}
    </div>
  );
}
