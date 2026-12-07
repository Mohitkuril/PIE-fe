import { jsPDF } from "jspdf";

export type OfferDetails = {
  name: string; email: string; company: string; role: string;
  designation: string; offered_ctc: number; joining_date: string; dob: string;
  location: string; reporting_to: string; notes: string;
};

const fmtDate = (d: string) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "to be confirmed");

export function downloadOfferLetter(o: OfferDetails) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  doc.setFillColor(17, 17, 17); doc.rect(0, 0, W, 64, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(18);
  doc.text(o.company || "PIE HIRE", 48, 40);
  doc.setFillColor(178, 24, 43); doc.rect(0, 64, W, 4, "F");
  doc.setTextColor(20, 20, 20); doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  doc.text(fmtDate(new Date().toISOString()), W - 48, 100, { align: "right" });
  doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.text("Offer of Employment", 48, 130);
  doc.setFont("helvetica", "normal"); doc.setFontSize(11);
  const first = o.name.split(" ")[0] || o.name;
  const ctc = `Rs. ${Number(o.offered_ctc || 0).toLocaleString("en-IN")}`;
  const body = [
    `Dear ${first},`,
    "",
    `We are pleased to offer you the position of ${o.designation || o.role || "the role discussed"}${o.company ? ` at ${o.company}` : ""}. We were impressed with your experience and believe you will be a valuable addition to the team.`,
    "",
    "The key terms of this offer are:",
  ];
  let y = 160;
  for (const line of body) { const w = doc.splitTextToSize(line, W - 96); doc.text(w, 48, y); y += w.length * 15 || 15; }
  const rows: Array<[string, string]> = [
    ["Candidate", o.name], ["Date of birth", o.dob ? fmtDate(o.dob) : "—"], ["Designation", o.designation || o.role || "—"],
    ["Annual CTC", ctc], ["Date of joining", fmtDate(o.joining_date)], ["Location", o.location || "—"], ["Reporting to", o.reporting_to || "—"],
  ];
  y += 6;
  for (const [k, v] of rows) {
    doc.setFont("helvetica", "bold"); doc.text(k, 64, y);
    doc.setFont("helvetica", "normal"); doc.text(String(v), 200, y); y += 18;
  }
  y += 10;
  const tail = [
    ...(o.notes ? [o.notes, ""] : []),
    "This offer is subject to satisfactory verification of your documents and references. Please confirm your acceptance by signing and returning a copy of this letter.",
    "",
    "We look forward to welcoming you.",
    "",
    "Warm regards,",
    "",
    "",
    "Authorised Signatory",
    o.company || "PIE HIRE",
  ];
  for (const line of tail) { const w = doc.splitTextToSize(line, W - 96); doc.text(w, 48, y); y += Math.max(15, w.length * 15); }
  doc.setDrawColor(200); doc.line(W - 220, y + 30, W - 48, y + 30);
  doc.setFontSize(9); doc.text("Candidate signature & date", W - 220, y + 44);
  doc.save(`Offer-Letter-${o.name.replace(/\s+/g, "-")}.pdf`);
}
