// Search across the ATS lists already loaded on the page (candidates, open jobs, clients). Ctrl/⌘ K focuses it.
import { useEffect, useRef, useState } from "react";
import { Briefcase, Building2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { SearchInput } from "@pie/ui";
import type { SummaryCandidate, SummaryRole } from "./summary-parts";

const RESULT = "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm break-words [overflow-wrap:anywhere] text-foreground hover:bg-secondary [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground";

export function AtsSearch({ candidates, roles, clients, onTab }: { candidates: SummaryCandidate[]; roles: SummaryRole[]; clients: Array<{ id: string; name: string }>; onTab: (tab: string) => void }) {
  const [search, setSearch] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        box.current?.querySelector("input")?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const q = search.trim().toLowerCase();
  const people = q ? candidates.filter((c) => c.full_name.toLowerCase().includes(q)).slice(0, 5) : [];
  const jobs = q ? roles.filter((r) => r.title.toLowerCase().includes(q)).slice(0, 5) : [];
  const companies = q ? clients.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 5) : [];
  const open = (tab: string) => { onTab(tab); setSearch(""); };

  return (
    <div ref={box} className="relative w-full sm:max-w-md">
      <SearchInput className="sm:max-w-none" label="Search candidates, jobs, clients" value={search} onChange={setSearch} />
      {q && (
        <div className="absolute top-full z-30 mt-2 max-h-[min(50vh,24rem)] w-full overflow-y-auto overscroll-contain rounded-lg border border-border bg-card p-1.5 shadow-pop" data-testid="ats-search-results">
          {people.map((c) => <Link key={c.id} to={`/hire/ats/candidates/${c.id}`} className={RESULT}><Users />{c.full_name}</Link>)}
          {jobs.map((r) => <button key={r.id} type="button" className={RESULT} onClick={() => open("roles")}><Briefcase />{r.title}</button>)}
          {companies.map((c) => <button key={c.id} type="button" className={RESULT} onClick={() => open("clients")}><Building2 />{c.name}</button>)}
          {!people.length && !jobs.length && !companies.length && <p className="px-3 py-2 text-sm text-muted-foreground">No matches in the loaded candidates, jobs or clients.</p>}
        </div>
      )}
    </div>
  );
}
