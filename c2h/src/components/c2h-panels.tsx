import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import * as F from "@pie/api-client";
import { fnListClients } from "@pie/api-client";
import { C2H_ROLES, C2H_ROLE_LABEL, CHECK_STATUS, type Perms } from "@/utils/c2h-shared";
import { downloadCsv, inr, invoicePdf, payslipPdf } from "@/utils/c2h-pdf";
import { Empty, Field, LoadingPanel, Modal, btnGhost, btnPrimary, inputCls } from "@pie/hire/components/ats-ui";
import { ConfirmModal, PromptModal } from "@pie/ui";

// Server fns with nested schemas confuse inference; call them through this narrow cast.
const call = <R = { ok: boolean }>(f: unknown, data: unknown) => (f as (a: { data: unknown }) => Promise<R>)({ data });
type BillGroup = { client_id: string; client_name: string; invoiced: boolean; lines: { worker: string; units: number; unit: string; rate: number; amount: number }[] };
const err = (e: unknown) => toast.error(e instanceof Error ? e.message : "Something went wrong");
type Totals = { workers: number; gross: number; deductions: number; net: number; employer_cost: number };
type Bd = { monthly_salary: number; working_days: number; unpaid_leave: number; payable_days: number; deduction_pct: number; employer_pct: number };
type Bank = { account_name?: string; account_no?: string; ifsc?: string; bank?: string };
const label = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

export function Pill({ s }: { s: string }) {
  const tone = ["paid", "finalised", "verified", "active", "approved", "locked"].includes(s) ? "border-primary bg-primary/10 text-primary"
    : ["overdue", "rejected", "disputed", "exited"].includes(s) ? "border-destructive/60 text-destructive-text" : "border-border text-muted-foreground";
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${tone}`}>{label(s)}</span>;
}
function Stat({ k, v, hint }: { k: string; v: ReactNode; hint?: string }) {
  return <div className="panel p-4"><p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{k}</p><p className="mt-1 font-display text-2xl font-semibold text-foreground">{v}</p>{hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}</div>;
}
export function PeriodPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <input type="month" className={`${inputCls} w-40`} value={value} onChange={(e) => onChange(e.target.value)} />;
}

// ---------------- Dashboard ----------------
export function C2hDashboard({ token, period, onOpen }: { token: string; period: string; onOpen: (id: string) => void }) {
  const q = useQuery({ queryKey: ["c2h-dash", token, period], queryFn: () => F.fnC2hDashboard({ data: { token, period } }) });
  const d = q.data;
  if (!d) return <LoadingPanel />;
  if (d.limited) return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Your deployments — convert Offered/Hired candidates from their profile in Recruitment.</p>
      <WorkerTable rows={d.workers} onOpen={null} />
    </div>
  );
  const m = d.money;
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat k="Active contractors" v={d.counts.active} />
        <Stat k="Upcoming joiners" v={d.counts.upcoming} />
        <Stat k="Missing onboarding" v={d.counts.missing_onboarding} />
        <Stat k="Attendance pending" v={d.counts.attendance_pending} hint={`${d.counts.attendance_missing} not entered`} />
        <Stat k="Contracts ending ≤30d" v={d.counts.contracts_ending} />
        <Stat k="Payroll" v={<span className="text-base">{label(String(m?.payroll_status ?? "—"))}</span>} />
      </div>
      {m && (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat k="Payroll cost" v={inr(m.payroll_cost)} hint="Gross + employer cost" />
          <Stat k={m.revenue_is_expected ? "Expected billing" : "Billed revenue"} v={inr(m.billed_revenue)} hint={m.revenue_is_expected ? "From agreed rates — no invoice yet" : "Ex-tax, this month"} />
          <Stat k="Gross margin" v={inr(m.gross_margin)} />
          <Stat k="Cash collected" v={inr(m.cash_collected)} hint="All time" />
          <Stat k="Outstanding" v={inr(m.outstanding)} hint={`${m.invoices_due} invoices due`} />
          <Stat k="Overdue invoices" v={m.overdue} />
        </div>
      )}
      <WorkerTable rows={d.workers} onOpen={onOpen} />
    </div>
  );
}

type WRow = { id: string; worker_code: string; full_name: string; designation: string; client_name: string; status: string; joining_date: string | null; onboarding: { done: number; total: number } };
function WorkerTable({ rows, onOpen }: { rows: WRow[]; onOpen: ((id: string) => void) | null }) {
  const [q, setQ] = useState(""); const [st, setSt] = useState("");
  const list = rows.filter((r) => (!st || r.status === st) && `${r.full_name} ${r.client_name} ${r.worker_code} ${r.designation}`.toLowerCase().includes(q.toLowerCase()));
  if (!rows.length) return <Empty>No C2H workers yet. Open a candidate in Offered or Hired stage and click <b>Convert to C2H</b>.</Empty>;
  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap gap-2 border-b border-border p-3">
        <input className={`${inputCls} max-w-xs`} placeholder="Search worker, client, ID" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={`${inputCls} w-40`} value={st} onChange={(e) => setSt(e.target.value)}>
          <option value="">All statuses</option>{["onboarding", "active", "notice", "exited"].map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="p-3">Worker</th><th>Client</th><th>Joining</th><th>Onboarding</th><th>Status</th></tr></thead>
        <tbody>{list.map((r) => (
          <tr key={r.id} onClick={() => onOpen?.(r.id)}
            onKeyDown={onOpen ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(r.id); } } : undefined}
            tabIndex={onOpen ? 0 : undefined} aria-label={onOpen ? `Open ${r.full_name}` : undefined}
            className={`border-t border-border ${onOpen ? "cursor-pointer hover:bg-secondary/40" : ""}`}>
            <td className="p-3"><p className="font-medium text-foreground">{r.full_name}</p><p className="text-[11px] text-muted-foreground">{r.worker_code} · {r.designation}</p></td>
            <td>{r.client_name || "—"}</td><td>{r.joining_date ?? "—"}</td>
            <td>{r.onboarding.done}/{r.onboarding.total}</td><td><Pill s={r.status} /></td>
          </tr>))}</tbody>
      </table>
      </div>
    </div>
  );
}

// ---------------- Worker detail ----------------
export function WorkerModal({ token, id, onClose }: { token: string; id: string; onClose: () => void }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["c2h-worker", id], queryFn: () => F.fnC2hWorker({ data: { token, id } }) });
  const clients = useQuery({ queryKey: ["ats-clients", token], queryFn: () => fnListClients({ data: { token } }) });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["c2h-worker", id] }); qc.invalidateQueries({ queryKey: ["c2h-dash"] }); };
  const [form, setForm] = useState<{ [k: string]: string } & Partial<Record<"client_id" | "joining_date" | "contract_end" | "exit_date" | "status", string>>>({});
  const [bank, setBank] = useState<Record<string, string>>({});
  const [terms, setTerms] = useState({ effective_from: new Date().toISOString().slice(0, 10), monthly_salary: "", bill_model: "monthly", bill_rate: "", reason: "" });
  const [newItem, setNewItem] = useState("");
  const [rejectItem, setRejectItem] = useState<{ id: string; label: string } | null>(null);
  useEffect(() => {
    if (!q.data) return;
    const w = q.data.worker as Record<string, unknown>;
    setForm(Object.fromEntries(["full_name", "email", "phone", "designation", "location", "project", "manager_name", "client_id", "status", "joining_date", "contract_end", "exit_date", "exit_reason"].map((k) => [k, (w[k] as string) ?? ""])));
    setBank((w["sensitive"] ?? {}) as Record<string, string>);
  }, [q.data]);
  const save = useMutation({
    mutationFn: () => call(F.fnC2hSaveWorker, { token, id, patch: { ...form, client_id: form.client_id || null, joining_date: form.joining_date || null, contract_end: form.contract_end || null, exit_date: form.exit_date || null, status: form.status } }),
    onSuccess: () => { toast.success("Worker saved"); refresh(); }, onError: err,
  });
  if (!q.data) return <Modal title="Worker" onClose={onClose} wide><p className="text-sm text-muted-foreground">Loading…</p></Modal>;
  const { worker, checklist, attendance, payslips, perms } = q.data;
  const p = perms as Perms;
  const ro = !p.ops;
  const f = (k: string, t = "text") => <input type={t} disabled={ro} className={inputCls} value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />;
  return (
    <Modal title={`${worker.full_name} · ${worker.worker_code}`} onClose={onClose} wide>
      <div className="space-y-6">
        <section className="grid gap-3 sm:grid-cols-3">
          <Field label="Legal name">{f("full_name")}</Field><Field label="Email">{f("email")}</Field><Field label="Phone">{f("phone")}</Field>
          <Field label="Designation">{f("designation")}</Field><Field label="Location">{f("location")}</Field><Field label="Project">{f("project")}</Field>
          <Field label="Client">
            <select disabled={ro} className={inputCls} value={form.client_id ?? ""} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
              <option value="">—</option>{(clients.data ?? []).map((c: { id: string; name: string }) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Reporting manager">{f("manager_name")}</Field>
          <Field label="Status">
            <select disabled={ro} className={inputCls} value={form.status ?? ""} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {["onboarding", "active", "notice", "exited"].map((s) => <option key={s} value={s}>{label(s)}</option>)}
            </select>
          </Field>
          <Field label="Joining date">{f("joining_date", "date")}</Field><Field label="Contract end">{f("contract_end", "date")}</Field><Field label="Exit date">{f("exit_date", "date")}</Field>
          {form.status === "exited" && <Field label="Exit reason / settlement notes" className="sm:col-span-3">{f("exit_reason")}</Field>}
          {!ro && <div className="sm:col-span-3"><button className={btnPrimary} onClick={() => save.mutate()} disabled={save.isPending}>Save details</button></div>}
        </section>

        <section>
          <h4 className="mb-2 text-sm font-semibold text-foreground">Onboarding checklist</h4>
          <div className="space-y-1">{checklist.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-2 text-sm">
              <span className="flex-1 text-foreground">{c.item}{c.mandatory && <span className="text-primary"> *</span>}</span>
              {c.verified_by && <span className="text-[11px] text-muted-foreground">by {c.verified_by}</span>}
              {c.reason && <span className="text-[11px] text-destructive-text">{c.reason}</span>}
              <select disabled={ro} className={`${inputCls} w-40`} value={c.status} onChange={async (e) => {
                const status = e.target.value;
                if (status === "rejected") { setRejectItem({ id: c.id, label: c.item }); return; }
                await F.fnC2hSetChecklist({ data: { token, item_id: c.id, status: status as "verified", reason: "" } }).then(refresh).catch(err);
              }}>{CHECK_STATUS.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
            </div>))}
          </div>
          {!ro && <div className="mt-2 flex gap-2"><input className={inputCls} placeholder="Add checklist item" value={newItem} onChange={(e) => setNewItem(e.target.value)} />
            <button className={btnGhost} onClick={() => newItem && F.fnC2hAddChecklist({ data: { token, worker_id: id, item: newItem, mandatory: true } }).then(() => { setNewItem(""); refresh(); }).catch(err)}>Add</button></div>}
        </section>

        <section>
          <h4 className="mb-2 text-sm font-semibold text-foreground">Salary & billing terms (effective-dated)</h4>
          <div className="overflow-x-auto">
          <table className="w-full text-sm"><thead className="text-left text-[11px] uppercase text-muted-foreground"><tr><th>From</th><th>Monthly salary</th><th>Bill model</th><th>Bill rate</th><th>Reason</th></tr></thead>
            <tbody>{q.data.terms.map((t) => <tr key={t.id} className="border-t border-border"><td className="py-1">{t.effective_from}</td><td>{t.monthly_salary == null ? "Restricted" : inr(t.monthly_salary)}</td><td>{label(t.bill_model)}</td><td>{t.bill_rate == null ? "Restricted" : inr(t.bill_rate)}</td><td className="text-muted-foreground">{t.reason}</td></tr>)}</tbody></table>
          </div>
          {(p.payroll || p.finance) && (() => {
            const sal = Number(terms.monthly_salary || 0);
            const bill = Number(terms.bill_rate || 0);
            const earn = bill - sal;
            const lbl = "text-[11px] text-muted-foreground";
            return (
            <div className="mt-3 rounded-lg border border-border p-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <label className={lbl}>Salary you pay candidate (₹ / month)
                  <input type="number" className={inputCls} placeholder="e.g. 45000" value={terms.monthly_salary} onChange={(e) => setTerms({ ...terms, monthly_salary: e.target.value })} /></label>
                <label className={lbl}>Client is billed
                  <select className={inputCls} value={terms.bill_model} onChange={(e) => setTerms({ ...terms, bill_model: e.target.value })}><option value="monthly">Per month</option><option value="daily">Per day</option><option value="hourly">Per hour</option></select></label>
                <label className={lbl}>Amount client pays you (₹ {terms.bill_model === "monthly" ? "/ month" : terms.bill_model === "daily" ? "/ day" : "/ hour"})
                  <input type="number" className={inputCls} placeholder="e.g. 55000" value={terms.bill_rate} onChange={(e) => setTerms({ ...terms, bill_rate: e.target.value })} /></label>
                <label className={lbl}>Starts from
                  <input type="date" className={inputCls} value={terms.effective_from} onChange={(e) => setTerms({ ...terms, effective_from: e.target.value })} /></label>
                <label className={`${lbl} sm:col-span-2`}>Note (optional)
                  <input className={inputCls} placeholder="e.g. Joining terms" value={terms.reason} onChange={(e) => setTerms({ ...terms, reason: e.target.value })} /></label>
              </div>
              {terms.bill_model === "monthly" && sal > 0 && bill > 0 && (
                <p className={`mt-3 text-sm ${earn < 0 ? "text-destructive-text" : "text-foreground"}`}>
                  Each month: client pays <b>{inr(bill)}</b> − you pay <b>{inr(sal)}</b> = your earning <b>{inr(earn)}</b> ({Math.round((earn / bill) * 100)}%)
                  {earn < 0 && " — you would lose money"}
                </p>)}
              <button className={`${btnPrimary} mt-3`} onClick={() => F.fnC2hAddTerms({ data: { token, worker_id: id, ...terms, reason: terms.reason || "Terms", monthly_salary: sal, bill_rate: bill, bill_model: terms.bill_model as "monthly" } }).then(() => { toast.success("Salary and billing saved"); refresh(); }).catch(err)}>Save salary & billing</button>
            </div>);
          })()}
        </section>

        {p.seeBank && (
          <section>
            <h4 className="mb-2 text-sm font-semibold text-foreground">Bank & tax (restricted)</h4>
            <div className="grid gap-2 sm:grid-cols-3">{["account_name", "account_no", "ifsc", "bank", "pan", "uan"].map((k) => <Field key={k} label={label(k)}><input className={inputCls} value={bank[k] ?? ""} onChange={(e) => setBank({ ...bank, [k]: e.target.value })} /></Field>)}</div>
            <button className={`${btnGhost} mt-2`} onClick={() => F.fnC2hSaveSensitive({ data: { token, id, data: { account_name: "", account_no: "", ifsc: "", bank: "", pan: "", uan: "", ...bank } } }).then(() => toast.success("Saved")).catch(err)}>Save bank details</button>
          </section>)}

        <section className="grid gap-4 sm:grid-cols-2">
          <div><h4 className="mb-2 text-sm font-semibold text-foreground">Attendance</h4>
            {attendance.length ? attendance.map((a) => <p key={a.id} className="flex justify-between border-t border-border py-1 text-sm"><span>{a.period} · {Number(a.working_days) - Number(a.unpaid_leave)}/{a.working_days} days</span><Pill s={a.status} /></p>) : <p className="text-sm text-muted-foreground">None yet.</p>}</div>
          {p.seeSalary && <div><h4 className="mb-2 text-sm font-semibold text-foreground">Payslips</h4>
            {payslips.length ? payslips.map((l) => { const r = (l as unknown as { c2h_payroll_runs: { period: string; status: string } }).c2h_payroll_runs; return (
              <p key={l.id} className="flex items-center justify-between border-t border-border py-1 text-sm"><span>{r.period} · net {inr(l.net)}</span>
                {r.status === "finalised" ? <button className="text-xs text-primary" onClick={() => payslipPdf({ ...l, breakdown: l.breakdown as unknown as Record<string, number>, worker: { code: worker.worker_code, name: worker.full_name, designation: worker.designation } }, r.period)}>Payslip PDF</button> : <Pill s={r.status} />}</p>); }) : <p className="text-sm text-muted-foreground">None yet.</p>}</div>}
        </section>

        <section><h4 className="mb-2 text-sm font-semibold text-foreground">History</h4>
          {((worker.history as { at: string; event: string; by?: string }[]) ?? []).slice().reverse().map((h, i) => <p key={i} className="text-xs text-muted-foreground">{new Date(h.at).toLocaleString()} — {h.event}{h.by ? ` · ${h.by}` : ""}</p>)}</section>
      </div>
      <PromptModal
        isOpen={!!rejectItem}
        onClose={() => setRejectItem(null)}
        title="Reject this checklist item?"
        confirmText="Reject"
        isDestructive
        fields={[{ name: "reason", label: "Rejection reason", required: true, type: "textarea" }]}
        onConfirm={async (v) => {
          if (!rejectItem) return;
          await F.fnC2hSetChecklist({ data: { token, item_id: rejectItem.id, status: "rejected", reason: v.reason } }).then(refresh).catch(err);
          setRejectItem(null);
        }}
      />
    </Modal>
  );
}

// ---------------- Attendance ----------------
export function AttendancePanel({ token, period, perms }: { token: string; period: string; perms: Perms }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["c2h-att", token, period], queryFn: () => F.fnC2hAttendance({ data: { token, period } }) });
  const [edit, setEdit] = useState<Record<string, Record<string, string>>>({});
  const [sel, setSel] = useState<string[]>([]);
  useEffect(() => {
    setEdit(Object.fromEntries((q.data ?? []).map(({ worker, row }) => [worker.id, {
      working_days: String(row?.working_days ?? 22), unpaid_leave: String(row?.unpaid_leave ?? 0), paid_leave: String(row?.paid_leave ?? 0), billable_units: String(row?.billable_units ?? 0), ot_hours: String(row?.ot_hours ?? 0),
    }])));
    setSel([]);
  }, [q.data]);
  const refresh = () => qc.invalidateQueries({ queryKey: ["c2h-att"] });
  const rows = q.data ?? [];
  const saveAll = (source = "manual", ids = Object.keys(edit)) => call<{ saved: number; skipped: number }>(F.fnC2hSaveAttendance, { token, period, rows: ids.map((wid) => ({ worker_id: wid, source, ...Object.fromEntries(Object.entries(edit[wid] ?? {}).map(([k, v]) => [k, Number(v) || 0])) })) })
    .then((r) => { toast.success(`Saved ${r.saved}${r.skipped ? `, ${r.skipped} locked/approved skipped` : ""}`); refresh(); }).catch(err);
  const importFile = async (file: File) => {
    const wb = XLSX.read(await file.arrayBuffer());
    const data = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]!]!);
    const next = { ...edit }; const ids: string[] = []; let miss = 0;
    for (const r of data) {
      const key = String(r["Worker ID"] ?? r["worker_id"] ?? r["Email"] ?? "").trim().toLowerCase();
      const w = rows.find(({ worker }) => worker.worker_code.toLowerCase() === key || worker.full_name.toLowerCase() === String(r["Name"] ?? "").toLowerCase());
      if (!w) { miss++; continue; }
      next[w.worker.id] = { working_days: String(r["Working days"] ?? 22), unpaid_leave: String(r["Unpaid leave"] ?? 0), paid_leave: String(r["Paid leave"] ?? 0), billable_units: String(r["Billable units"] ?? 0), ot_hours: String(r["OT hours"] ?? 0) };
      ids.push(w.worker.id);
    }
    setEdit(next);
    if (ids.length) await saveAll("import", ids);
    if (miss) toast.warning(`${miss} row(s) didn't match a worker ID or name`);
  };
  if (!rows.length) return <Empty>No active workers for this month.</Empty>;
  const cols: [string, string][] = [["working_days", "Working"], ["unpaid_leave", "Unpaid"], ["paid_leave", "Paid leave"], ["billable_units", "Billable units"], ["ot_hours", "OT hrs"]];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {perms.ops && <button className={btnPrimary} onClick={() => saveAll()}>Save & submit</button>}
        {perms.ops && <label className={btnGhost}>Import Excel/CSV<input type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} /></label>}
        <button className={btnGhost} onClick={() => downloadCsv(`attendance-template-${period}.csv`, ["Worker ID", "Name", "Working days", "Unpaid leave", "Paid leave", "Billable units", "OT hours"], rows.map(({ worker }) => [worker.worker_code, worker.full_name, 22, 0, 0, 0, 0]))}>Template</button>
        {perms.approve && <>
          <button className={btnGhost} disabled={!sel.length} onClick={() => F.fnC2hAttendanceStatus({ data: { token, period, worker_ids: sel, status: "approved" } }).then(refresh).catch(err)}>Approve selected</button>
          <button className={btnGhost} disabled={!sel.length} onClick={() => F.fnC2hAttendanceStatus({ data: { token, period, worker_ids: sel, status: "locked" } }).then(refresh).catch(err)}>Lock</button>
          <button className={btnGhost} disabled={!sel.length} onClick={() => F.fnC2hAttendanceStatus({ data: { token, period, worker_ids: sel, status: "draft" } }).then(refresh).catch(err)}>Reopen</button>
        </>}
        <span className="text-xs text-muted-foreground">Billable units = days (per-day billing) or hours (hourly billing).</span>
      </div>
      <div className="panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr>
            <th className="p-3"><input type="checkbox" aria-label="Select all workers" checked={sel.length === rows.length} onChange={(e) => setSel(e.target.checked ? rows.map((r) => r.worker.id) : [])} /></th>
            <th>Worker</th>{cols.map(([, l]) => <th key={l}>{l}</th>)}<th>Status</th></tr></thead>
          <tbody>{rows.map(({ worker, row }) => {
            const locked = !!row && ["approved", "locked"].includes(row.status);
            return (
              <tr key={worker.id} className="border-t border-border">
                <td className="p-3"><input type="checkbox" aria-label={`Select ${worker.full_name}`} checked={sel.includes(worker.id)} onChange={(e) => setSel(e.target.checked ? [...sel, worker.id] : sel.filter((x) => x !== worker.id))} /></td>
                <td><p className="font-medium text-foreground">{worker.full_name}</p><p className="text-[11px] text-muted-foreground">{worker.worker_code} · {worker.client_name}</p></td>
                {cols.map(([k]) => <td key={k} className="pr-2"><input disabled={locked || !perms.ops} className={`${inputCls} w-20`} value={edit[worker.id]?.[k] ?? ""} onChange={(e) => setEdit({ ...edit, [worker.id]: { ...edit[worker.id], [k]: e.target.value } })} /></td>)}
                <td>{row ? <Pill s={row.status} /> : <span className="text-xs text-muted-foreground">Not entered</span>}{row?.approved_by && <p className="text-[10px] text-muted-foreground">{row.approved_by}</p>}</td>
              </tr>);
          })}</tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------- Payroll ----------------
export function PayrollPanel({ token, period, perms }: { token: string; period: string; perms: Perms }) {
  const qc = useQueryClient();
  const runs = useQuery({ queryKey: ["c2h-runs", token], queryFn: () => F.fnC2hRuns({ data: { token } }) });
  const [open, setOpen] = useState<string | null>(null);
  const [pct, setPct] = useState({ d: "0", e: "0" });
  const calc = useMutation({
    mutationFn: () => F.fnC2hCalculate({ data: { token, period, deduction_pct: Number(pct.d), employer_pct: Number(pct.e) } }),
    onSuccess: (r) => { toast.success("Payroll calculated"); qc.invalidateQueries({ queryKey: ["c2h-runs"] }); setOpen(r.id); }, onError: err,
  });
  return (
    <div className="space-y-4">
      {perms.payroll && (
        <div className="panel flex flex-wrap items-end gap-3 p-4">
          <Field label="Deductions % (as set by your payroll partner)"><input className={`${inputCls} w-28`} value={pct.d} onChange={(e) => setPct({ ...pct, d: e.target.value })} /></Field>
          <Field label="Employer cost %"><input className={`${inputCls} w-28`} value={pct.e} onChange={(e) => setPct({ ...pct, e: e.target.value })} /></Field>
          <button className={btnPrimary} disabled={calc.isPending} onClick={() => calc.mutate()}>{calc.isPending ? "Calculating…" : `Calculate payroll for ${period}`}</button>
          <p className="text-xs text-muted-foreground">Recalculating replaces any unfinalised run for the month. Finalised runs are never changed — a new version is created.</p>
        </div>)}
      {!(runs.data ?? []).length ? <Empty>No payroll runs yet.</Empty> : (
        <div className="panel overflow-hidden"><table className="w-full text-sm">
          <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="p-3">Month</th><th>Version</th><th>Workers</th><th>Gross</th><th>Net</th><th>Warnings</th><th>Status</th></tr></thead>
          <tbody>{(runs.data ?? []).map((r) => { const t = r.totals as Totals; return (
            <tr key={r.id} onClick={() => setOpen(r.id)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(r.id); } }}
              tabIndex={0} aria-label={`Open payroll run ${r.period} version ${r.version}`}
              className="cursor-pointer border-t border-border hover:bg-secondary/40">
              <td className="p-3 font-medium">{r.period}</td><td>v{r.version}</td><td>{t.workers ?? 0}</td><td>{inr(t.gross)}</td><td>{inr(t.net)}</td><td>{(r.warnings as unknown[]).length}</td><td><Pill s={r.status} /></td>
            </tr>); })}</tbody></table></div>)}
      {open && <RunModal token={token} id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function RunModal({ token, id, onClose }: { token: string; id: string; onClose: () => void }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["c2h-run", id], queryFn: () => F.fnC2hRun({ data: { token, id } }) });
  const [confirmFinalise, setConfirmFinalise] = useState(false);
  const [finalising, setFinalising] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [adjustLine, setAdjustLine] = useState<{ id: string; amount: string } | null>(null);
  const refresh = () => { qc.invalidateQueries({ queryKey: ["c2h-run", id] }); qc.invalidateQueries({ queryKey: ["c2h-runs"] }); };
  if (!q.data) return <Modal title="Payroll run" onClose={onClose} wide><p className="text-sm text-muted-foreground">Loading…</p></Modal>;
  const { run, lines, perms } = q.data;
  const t = run.totals as Totals;
  const advance = (to: "pending_approval" | "approved" | "finalised" | "draft", reason = "") =>
    F.fnC2hAdvance({ data: { token, id, to, reason } }).then(() => { toast.success(`Payroll ${label(to)}`); refresh(); }).catch(err);
  const step = (to: "pending_approval" | "approved" | "finalised" | "draft") => {
    if (to === "finalised") { setConfirmFinalise(true); return; }
    if (to === "draft") { setReturnOpen(true); return; }
    advance(to);
  };
  const finalise = () => {
    setFinalising(true);
    advance("finalised").finally(() => { setFinalising(false); setConfirmFinalise(false); });
  };
  const editable = !["approved", "finalised"].includes(run.status);
  return (
    <Modal title={`Payroll ${run.period} · v${run.version}`} onClose={onClose} wide>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2"><Pill s={run.status} />
          {run.approved_by && <span className="text-xs text-muted-foreground">Approved by {run.approved_by}</span>}
          <span className="ml-auto text-sm">Gross {inr(t.gross)} · Deductions {inr(t.deductions)} · Net <b>{inr(t.net)}</b> · Employer {inr(t.employer_cost)}</span>
        </div>
        {(run.warnings as { worker: string; issue: string }[]).length > 0 && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-xs">{(run.warnings as { worker: string; issue: string }[]).map((w, i) => <p key={i}>⚠ {w.worker}: {w.issue}</p>)}</div>)}
        <div className="flex flex-wrap gap-2">
          {perms.payroll && ["draft", "validated"].includes(run.status) && <button className={btnPrimary} onClick={() => step("pending_approval")}>Submit for approval</button>}
          {perms.approve && run.status === "pending_approval" && <><button className={btnPrimary} onClick={() => step("approved")}>Approve</button><button className={btnGhost} onClick={() => step("draft")}>Return for correction</button></>}
          {perms.payroll && run.status === "approved" && <button className={btnPrimary} onClick={() => step("finalised")}>Finalise</button>}
          <button className={btnGhost} onClick={() => downloadCsv(`payroll-register-${run.period}-v${run.version}.csv`, ["Worker ID", "Name", "Payable days", "Gross", "Deductions", "Adjustment", "Reason", "Net", "Employer cost"], lines.map((l) => [l.worker.code, l.worker.name, (l.breakdown as Bd).payable_days ?? 0, l.gross, l.deductions, l.adjustment, l.adjustment_reason ?? "", l.net, l.employer_cost]))}>Payroll register (CSV)</button>
          {run.status === "finalised" && perms.seeBank && <button className={btnGhost} onClick={() => downloadCsv(`payout-${run.period}.csv`, ["Worker ID", "Name", "Account name", "Account no", "IFSC", "Bank", "Net pay"], lines.map((l) => { const bk = l.worker.bank as Bank; return [l.worker.code, l.worker.name, bk.account_name ?? "", bk.account_no ?? "", bk.ifsc ?? "", bk.bank ?? "", l.net]; }))}>Payout file (CSV)</button>}
          {run.status === "finalised" && perms.payroll && <button className={btnGhost} onClick={() => setPayoutOpen(true)}>Record payout</button>}
        </div>
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[11px] uppercase text-muted-foreground"><tr><th>Worker</th><th>Days</th><th>Gross</th><th>Deductions</th><th>Adjustment</th><th>Net</th><th /></tr></thead>
          <tbody>{lines.map((l) => { const b = l.breakdown as Bd; return (
            <tr key={l.id} className="border-t border-border">
              <td className="py-2"><p className="font-medium">{l.worker.name}</p><p className="text-[10px] text-muted-foreground">{inr(b.monthly_salary)} × {b.payable_days}/{b.working_days} days{l.payout_ref ? ` · paid ${l.paid_at} (${l.payout_ref})` : ""}</p></td>
              <td>{b.payable_days}</td><td>{inr(l.gross)}</td><td>{inr(l.deductions)}</td>
              <td>{inr(l.adjustment)}{l.adjustment_reason && <p className="text-[10px] text-muted-foreground">{l.adjustment_reason}</p>}</td>
              <td className="font-semibold">{inr(l.net)}</td>
              <td className="text-right">
                {editable && perms.payroll && <button className="text-xs text-primary" onClick={() => setAdjustLine({ id: l.id, amount: String(l.adjustment) })}>Adjust</button>}
                {run.status === "finalised" && <button className="ml-2 text-xs text-primary" onClick={() => payslipPdf({ ...l, breakdown: b as unknown as Record<string, number> }, run.period)}>Payslip</button>}
              </td>
            </tr>); })}</tbody>
        </table>
        </div>
      </div>
      <PromptModal
        isOpen={returnOpen}
        onClose={() => setReturnOpen(false)}
        title="Return this payroll run?"
        confirmText="Return"
        fields={[{ name: "reason", label: "Why are you returning it?", required: true, type: "textarea" }]}
        onConfirm={async (v) => { await advance("draft", v.reason); setReturnOpen(false); }}
      />
      <PromptModal
        isOpen={payoutOpen}
        onClose={() => setPayoutOpen(false)}
        title="Record payout"
        confirmText="Record payout"
        isDestructive={false}
        fields={[{ name: "ref", label: "Bank / payout reference", required: true }]}
        onConfirm={async (v) => {
          await F.fnC2hMarkPaid({ data: { token, line_ids: lines.map((l) => l.id), ref: v.ref, paid_on: new Date().toISOString().slice(0, 10) } }).then(refresh).catch(err);
          setPayoutOpen(false);
        }}
      />
      <PromptModal
        isOpen={!!adjustLine}
        onClose={() => setAdjustLine(null)}
        title="Adjust this pay line"
        confirmText="Adjust"
        fields={[
          { name: "amount", label: "Adjustment amount (negative to deduct)", defaultValue: adjustLine?.amount ?? "", required: true, type: "number", hint: "Use a negative number to deduct" },
          { name: "reason", label: "Reason", required: true },
        ]}
        onConfirm={async (v) => {
          if (!adjustLine) return;
          await F.fnC2hAdjust({ data: { token, line_id: adjustLine.id, amount: Number(v.amount), reason: v.reason } }).then(refresh).catch(err);
          setAdjustLine(null);
        }}
      />
      <ConfirmModal
        isOpen={confirmFinalise}
        onClose={() => setConfirmFinalise(false)}
        onConfirm={finalise}
        isLoading={finalising}
        title="Finalise this payroll run?"
        description="Finalised payroll can't be edited."
        confirmText="Finalise"
        isDestructive={false}
      />
    </Modal>
  );
}

// ---------------- Invoices ----------------
export function InvoicesPanel({ token, period, perms }: { token: string; period: string; perms: Perms }) {
  const qc = useQueryClient();
  const prev = useQuery({ queryKey: ["c2h-bill", token, period], queryFn: () => call<BillGroup[]>(F.fnC2hBillingPreview, { token, period }) });
  const invs = useQuery({ queryKey: ["c2h-inv", token], queryFn: () => F.fnC2hInvoices({ data: { token } }) });
  const profit = useQuery({ queryKey: ["c2h-profit", token, period], queryFn: () => F.fnC2hProfit({ data: { token, period } }) });
  const [draft, setDraft] = useState<{ client_id: string; name: string } | null>(null);
  const [cfg, setCfg] = useState({ tax_pct: "18", po_ref: "", due_days: "30", adj_label: "", adj_amount: "", adj_reason: "" });
  const [pay, setPay] = useState<{ id: string; kind: "receipt" | "credit_note" } | null>(null);
  const [rc, setRc] = useState({ amount: "", reference: "", reason: "", received_on: new Date().toISOString().slice(0, 10) });
  const [invoiceReason, setInvoiceReason] = useState<{ id: string; status: "cancelled" | "disputed" } | null>(null);
  const refresh = () => ["c2h-bill", "c2h-inv", "c2h-profit", "c2h-dash"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const status = (id: string, s: string) => {
    if (s === "cancelled" || s === "disputed") { setInvoiceReason({ id, status: s }); return; }
    F.fnC2hInvoiceStatus({ data: { token, id, status: s as "sent", reason: "" } }).then(refresh).catch(err);
  };
  return (
    <>
    <div className="space-y-6">
      <section>
        <h3 className="mb-2 text-sm font-semibold text-foreground">Ready to bill — {period}</h3>
        {!(prev.data ?? []).length ? <Empty>Nothing to bill yet. Each contractor needs: a client chosen in their record, a client amount, and approved attendance for this month.</Empty> : (
          <div className="grid gap-3 md:grid-cols-2">{(prev.data ?? []).map((g) => (
            <div key={g.client_id} className="panel p-4">
              <div className="flex items-center justify-between"><p className="font-semibold text-foreground">{g.client_name}</p>{g.invoiced && <Pill s="invoiced" />}</div>
              {g.lines.map((l, i) => <p key={i} className="flex justify-between text-xs text-muted-foreground"><span>{String(l.worker)} · {String(l.units)} {String(l.unit)} @ {inr(l.rate as number)}</span><span>{inr(l.amount as number)}</span></p>)}
              <p className="mt-2 text-right text-sm font-semibold">{inr(g.lines.reduce((s, l) => s + Number(l.amount), 0))}</p>
              {perms.finance && <button className={`${btnPrimary} mt-2`} onClick={() => setDraft({ client_id: g.client_id, name: g.client_name })}>Create invoice draft</button>}
            </div>))}</div>)}
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-foreground">Invoices</h3>
        {!(invs.data ?? []).length ? <Empty>No invoices yet.</Empty> : (
          <div className="panel overflow-x-auto"><table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="p-3">Invoice</th><th>Client</th><th>Total</th><th>Received</th><th>Balance</th><th>Due</th><th>Status</th><th /></tr></thead>
            <tbody>{(invs.data ?? []).map((i) => (
              <tr key={i.id} className="border-t border-border">
                <td className="p-3"><p className="font-medium">{i.invoice_no}</p><p className="text-[10px] text-muted-foreground">{i.period}{i.notes ? ` · ${i.notes.split("\n").pop()}` : ""}</p></td>
                <td>{i.client_name}</td><td>{inr(i.total)}</td><td>{inr(i.received)}{i.credits ? <p className="text-[10px] text-muted-foreground">credit {inr(i.credits)}</p> : null}</td><td>{inr(i.balance)}</td><td>{i.due_date}</td><td><Pill s={i.status} /></td>
                <td className="space-x-2 whitespace-nowrap pr-3 text-right text-xs">
                  <button className="text-primary" onClick={() => invoicePdf({ ...i, lines: i.lines as never })}>PDF</button>
                  {i.status === "draft" && perms.approve && <button className="text-primary" onClick={() => status(i.id, "approved")}>Approve</button>}
                  {i.status === "approved" && <button className="text-primary" onClick={() => status(i.id, "sent")}>Mark sent</button>}
                  {!["draft", "cancelled", "paid"].includes(i.status) && <><button className="text-primary" onClick={() => setPay({ id: i.id, kind: "receipt" })}>Payment</button><button className="text-primary" onClick={() => setPay({ id: i.id, kind: "credit_note" })}>Credit note</button><button className="text-muted-foreground" onClick={() => status(i.id, "disputed")}>Dispute</button></>}
                  {i.status !== "cancelled" && i.received === 0 && <button className="text-muted-foreground" onClick={() => status(i.id, "cancelled")}>Cancel</button>}
                </td>
              </tr>))}</tbody></table></div>)}
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-foreground">Your earnings — {period}</h3>
        <p className="mb-2 text-xs text-muted-foreground">Your earning = what the client pays you − what you pay the contractor.</p>
        {!(profit.data ?? []).length ? <Empty>Calculate payroll first to see your earnings.</Empty> : (
          <div className="panel overflow-hidden"><table className="w-full text-sm"><thead className="text-left text-[11px] uppercase text-muted-foreground"><tr><th className="p-3">Contractor</th><th>Client</th><th>Client pays you</th><th>You pay</th><th>Your earning</th></tr></thead>
            <tbody>{(profit.data ?? []).map((r, i) => <tr key={i} className="border-t border-border">
              <td className="p-3">{r.worker}</td>
              <td>{r.client || <span className="text-xs text-destructive-text">No client chosen — open the contractor and pick one</span>}</td>
              <td>{inr(r.revenue)}{r.expected && <p className="text-[10px] text-muted-foreground">Agreed amount · no invoice yet</p>}</td>
              <td>{inr(r.cost)}</td>
              <td className={r.margin < 0 ? "text-destructive-text" : "font-semibold text-foreground"}>{inr(r.margin)}</td></tr>)}</tbody></table></div>)}
      </section>

      {draft && (
        <Modal title={`Invoice draft · ${draft.name} · ${period}`} onClose={() => setDraft(null)}>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Tax %"><input className={inputCls} value={cfg.tax_pct} onChange={(e) => setCfg({ ...cfg, tax_pct: e.target.value })} /></Field>
            <Field label="PO / reference"><input className={inputCls} value={cfg.po_ref} onChange={(e) => setCfg({ ...cfg, po_ref: e.target.value })} /></Field>
            <Field label="Due in days"><input className={inputCls} value={cfg.due_days} onChange={(e) => setCfg({ ...cfg, due_days: e.target.value })} /></Field>
            <Field label="Adjustment label"><input className={inputCls} value={cfg.adj_label} onChange={(e) => setCfg({ ...cfg, adj_label: e.target.value })} /></Field>
            <Field label="Amount (±)"><input className={inputCls} value={cfg.adj_amount} onChange={(e) => setCfg({ ...cfg, adj_amount: e.target.value })} /></Field>
            <Field label="Reason"><input className={inputCls} value={cfg.adj_reason} onChange={(e) => setCfg({ ...cfg, adj_reason: e.target.value })} /></Field>
          </div>
          <button className={`${btnPrimary} mt-4`} onClick={() => {
            if (cfg.adj_amount && !cfg.adj_reason.trim()) { toast.error("Give a reason for the adjustment"); return; }
            call(F.fnC2hCreateInvoice, { token, client_id: draft.client_id, period, tax_pct: Number(cfg.tax_pct), po_ref: cfg.po_ref, due_days: Number(cfg.due_days), adjustments: cfg.adj_amount ? [{ label: cfg.adj_label, amount: Number(cfg.adj_amount), reason: cfg.adj_reason }] : [] })
              .then(() => { toast.success("Invoice draft created"); setDraft(null); refresh(); }).catch(err);
          }}>Create draft</button>
        </Modal>)}
      {pay && (
        <Modal title={pay.kind === "receipt" ? "Record payment" : "Add credit note"} onClose={() => setPay(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Amount"><input className={inputCls} value={rc.amount} onChange={(e) => setRc({ ...rc, amount: e.target.value })} /></Field>
            <Field label="Date"><input type="date" className={inputCls} value={rc.received_on} onChange={(e) => setRc({ ...rc, received_on: e.target.value })} /></Field>
            <Field label="Reference / UTR"><input className={inputCls} value={rc.reference} onChange={(e) => setRc({ ...rc, reference: e.target.value })} /></Field>
            <Field label={pay.kind === "receipt" ? "Short-payment reason" : "Reason"}><input className={inputCls} value={rc.reason} onChange={(e) => setRc({ ...rc, reason: e.target.value })} /></Field>
          </div>
          <button className={`${btnPrimary} mt-4`} onClick={() => F.fnC2hReceipt({ data: { token, invoice_id: pay.id, kind: pay.kind, amount: Number(rc.amount), received_on: rc.received_on, reference: rc.reference, reason: rc.reason } }).then(() => { toast.success("Saved"); setPay(null); setRc({ ...rc, amount: "", reference: "", reason: "" }); refresh(); }).catch(err)}>Save</button>
        </Modal>)}
    </div>
      <PromptModal
        isOpen={!!invoiceReason}
        onClose={() => setInvoiceReason(null)}
        title={invoiceReason?.status === "disputed" ? "Dispute this invoice?" : "Cancel this invoice?"}
        confirmText={invoiceReason?.status === "disputed" ? "Dispute" : "Cancel invoice"}
        isDestructive
        fields={[{ name: "reason", label: "Reason", required: true, type: "textarea" }]}
        onConfirm={async (v) => {
          if (!invoiceReason) return;
          await F.fnC2hInvoiceStatus({ data: { token, id: invoiceReason.id, status: invoiceReason.status, reason: v.reason } }).then(refresh).catch(err);
          setInvoiceReason(null);
        }}
      />
    </>
  );
}

// ---------------- Access ----------------
export function AccessPanel({ token }: { token: string }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["c2h-access", token], queryFn: () => F.fnC2hAccess({ data: { token } }) });
  return (
    <div className="panel overflow-x-auto">
      <p className="p-3 text-xs text-muted-foreground">Give team members C2H roles. Super admins have every permission. Recruiters without a role only see their own deployments — never salary or bank data.</p>
      <table className="w-full text-sm">
        <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground"><tr><th className="p-3">User</th>{C2H_ROLES.map((r) => <th key={r}>{C2H_ROLE_LABEL[r]}</th>)}</tr></thead>
        <tbody>{(q.data ?? []).filter((u) => u.role !== "super_admin").map((u) => (
          <tr key={u.id} className="border-t border-border">
            <td className="p-3"><p className="font-medium">{u.full_name}</p><p className="text-[11px] text-muted-foreground">{u.email} · {u.role === "admin" ? "Manager" : "Recruiter"}</p></td>
            {C2H_ROLES.map((r) => <td key={r}><input type="checkbox" aria-label={`${C2H_ROLE_LABEL[r]} for ${u.full_name}`} checked={u.c2h.includes(r)} onChange={(e) => F.fnC2hSetAccess({ data: { token, user_id: u.id, role: r, on: e.target.checked } }).then(() => qc.invalidateQueries({ queryKey: ["c2h-access"] })).catch(err)} /></td>)}
          </tr>))}</tbody>
      </table>
    </div>
  );
}
