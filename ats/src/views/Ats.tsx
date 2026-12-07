import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, Plus } from "lucide-react";
import { Button, SEGMENT_LIST, segmentClass } from "@pie/ui";
import { fnListCandidates, fnListClients, fnListRoles, fnListScheduled } from "@pie/api-client";
import { fnGetMyOrganization } from "@pie/api-client";
import { readSession } from "@pie/hire/utils/session-client";
import { workspaceCapabilities } from "@pie/hire/utils/ats-workspace";
import { AppShell } from "@pie/hire/components/ui-kit";
import { AtsSearch } from "@/components/summary-shell";
import { AtsDashboard } from "@/components/ats-dashboard";
import { TalentPanel } from "@/components/talent-panel";
import { CandidatesPanel } from "@/components/candidates-panel";
import { BillingPanel, ClientsPanel, InterviewsPanel, JobBoardsBar, RolesPanel } from "@/components/admin-panels";
import { Empty, ErrorPanel, LoadingPanel } from "@pie/hire/components/ats-ui";

const TABS = ["dashboard", "folder", "candidates", "review", "roles", "clients", "interviews", "billing"] as const;
type Tab = (typeof TABS)[number];

function AtsPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [role, setRole] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get("view");
  const action = searchParams.get("action");
  const tab: Tab = TABS.includes(view as Tab) ? (view as Tab) : "dashboard";
  const setTab = (next: Tab, nextAction?: string) => setSearchParams(nextAction ? { view: next, action: nextAction } : { view: next });
  const [roleFilterKey, setRoleFilterKey] = useState(0);
  const [pipelineRole, setPipelineRole] = useState("");
  useEffect(() => {
    const s = readSession();
    if (!s) navigate("/");
    else { setToken(s.token); setRole(s.user.role); }
  }, [navigate]);
  const organization = useQuery({ queryKey: ["ats-organization", token], enabled: !!token, queryFn: () => fnGetMyOrganization({ data: { token } }) });
  const model = organization.data?.business_model;
  const capabilities = workspaceCapabilities(model);
  const tabs: Array<[Tab, string]> = [
    ["dashboard", "Summary"], ...(capabilities.clients ? ([["clients", "Clients"]] as Array<[Tab, string]>) : []), ["roles", "Open jobs"], ["candidates", "Candidates"],
    ["interviews", "Interviews"], ["folder", "CV folder"], ["review", "Job-board applicants"], ...(role === "super_admin" && capabilities.commercials ? ([["billing", "Billing"]] as Array<[Tab, string]>) : []),
  ];
  const qOpt = { enabled: !!token, staleTime: 0 } as const;
  const cl = useQuery({ ...qOpt, queryKey: ["steps-clients", token, tab], queryFn: () => fnListClients({ data: { token } }) });
  const ro = useQuery({ ...qOpt, queryKey: ["steps-roles", token, tab], queryFn: () => fnListRoles({ data: { token } }) });
  const ca = useQuery({ ...qOpt, queryKey: ["steps-cands", token, tab], queryFn: () => fnListCandidates({ data: { token } }) });
  const sc = useQuery({ ...qOpt, queryKey: ["steps-sched", token, tab], queryFn: () => fnListScheduled({ data: { token } }) });
  if (!token) return null;
  if (!model) {
    return (
      <AppShell subtitle="ATS">
        {organization.isPending ? <LoadingPanel />
          : organization.isError ? <ErrorPanel title="Couldn't load your hiring workspace" error={organization.error} onRetry={() => organization.refetch()} />
          : <Empty>Your account needs an organisation assignment.</Empty>}
      </AppShell>
    );
  }
  return (
    <AppShell
      subtitle="ATS"
      tabs={<div className={SEGMENT_LIST} role="tablist" aria-label="ATS sections">{tabs.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={segmentClass(tab === id)} onClick={() => setTab(id)}>{label}</button>)}</div>}
    >
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <p className="label-mono text-muted-foreground">{organization.data?.name} · {model === "direct_company" ? "Direct Company ATS" : "Recruitment Consultancy ATS"}</p>
          <AtsSearch candidates={ca.data ?? []} roles={ro.data ?? []} clients={capabilities.clients ? cl.data ?? [] : []} onTab={(t) => setTab(t as Tab)} />
        </div>
        {tab === "dashboard" && <div className="flex flex-wrap gap-3"><Button compact variant="outline" onClick={() => setTab("interviews", "add")}><CalendarClock />Schedule interview</Button><Button compact onClick={() => setTab("candidates", "add")}><Plus />Add candidate</Button></div>}
      </div>
      {tab === "dashboard" && <AtsDashboard token={token} model={model} onTab={(t, a) => setTab(t as Tab, a)} candidates={ca.data ?? []} roles={ro.data ?? []} scheduledCount={sc.data?.length ?? 0} candidatesLoading={ca.isPending} candidatesError={ca.isError} />}
      {tab === "folder" && <TalentPanel token={token} />}
      {tab === "candidates" && <CandidatesPanel key={roleFilterKey} token={token} model={model} initialRoleId={pipelineRole} initialAdding={action === "add"} />}
      {tab === "review" && <CandidatesPanel token={token} model={model} review />}
      {tab === "roles" && <><JobBoardsBar token={token} /><RolesPanel token={token} model={model} onPipeline={(id) => { setPipelineRole(id); setRoleFilterKey((k) => k + 1); setTab("candidates"); }} /></>}
      {tab === "review" && <JobBoardsBar token={token} />}
      {tab === "clients" && capabilities.clients && <ClientsPanel token={token} initialAdding={action === "add"} />}
      {tab === "interviews" && <InterviewsPanel token={token} initialAdding={action === "add"} />}
      {tab === "billing" && role === "super_admin" && capabilities.commercials && <BillingPanel token={token} />}
    </AppShell>
  );
}

export default AtsPage;
