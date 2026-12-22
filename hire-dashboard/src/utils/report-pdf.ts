import { toast } from "sonner";
import { SIGNAL_BY_KEY, authenticityBreakdown, type ForensicsEvent, type LookupCorrelation } from "@pie/hire/utils/forensics";

type ReportLike = {
  technical_score: number;
  communication_score: number;
  confidence_index: number;
  authenticity_score: number;
  cultural_fit: string;
  stability_risk: string;
  offer_drop_probability: number;
  behavioral_summary: string;
  recommendation: string;
  created_at: string;
  details?: unknown;
  attempts?: { candidate_name?: string; candidate_email?: string; mode?: string } | null;
  interviews?: { title?: string; role_type?: string } | null;
};

export type TranscriptTurn = {
  idx: number;
  kind: string;
  question: string;
  answer: string | null;
  response_ms: number | null;
  evaluation: unknown;
};

export async function downloadReportPdf(report: ReportLike, turns: TranscriptTurn[] = []) {
  const library = await import("jspdf").catch(() => null);
  if (!library) return void toast.error("Could not load the PDF exporter. Check your connection and retry.");
  const doc = new library.jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  let y = 0;

  doc.setFillColor(21, 30, 24);
  doc.rect(0, 0, W, 96, "F");
  doc.setTextColor(232, 40, 60);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("PIE HIRE", 40, 44);
  doc.setTextColor(240, 240, 240);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Candidate Intelligence Report", 40, 64);
  doc.setFontSize(9);
  doc.text(new Date(report.created_at).toLocaleString(), W - 40, 64, { align: "right" });
  y = 130;

  doc.setTextColor(20, 20, 20);
  const line = (label: string, value: string) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(label, 40, y);
    doc.setFont("helvetica", "normal");
    const wrapped = doc.splitTextToSize(value || "-", W - 220);
    doc.text(wrapped, 200, y);
    y += Math.max(18, wrapped.length * 14);
  };

  line("Candidate", report.attempts?.candidate_name ?? "-");
  line("Email", report.attempts?.candidate_email ?? "-");
  line("Assessment", report.interviews?.title ?? "-");
  line("Role type", (report.interviews?.role_type ?? "-").replace("_", "-"));
  line("Interview mode", report.attempts?.mode ?? "-");

  y += 12;
  doc.setDrawColor(220);
  doc.line(40, y, W - 40, y);
  y += 24;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Scores", 40, y);
  y += 20;

  const scores: Array<[string, number]> = [
    ["Technical Score", report.technical_score],
    ["Communication Score", report.communication_score],
    ["Confidence Index", report.confidence_index],
    ["Authenticity Score", report.authenticity_score],
    ["Offer Drop Probability", report.offer_drop_probability],
  ];
  scores.forEach(([label, value]) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(label, 40, y);
    doc.setFillColor(238, 238, 238);
    doc.rect(220, y - 8, 240, 10, "F");
    doc.setFillColor(202, 6, 30);
    doc.rect(220, y - 8, Math.max(2, (240 * Math.min(100, value)) / 100), 10, "F");
    doc.text(`${value}`, 476, y);
    y += 22;
  });

  y += 10;
  line("Stability Risk", report.stability_risk.toUpperCase());
  line("Cultural Fit", report.cultural_fit);
  line("Final Recommendation", report.recommendation);

  y += 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Behavioural Summary", 40, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const summary = doc.splitTextToSize(report.behavioral_summary || "-", W - 80);
  doc.text(summary, 40, y);
  y += summary.length * 13 + 16;

  const details = (report.details ?? {}) as {
    strengths?: string[];
    concerns?: string[];
    mode_analysis?: Record<string, unknown>;
    proctor?: Record<string, number>;
    terminated?: boolean;
    termination_reason?: string | null;
    evidence?: Array<{ t: string; reason: string; image: string }>;
    integrity?: {
      integrity_score: number;
      cheating_detected: boolean;
      severity: string;
      violations: string[];
      verdict: string;
    };
    cv_verdict?: string;
    evidence_quotes?: Array<{ drives: string; quote: string; turn_idx: number; question: string; why: string }>;
    forensics_timeline?: ForensicsEvent[];
    lookup_correlations?: LookupCorrelation[];
    cv_analysis?: {
      summary?: string;
      years_experience?: string;
      key_skills?: string[];
      companies?: string[];
      highlights?: string[];
      jd_match_score?: number;
      matched_requirements?: string[];
      gaps?: string[];
      probe_areas?: string[];
      red_flags?: string[];
    };
  };

  if (details.integrity?.cheating_detected) {
    if (y > 640) {
      doc.addPage();
      y = 60;
    }
    doc.setFillColor(252, 232, 232);
    doc.rect(40, y - 14, W - 80, 26, "F");
    doc.setTextColor(202, 6, 30);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("CHEATING DETECTED - INTEGRITY BREACH", 48, y + 4);
    y += 34;
    doc.setTextColor(20, 20, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const verdict = doc.splitTextToSize(
      `${details.terminated ? "Assessment force-terminated by the proctoring engine. " : ""}${details.integrity.verdict}${details.termination_reason ? ` Reason: ${details.termination_reason}` : ""}`,
      W - 80,
    );
    doc.text(verdict, 40, y);
    y += verdict.length * 13 + 6;
    doc.text(
      `Integrity score: ${details.integrity.integrity_score}/100  ·  Severity: ${details.integrity.severity}`,
      40,
      y,
    );
    y += 22;
    doc.setFont("helvetica", "bold");
    doc.text("Recorded violations", 40, y);
    y += 16;
    doc.setFont("helvetica", "normal");
    details.integrity.violations.forEach((v) => {
      const wrapped = doc.splitTextToSize(`• ${v}`, W - 80);
      doc.text(wrapped, 40, y);
      y += wrapped.length * 13 + 2;
    });
    y += 10;
  }

  const block = (title: string, items: string[]) => {
    if (!items.length) return;
    if (y > 700) {
      doc.addPage();
      y = 60;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(title, 40, y);
    y += 16;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    items.forEach((item) => {
      const wrapped = doc.splitTextToSize(`• ${item}`, W - 80);
      doc.text(wrapped, 40, y);
      y += wrapped.length * 13 + 2;
    });
    y += 10;
  };

  block("Strengths", details.strengths ?? []);
  block("Concerns", details.concerns ?? []);
  block(
    "Evidence behind the behavioural read",
    (details.evidence_quotes ?? []).map(
      (e) =>
        `[${e.drives === "confidence_index" ? "Confidence" : "Behaviour"}] Q${e.turn_idx}: "${e.quote}"${e.why ? ` — ${e.why}` : ""}`,
    ),
  );

  const cv = details.cv_analysis ?? {};
  if (cv.summary || (cv.key_skills ?? []).length) {
    if (y > 620) {
      doc.addPage();
      y = 60;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(202, 6, 30);
    doc.text(`CV vs JD Fit — ${cv.jd_match_score ?? 0}% match`, 40, y);
    doc.setTextColor(20, 20, 20);
    y += 20;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const intro = doc.splitTextToSize(
      `${cv.summary ?? ""} Experience on CV: ${cv.years_experience || "-"}. Companies: ${(cv.companies ?? []).join(", ") || "-"}.`,
      W - 80,
    );
    doc.text(intro, 40, y);
    y += intro.length * 13 + 8;
    block("Key skills on CV", cv.key_skills ?? []);
    block("Matched requirements", cv.matched_requirements ?? []);
    block("Gaps vs the JD", cv.gaps ?? []);
    block("CV highlights", cv.highlights ?? []);
    block("Areas the AI probed", cv.probe_areas ?? []);
    block("CV red flags", cv.red_flags ?? []);
    if (details.cv_verdict) block("CV vs interview verdict", [details.cv_verdict]);
  }

  block(
    "Mode Analysis",
    Object.entries(details.mode_analysis ?? {}).map(([k, v]) => `${k.replace(/_/g, " ")}: ${String(v)}`),
  );

  // ---- Authenticity signal breakdown + forensics timeline -------------------
  const breakdown = authenticityBreakdown(details.proctor ?? {});
  if (breakdown.rows.length) {
    if (y > 600) {
      doc.addPage();
      y = 60;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(202, 6, 30);
    doc.text("Authenticity Score Breakdown", 40, y);
    doc.setTextColor(20, 20, 20);
    y += 20;
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Base 100 minus ${breakdown.totalPenalty} penalty points from ${breakdown.rows.length} distinct signal(s).`,
      40,
      y,
    );
    y += 18;
    breakdown.rows.forEach((row) => {
      if (y > 760) {
        doc.addPage();
        y = 60;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(`${row.short} — ${row.count}x · ${row.severity.toUpperCase()} · -${row.penalty} pts`, 40, y);
      y += 12;
      doc.setFont("helvetica", "normal");
      const w = doc.splitTextToSize(row.label, W - 90);
      doc.text(w, 50, y);
      y += w.length * 11 + 6;
    });
    y += 8;
  }

  const timeline = details.forensics_timeline ?? [];
  if (timeline.length) {
    doc.addPage();
    y = 60;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(202, 6, 30);
    doc.text("Forensics Timeline", 40, y);
    doc.setTextColor(20, 20, 20);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Every cheating-detection signal that fired, in the order it occurred.", 40, y);
    y += 20;
    timeline.forEach((e) => {
      if (y > 770) {
        doc.addPage();
        y = 60;
      }
      const mm = String(Math.floor(e.at_s / 60)).padStart(2, "0");
      const ss = String(Math.round(e.at_s % 60)).padStart(2, "0");
      const rule = SIGNAL_BY_KEY[e.kind];
      doc.setFont("helvetica", "bold");
      doc.text(`${mm}:${ss}`, 40, y);
      doc.text(rule?.short ?? e.kind, 84, y);
      doc.setFont("helvetica", "normal");
      const w = doc.splitTextToSize(e.detail, W - 260);
      doc.text(w, 220, y);
      y += Math.max(13, w.length * 11) + 3;
    });
  }

  const correlations = details.lookup_correlations ?? [];
  if (correlations.length) {
    doc.addPage();
    y = 60;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(202, 6, 30);
    doc.text("Lookup / Answer Correlation", 40, y);
    doc.setTextColor(20, 20, 20);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      "Camera-detected lookup events linked to the text produced immediately afterwards.",
      40,
      y,
    );
    y += 20;
    correlations.forEach((c) => {
      if (y > 720) {
        doc.addPage();
        y = 60;
      }
      const clock = (v: number) =>
        `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(Math.round(v % 60)).padStart(2, "0")}`;
      doc.setFont("helvetica", "bold");
      doc.text(
        `${clock(c.lookup_at_s)} lookup -> ${clock(c.segment_at_s)} answer (+${c.gap_s}s) | ${c.severity.toUpperCase()}${c.strike ? " | STRIKE" : ""}`,
        40,
        y,
      );
      y += 13;
      doc.setFont("helvetica", "normal");
      doc.text(
        `${c.chars} chars at ${c.wpm} wpm | rhythm CV ${c.rhythm_cv.toFixed(2)} | LLM likeness ${c.llm_score}/100`,
        40,
        y,
      );
      y += 12;
      const reason = doc.splitTextToSize(`${c.lookup_reason}. ${c.reasoning}`, W - 80);
      doc.text(reason, 40, y);
      y += reason.length * 11 + 2;
      if (c.excerpt) {
        const ex = doc.splitTextToSize(`"${c.excerpt}"`, W - 100);
        doc.setTextColor(90, 90, 90);
        doc.text(ex, 55, y);
        doc.setTextColor(20, 20, 20);
        y += ex.length * 11;
      }
      y += 8;
    });
  }

  block(
    "Authenticity Signals",
    Object.entries(details.proctor ?? {}).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`),
  );

  const evidence = details.evidence ?? [];
  if (evidence.length) {
    doc.addPage();
    y = 60;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(202, 6, 30);
    doc.text("Proctoring Photo Evidence", 40, y);
    doc.setTextColor(20, 20, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    y += 18;
    doc.text("Camera stills captured automatically at each recorded integrity event.", 40, y);
    y += 20;
    const imgW = 160;
    const imgH = 120;
    let x = 40;
    evidence.forEach((e) => {
      if (y + imgH + 34 > 780) {
        doc.addPage();
        y = 60;
        x = 40;
      }
      try {
        doc.addImage(e.image, "JPEG", x, y, imgW, imgH);
      } catch {
        /* unreadable frame */
      }
      doc.setFontSize(8);
      const cap = doc.splitTextToSize(`${e.reason} — ${new Date(e.t).toLocaleTimeString()}`, imgW);
      doc.text(cap, x, y + imgH + 10);
      x += imgW + 18;
      if (x + imgW > W - 40) {
        x = 40;
        y += imgH + 34;
      }
    });
  }

  if (turns.length) {
    doc.addPage();
    y = 60;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(202, 6, 30);
    doc.text("Full Q&A Transcript & AI Scoring", 40, y);
    doc.setTextColor(20, 20, 20);
    y += 24;

    turns.forEach((t) => {
      const ev = (t.evaluation ?? {}) as {
        score?: number;
        technical?: number;
        communication?: number;
        depth?: number;
        ai_generated_likelihood?: number;
        notes?: string;
      };
      if (y > 700) {
        doc.addPage();
        y = 60;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      const qh = doc.splitTextToSize(`Q${t.idx} (${t.kind}) — ${t.question}`, W - 80);
      doc.text(qh, 40, y);
      y += qh.length * 13 + 4;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      const ans = doc.splitTextToSize(`Answer: ${t.answer || "(no answer)"}`, W - 80);
      ans.slice(0, 40).forEach((row: string) => {
        if (y > 780) {
          doc.addPage();
          y = 60;
        }
        doc.text(row, 40, y);
        y += 12;
      });
      y += 4;

      if (y > 740) {
        doc.addPage();
        y = 60;
      }
      doc.setFont("helvetica", "bold");
      doc.text(
        `AI scoring — overall ${ev.score ?? 0} | technical ${ev.technical ?? 0} | communication ${ev.communication ?? 0} | depth ${ev.depth ?? 0} | AI-written risk ${ev.ai_generated_likelihood ?? 0} | ${Math.round((t.response_ms ?? 0) / 1000)}s`,
        40,
        y,
      );
      y += 14;
      doc.setFont("helvetica", "normal");
      if (ev.notes) {
        const notes = doc.splitTextToSize(`Rationale: ${ev.notes}`, W - 80);
        notes.forEach((row: string) => {
          if (y > 780) {
            doc.addPage();
            y = 60;
          }
          doc.text(row, 40, y);
          y += 12;
        });
      }
      y += 14;
      doc.setDrawColor(225);
      doc.line(40, y - 6, W - 40, y - 6);
    });
  }

  const name = (report.attempts?.candidate_name ?? "candidate").replace(/\s+/g, "-").toLowerCase();
  doc.save(`piehire-intelligence-${name}.pdf`);
}