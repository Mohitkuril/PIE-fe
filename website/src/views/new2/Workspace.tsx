import { useContext, useEffect, useRef, useState } from "react";
import {
  ArrowRight, BriefcaseBusiness, Building2, CalendarClock, ChevronRight, ClipboardList,
  FileCheck2, LayoutDashboard, PanelsTopLeft, RotateCcw, Search, Users, Workflow,
} from "lucide-react";
import { motion } from "./useStoryMotion";
import { Views } from "./previewContext";
import { ClientPortal, Pipeline, Profile, TalentPool, TeamAccess } from "./WorkspaceViews";
import { applicants, sampleSubmission, stages, workspaceViews, type Applicant, type Stage } from "./workspaceData";
import "./workspace.css";

const icons = [LayoutDashboard, Workflow, Search, Building2, Users];
const compactLabels = ["Dashboard", "Pipeline", "Talent", "Client", "Team"];

function Dashboard({ people, open, filter }: {
  people: Applicant[]; open: (person?: Applicant) => void; filter: (stage: Stage) => void;
}) {
  const [highlight, setHighlight] = useState<Stage>();
  const slices = stages.map(stage => ({ stage, count: people.filter(p => p.stage === stage).length }));
  const count = (stage: Stage) => slices.find(s => s.stage === stage)!.count;
  const scheduled = people.filter(p => p.time && p.stage === "Interview");
  const metrics = [
    { label: "Open roles", value: new Set(people.filter(p => p.stage !== "Hired").map(p => p.role)).size, icon: BriefcaseBusiness },
    { label: "Pending review", value: count("Submitted"), icon: ClipboardList },
    { label: "Interviews", value: count("Interview"), icon: CalendarClock },
    { label: "Offers out", value: count("Offered"), icon: FileCheck2 },
  ];
  // pathLength gives each candidate one unit of arc, with a small gap at stage boundaries.
  let offset = 0;
  return (
    <div className="ph-w-overview">
      <dl className="ph-w-metrics">
        {metrics.map(({ icon: Icon, label, value }) => (
          <div key={label}>
            <dt><Icon size={17} />{label}</dt>
            <dd className="ph-display">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="ph-w-panels">
        <div>
          <div className="ph-w-line">
            <h3>Hiring pipeline</h3>
            <button className="ph-w-link" type="button" onClick={() => open()}>View pipeline <ArrowRight size={15} /></button>
          </div>
          <div className="ph-w-plot">
            <div className="ph-w-ring">
              <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
                {slices.map(({ stage, count }) => {
                  if (!count) return null;
                  const start = offset;
                  offset += count;
                  return (
                    <circle key={stage} data-stage={stage} opacity={highlight && stage !== highlight ? .35 : 1}
                      cx="100" cy="100" r="86"
                      stroke="var(--stage)" strokeWidth="20" pathLength={people.length}
                      strokeDasharray={`${count - .12} ${people.length}`} strokeDashoffset={-start} />
                  );
                })}
              </svg>
              <span><b className="ph-display">{people.length}</b>Candidates</span>
            </div>
            <div className="ph-w-legend" role="group" aria-label="Browse candidates by stage">
              {slices.map(({stage, count}) => (
                <button key={stage} type="button" data-stage={stage} disabled={!count}
                  aria-label={`View ${stage} candidates`} aria-describedby={`ph-count-${stage}`}
                  onMouseEnter={() => setHighlight(stage)} onMouseLeave={() => setHighlight(undefined)}
                  onFocus={() => setHighlight(stage)} onBlur={() => setHighlight(undefined)}
                  onClick={() => filter(stage)}>
                  {stage}<strong id={`ph-count-${stage}`}>{count}</strong><ChevronRight size={14} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div>
          <div className="ph-w-line"><h3>Today’s interviews</h3><CalendarClock size={18} /></div>
          {scheduled.map(person => (
            <button key={person.name} className="ph-w-row" type="button" onClick={() => open(person)}>
              <Profile person={person} />
              <time>{person.time}</time>
              <ChevronRight size={16} />
            </button>
          ))}
          {!scheduled.length && <p className="ph-w-note">No more interviews scheduled today.</p>}
        </div>
      </div>
    </div>
  );
}

export function Workspace() {
  const { selected, select } = useContext(Views);
  const [people, setPeople] = useState(applicants);
  const [name, setName] = useState(applicants[0].name);
  const [search, setSearch] = useState("");
  const [client, setClient] = useState(true);
  const [page, setPage] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const view = selected.workspace;
  const current = people.find(p => p.name === name)!;

  // Keep the scroll positions of Plans and Contact correct as the preview changes height.
  useEffect(() => {
    if (!frame.current || !window.ResizeObserver || !window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches) return;
    const observer = new ResizeObserver(() => motion?.ScrollTrigger.refresh(true));
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  function reset() {
    setPeople(applicants);
    setName(applicants[0].name);
    setSearch("");
    setPage(0);
    setClient(true);
    select("workspace", 0);
  }

  function showWorkspace() {
    const element = frame.current;
    if (element && element.getBoundingClientRect().top < 80) {
      element.scrollIntoView?.({ block: "start" });
    }
  }

  function openView(index: number) {
    select("workspace", index);
    const nav = frame.current?.querySelectorAll<HTMLButtonElement>(".ph-w-nav button")[index];
    nav?.focus({ preventScroll: true });
    showWorkspace();
  }

  function openPipeline(person = current) {
    setName(person.name);
    openView(1);
  }

  function query(text: string) {
    setSearch(text);
    setPage(0);
  }

  function move(stage: Stage) {
    setPeople(list => list.map(p => p.name === name ? { ...p, stage } : p));
  }

  return (
    <section id="workspace" data-chapter className="ph-section ph-work" aria-labelledby="ph-work-title">
      <div className="ph-wrap">
        <div className="ph-w-heading" data-rise>
          <p className="ph-label"><PanelsTopLeft size={17} /> Hiring workspace</p>
          <h2 id="ph-work-title" className="ph-title">See where every hire stands.</h2>
        </div>
        <div className="ph-w-window" ref={frame}>
          <div className="ph-w-bar">
            <div className="ph-w-nav" role="group" aria-label="Workspace preview">
              {workspaceViews.map((title, i) => {
                const Icon = icons[i];
                return (
                  <button key={title} type="button" aria-label={title} aria-pressed={view === i}
                    aria-controls="ph-w-content"
                    onClick={() => select("workspace", i)}>
                    <Icon size={18} /><span>{title}</span><small>{compactLabels[i]}</small>
                  </button>
                );
              })}
            </div>
            <div className="ph-w-tools">
              <span>Sample data</span>
              <button type="button" aria-label="Reset demo" title="Reset demo" onClick={reset}><RotateCcw size={16} /></button>
            </div>
          </div>
          <div id="ph-w-content" role="region" aria-label={workspaceViews[view] + " preview"} key={view} className="ph-w-content">
            {view === 0 && <Dashboard people={people} open={openPipeline}
              filter={stage => { query(stage); openView(2); }} />}
            {view === 1 && <Pipeline people={people} current={current} choose={setName} move={move} />}
            {view === 2 && <TalentPool people={people} open={openPipeline} search={search}
              query={query} page={page} setPage={next => { setPage(next); showWorkspace(); }} />}
            {view === 3 && <ClientPortal people={people} client={client} toggle={setClient}
              submit={() => setPeople(list => [...list, sampleSubmission])} open={openPipeline} />}
            {view === 4 && <TeamAccess />}
          </div>
        </div>
      </div>
    </section>
  );
}
