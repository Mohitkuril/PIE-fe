import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Download, Folder, FolderOpen, Search } from "lucide-react";
import { fnSearchTalent } from "@pie/api-client";
import { downloadResume } from "@/utils/resume-download";
import { groupFolders } from "@/utils/talent-folder";
import type { ScreenResult } from "@pie/hire/utils/cv-screen";
import { ScreeningInsights } from "@pie/hire/components/screening-insights";
import { btnPrimary, inputCls, StageBadge } from "@pie/hire/components/ats-ui";
import { Link } from "react-router-dom";

const d = (s: string) => new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- source Item.raw is an untyped ATS/bank row
type Item = { key: string; kind: "cand" | "bank"; role: string; text: string; created_at: string; raw: any };

export function TalentPanel({ token }: { token: string }) {
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<{ role: string; track: string } | null>(null);
  const res = useQuery({ queryKey: ["ats-talent", token, q], enabled: !!token, queryFn: () => fnSearchTalent({ data: { token, q } }) });

  const items = useMemo<Item[]>(() => {
    const cands = res.data?.candidates ?? [];
    const linked = new Set(cands.map((c) => c.email.toLowerCase()).filter(Boolean));
    const bank = (res.data?.bank ?? []).filter((b) => !b.candidate_id && !(b.email && linked.has(b.email.toLowerCase())));
    return [
      ...cands.map((c) => ({ key: c.id, kind: "cand" as const, role: c.role_title, text: `${c.skills} ${c.resume_text ?? ""}`, created_at: c.created_at, raw: c })),
      ...bank.map((b) => ({ key: b.id, kind: "bank" as const, role: b.role_title, text: `${b.skills} ${(b.matched_skills ?? []).join(" ")} ${b.resume_text ?? ""}`, created_at: b.created_at, raw: b })),
    ];
  }, [res.data]);
  const folders = useMemo(() => groupFolders(items, (i) => i.role, (i) => i.text), [items]);
  const shown = open ? folders.get(open.role)?.get(open.track) ?? [] : [];

  return (
    <div className="space-y-5">
      <form className="panel flex items-center gap-3 p-4" onSubmit={(e) => { e.preventDefault(); setQ(input); setOpen(null); }}>
        <Search className="hidden size-4 shrink-0 text-muted-foreground sm:block" aria-hidden="true" />
        <input aria-label="Search talent" className={`${inputCls} flex-1`} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search by name, email, company, skill or anything in the CV…" />
        <button type="submit" className={btnPrimary}>Search</button>
      </form>

      {!open ? (
        <div className="space-y-5">
          {[...folders.entries()].map(([role, subs]) => (
            <section key={role}>
              <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary"><FolderOpen className="size-3.5" /> {role} · {[...subs.values()].reduce((a, v) => a + v.length, 0)}</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[...subs.entries()].map(([track, list]) => (
                  <button key={track} onClick={() => setOpen({ role, track })} className="panel flex items-center gap-3 p-4 text-left hover:border-primary/60">
                    <Folder className="size-8 shrink-0 text-primary" />
                    <div><p className="text-sm font-semibold text-foreground">{role} · {track}</p><p className="text-xs text-muted-foreground">{list.length} CV{list.length === 1 ? "" : "s"}</p></div>
                  </button>
                ))}
              </div>
            </section>
          ))}
          {!items.length && !res.isLoading && <p className="text-xs text-muted-foreground">No CVs yet. Every CV analysed in CV screening or received from the job board lands here, sorted by role and specialisation automatically.</p>}
        </div>
      ) : (
        <section>
          <button onClick={() => setOpen(null)} className="mb-3 flex items-center gap-1 text-xs font-semibold text-primary"><ChevronLeft className="size-3.5" /> All folders</button>
          <h3 className="mb-3 text-sm font-semibold text-foreground">{open.role} · {open.track} · {shown.length}</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {shown.map((it) => <Card key={it.key} it={it} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function Card({ it }: { it: Item }) {
  const c = it.raw;
  const scr = c.screening as Partial<ScreenResult> | null;
  const dl = c.resume_text ? (
    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); downloadResume(c.full_name, c.resume_name, c.resume_text); }} className="flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] text-foreground hover:border-primary"><Download className="size-3" /> CV</button>
  ) : null;
  if (it.kind === "cand") {
    return (
      <Link to={`/hire/ats/candidates/${c.id}`} className="panel block space-y-2 p-4 text-xs hover:border-primary/60">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-foreground">{c.full_name}</p>
            <p className="text-muted-foreground">{c.email} · {c.current_company || "—"}</p>
            <p className="text-muted-foreground">Added {d(c.created_at)} · Source {c.source}</p>
          </div>
          <div className="flex flex-col items-end gap-1"><StageBadge stage={c.stage} />{dl}</div>
        </div>
        {c.rejection_reason && <p className="rounded border border-primary/40 px-2 py-1 text-primary">Rejected: {c.rejection_reason}</p>}
        <ScreeningInsights s={scr} compact />
        {c.history?.length > 0 && (
          <ol className="space-y-0.5 border-l border-border pl-3">
            {c.history.slice(0, 4).map((h: { created_at: string; summary: string }, i: number) => <li key={i} className="text-muted-foreground"><span className="text-foreground">{d(h.created_at)}</span> · {h.summary}</li>)}
          </ol>
        )}
      </Link>
    );
  }
  return (
    <div className="panel space-y-2 p-4 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{c.full_name || c.resume_name || "Unnamed CV"}</p>
          <p className="text-muted-foreground">{c.email || "no email"} · {c.phone || "—"} · {c.current_company || "—"}</p>
          <p className="text-muted-foreground">Screened {d(c.created_at)} · {c.source === "job_board" ? "Job board" : "CV screening"} · not in pipeline</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {c.score !== null && <p className="text-right"><span className="font-display text-xl font-bold text-foreground">{c.score}</span> <span className="text-muted-foreground">{c.label}</span></p>}
          {dl}
        </div>
      </div>
      {c.matched_skills?.length > 0 && <p className="text-foreground">Has: {c.matched_skills.join(", ")}</p>}
      {c.missing_skills?.length > 0 && <p className="text-primary">Missing: {c.missing_skills.join(", ")}</p>}
      <ScreeningInsights s={scr} compact />
      {c.summary && <p className="text-muted-foreground">{c.summary}</p>}
    </div>
  );
}
