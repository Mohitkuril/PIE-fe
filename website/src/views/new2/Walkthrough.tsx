import { useContext } from "react";
import { Switcher, Round, CandidateTour, Job } from "./Explore";
import { Views } from "./previewContext";
import { useState } from "react";
import {
  ArrowLeft, ArrowRight, AudioLines, BadgeCheck, BrainCircuit, Braces, ChartNoAxesColumn,
  Check, CodeXml, FileSearch, FileText, Fingerprint, MessageSquareText, Mic,
  Quote, Share2, ShieldCheck, Users, Video,
} from "lucide-react";
import { DIMENSIONS } from "../content";
import { Portrait } from "./Portrait";
import { Waveform } from "./Waveform";
import "./walkthrough.css";

export function Handoff({ flip = false }: { flip?: boolean }) {
  const curve = "M 952 0 V 16 C 952 84 248 32 248 100 V 116";
  return (
    <div aria-hidden="true" className="ph-wrap ph-handoff">
      <svg viewBox="0 0 1200 116" preserveAspectRatio="none" style={{ transform: flip ? "scaleX(-1)" : undefined }}>
        <path d={curve} stroke="var(--line)" />
        <path d={curve} stroke="var(--red)" pathLength="100" strokeDasharray="100 100" data-thread />
      </svg>
    </div>
  );
}

const examples = [
  { score: 92, label: "Skills", text: "Built a React and TypeScript component library used by four product teams." },
  { score: 88, label: "Role fit", text: "Worked with product designers to ship a new checkout across web and mobile browsers." },
  { score: 78, label: "Level fit", text: "Led the checkout migration and mentored two developers through their first releases." },
  { score: 90, label: "Must-haves", text: "Wrote Playwright tests for keyboard navigation and automated accessibility checks." },
  { score: 80, label: "Stability", text: "Frontend Engineer, 2020–2023. Senior Frontend Engineer, 2023–present." },
  { score: 84, label: "Authenticity", text: "Promoted in 2023 after the design system launch. The project dates align with the promotion." },
];

function Candidate() {
  return (
    <div className="ph-person">
      <span className="ph-avatar"><Portrait avatar /></span>
      <div><strong>Mira Shah</strong><span>Frontend engineer</span></div>
    </div>
  );
}

function axis(i: number, r: number) {
  const angle = i * 2 * Math.PI / examples.length;
  return { x: 180 + Math.sin(angle) * r, y: 133 - Math.cos(angle) * r };
}
function polygon(r: number, scores = false) {
  return examples.map(({score}, i) => {
    const p = axis(i, scores ? r * score / 100 : r);
    return p.x + "," + p.y;
  }).join(" ");
}

const other = [78, 91, 88, 75, 92, 82];
function Radar({ active, compare }: { active: number; compare:boolean }) {
  return (
    <svg viewBox="0 0 360 266" className="ph-radar" aria-hidden="true">
      {[22,44,66,88,110].map(r => <polygon key={r} points={polygon(r)} stroke="var(--line)" fill="none" />)}
      {examples.map(({label},i) => {
        const { x, y } = axis(i, 110);
        const point = axis(i, 128);
        return (
          <g key={label}>
            <path d={`M180 133 L${x} ${y}`} stroke="var(--line)" />
            <text x={point.x} y={point.y} dominantBaseline="middle"
              textAnchor={i % 3 === 0 ? "middle" : i < 3 ? "start" : "end"}
              fill={active === i ? "var(--red)" : "var(--muted)"}>{label}</text>
          </g>
        );
      })}
      <polygon className="ph-radar-area" points={polygon(110,true)} fill="var(--red)" fillOpacity=".2" stroke="var(--red)" strokeWidth="2" />
      {compare && <polygon className="ph-change" points={other.map((v,i)=>{const p=axis(i,1.1*v);return p.x+","+p.y}).join(" ")} fill="#5799ff22" stroke="#619fff" strokeWidth="2" strokeDasharray="5 3" />}
      {examples.map(({score,label},i) => {
        const {x,y} = axis(i, 110 * score / 100);
        return (
          <g key={label}>
            {i === active && <circle cx={x} cy={y} r="12" fill="var(--red)" opacity=".35" />}
            <circle cx={x} cy={y} r={i === active ? 5 : 3.5} fill="var(--soft)" stroke="var(--red)" />
          </g>
        );
      })}
    </svg>
  );
}

export function Screening() {
  const {selected:{pie}} = useContext(Views);
  const [active, setActive] = useState(0);
  const sample = examples[active];
  return (
    <section id="pie" className="ph-wrap ph-section ph-split ph-screen" data-chapter aria-labelledby="ph-pie-title">
      <div>
        <p className="ph-label" data-rise><FileSearch size={17} /> PIE · CV screening</p>
        <h2 className="ph-title" id="ph-pie-title" data-rise>What’s behind a CV score?</h2>
        <p className="ph-lede" data-rise>Upload a job description and compare CVs against the same requirements. Pick a dimension to see how PIE links a score to the candidate’s experience.</p>
        <div className="ph-dimensions" role="group" aria-label="CV dimensions" data-rise>
          {DIMENSIONS.map(({name, icon: Icon}, i) => (
            <button key={name} type="button" aria-pressed={active === i} aria-controls="ph-evidence" onClick={() => setActive(i)}>
              <Icon size={19} /> {name}
            </button>
          ))}
        </div>
      </div>
      <div className="ph-sheet ph-analysis" data-art>
        <Switcher group="pie"/>
        {pie===0 && <Job index={active}/>}
        <div hidden={pie===0}>
        <div className="ph-sheet-top"><Candidate /><span className="ph-sample">{pie===2?"Sample comparison":"Sample CV"}</span></div>
        <Radar active={active} compare={pie===2} />
        <div id="ph-evidence" className="ph-evidence" aria-live="polite" aria-atomic="true">
          <div key={active} className="ph-change">
            <strong>{DIMENSIONS[active].name}<span>{sample.score}<small> / 100</small></span></strong>
            {pie===2?<p>Mira Shah · {sample.score}/100<br/><span style={{color:"var(--soft)"}}>Noah Reed · {other[active]}/100 (dashed)</span></p>:<p>{sample.text}</p>}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

const questions = [
  { icon: BrainCircuit, label: "Role question", prompt: "How did you keep four teams using the same components?",
    reply: "We built a shared library and documented each component with a working example. I paired with one engineer from each team to migrate their screens." },
  { icon: MessageSquareText, label: "Follow-up", prompt: "What did those teams find difficult to migrate?",
    reply: "Each team handled keyboard focus differently. We moved that logic into the shared dialog so a single fix reached every screen." },
  { icon: Braces, label: "Coding round", prompt: "How would you test focus when a dialog closes?",
    reply: "I’d open the dialog from the keyboard, press Escape and check that focus returns to the button that opened it." },
];

export function Interview() {
  const {selected:{hire}} = useContext(Views);
  const [step,setStep] = useState(0);
  const { icon: Icon, label, prompt, reply } = questions[step];
  return (
    <section id="hire" className="ph-interview ph-section" data-chapter aria-labelledby="ph-hire-title">
      <div className="ph-wrap">
        <div className="ph-midhead">
          <p className="ph-label" data-rise><AudioLines size={18} /> Hire · AI interviews</p>
          <h2 className="ph-title" id="ph-hire-title" data-rise>Hear how they think.</h2>
          <p className="ph-lede" data-rise>Share one link for a first round built around the role. Hire asks follow-ups based on each answer and can include a coding exercise.</p>
          <div className="ph-modes" data-rise>
            <span><MessageSquareText size={16} />Text</span>
            <span><Mic size={16} />Audio</span>
            <span><Video size={17} />Video</span>
          </div>
        </div>
        <Switcher group="hire"/>
        {hire!==0 && <div className="ph-sheet ph-round"><Round key={hire} coding={hire===1}/></div>}
        <div className="ph-studio ph-sheet" style={hire?{display:"none"}:undefined} data-art>
          <div className="ph-video">
            <Portrait />
            <span className="ph-sample"><Video size={15} /> Sample interview</span>
            <div className="ph-caption"><Mic size={16} /> Mira Shah <Waveform /></div>
          </div>
          <div className="ph-questions">
            <div aria-live="polite" aria-atomic="true">
              <div className="ph-change" key={step}>
                <p className="ph-label"><Icon size={16} /> {label}</p>
                <h3 className="ph-display">{prompt}</h3>
                <blockquote><Quote size={20} />{reply}</blockquote>
              </div>
            </div>
            <div className="ph-controls">
              <span>0{step+1} <span>/ 0{questions.length}</span></span>
              <div className="ph-track" aria-hidden="true">{questions.map((q,i) => <i key={q.label} data-current={i === step} />)}</div>
              <button type="button" className="ph-icon" aria-label="Previous question" disabled={step === 0}
                onClick={() => setStep(step-1)}><ArrowLeft size={18} /></button>
              <button type="button" className="ph-icon" aria-label="Next question" disabled={step === questions.length-1}
                onClick={() => setStep(step+1)}><ArrowRight size={18} /></button>
            </div>
          </div>
        </div>
        <CandidateTour/>
      </div>
    </section>
  );
}

const review = [
  { icon: ChartNoAxesColumn, title: "Look past the total", copy: "Check technical and communication scores against the transcript. Bring specific answers to your hiring discussion." },
  { icon: Fingerprint, title: "Check the context", copy: "Inspect a timestamped timeline of events like focus changes or pasted text. Your team decides what needs a closer look." },
  { icon: Share2, title: "Bring the team in", copy: "Share a PDF with the hiring manager and move candidates through your pipeline. Recruiters see their own candidates. Admins can review the whole organisation." },
];

function SampleReport() {
  return (
    <div className="ph-sheet ph-dossier" data-art>
      <div className="ph-sheet-top"><Candidate /><span className="ph-sample">Sample report</span></div>
      <div className="ph-report-row">
        <h4><CodeXml size={17} /> Interview scores</h4>
        {[["Technical", 88],["Communication", 92]].map(([name, value]) => (
          <div className="ph-score" key={name}>
            <span>{name}</span><span><i style={{ width: value + "%" }} /></span><strong>{value}/100</strong>
          </div>
        ))}
      </div>
      <div className="ph-report-row">
        <h4><ShieldCheck size={17} /> Integrity timeline</h4>
        <div className="ph-event"><time>02:17</time><Check size={15} /> Camera check completed</div>
        <div className="ph-event"><time>08:24</time><span /> Focus change · 3 seconds</div>
      </div>
      <div className="ph-report-row">
        <h4><Users size={17} /> Hiring review</h4>
        <div className="ph-pdf"><FileText size={22} /> Interview report.pdf <BadgeCheck size={18} /></div>
      </div>
    </div>
  );
}

export function Report() {
  return (
    <section className="ph-wrap ph-section ph-report" id="together" data-chapter aria-labelledby="ph-report-title">
      <div className="ph-split ph-report-frame">
        <div>
          <p className="ph-label" data-rise><FileText size={17} /> Candidate intelligence report</p>
          <h2 className="ph-title" id="ph-report-title" data-rise>Review the evidence together.</h2>
          <ol className="ph-review">
            {review.map(({icon: Icon,title,copy}) => (
              <li key={title} data-rise>
                <Icon size={21} />
                <div><h3>{title}</h3><p>{copy}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <SampleReport />
      </div>
    </section>
  );
}
