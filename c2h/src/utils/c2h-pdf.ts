import type { jsPDF } from "jspdf";
import { toast } from "sonner";

async function pdfDocument() {
  const library = await import("jspdf").catch(() => null);
  if (!library) {
    toast.error("Could not load the PDF exporter. Check your connection and retry.");
    return null;
  }
  return new library.jsPDF({ unit: "pt", format: "a4" });
}

const RED: [number, number, number] = [176, 18, 38];
export const inr = (n: number | string | null | undefined) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const rs = (n: number | string) => `Rs ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function head(doc: jsPDF, title: string, sub: string) {
  doc.setFillColor(17, 17, 17); doc.rect(40, 36, 22, 22, "F");
  doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(17, 17, 17); doc.text("PIE", 70, 52);
  doc.setTextColor(...RED); doc.text("HIRE", 98, 52);
  doc.setTextColor(17, 17, 17); doc.setFontSize(18); doc.text(title, 40, 92);
  doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(90, 90, 90); doc.text(sub, 40, 108);
  doc.setDrawColor(...RED); doc.line(40, 118, 555, 118);
}
function rows(doc: jsPDF, y: number, data: [string, string][]) {
  doc.setFontSize(10);
  for (const [k, v] of data) { doc.setTextColor(90, 90, 90); doc.text(k, 40, y); doc.setTextColor(17, 17, 17); doc.text(v, 555, y, { align: "right" }); y += 18; }
  return y;
}

export async function payslipPdf(l: { gross: number; deductions: number; adjustment: number; adjustment_reason: string; net: number; employer_cost: number; breakdown: Record<string, number | string>; worker: { code: string; name: string; designation: string } }, period: string) {
  const doc = await pdfDocument();
  if (!doc) return;
  head(doc, "Payslip", `${period} · ${l.worker.name} (${l.worker.code}) · ${l.worker.designation}`);
  const b = l.breakdown as { monthly_salary: number; working_days: number; unpaid_leave: number; payable_days: number; deduction_pct: number };
  let y = rows(doc, 145, [["Monthly salary", rs(b.monthly_salary as number)], ["Working days", String(b.working_days)], ["Unpaid leave", String(b.unpaid_leave)], ["Payable days", String(b.payable_days)]]);
  y = rows(doc, y + 10, [["Gross earnings", rs(l.gross)], [`Deductions (${b.deduction_pct}%)`, `- ${rs(l.deductions)}`], [`Adjustment${l.adjustment_reason ? ` — ${l.adjustment_reason}` : ""}`, rs(l.adjustment)]]);
  doc.setFont("helvetica", "bold"); rows(doc, y + 10, [["Net pay", rs(l.net)]]);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(120, 120, 120);
  doc.text("Statutory deductions are applied as configured by your payroll team. This is a system-generated payslip.", 40, 800);
  doc.save(`PIE-HIRE-payslip-${l.worker.code}-${period}.pdf`);
}

export async function invoicePdf(i: { invoice_no: string; client_name: string; period: string; issue_date: string | null; due_date: string | null; po_ref: string; lines: { worker: string; designation?: string; units?: number; unit?: string; rate?: number; amount: number; reason?: string }[]; subtotal: number; tax_pct: number; tax: number; total: number }) {
  const doc = await pdfDocument();
  if (!doc) return;
  head(doc, `Invoice ${i.invoice_no}`, `${i.client_name} · Period ${i.period} · Issued ${i.issue_date ?? "—"} · Due ${i.due_date ?? "—"}${i.po_ref ? ` · PO ${i.po_ref}` : ""}`);
  let y = 145; doc.setFontSize(9); doc.setTextColor(90, 90, 90);
  doc.text("Contractor", 40, y); doc.text("Units", 330, y); doc.text("Rate", 420, y); doc.text("Amount", 555, y, { align: "right" }); y += 16;
  doc.setTextColor(17, 17, 17);
  for (const l of i.lines) {
    doc.text(`${l.worker}${l.designation ? ` — ${l.designation}` : ""}${l.reason ? ` (${l.reason})` : ""}`.slice(0, 60), 40, y);
    if (l.units != null) doc.text(`${l.units} ${l.unit ?? ""}`, 330, y);
    if (l.rate != null) doc.text(rs(l.rate), 420, y);
    doc.text(rs(l.amount), 555, y, { align: "right" }); y += 16;
  }
  y = rows(doc, y + 16, [["Subtotal", rs(i.subtotal)], [`Tax (${i.tax_pct}%)`, rs(i.tax)]]);
  doc.setFont("helvetica", "bold"); rows(doc, y, [["Total", rs(i.total)]]);
  doc.save(`PIE-HIRE-${i.invoice_no}.pdf`);
}

export function downloadCsv(name: string, header: string[], data: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const blob = new Blob([[header, ...data].map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
}
