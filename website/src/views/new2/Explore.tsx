import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, CheckCircle, ChevronDown, FileText, Link2, Mic, Smartphone, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { workspaceViews } from "./workspaceData";
import "./explore.css";

const groups = {
  pie: ["Job description", "CV analysis", "Compare candidates"],
  hire: ["AI interview", "Coding round", "Integrity review"],
  workspace: workspaceViews,
};
type Group = keyof typeof groups;
export const defaults = { pie: 1, hire: 0, workspace: 0 };
export const Views = createContext({ selected: defaults, select: (_group: Group, _index: number) => {} });

export function ProductMenu() {
  const {select} = useContext(Views);
  const ref = useRef<HTMLDetailsElement>(null);
  return <details ref={ref} className="ph-products" onBlur={e=>{
    if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open=false;
  }} onKeyDown={e=>{
    if(e.key==="Escape") { e.currentTarget.open=false; e.currentTarget.querySelector("summary")?.focus(); }
  }}>
    <summary>Product <ChevronDown size={15}/></summary>
    <div>{(Object.keys(groups) as Group[]).map(group=><div key={group}>
      <strong>{group==="pie"?"Screening":group==="hire"?"Interviews":"Workspace"}</strong>
      {groups[group].map((name,i)=><a href={"#"+group} key={name} onClick={()=>{
        select(group,i);
        if(ref.current) ref.current.open=false;
      }}>{name}</a>)}
    </div>)}</div>
  </details>;
}

export function Switcher({group}:{group:Exclude<Group,"workspace">}) {
  const {selected,select}=useContext(Views);
  useLayoutEffect(()=>{
    if(!window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches) return;
    const frame=requestAnimationFrame(()=>ScrollTrigger.refresh());
    return ()=>cancelAnimationFrame(frame);
  },[selected[group]]);
  return <div className="ph-switch" role="group" aria-label={group+" preview"}>
    {groups[group].map((name,i)=>{
      return <button key={name} type="button" aria-pressed={selected[group]===i} onClick={()=>select(group,i)}>
        {name}
      </button>;
    })}
  </div>;
}

export function Panel({children}:{children:ReactNode}) {
  const ref=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const ctx=gsap.context(()=>{
      if(window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches){
        gsap.from(ref.current,{opacity:.35,y:14,duration:.4});
        const parts=ref.current?.querySelectorAll("[data-step]");
        if(parts?.length) gsap.from(parts,{x:-15,opacity:0,stagger:.09,duration:.44});

      }
    },ref);
    return ()=>ctx.revert();
  },[]);
  return <div className="ph-example" ref={ref}>{children}</div>;
}

export function Job({index}:{index:number}) {
  const requirements=["React", "TypeScript", "Accessibility", "Playwright", "4+ years"];
  return <Panel>
    <p className="ph-label"><FileText size={16}/> Sample job description</p>
    <h3>Frontend engineer</h3>
    <p>Build accessible checkout flows in React and TypeScript. Write browser tests with Playwright and mentor junior developers. Bring at least four years of frontend experience.</p>
    <div className="ph-tags">{requirements.map(tag=><span data-step key={tag}>{tag}</span>)}</div>
    <p data-step>{["Core skills · React and TypeScript","Role · Build customer-facing checkout flows","Level · Independent delivery and mentoring","Required · Accessible components and browser testing","Experience · Check dates against the four-year requirement","Review · Cross-check project claims against the work history"][index]}</p>
  </Panel>;
}

const events=[
  ["02:17","Camera check","Camera connection confirmed. No follow-up needed."],
  ["08:24","Focus changed","The interview tab lost focus for three seconds. Review the surrounding answer before drawing conclusions."],
  ["08:27","Returned to interview","The candidate resumed the coding question. The recruiter can record a comment after checking the evidence."],
];
function unique(tags:string[]) { return [...new Set(tags)]; }
export function Round({coding}:{coding:boolean}) {
  const [event,setEvent]=useState(1);
  const [ran,run]=useState(false);
  const [reviewed,review]=useState(false);
  return <Panel>
    <p className="ph-label">{coding?"Sample coding exercise · JavaScript":"Sample session · Mira Shah"}</p>
    {coding?<><h3>Remove duplicate tags</h3>
      <pre><code>{"function unique(tags) {\n  return [...new Set(tags)];\n}"}</code></pre>
      <button className="ph-secondary" onClick={()=>run(!ran)}>{ran?"Reset exercise":"Run sample tests"}</button>
      {ran && <div role="status" className="ph-change">
        {[["React","React","CSS"],[]].map(tags=><p key={tags.length}>✓ {JSON.stringify(tags)} → {JSON.stringify(unique(tags))}</p>)}
        <p>Follow-up · How does a Set preserve the original order?</p>
      </div>}
    </>:<><h3>Review the session timeline</h3>
      <div className="ph-events">{events.map(([time,label],i)=><button data-step key={time} aria-pressed={event===i} onClick={()=>setEvent(i)}>{time} · {label}</button>)}</div>
      <p key={event} className="ph-change" aria-live="polite">{events[event][2]}</p>
      <button className="ph-secondary" aria-pressed={reviewed} onClick={()=>review(!reviewed)}>{reviewed?"Session reviewed ✓":"Mark session reviewed"}</button>
    </>}
  </Panel>;
}

const journey=[
  [FileText,"Apply for the role","Frontend engineer · Mira Shah · CV attached","Preview application"],
  [Link2,"Open your invitation","Your personal link takes you to the first round. Check your microphone and camera before starting.","Open sample interview"],
  [Mic,"Answer a question","Tell us how you made the checkout accessible to keyboard users.","Finish sample round"],
  [CheckCircle,"Interview complete","Your responses are ready for the hiring team to review.","Done"],
] as const;
export function CandidateTour(){
  const dialog=useRef<HTMLDialogElement>(null);
  const [step,setStep]=useState(0);
  const [Icon,title,copy,action]=journey[step];
  return <div className="ph-tour">
    <button className="ph-secondary" onClick={()=>{setStep(0);dialog.current?.showModal()}}><Smartphone size={17}/> View candidate experience</button>
    <dialog ref={dialog} aria-label="Candidate experience">
      <button className="ph-icon" aria-label="Close preview" onClick={()=>dialog.current?.close()}><X/></button>
      <div key={step} className="ph-change" aria-live="polite">
        <Icon size={56}/><p className="ph-label">Preview · {step+1} / 4</p>
        <h3>{title}</h3><p>{copy}</p>
      </div>
      <button className="ph-primary" onClick={()=>step===3?dialog.current?.close():setStep(step+1)}>{action}<ArrowRight size={16}/></button>
      {step>0 && <button onClick={()=>setStep(step-1)}>Back</button>}
    </dialog>
  </div>;
}
