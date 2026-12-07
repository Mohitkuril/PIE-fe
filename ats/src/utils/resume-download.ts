import { jsPDF } from "jspdf";

// Downloads a stored CV as a PDF built from its extracted text.
export function downloadResume(name: string, fileName: string, text: string) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth() - 80;
  const h = doc.internal.pageSize.getHeight();
  doc.setFont("helvetica", "bold").setFontSize(14).text(name || "Candidate CV", 40, 50);
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(120).text(`Source file: ${fileName || "—"} · PIE HIRE`, 40, 66);
  doc.setTextColor(20).setFontSize(10);
  let y = 90;
  for (const line of doc.splitTextToSize(text || "No CV text stored.", w) as string[]) {
    if (y > h - 40) { doc.addPage(); y = 50; }
    doc.text(line, 40, y);
    y += 13;
  }
  const base = (fileName || name || "cv").replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "_");
  doc.save(`${base}.pdf`);
}
