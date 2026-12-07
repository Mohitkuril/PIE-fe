// Pure C2H payroll / billing rules — shared by server and UI, covered by tests.
export const C2H_ROLES = ["hr_ops", "payroll_manager", "finance", "approver"] as const;
export type C2hRole = (typeof C2H_ROLES)[number];
export const C2H_ROLE_LABEL: Record<C2hRole, string> = {
  hr_ops: "C2H / HR Operations",
  payroll_manager: "Payroll Manager",
  finance: "Finance / Billing",
  approver: "Approver / Team Lead",
};
export const DEFAULT_CHECKLIST = [
  "Signed C2H agreement",
  "ID proof",
  "Address proof",
  "PAN / tax ID",
  "Bank details",
  "Education certificates",
  "Policy acknowledgement",
];
export const CHECK_STATUS = ["not_started", "in_progress", "submitted", "verified", "rejected", "not_applicable"] as const;
export const RUN_FLOW = ["draft", "validated", "pending_approval", "approved", "finalised"] as const;
export const INVOICE_STATUS = ["draft", "approved", "sent", "partially_paid", "paid", "overdue", "disputed", "cancelled"] as const;

export type Perms = {
  view: boolean; ops: boolean; payroll: boolean; finance: boolean; approve: boolean;
  seeSalary: boolean; seeBank: boolean; manageAccess: boolean;
};

/** Least-privilege permission set for a base role plus extra C2H roles. */
export function c2hPerms(baseRole: string, extra: string[]): Perms {
  const su = baseRole === "super_admin";
  const has = (r: C2hRole) => su || extra.includes(r);
  const payroll = has("payroll_manager");
  const finance = has("finance");
  return {
    view: su || baseRole === "admin" || extra.length > 0,
    ops: has("hr_ops"),
    payroll,
    finance,
    approve: has("approver"),
    seeSalary: payroll || finance,
    seeBank: payroll,
    manageAccess: su,
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Days the worker is paid for: working days minus unpaid leave (never negative). */
export function payableDays(a: { working_days: number; unpaid_leave: number }) {
  return Math.max(0, Number(a.working_days) - Number(a.unpaid_leave));
}

export function payrollLine(
  monthlySalary: number,
  a: { working_days: number; unpaid_leave: number },
  deductionPct: number,
  employerPct: number,
  adjustment = 0,
) {
  const wd = Number(a.working_days) || 0;
  const pd = payableDays(a);
  const gross = wd > 0 ? r2((monthlySalary * pd) / wd) : 0;
  const deductions = r2((gross * deductionPct) / 100);
  const employer_cost = r2((gross * employerPct) / 100);
  const net = r2(gross - deductions + adjustment);
  return { gross, deductions, employer_cost, net, payable_days: pd, working_days: wd };
}

/** Billable value from approved attendance and the bill model. */
export function billableAmount(
  model: string,
  rate: number,
  a: { working_days: number; unpaid_leave: number; billable_units: number },
) {
  const pd = payableDays(a);
  const units = Number(a.billable_units) || 0;
  if (model === "hourly") return { units, unit: "hours", amount: r2(rate * units) };
  if (model === "daily") { const u = units || pd; return { units: u, unit: "days", amount: r2(rate * u) }; }
  const wd = Number(a.working_days) || 0;
  return { units: pd, unit: "days", amount: wd > 0 ? r2((rate * pd) / wd) : 0 };
}

/** Estimated Gross Margin = net service revenue (ex-tax) – direct worker cost – other direct costs. */
export function grossMargin(revenueExTax: number, workerCost: number, otherCost = 0) {
  return r2(revenueExTax - workerCost - otherCost);
}

export function invoiceBalance(total: number, receipts: { amount: number; kind: string }[]) {
  const received = receipts.filter((r) => r.kind === "receipt").reduce((s, r) => s + Number(r.amount), 0);
  const credits = receipts.filter((r) => r.kind === "credit_note").reduce((s, r) => s + Number(r.amount), 0);
  return { received: r2(received), credits: r2(credits), balance: r2(total - received - credits) };
}

export function invoiceStatusFrom(current: string, total: number, balance: number, dueDate: string | null, today = new Date()) {
  if (current === "cancelled" || current === "disputed" || current === "draft") return current;
  if (balance <= 0 && total > 0) return "paid";
  if (balance < total) return "partially_paid";
  if (dueDate && new Date(dueDate) < today) return "overdue";
  return current === "approved" ? "approved" : "sent";
}

/** Pick the salary/bill terms effective for a period (YYYY-MM): latest effective_from on/before month end. */
export function termsFor<T extends { effective_from: string }>(terms: T[], period: string): T | null {
  const end = `${period}-31`;
  return [...terms].filter((t) => t.effective_from <= end).sort((a, b) => b.effective_from.localeCompare(a.effective_from))[0] ?? null;
}

// ---------- C2H Management (contracts, payouts, contribution) ----------
export const CONTRACT_STATUS = ["active", "on_hold", "extended", "completed", "terminated"] as const;
export const INVOICE_FLOW = ["draft", "pending_approval", "approved", "sent", "partially_paid", "paid", "overdue", "disputed", "cancelled"] as const;
export const PAYOUT_STATUS = ["draft", "pending_approval", "approved", "scheduled", "partially_paid", "paid", "on_hold", "cancelled"] as const;

const INVOICE_NEXT: Record<string, string[]> = {
  draft: ["pending_approval", "cancelled"],
  pending_approval: ["approved", "draft", "cancelled"],
  approved: ["sent", "cancelled"],
  sent: ["disputed", "cancelled"],
  partially_paid: ["disputed"],
  overdue: ["disputed", "cancelled"],
  disputed: ["sent", "cancelled"],
  paid: [],
  cancelled: [],
};
const PAYOUT_NEXT: Record<string, string[]> = {
  draft: ["pending_approval", "on_hold", "cancelled"],
  pending_approval: ["approved", "draft", "on_hold", "cancelled"],
  approved: ["scheduled", "on_hold", "cancelled"],
  scheduled: ["on_hold", "cancelled"],
  partially_paid: ["on_hold"],
  on_hold: ["draft", "pending_approval", "approved", "cancelled"],
  paid: [],
  cancelled: [],
};
export function canMoveInvoice(from: string, to: string) { return (INVOICE_NEXT[from] ?? []).includes(to); }
export function canMovePayout(from: string, to: string) { return (PAYOUT_NEXT[from] ?? []).includes(to); }
export function nextInvoiceSteps(from: string) { return INVOICE_NEXT[from] ?? []; }
export function nextPayoutSteps(from: string) { return PAYOUT_NEXT[from] ?? []; }

/** Initial and after-cost contribution; margin is 0 when revenue is 0. Revenue must exclude GST. */
export function contribution(revenueExTax: number, payout: number, employerCost = 0, otherCost = 0) {
  const initial = r2(revenueExTax - payout);
  const after = r2(initial - employerCost - otherCost);
  const marginPct = revenueExTax > 0 ? r2((after / revenueExTax) * 100) : 0;
  return { initial, after, marginPct };
}

export function addDays(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Final contractor payable for a month. */
export function payoutAmount(agreed: number, leaveAdjustment: number, reimbursements: number, otherAdjustment: number) {
  return r2(agreed - leaveAdjustment + reimbursements + otherAdjustment);
}

export function payoutBalance(finalPayable: number, payments: { amount: number }[]) {
  const paid = r2(payments.reduce((s, p) => s + Number(p.amount), 0));
  return { paid, balance: r2(finalPayable - paid) };
}

export function payoutStatusAfterPayment(current: string, finalPayable: number, paid: number) {
  if (current === "cancelled" || current === "on_hold") return current;
  if (paid >= finalPayable && finalPayable > 0) return "paid";
  if (paid > 0) return "partially_paid";
  return current;
}

/** True when a new invoice for this contractor + month would duplicate an existing live one. */
export function isDuplicateInvoice(existing: { worker_id: string | null; period: string; status: string }[], workerId: string, period: string, allowMultiple: boolean) {
  if (allowMultiple) return false;
  return existing.some((i) => i.worker_id === workerId && i.period === period && i.status !== "cancelled");
}

/** Leave deduction on a monthly payout (only applied when the agreement says so). */
export function leaveDeduction(monthly: number, a: { working_days: number; unpaid_leave: number } | null, applies: boolean) {
  if (!applies || !a || !(Number(a.working_days) > 0)) return 0;
  return r2(monthly - (monthly * payableDays(a)) / Number(a.working_days));
}

/** Quick calculator: billing is either extra on top of salary or the total charged to the client. */
export function quickMargin(salary: number, billing: number, mode: "markup" | "total") {
  const clientPays = r2(mode === "markup" ? salary + billing : billing);
  const profit = r2(clientPays - salary);
  return { clientPays, profit, marginPct: clientPays > 0 ? r2((profit / clientPays) * 100) : 0 };
}
