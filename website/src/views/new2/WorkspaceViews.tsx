import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@pie/ui";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Building2, Check, ChevronLeft, ChevronRight,
  FilePlus2, LockKeyhole, Search, ShieldCheck, UserRound, Users, X,
} from "lucide-react";
import { Portrait } from "./Portrait";
import { sampleSubmission, stages, type Applicant, type Stage } from "./workspaceData";

export function Profile({ person }: { person: Applicant }) {
  return (
    <span className="ph-w-profile">
      <span className="ph-w-avatar" data-stage={person.stage} aria-hidden="true">
        {person.name === "Mira Shah" ? <Portrait avatar /> : person.name.split(" ").map(word => word[0]).join("")}
      </span>
      <span><strong>{person.name}</strong><small>{person.role}</small></span>
    </span>
  );
}

type ListProps = { people: Applicant[]; open: (person: Applicant) => void };

function Status({ stage }: { stage: Stage }) {
  return <span className="ph-w-status" data-stage={stage}>{stage}</span>;
}

export function Pipeline({ people, current, choose, move }: {
  people: Applicant[]; current: Applicant; choose: (name: string) => void; move: (stage: Stage) => void;
}) {
  const index = stages.indexOf(current.stage);
  const next = stages[index + 1];
  // Keep three shortcuts stable while switching candidates, including anyone opened from Talent pool.
  const [shortcuts] = useState(() => {
    const interviews = people.filter(person => person.time).map(person => person.name);
    return [...new Set([current.name, ...interviews])].slice(0, 3);
  });
  return (
    <div className="ph-w-pipeline">
      <div className="ph-w-line">
        <h3>Candidate pipeline</h3>
        <Select value={current.name} onValueChange={choose}>
          <SelectTrigger className="ph-w-picker" aria-label="Choose a candidate">
            <Users size={16} /><SelectValue>{current.name}</SelectValue>
          </SelectTrigger>
          <SelectContent className="ph-w-candidates" align="end" sideOffset={4}>
            {shortcuts.map(name => (
              <SelectItem key={name} value={name} textValue={name}>
                <Users size={16} />{name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="ph-w-focus">
        <Profile person={current} />
        <span aria-live="polite"><Status stage={current.stage} /></span>
      </div>
      <ol className="ph-w-steps" aria-label="Hiring stages">
        {stages.map((stage, i) => (
          <li key={stage} aria-current={i === index ? "step" : undefined} data-past={i < index}>
            <span>{i < index ? <Check size={16} /> : i + 1}</span>{stage}
          </li>
        ))}
      </ol>
      <div className="ph-w-actions">
        <button className="ph-w-link" type="button" disabled={!index} onClick={() => move(stages[index - 1])}>
          <ArrowLeft size={16} /> Back one stage
        </button>
        {next ? (
          <button className="ph-primary" type="button" onClick={() => move(next)}>
            Move to {next} <ArrowRight size={16} />
          </button>
        ) : <span className="ph-w-done"><BadgeCheck size={18} /> Hire complete</span>}
      </div>
    </div>
  );
}

const pageSize = 4;
export function TalentPool({ people, open, search, query, page, setPage }: ListProps & {
  search: string; query: (text: string) => void; page: number; setPage: (page: number) => void;
}) {
  const term = search.trim().toLowerCase();
  const results = people.filter(p => [p.name, p.role, p.skills, p.stage].some(value => value.toLowerCase().includes(term)));
  // A stage change in Pipeline can remove the only match on the last page.
  const currentPage = Math.min(page, Math.max(0, Math.ceil(results.length / pageSize) - 1));
  const start = currentPage * pageSize;
  return (
    <div>
      <div className="ph-w-line">
        <h3>Talent pool</h3>
        <div className="ph-w-search">
          <Search size={17} />
          <input type="search" aria-label="Search sample candidates" placeholder="Name, skill, role or stage"
            value={search} onChange={e => query(e.target.value)} />
          {search && <button type="button" aria-label="Clear search" onClick={() => query("")}><X size={16} /></button>}
        </div>
      </div>
      {results.slice(start, start + pageSize).map(person => (
        <button className="ph-w-row" type="button" key={person.name} onClick={() => open(person)}>
          <Profile person={person} />
          <span className="ph-w-skills">{person.skills}</span>
          <Status stage={person.stage} />
          <ChevronRight size={16} />
        </button>
      ))}
      {!results.length && <p className="ph-w-note">No matches. Try “React” or clear your search.</p>}
      <div className="ph-w-pages">
        <span role="status">{results.length ? `${start+1}–${Math.min(start+pageSize, results.length)} of ${results.length}` : "0"} candidates</span>
        <button aria-label="Previous candidates" type="button" disabled={!currentPage} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={18} /></button>
        <button aria-label="Next candidates" type="button" disabled={start + pageSize >= results.length} onClick={() => setPage(currentPage + 1)}><ChevronRight size={18} /></button>
      </div>
    </div>
  );
}

export function ClientPortal({ people, open, client, toggle, submit }: ListProps & {
  client: boolean; toggle: (value: boolean) => void; submit: () => void;
}) {
  const submission = people.find(p => p.name === sampleSubmission.name);
  return (
    <div>
      <div className="ph-w-line">
        <h3>Client portal</h3>
        <div className="ph-w-toggle" role="group" aria-label="Portal perspective">
          <button type="button" aria-pressed={client} onClick={() => toggle(true)}><Building2 size={16} /> Client</button>
          <button type="button" aria-pressed={!client} onClick={() => toggle(false)}><UserRound size={16} /> Recruiter</button>
        </div>
      </div>
      <p className="ph-w-note">{client
        ? "Submit a CV and track progress. Your recruiter controls stage changes."
        : "Select a candidate to review their stage and move them through the pipeline."}</p>
      {people.filter(p => p.client).map(person => (
        <button key={person.name} type="button" className="ph-w-row" disabled={client} onClick={() => open(person)}>
          <Profile person={person} />
          <Status stage={person.stage} />
          {!client && <ChevronRight size={16} />}
        </button>
      ))}
      <div className="ph-w-actions" role="status">
        {submission
          ? <span className="ph-w-done"><BadgeCheck size={18} /> {submission.stage === "Submitted" ? "Submitted for recruiter review" : "Sample CV added"}</span>
          : client && <button className="ph-secondary" type="button" onClick={submit}><FilePlus2 size={17} /> Submit sample CV</button>}
      </div>
    </div>
  );
}

const permissions = [
  { name: "Admin", scope: "Organisation", task: "Invite teammates, manage credits and review reports.", icon: ShieldCheck },
  { name: "Recruiter", scope: "Hire", task: "Run interviews and manage their own candidates.", icon: Users },
  { name: "Analyzer", scope: "PIE", task: "Upload job descriptions and CVs, run analyses and compare candidates.", icon: FilePlus2 },
  { name: "Viewer", scope: "PIE", task: "Read jobs, candidate profiles and reports.", icon: LockKeyhole },
];

export function TeamAccess() {
  return (
    <div>
      <div className="ph-w-line"><h3>Team permissions</h3><ShieldCheck size={20} /></div>
      <ul className="ph-w-roles">
        {permissions.map(({name, scope, task, icon: Icon}) => (
          <li key={name}>
            <Icon size={20} />
            <strong>{name}</strong><span>{scope}</span><p>{task}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
