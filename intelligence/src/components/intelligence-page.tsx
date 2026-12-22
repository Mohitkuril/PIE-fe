import {useEffect,useState} from 'react';
import { hireLink } from "@pie/hire/utils/hire-link";
import { parseFilters } from "./filters";
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {ArrowDown,ArrowUp,ChevronLeft,ChevronRight,Search,Users,ClipboardCheck,Clock3} from 'lucide-react';
import {AppShell} from '@pie/hire/components/ui-kit';
import {readSession} from '@pie/hire/utils/session-client';
import {fnIntelligenceAccess,fnIntelligenceRead,fnIntelligenceHandoff} from '@pie/api-client';
import {invitationStatuses,originalScore,type IntelligenceRow} from '@/types/intelligence-types';
import {FullScreeningAnalysis} from '@pie/hire/components/screening-insights';
import {IntelligenceExtension} from './intelligence-extension';
import {EnhancementLink} from './bh-links';
import { Link, useSearchParams } from "react-router-dom";
import { Button, EmptyState, InkPanel, MetricGrid } from "@pie/ui";
const field='h-10 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-sm text-foreground';
export function IntelligencePage(){
 const [sp,setSp] = useSearchParams();
 const filters = parseFilters(sp);
 const [search, setSearch] = useState(filters.q ?? "");
 const [token,setToken]=useState('');
 const qc=useQueryClient();
 useEffect(() => { setSearch(filters.q ?? ""); }, [filters.q]);
 useEffect(() => {
   if (search === (filters.q ?? "")) return;
   const timer = setTimeout(() => {
     const next = new URLSearchParams(sp);
     if (search) next.set("q", search);
     else next.delete("q");
     next.set("page", "0");
     setSp(next, { replace: true });
   }, 300);
   return () => clearTimeout(timer);
 }, [search, filters.q, sp, setSp]);
 useEffect(()=>setToken(readSession()?.token??''),[]);
 const access=useQuery({queryKey:['intelligence-access'],enabled:!!token,queryFn:()=>fnIntelligenceAccess({data:{token}})});
 const q=useQuery({
   queryKey: ['intelligence', filters],
   enabled: !!token && access.data?.enabled === true,
   queryFn: ({ signal }) => fnIntelligenceRead({ data: { filters }, signal }),
   placeholderData: (previous) => filters.id ? undefined : previous,
 });
 const change=(key:string,value:string|number|undefined)=>{ const next=new URLSearchParams(sp); if(value===undefined||value==='') next.delete(key); else next.set(key,String(value)); if(key!=='page') next.set('page','0'); setSp(next); };
 const sort=(key:string)=>{ const next=new URLSearchParams(sp); const dir=sp.get('sort')===key&&sp.get('direction')==='asc'?'desc':'asc'; next.set('sort',key); next.set('direction',dir); next.set('page','0'); setSp(next); };
 const refresh=()=>qc.invalidateQueries({queryKey:['intelligence']});
 return <AppShell subtitle="ATS" title="Candidate Intelligence" description="Review CV matches and assessment results for each application." back={{ label: "Back to ATS", to: "/hire/ats" }} actions={access.data?.canManage&&<Button compact asChild variant="outline"><Link to="/hire/ats/intelligence-settings">Intelligence access</Link></Button>}>
 {!token?<Button compact asChild><Link to="/">Sign in</Link></Button>:access.isError?<p role="alert">{access.error.message}</p>:access.isPending?<p>Loading access…</p>:!access.data.enabled?<p role="alert">Candidate Intelligence is disabled.</p>:q.isError?<div role="alert"><p>{q.error.message}</p><Button compact variant="outline" onClick={()=>q.refetch()}>Retry</Button></div>:!q.data?<p>Loading applications…</p>:<>
 <InkPanel eyebrow="Applications" title="Assessment progress" className="mb-6">
   <MetricGrid tone="ink" loading={q.isPlaceholderData} className="mt-6" items={[
     { label: "Applications", icon: Users, value: q.data.total },
     { label: "Completed assessments", icon: ClipboardCheck, value: q.data.completed },
     { label: "Assessment pending", icon: Clock3, value: q.data.pending },
   ]} />
 </InkPanel>
 <div className="panel mb-6 grid gap-4 p-(--panel-gutter) sm:grid-cols-2 xl:grid-cols-4"><label className="grid min-w-0 content-start gap-2 text-sm font-medium"><span className="flex items-center gap-1"><Search className="size-3"/>Search</span><input className={field} aria-label="Search intelligence" value={search} maxLength={200} onChange={e=>setSearch(e.target.value)} placeholder="Candidate, job or ID"/></label>
 <Filter label="Job" value={filters.job} options={q.data.jobs.map(x=>({id:x.id,name:x.title}))} onChange={v=>void change('job',v)}/>
 {q.data.model==='recruitment_consultancy'&&<Filter label="Client" value={filters.client} options={q.data.clients} onChange={v=>void change('client',v)}/>}
 <Filter label="Recruiter" value={filters.recruiter} options={q.data.recruiters} onChange={v=>void change('recruiter',v)}/>
 <Filter label="Stage" value={filters.stage} options={q.data.stages.map(s=>({id:s,name:s}))} onChange={v=>void change('stage',v)}/>
 <Filter label="Invitation status" value={filters.status} options={invitationStatuses.map(s=>({id:s,name:s}))} onChange={v=>void change('status',v)}/>
 <Filter label="Rows per page" value={String(filters.size)} options={[25,50,100].map(n=>({id:String(n),name:String(n)}))} onChange={v=>void change('size',Number(v)||25)}/>
 <Button compact variant="outline" className="h-10 self-end" onClick={()=>{setSearch("");setSp(new URLSearchParams());}}>Clear filters</Button></div>
 {q.isPlaceholderData ? (
   <p role="status" className="panel p-(--panel-gutter) text-sm text-muted-foreground">Updating applications…</p>
 ) : filters.id?<>{q.data.rows[0]?<IntelligenceDetail row={q.data.rows[0]} token={token} refresh={refresh}/>:<p role="alert">Application not found.</p>}<Button compact className="mt-5" variant="outline" onClick={()=>change('id',undefined)}>All applications</Button></>:<>
 <div aria-busy={q.isFetching} className="panel overflow-x-auto"><table className="data-table min-w-[850px] text-sm"><thead><tr className="border-b border-border">{[['candidate','Candidate'],['job','Job'],...(q.data.model==='recruitment_consultancy'?[['client','Client']]:[]),['cv','CV–JD Match'],['assessment','Assessment'],['stage','Stage'],['status','Invitation']].map(([key,label])=><th key={key} scope="col">{key==='client'?label:<Button compact size="sm" className="-mx-2 px-2 text-[11px] uppercase tracking-wide" variant="ghost" onClick={()=>sort(key??'created')}>{label}{filters.sort===key&&(filters.direction==='asc'?<ArrowUp className="size-3"/>:<ArrowDown className="size-3"/>)}</Button>}</th>)}</tr></thead><tbody>{q.data.rows.map(r=><tr key={r.id} className="border-b border-border"><td className="py-4"><Link className="text-primary font-medium" to={hireLink("/hire/ats/intelligence", { ...filters,id:r.id })}>{r.full_name}</Link><p className="text-xs text-muted-foreground mt-1">{r.recruiter}</p></td><td className="py-4">{r.title}</td>{q.data.model==='recruitment_consultancy'&&<td>{r.client_name??'Pending'}</td>}<td>{originalScore(r.cv_score)}<p className="text-xs text-muted-foreground">{r.cv_label??'Pending'}</p></td><td>{originalScore(r.assessment_score)}<p className="text-xs text-muted-foreground">{r.recommendation??'Pending'}</p></td><td className="capitalize">{r.stage}</td><td>{r.invitation_status}</td></tr>)}</tbody></table></div>{!q.data.rows.length&&<EmptyState icon={Search} title="No applications match." description="Try another search or clear the filters." />}
 <div className="flex flex-wrap justify-between items-center gap-3 py-5 text-sm"><span>{q.data.total?Math.min(Number(filters.page||0)*Number(filters.size||25)+1,q.data.total):0}–{Math.min((Number(filters.page||0)+1)*Number(filters.size||25),q.data.total)} of {q.data.total}</span><div className="flex items-center gap-2"><Button compact variant="outline" size="icon" aria-label="Previous page" disabled={Number(filters.page||0)===0} onClick={()=>change('page',Number(filters.page||0)-1)}><ChevronLeft/></Button><span>Page {Number(filters.page||0)+1}</span><Button compact variant="outline" size="icon" aria-label="Next page" disabled={(Number(filters.page||0)+1)*Number(filters.size||25)>=q.data.total} onClick={()=>change('page',Number(filters.page||0)+1)}><ChevronRight/></Button></div></div></>}
 </>}</AppShell>;
}
function Filter({label,value,options,onChange}:{label:string;value:string|undefined;options:Array<{id:string;name:string}>;onChange:(v:string|undefined)=>void}){return <label className="grid min-w-0 content-start gap-2 text-sm font-medium"><span>{label}</span><select className={field} aria-label={label} value={value??''} onChange={e=>onChange(e.target.value||undefined)}>{label !== "Rows per page" && <option value="">All</option>}{options.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</select></label>;}
function IntelligenceDetail({row:r,token,refresh}:{row:IntelligenceRow;token:string;refresh:()=>Promise<unknown>}){
 const handoff = fnIntelligenceHandoff;const [action,setAction]=useState<'interview'|'rejected'|null>(null);const [reason,setReason]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 return <div className="space-y-6"><header className="panel p-(--panel-gutter)"><h2 className="text-xl font-semibold">{r.full_name} · {r.title}</h2><dl className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2"><div><dt>Candidate ID</dt><dd className="break-all">{r.candidate_id}</dd></div><div><dt>Application ID</dt><dd className="break-all">{r.id}</dd></div><div><dt>Job ID</dt><dd className="break-all">{r.role_id}</dd></div></dl><Button compact asChild variant="outline" className="mt-3"><Link to={`/hire/ats/candidates/${r.candidate_id}`}>Existing candidate profile</Link></Button></header>
 <div className="grid gap-6 lg:grid-cols-2"><section className="panel space-y-3 p-(--panel-gutter)"><h3 className="font-display text-lg font-semibold tracking-tight">CV–JD Match Score</h3><p className="font-display text-4xl font-semibold tracking-tight text-primary tabular-nums">{originalScore(r.cv_score)}</p><p>{r.cv_label??'Pending'}</p><p className="text-xs text-muted-foreground break-all">Screening ID: {r.screening_id??'Pending'}</p><p className="text-sm">{r.summary??'Pending'}</p><List label="Matched requirements" values={r.matched_skills}/><List label="Missing requirements" values={r.missing_skills}/><List label="Strengths" values={r.screening?.extraction?.strengths}/><List label="Gaps" values={r.screening?.extraction?.gaps}/></section>
 <section className="panel space-y-3 p-(--panel-gutter)"><h3 className="font-display text-lg font-semibold tracking-tight">Assessment Score</h3><p className="font-display text-4xl font-semibold tracking-tight text-primary tabular-nums">{originalScore(r.assessment_score)}</p><p>{r.recommendation??'Pending'}</p><p className="text-sm">Invitation: {r.invitation_status}</p><p className="text-sm">Communication: {originalScore(r.communication_score)}</p>{r.report_id?<Button compact asChild variant="outline"><Link to={`/hire/reports/${r.report_id}`}>Full existing report</Link></Button>:<p className="text-sm text-muted-foreground">Assessment result: Pending</p>}</section></div>
 {r.screening&&<details className="panel p-(--panel-gutter)"><summary className="cursor-pointer font-semibold">Full screening insight · existing detail view</summary><FullScreeningAnalysis s={r.screening}/><details className="mt-3"><summary>Original screening data</summary><pre className="text-xs whitespace-pre-wrap break-words mt-3">{JSON.stringify(r.screening,null,2)}</pre></details></details>}
 {r.report_id&&<details className="panel p-(--panel-gutter)"><summary className="cursor-pointer font-semibold">Original assessment analysis</summary><pre className="text-xs whitespace-pre-wrap break-words mt-3">{JSON.stringify(r.report_details,null,2)}</pre></details>}
 <section className="panel space-y-3 p-(--panel-gutter)"><h3 className="font-display text-lg font-semibold tracking-tight">Advisory evidence, not a verdict</h3>{r.observations?.length?r.observations.map((o,i)=><div className="text-sm" key={i}><p>{o.kind} · {o.source} · Confidence {o.confidence}</p><p className="text-muted-foreground">{o.detail}</p>{o.reviewer_comment&&<p>{o.reviewer_comment}</p>}</div>):<p className="text-sm text-muted-foreground">Pending</p>}{r.proctor!=null&&<details><summary>Original monitoring evidence</summary><pre className="text-xs whitespace-pre-wrap break-words">{JSON.stringify(r.proctor,null,2)}</pre></details>}</section>
 <IntelligenceExtension token={token} application={r.id}/>
 <EnhancementLink token={token} application={r.id}/>
 <div className="flex flex-wrap gap-3"><Button compact onClick={()=>{setAction('interview');setReason('');setError('');}}>Move to Interview</Button><Button compact variant="destructive" onClick={()=>{setAction('rejected');setReason('');setError('');}}>Reject with reason</Button></div>
 {action&&<form className="panel space-y-3 p-(--panel-gutter)" onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{await handoff({data:{token,id:r.id,stage:action,reason}});await refresh();setAction(null);}catch(e){setError(e instanceof Error?e.message:'Could not save');}finally{setBusy(false);}}}><h3 className="font-display text-lg font-semibold tracking-tight">Approve {action==='interview'?'Move to Interview':'rejection'}</h3><label className="block text-sm">Approval reason<textarea className={`${field} h-24 mt-2 py-2`} aria-label="Approval reason" required={action==='rejected'} maxLength={1000} value={reason} onChange={e=>setReason(e.target.value)}/></label><div className="flex gap-3"><Button compact type="submit" disabled={busy}>Confirm approval</Button><Button compact variant="outline" type="button" onClick={()=>setAction(null)}>Cancel</Button></div>{error&&<p role="alert" className="text-destructive-text">{error}</p>}</form>}
 <section className="panel space-y-3 p-(--panel-gutter)"><h3 className="font-display text-lg font-semibold tracking-tight">Application approval history</h3>{r.history?.map(h=><div key={h.id} className="text-xs border-b border-border py-2"><p>{h.event} · {new Date(h.created_at).toLocaleString()}</p><p className="break-all">Approving actor: {h.actor_id??'Pending'}</p><pre className="whitespace-pre-wrap break-words text-muted-foreground">{JSON.stringify(h.details,null,2)}</pre></div>)}</section></div>;
}
function List({label,values}:{label:string;values:string[]|undefined}){return <div><h4 className="text-sm font-medium">{label}</h4>{values?.length?<ul className="text-sm text-muted-foreground list-disc pl-5">{values.map((v,i)=><li key={i}>{v}</li>)}</ul>:<p className="text-sm text-muted-foreground">Pending</p>}</div>;}
