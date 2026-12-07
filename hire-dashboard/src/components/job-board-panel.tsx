import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  Briefcase,
  ChevronDown,
  ExternalLink,
  FileUp,
  Globe,
  Pencil,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { AiProcessing, StatCard } from "@pie/hire/components/ui-kit";
import { ShareLink } from "./share-link";
import { JD_ACCEPT, extractJdText } from "@pie/hire/utils/jd-file";
import { JdPhrasePanel } from "./jd-phrase-panel";
import { useJdPhraseAnalysis } from "./use-jd-phrase-analysis";
import { handleApiError } from "@pie/hire/utils/api-error";
import { Badge, BlockSkeleton, Button, ConfirmModal, EmptyState, ErrorState, Field, SearchInput } from "@pie/ui";
import {
  fnCreateJob,
  fnDeleteJob,
  fnGenerateInterviewFromJob,
  fnListJobs,
  fnSetJobStatus,
  fnUpdateJob,
} from "@pie/api-client";

const inputCls =
  "w-full rounded-lg border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/25";

/** Every assessment is proctored video + audio + text, so modes are fixed. */
const FIXED_MODES = ["video"] as const;

type CompanyIntel = {
  research?: {
    company_name?: string;
    what_they_do?: string;
    products?: string[];
    customers?: string;
    tech_or_domain?: string;
    interview_angles?: string[];
  } | null;
  pages?: Array<{ url: string; chars: number; snippet: string }>;
  crawled_at?: string;
};

/** Shows what the crawler actually read from the client site and how it shaped the questions. */
function CompanyIntelPreview({
  research,
  website,
  open,
  onToggle,
}: {
  research: unknown;
  website: string;
  open: boolean;
  onToggle: () => void;
}) {
  const intel = (research ?? {}) as CompanyIntel;
  const r = intel.research;
  const pages = intel.pages ?? [];
  if (!website && !r && !pages.length) return null;

  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-border/70 bg-secondary/20">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center gap-2 px-4 py-3 text-left text-xs text-foreground transition hover:bg-secondary/40"
      >
        <Globe className="size-3.5 text-primary" />
        <span className="flex-1 truncate">
          Client website intelligence{r?.company_name ? ` — ${r.company_name}` : website ? ` — ${website}` : ""}
        </span>
        <span className="text-xs text-muted-foreground">
          {pages.length} page{pages.length === 1 ? "" : "s"} crawled
        </span>
        <ChevronDown className={`size-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="grid gap-4 border-t border-border/70 p-4">
          {!r && !pages.length && (
            <p className="text-xs text-muted-foreground">
              Nothing was readable on that site yet — re-save the JD with a valid client URL to crawl it.
            </p>
          )}
          {r?.what_they_do && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">What they do</p>
              <p className="mt-1 text-xs text-foreground">{r.what_they_do}</p>
            </div>
          )}
          {!!r?.products?.length && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Products / features extracted
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.products.map((p, i) => (
                  <span key={i} className="rounded-md border border-primary/50 px-2 py-0.5 text-xs text-foreground">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            {r?.customers && (
              <p className="text-xs text-muted-foreground">
                <span className="text-foreground">Customers: </span>
                {r.customers}
              </p>
            )}
            {r?.tech_or_domain && (
              <p className="text-xs text-muted-foreground">
                <span className="text-foreground">Domain / tech: </span>
                {r.tech_or_domain}
              </p>
            )}
          </div>
          {!!r?.interview_angles?.length && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Evidence the AI uses when writing questions
              </p>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                {r.interview_angles.map((a, i) => (
                  <li key={i}>▸ {a}</li>
                ))}
              </ul>
            </div>
          )}
          {!!pages.length && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Crawled sources</p>
              <div className="mt-2 grid gap-2">
                {pages.map((p) => (
                  <div key={p.url} className="rounded-md border border-border bg-background/40 p-3">
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-primary hover:underline"
                    >
                      {p.url} <ExternalLink className="size-3" />
                    </a>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.snippet}</p>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">{p.chars} chars extracted</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {intel.crawled_at && (
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Crawled {new Date(intel.crawled_at).toLocaleString()}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function JobBoardPanel({ token, onOpenInterviews }: { token: string; onOpenInterviews: () => void }) {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [jd, setJd] = useState("");
  const [title, setTitle] = useState("");
  const [phrase, setPhrase] = useState("");
  const [site, setSite] = useState("");
  const [busyJob, setBusyJob] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);
  const [reading, setReading] = useState(false);
  const [search, setSearch] = useState("");
  const [showIntel, setShowIntel] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<null | {
    id: string;
    title: string;
    company: string;
    location: string;
    skills: string;
    jd_text: string;
    client_website: string;
  }>(null);

  const jobs = useQuery({
    queryKey: ["jobs", token],
    enabled: !!token,
    queryFn: () => fnListJobs({ data: { token } }),
  });

  const analysis = useJdPhraseAnalysis(phrase, jd);

  const upload = useMutation({
    mutationFn: () =>
      fnCreateJob({
        data: {
          token,
          jd_text: jd.trim(),
          ...(title.trim() ? { title: title.trim() } : {}),
          ...(analysis.status === "ok" || analysis.status === "weak" || analysis.status === "no-match"
            ? { focus_phrase: analysis.phrase }
            : {}),
          ...(site.trim() ? { client_website: site.trim() } : {}),
        },
      }),
    onSuccess: (res) => {
      toast.success(
        res.company?.company_name
          ? `JD parsed + ${res.company.company_name} website analysed — blueprint ready`
          : "JD parsed — assessment blueprint ready",
      );
      setJd("");
      setTitle("");
      setPhrase("");
      setSite("");
      qc.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => handleApiError(err, "Could not parse that job description"),
  });

  const generate = useMutation({
    mutationFn: (jobId: string) =>
      fnGenerateInterviewFromJob({
        data: {
          token,
          jobId,
          modes: [...FIXED_MODES],
        },
      }),
    onMutate: (jobId: string) => setBusyJob(jobId),
    onSettled: () => setBusyJob(null),
    onSuccess: () => {
      toast.success("AI assessment generated from the JD");
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["interviews"] });
    },
    onError: (err) => handleApiError(err, "Could not generate the assessment"),
  });

  const status = useMutation({
    mutationFn: (v: { id: string; status: "open" | "closed" }) => fnSetJobStatus({ data: { token, ...v } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => fnDeleteJob({ data: { token, id } }),
    onSuccess: () => {
      toast.success("Job removed");
      qc.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (e: Error) => toast.error(e.message || "Couldn't remove the job"),
  });

  const save = useMutation({
    mutationFn: () => fnUpdateJob({ data: { token, ...editing! } }),
    onSuccess: () => {
      toast.success("Job description updated");
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (err) => handleApiError(err, "Could not save those changes"),
  });

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 10_000_000) {
      toast.error("Keep the JD file under 10 MB");
      return;
    }
    setReading(true);
    try {
      const text = await extractJdText(file);
      if (text.trim().length < 40) {
        toast.error("That file has no readable JD text (scanned images aren't supported)");
        return;
      }
      setJd(text.slice(0, 20000));
      toast.success(`Loaded ${file.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't read that file");
    } finally {
      setReading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const allRows = jobs.data ?? [];
  const q = search.trim().toLowerCase();
  const rows = q ? allRows.filter((j) => `${j.title} ${j.company ?? ""} ${j.skills ?? ""} ${j.location ?? ""}`.toLowerCase().includes(q)) : allRows;
  const generated = allRows.reduce((s, j) => s + j.interviews.length, 0);

  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold tracking-tight">JD-driven assessment generation</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
        Upload or paste a job description. PIE HIRE extracts the role blueprint and builds a proctored
        first-round assessment whose adaptive questions map directly to the stated requirements.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <StatCard label="Job descriptions" value={allRows.length} icon={Briefcase} />
        <StatCard label="Generated assessments" value={generated} icon={Sparkles} />
        <StatCard label="Open roles" value={allRows.filter((j) => j.status === "open").length} icon={Wand2} />
      </div>

      <div className="panel mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold">Add a job description</h3>
          <input
            ref={fileRef}
            type="file"
            accept={JD_ACCEPT}
            aria-label="Choose a job description file"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <Button type="button" variant="outline" size="sm" compact write onClick={() => fileRef.current?.click()} loading={reading}>
            {!reading && <FileUp aria-hidden="true" />} {reading ? "Reading file…" : "Upload PDF, DOCX or TXT"}
          </Button>
        </div>

        <div className="mt-4 grid gap-4">
          <Field id="jd-title" label="Role title (optional)" hint="Leave blank to use the title found in the job description.">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Java Developer"
              className={inputCls}
            />
          </Field>
          <Field
            id="jd-site"
            label="Client website (optional)"
            hint="PIE HIRE reads the client site, learns their products and market, and blends that into every question alongside the JD."
          >
            <input
              value={site}
              onChange={(e) => setSite(e.target.value)}
              placeholder="plutussolutions.in"
              inputMode="url"
              className={inputCls}
            />
          </Field>
          <Field id="jd-text" label="Job description" required>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={8}
              placeholder="Paste the full job description: responsibilities, must-have skills, seniority…"
              className={`${inputCls} resize-y font-mono text-xs leading-relaxed`}
            />
          </Field>
          <JdPhrasePanel phrase={phrase} onPhraseChange={setPhrase} analysis={analysis} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {jd.trim().length < 40
                ? `${jd.trim().length} of 40 characters needed. Paste the job description or upload a file.`
                : `${jd.trim().length} characters. Ready to parse.`}
            </p>
            <Button
              write
              loading={upload.isPending}
              disabled={jd.trim().length < 40 || analysis.status === "invalid"}
              onClick={() => {
                if (analysis.status === "no-match") {
                  toast.warning("Focus phrase not found in this JD — questions may drift off-role");
                }
                upload.mutate();
              }}
            >
              {!upload.isPending && <Wand2 aria-hidden="true" />}
              {upload.isPending ? "Parsing JD…" : "Parse JD & add to board"}
            </Button>
          </div>
          {upload.isPending && <AiProcessing label="Extracting role blueprint from the job description" />}
          {reading && <AiProcessing label="Extracting text from the uploaded document" />}
        </div>
      </div>

      {allRows.length > 4 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <SearchInput value={search} onChange={setSearch} label="Search job descriptions" placeholder="Search title, company or skill" compact />
          <p className="text-xs text-muted-foreground" aria-live="polite">{rows.length} of {allRows.length} jobs</p>
        </div>
      )}
      <div className="mt-6 grid gap-4">
        {jobs.isLoading && <BlockSkeleton count={2} className="sm:grid-cols-1 lg:grid-cols-1" />}
        {jobs.error && <ErrorState className="panel" title="Couldn't load job descriptions" error={jobs.error} onRetry={() => void jobs.refetch()} />}
        {rows.map((j) => {
          const resp = Array.isArray(j.responsibilities) ? (j.responsibilities as string[]) : [];
          const reqs = Array.isArray(j.requirements) ? (j.requirements as string[]) : [];
          return (
            <div key={j.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-[220px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-foreground">{j.title}</h3>
                    <Badge variant={j.status === "open" ? "success" : "muted"} className="capitalize">{j.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {[j.company, j.location, j.employment_type.replace("_", " ")].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    AI blueprint: {j.suggested_role_type.replace("_", "-")} · {j.suggested_difficulty} ·{" "}
                    {j.seniority} seniority
                  </p>
                  {j.skills && <p className="mt-1 text-xs text-muted-foreground">Skills: {j.skills}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    compact
                    write
                    onClick={() => status.mutate({ id: j.id, status: j.status === "open" ? "closed" : "open" })}
                  >
                    {j.status === "open" ? "Close role" : "Reopen role"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    compact
                    write
                    onClick={() =>
                      setEditing({
                        id: j.id,
                        title: j.title,
                        company: j.company ?? "",
                        location: j.location ?? "",
                        skills: j.skills ?? "",
                        jd_text: j.jd_text ?? "",
                        client_website: j.client_website ?? "",
                      })
                    }
                  >
                    <Pencil aria-hidden="true" /> Edit JD
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    compact
                    write
                    aria-label={`Delete ${j.title}`}
                    title="Delete job"
                    className="text-muted-foreground hover:text-destructive-text"
                    onClick={() => setPendingDelete({ id: j.id, title: j.title })}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {editing?.id === j.id && (
                <div className="mt-4 grid gap-3 rounded-lg border border-primary/40 bg-secondary/20 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium uppercase tracking-wide text-primary">Edit job description</p>
                    <Button type="button" variant="ghost" size="icon" compact aria-label="Close editor" onClick={() => setEditing(null)}>
                      <X aria-hidden="true" />
                    </Button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <input
                      value={editing.title}
                      onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                      placeholder="Role title"
                      aria-label="Role title"
                      className={inputCls}
                    />
                    <input
                      value={editing.company}
                      onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                      placeholder="Company"
                      aria-label="Company"
                      className={inputCls}
                    />
                    <input
                      value={editing.location}
                      onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                      placeholder="Location"
                      aria-label="Location"
                      className={inputCls}
                    />
                    <input
                      value={editing.skills}
                      onChange={(e) => setEditing({ ...editing, skills: e.target.value })}
                      placeholder="Skills (comma separated)"
                      aria-label="Skills, comma separated"
                      className={inputCls}
                    />
                    <input
                      value={editing.client_website}
                      onChange={(e) => setEditing({ ...editing, client_website: e.target.value })}
                      placeholder="Client website"
                      aria-label="Client website"
                      className={`${inputCls} md:col-span-2`}
                    />
                  </div>
                  <textarea
                    value={editing.jd_text}
                    onChange={(e) => setEditing({ ...editing, jd_text: e.target.value })}
                    rows={8}
                    aria-label="Job description text"
                    className={`${inputCls} resize-y font-mono text-xs leading-relaxed`}
                  />
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Button type="button" variant="ghost" size="sm" compact onClick={() => setEditing(null)}>
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      compact
                      write
                      loading={save.isPending}
                      disabled={editing.title.trim().length < 2 || editing.jd_text.trim().length < 40}
                      onClick={() => save.mutate()}
                    >
                      {save.isPending ? "Saving…" : "Save changes"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Regenerate the assessment after editing so questions match the updated JD.
                  </p>
                </div>
              )}

              {(resp.length > 0 || reqs.length > 0) && (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {resp.length > 0 && (
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Responsibilities
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                        {resp.slice(0, 5).map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {reqs.length > 0 && (
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Requirements
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                        {reqs.slice(0, 5).map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <CompanyIntelPreview
                research={j.company_research}
                website={j.client_website ?? ""}
                open={!!showIntel[j.id]}
                onToggle={() => setShowIntel((s) => ({ ...s, [j.id]: !s[j.id] }))}
              />

              <div className="mt-4 rounded-lg border border-border/70 bg-secondary/20 p-4">
                <p className="text-xs text-muted-foreground">
                  PIE HIRE sets the number of questions and the round length automatically from this JD, and every
                  candidate gets a different question set generated live from the JD plus their own intake answers.
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  compact
                  write
                  loading={busyJob === j.id}
                  disabled={generate.isPending || j.status !== "open"}
                  onClick={() => generate.mutate(j.id)}
                  title={j.status !== "open" ? "Reopen this role to generate an assessment" : undefined}
                >
                  {busyJob !== j.id && <Sparkles aria-hidden="true" />}
                  {busyJob === j.id ? "Building assessment…" : "Auto-generate AI assessment"}
                </Button>
                {j.status !== "open" && <span className="text-xs text-muted-foreground">Reopen this role to generate an assessment.</span>}
                {j.interviews.length > 0 && (
                  <Button type="button" variant="link" size="sm" compact className="h-auto p-0" onClick={onOpenInterviews}>
                    {j.interviews.length} {j.interviews.length === 1 ? "assessment" : "assessments"} generated. View in Send interview
                  </Button>
                )}
              </div>

              {busyJob === j.id && (
                <div className="mt-4">
                  <AiProcessing label="Mapping JD requirements into adaptive assessment questions" />
                </div>
              )}

              {j.interviews.map((iv) => (
                <div
                  key={iv.id}
                  className="mt-3 rounded-lg border border-border/70 bg-secondary/20 p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="flex-1 truncate text-xs text-foreground">{iv.title}</p>
                    <code className="rounded-md border border-border bg-background/60 px-2 py-1 font-mono text-xs text-muted-foreground">
                      /a/{iv.link_token}
                    </code>
                  </div>
                  <div className="mt-2">
                    <ShareLink
                      linkToken={iv.link_token}
                      title={iv.title}
                      jd={{
                        company: j.company ?? "",
                        location: j.location ?? "",
                        skills: j.skills ?? "",
                        responsibilities: resp,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          );
        })}
        {!jobs.isLoading && !jobs.error && !allRows.length && (
          <EmptyState className="panel" icon={Briefcase} title="No job descriptions yet" description="Paste or upload one above and PIE HIRE builds an aligned AI assessment from it." />
        )}
        {!jobs.isLoading && !jobs.error && allRows.length > 0 && !rows.length && (
          <EmptyState className="panel" icon={Briefcase} title="No job matches" description="Check the spelling or clear the search." action={<Button variant="outline" onClick={() => setSearch("")}>Clear search</Button>} />
        )}
      </div>
      <ConfirmModal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && remove.mutate(pendingDelete.id, { onSettled: () => setPendingDelete(null) })}
        isLoading={remove.isPending}
        title={`Delete "${pendingDelete?.title ?? "this job"}"?`}
        description="The job and its generated assessments are removed. This can't be undone."
        confirmText="Delete job"
      />
    </section>
  );
}
