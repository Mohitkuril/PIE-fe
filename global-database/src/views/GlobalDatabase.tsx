import { useEffect, useState } from "react";
import {
  Button, collectErrors, ConfirmModal, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, emailError, EmptyState,
  ErrorState, Field, focusFirstError, initials, InkPanel, Input, Label, Page, PageHeader, rangeText, requiredError, SearchInput,
  SectionCard, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSkeleton, useDebouncedValue,
} from "@pie/ui";
import { Upload, Edit, Eye, User, FileText, Loader2, X, Trash2, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { toast } from "sonner";
import { superAdminApi } from "@pie/api-client";
import type { CandidateApiItem } from "@pie/api-client";

const PAGE_SIZE = 20;

// A global-database candidate as shown in this screen (mapped from CandidateApiItem).
interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  currentCompany: string;
  skills: string;
  currentCTC?: string;
  expectedCTC?: string;
  location?: string;
  noticePeriod?: string;
  resumeUrl?: string;
  resumeName?: string;
  resumeFile?: File;
}

type FieldKey = "name" | "email" | "phone" | "currentCompany" | "skills" | "currentCTC" | "expectedCTC" | "location" | "noticePeriod";

/** The candidate form, shared by Add and Edit. */
const FIELDS: { key: FieldKey; label: string; required?: boolean; type?: string; wide?: boolean; hint?: string }[] = [
  { key: "name", label: "Name", required: true },
  { key: "email", label: "Email", required: true, type: "email" },
  { key: "phone", label: "Phone No", required: true, type: "tel" },
  { key: "location", label: "Location" },
  { key: "currentCompany", label: "Current Company", required: true },
  { key: "noticePeriod", label: "Notice Period (Days)", type: "number", hint: "90 days at most" },
  { key: "currentCTC", label: "Current CTC", hint: "In lakhs; LPA is added" },
  { key: "expectedCTC", label: "Expected CTC", hint: "In lakhs; LPA is added" },
  { key: "skills", label: "Skills", required: true, wide: true },
];

/** Map one API candidate onto the row this screen shows. */
function toCandidate(item: CandidateApiItem): Candidate {
  return {
    id: item.id?.toString(),
    name: item.name,
    email: item.email,
    phone: item.phone_number,
    currentCompany: item.current_company,
    skills: item.skills,
    currentCTC: item.current_ctc,
    expectedCTC: item.expected_ctc,
    location: item.location,
    noticePeriod: item.notice_period,
    resumeUrl: item.resume_file_path,
    resumeName: item.resume_file_path ? item.resume_file_path.split('/').pop() : undefined,
  };
}

function validate(c: Partial<Candidate>) {
  return collectErrors({
    name: requiredError(c.name || "", "Name"),
    email: emailError(c.email || ""),
    phone: requiredError(c.phone || "", "Phone number"),
    currentCompany: requiredError(c.currentCompany || "", "Current company"),
    skills: requiredError(c.skills || "", "Skills"),
    noticePeriod: (() => {
      const n = parseInt(c.noticePeriod || "", 10);
      return !isNaN(n) && n > 90 ? "Notice period can't be more than 90 days" : null;
    })(),
  });
}

const withLpa = (ctc?: string) => (ctc && !ctc.toUpperCase().includes("LPA") ? `${ctc} LPA` : ctc || "");

function payloadOf(c: Partial<Candidate>) {
  return {
    skills: c.skills,
    notice_period: c.noticePeriod || "",
    expected_ctc: withLpa(c.expectedCTC),
    name: c.name,
    current_ctc: withLpa(c.currentCTC),
    location: c.location || "",
    current_company: c.currentCompany,
    phone_number: c.phone,
    email: c.email,
  };
}

function CandidateFields({ prefix, value, errors, onChange }: {
  prefix: "add-" | "edit-";
  value: Partial<Candidate>;
  errors: Record<string, string | undefined>;
  onChange: (key: FieldKey, v: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {FIELDS.map((f) => (
        <Field key={f.key} id={`${prefix}${f.key}`} label={f.label} error={errors[f.key]} required={f.required} hint={f.hint} className={f.wide ? "sm:col-span-2" : undefined}>
          <Input type={f.type} min={f.type === "number" ? 0 : undefined} max={f.type === "number" ? 90 : undefined} value={value[f.key] || ""} onChange={(e) => onChange(f.key, e.target.value)} />
        </Field>
      ))}
    </div>
  );
}

export default function GlobalDatabase() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebouncedValue(searchQuery, 500);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    superAdminApi.getCandidates(page, PAGE_SIZE, debouncedSearch)
      .then((data) => {
        if (cancelled) return;
        setCandidates((data.items || []).map(toCandidate));
        setTotal(data.total || 0);
      })
      .catch((error: unknown) => { if (!cancelled) setLoadError(error instanceof Error ? error : new Error("Failed to load candidates")); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [page, debouncedSearch, reloadKey]);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  // The open candidate, its saved copy (to undo a cancelled edit), and whether it is being edited.
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [savedCandidate, setSavedCandidate] = useState<Candidate | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newCandidate, setNewCandidate] = useState<Partial<Candidate>>({});
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloadingResume, setIsDownloadingResume] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(Date.now());
  const [addErrors, setAddErrors] = useState<Record<string, string | undefined>>({});
  const [editErrors, setEditErrors] = useState<Record<string, string | undefined>>({});

  const openDetails = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setSavedCandidate(candidate);
    setIsEditing(false);
    setEditErrors({});
    setIsDetailsModalOpen(true);
  };

  const cancelEdit = () => {
    setSelectedCandidate(savedCandidate);
    setIsEditing(false);
    setEditErrors({});
  };

  // Parse an uploaded CV with the API and prefill the add-candidate form.
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsParsing(true);
    try {
      const response = await superAdminApi.parseCV(file);
      const data = response.data || {};
      const cleanVal = <T,>(val: T): T | "" => {
        if (!val) return "";
        if (typeof val === "string" && val.toLowerCase() === "not stated") return "";
        return val;
      };
      setNewCandidate(prev => ({
        ...prev,
        name: cleanVal(data.name),
        email: cleanVal(data.email),
        phone: cleanVal(data.phone_number),
        currentCompany: cleanVal(data.current_company),
        skills: cleanVal(data.skills),
        currentCTC: cleanVal(data.current_ctc),
        expectedCTC: cleanVal(data.expected_ctc),
        location: cleanVal(data.location),
        noticePeriod: cleanVal(data.notice_period),
        resumeName: file.name,
        resumeFile: file,
      }));
      setAddErrors({});
      toast.success("Details extracted. Check them, then save.");
    } catch (error: unknown) {
      let errorMsg = (error as Error).message || "Failed to parse CV";
      if (errorMsg.includes("503") || errorMsg.includes("UNAVAILABLE") || errorMsg.includes("high demand")) {
        errorMsg = "Parse fails, please retry.";
      }
      toast.error(errorMsg);
      setNewCandidate(prev => ({ ...prev, resumeName: file.name, resumeFile: file }));
    } finally {
      setIsParsing(false);
    }
  };

  const handleReupload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedCandidate) {
      setSelectedCandidate({ ...selectedCandidate, resumeName: file.name, resumeFile: file });
      toast.info("New resume attached. Save to keep it.");
    }
  };

  const handleSaveNewCandidate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const found = validate(newCandidate);
    setAddErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found, "add-");
      return;
    }
    setIsSaving(true);
    try {
      const response = await superAdminApi.saveCandidate(newCandidate.resumeFile, payloadOf(newCandidate));
      // Show the saved row straight away; if the API did not echo the new id, reload the list instead.
      if (response?.id) {
        const saved = toCandidate(response);
        setCandidates([{ ...saved, resumeName: newCandidate.resumeName || saved.resumeName }, ...candidates]);
        setTotal((t) => t + 1);
      } else {
        reload();
      }
      setIsUploadModalOpen(false);
      setNewCandidate({});
      setAddErrors({});
      toast.success("Candidate added to Global Database!");
    } catch (error: unknown) {
      toast.error((error as Error).message || "Failed to save candidate");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateCandidate = async () => {
    if (!selectedCandidate) return;
    const found = validate(selectedCandidate);
    setEditErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found, "edit-");
      return;
    }
    setIsSaving(true);
    try {
      const payload = { ...payloadOf(selectedCandidate), auto_extract: false };
      const response = await superAdminApi.updateCandidate(selectedCandidate.id, payload, selectedCandidate.resumeFile || null);
      const updated: Candidate = {
        ...selectedCandidate,
        currentCTC: payload.current_ctc,
        expectedCTC: payload.expected_ctc,
        resumeFile: undefined,
        resumeUrl: response?.resume_file_path || selectedCandidate.resumeUrl,
        resumeName: response?.resume_file_path ? response.resume_file_path.split('/').pop() : selectedCandidate.resumeName,
      };
      setCandidates(candidates.map(c => c.id === selectedCandidate.id ? updated : c));
      setSelectedCandidate(updated);
      setSavedCandidate(updated);
      setIsEditing(false);
      setEditErrors({});
      toast.success("Candidate details updated!");
    } catch (error: unknown) {
      toast.error((error as Error).message || "Failed to update candidate");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCandidate = async () => {
    if (!candidateToDelete) return;
    setIsDeleting(true);
    try {
      await superAdminApi.deleteCandidate(candidateToDelete);
      setCandidates(candidates.filter(c => c.id !== candidateToDelete));
      setTotal((t) => Math.max(0, t - 1));
      if (selectedCandidate?.id === candidateToDelete) setIsDetailsModalOpen(false);
      toast.success("Candidate deleted successfully!");
      setCandidateToDelete(null);
    } catch (error: unknown) {
      toast.error((error as Error).message || "Failed to delete candidate");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!selectedCandidate?.id) return;
    setIsDownloadingResume(true);
    try {
      const blob = await superAdminApi.downloadCandidateResume(selectedCandidate.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = selectedCandidate.resumeName || "resume.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error: unknown) {
      toast.error((error as Error).message || "Failed to download resume");
    } finally {
      setIsDownloadingResume(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const openAdd = () => { setNewCandidate({}); setAddErrors({}); setFileInputKey(Date.now()); setIsUploadModalOpen(true); };
  const sel = selectedCandidate;

  return (
    <Page>
      <PageHeader eyebrow="Super Admin" title="Global Database" description="Every candidate across the platform. Search, open, edit or add a CV." />

      <InkPanel
        eyebrow="Talent pool"
        title={isLoading && !total ? "Loading candidates…" : `${total} candidate${total === 1 ? "" : "s"}${debouncedSearch ? ` matching “${debouncedSearch}”` : " on the platform"}`}
        description="Upload a CV and PIE fills in the details for you to check."
        labelledBy="global-db-heading"
        actions={
          <Button onClick={openAdd} className="gap-2">
            <Upload className="h-4 w-4" aria-hidden="true" /> Add resume / CV
          </Button>
        }
      >
        <div className="p-(--panel-gutter)">
          <SearchInput
            className="sm:max-w-none [&_input]:bg-card [&_input]:text-foreground"
            label="Search candidates"
            placeholder="Search by name or email…"
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
          />
        </div>
      </InkPanel>

      <SectionCard>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Candidate</TableHead>
              <TableHead>Phone No</TableHead>
              <TableHead>Current Company</TableHead>
              <TableHead>Skills</TableHead>
              <TableHead>Current CTC</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="p-0"><TableSkeleton rows={6} columns={6} /></TableCell></TableRow>
            ) : loadError ? (
              <TableRow><TableCell colSpan={6}><ErrorState title="Couldn't load candidates" error={loadError} onRetry={reload} /></TableCell></TableRow>
            ) : candidates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <EmptyState icon={User} title="No candidates found"
                    description={searchQuery ? "Try a different search." : "Add a resume to start the global database."}
                    action={searchQuery ? <Button size="sm" variant="outline" onClick={() => { setSearchQuery(""); setPage(1); }}>Clear search</Button> : undefined} />
                </TableCell>
              </TableRow>
            ) : (
              candidates.map((candidate) => (
                <TableRow key={candidate.id} className="cursor-pointer" onClick={() => openDetails(candidate)}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-xs font-semibold text-ink-foreground" aria-hidden="true">
                        {initials(candidate.name)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-medium text-foreground">{candidate.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{candidate.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs">{candidate.phone || "—"}</TableCell>
                  <TableCell>{candidate.currentCompany || "—"}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-sm text-muted-foreground" title={candidate.skills}>{candidate.skills || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs">{candidate.currentCTC || "—"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" aria-label={`View ${candidate.name}`} onClick={(e) => { e.stopPropagation(); openDetails(candidate); }}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${candidate.name}`} disabled={isDeleting && candidateToDelete === candidate.id}
                        onClick={(e) => { e.stopPropagation(); setCandidateToDelete(candidate.id); }}>
                        <Trash2 className="h-4 w-4 text-destructive-text" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {!isLoading && !loadError && total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-(--panel-gutter) py-3 text-xs text-muted-foreground">
            <span aria-live="polite">{rangeText(page, PAGE_SIZE, total, "candidates")}</span>
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <Button aria-label="Previous page" variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Button>
                <span className="font-mono">Page {page} of {totalPages}</span>
                <Button aria-label="Next page" variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
        )}
      </SectionCard>

      {/* Add candidate */}
      <Dialog open={isUploadModalOpen} onOpenChange={(open) => { setIsUploadModalOpen(open); if (!open) setAddErrors({}); }}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-[760px]">
          <DialogHeader>
            <DialogTitle>Add New Candidate</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveNewCandidate} noValidate className="space-y-5">
            <div className="rounded-xl border border-dashed border-border bg-secondary/40 p-4">
              <Label htmlFor="resume" className="label-mono text-muted-foreground">Resume / CV (optional) · PDF, DOC or DOCX</Label>
              <div className="relative mt-2">
                <Input key={fileInputKey} id="resume" type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} disabled={isParsing || isSaving} className="cursor-pointer bg-card pr-10" />
                {!isParsing && newCandidate.resumeName && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewCandidate(prev => ({ ...prev, resumeName: undefined, resumeFile: undefined }));
                      setFileInputKey(Date.now());
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-background p-0.5 text-muted-foreground hover:text-foreground"
                    aria-label="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {isParsing && <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground" role="status"><Loader2 className="h-4 w-4 animate-spin" /> Extracting details from resume…</p>}
              {!isParsing && newCandidate.resumeName && <p className="mt-2 text-sm text-muted-foreground">Attached: {newCandidate.resumeName}</p>}
            </div>

            <CandidateFields prefix="add-" value={newCandidate} errors={addErrors}
              onChange={(key, v) => setNewCandidate((prev) => ({ ...prev, [key]: v }))} />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsUploadModalOpen(false)} disabled={isSaving}>Cancel</Button>
              <Button type="submit" loading={isSaving} disabled={isParsing}>Save candidate</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Candidate details and edit */}
      <Dialog open={isDetailsModalOpen} onOpenChange={(open) => { setIsDetailsModalOpen(open); if (!open) setIsEditing(false); }}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()} className="overflow-hidden p-0 sm:max-w-[760px]">
          {sel && (
            <>
              <div className="bg-ink px-6 pb-5 pt-6 text-ink-foreground">
                <DialogHeader className="space-y-0 text-left">
                  <p className="label-mono text-ink-muted">{isEditing ? "Editing candidate" : "Candidate"}</p>
                  <div className="mt-2 flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink-foreground/10 font-mono text-base font-semibold" aria-hidden="true">{initials(sel.name)}</span>
                    <div className="min-w-0">
                      <DialogTitle className="truncate font-display text-xl text-ink-foreground">{sel.name || "Unnamed candidate"}</DialogTitle>
                      <p className="truncate text-sm text-ink-muted">{sel.email}</p>
                    </div>
                  </div>
                </DialogHeader>
              </div>

              <div className="max-h-[60vh] space-y-5 overflow-y-auto px-6 py-5">
                {isEditing ? (
                  <CandidateFields prefix="edit-" value={sel} errors={editErrors}
                    onChange={(key, v) => setSelectedCandidate({ ...sel, [key]: v })} />
                ) : (
                  <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    {FIELDS.map((f) => (
                      <div key={f.key} className={f.wide ? "sm:col-span-2" : undefined}>
                        <dt className="label-mono text-muted-foreground">{f.label.replace(" (Days)", "")}</dt>
                        <dd className="mt-1 break-words text-sm text-foreground">{sel[f.key] || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-secondary/40 px-4 py-3">
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate text-sm">{sel.resumeName || "No resume uploaded"}</span>
                  {!isEditing && sel.resumeName && (
                    <Button variant="outline" size="sm" className="gap-1.5" onClick={handleDownloadResume} disabled={isDownloadingResume}>
                      {isDownloadingResume ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />} Download
                    </Button>
                  )}
                  {isEditing && (
                    <div className="relative shrink-0">
                      <Input id="reupload" type="file" accept=".pdf,.doc,.docx" onChange={handleReupload} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Upload a new resume" />
                      <Button variant="outline" size="sm" className="pointer-events-none gap-1.5" tabIndex={-1}>
                        <Upload className="h-3.5 w-3.5" /> Upload new
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter className="flex-col-reverse gap-2 border-t border-border px-6 py-4 sm:flex-row sm:justify-between">
                <Button variant="ghost" className="gap-1.5 text-destructive-text" onClick={() => setCandidateToDelete(sel.id)} disabled={isSaving}>
                  <Trash2 className="h-4 w-4" /> Delete
                </Button>
                {isEditing ? (
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={cancelEdit} disabled={isSaving}>Cancel</Button>
                    <Button onClick={handleUpdateCandidate} loading={isSaving}>Save changes</Button>
                  </div>
                ) : (
                  <Button variant="outline" className="gap-1.5" onClick={() => setIsEditing(true)}>
                    <Edit className="h-4 w-4" /> Edit
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmModal
        isOpen={candidateToDelete !== null}
        onClose={() => setCandidateToDelete(null)}
        onConfirm={handleDeleteCandidate}
        title="Delete Candidate"
        description="Are you sure you want to delete this candidate? This action cannot be undone."
        confirmText="Delete"
        isLoading={isDeleting}
      />
    </Page>
  );
}
