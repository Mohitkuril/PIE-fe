import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@pie/hire/components/ui-kit";
import { readSession } from "@pie/hire/utils/session-client";
import { fnC2hMe } from "@pie/api-client";
import { AccessPanel, AttendancePanel, C2hDashboard, InvoicesPanel, PayrollPanel, PeriodPicker, WorkerModal } from "@/components/c2h-panels";
import { useNavigate } from "react-router-dom";
import { BlockSkeleton, ErrorState, SEGMENT_LIST, segmentClass } from "@pie/ui";

type Tab = "dashboard" | "attendance" | "payroll" | "billing" | "access";

function C2hPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [period, setPeriod] = useState(() => new Date().toISOString().slice(0, 7));
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { const s = readSession(); if (!s) navigate("/"); else setToken(s.token); }, [navigate]);
  const me = useQuery({ queryKey: ["c2h-me", token], queryFn: () => fnC2hMe({ data: { token } }), enabled: !!token, retry: 1 });
  if (!token || !me.data) {
    return (
      <AppShell subtitle="Payroll">
        {me.error ? <ErrorState className="panel" title="Payroll could not load" error={me.error} onRetry={() => void me.refetch()} />
          : <BlockSkeleton count={3} className="sm:grid-cols-3 lg:grid-cols-3" />}
      </AppShell>
    );
  }
  const p = me.data.perms;
  const tabs: Array<[Tab, string, boolean]> = [
    ["dashboard", p.view ? "Contractors" : "My deployments", true],
    ["attendance", "Attendance", p.view],
    ["payroll", "Pay salary", p.seeSalary],
    ["billing", "Bill client", p.finance],
    ["access", "Access", p.manageAccess],
  ];
  return (
    <AppShell subtitle="Payroll">
      <div className="mb-4 grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className={`${SEGMENT_LIST} min-w-0 justify-self-start`} role="tablist" aria-label="Payroll views">
          {tabs.filter((t) => t[2]).map(([id, l]) => (
            <button type="button" role="tab" aria-selected={tab === id} key={id} onClick={() => setTab(id)} className={segmentClass(tab === id)}>{l}</button>
          ))}
        </div>
        {tab !== "access" && <PeriodPicker value={period} onChange={setPeriod} />}
      </div>
      {tab === "dashboard" && <C2hDashboard token={token} period={period} onOpen={setOpen} />}
      {tab === "attendance" && <AttendancePanel token={token} period={period} perms={p} />}
      {tab === "payroll" && <PayrollPanel token={token} period={period} perms={p} />}
      {tab === "billing" && <InvoicesPanel token={token} period={period} perms={p} />}
      {tab === "access" && <AccessPanel token={token} />}
      {open && <WorkerModal token={token} id={open} onClose={() => setOpen(null)} />}
    </AppShell>
  );
}

export default C2hPage;
