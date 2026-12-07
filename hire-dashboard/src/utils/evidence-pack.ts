import { SIGNAL_BY_KEY, authenticityBreakdown, type ForensicsEvent } from "@pie/hire/utils/forensics";

type PackInput = {
  candidate: string;
  email: string;
  assessment: string;
  createdAt: string;
  authenticityScore: number;
  integrity?: {
    integrity_score: number;
    cheating_detected: boolean;
    severity: string;
    violations: string[];
    verdict: string;
  } | undefined;
  terminated?: boolean | undefined;
  terminationReason?: string | null | undefined;
  proctor: Record<string, number>;
  timeline: ForensicsEvent[];
  evidence: Array<{ t: string; reason: string; image: string }>;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const clock = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/**
 * Builds a single self-contained HTML evidence pack (camera stills + typing
 * forensics + signal timeline) that a recruiter can archive or forward alongside
 * the Candidate Intelligence PDF.
 */
export function buildEvidencePack(input: PackInput) {
  const { rows, totalPenalty } = authenticityBreakdown(input.proctor);
  const typingKeys = [
    "keystrokes",
    "backspaces",
    "typingRhythmCv",
    "peakBurstChars",
    "transcriptionBursts",
    "idleThenDumpEvents",
    "offScreenTypingEvents",
    "injectedTextEvents",
    "secondDeviceEvents",
    "pasteCount",
  ];
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Evidence Pack — ${esc(input.candidate)}</title>
<style>
:root{color-scheme:dark}
body{margin:0;padding:32px;background:#fbf9f9;color:#151e18;font:14px/1.55 Inter,ui-sans-serif,system-ui,sans-serif}
h1,h2{font-weight:800;letter-spacing:.02em}h1{color:#ca061e;margin:0 0 4px}
h2{font-size:13px;text-transform:uppercase;letter-spacing:.14em;color:#ca061e;margin:32px 0 10px}
.muted{color:#6d756e;font-size:12px}
.card{border:1px solid #e7e3e3;background:#ffffff;border-radius:6px;padding:16px;margin-bottom:12px}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #eee9e9;vertical-align:top}
th{color:#6d756e;font-size:11px;text-transform:uppercase;letter-spacing:.12em}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
figure{margin:0;border:1px solid #e7e3e3;border-radius:6px;overflow:hidden;background:#ffffff}
figure img{width:100%;display:block}
figcaption{padding:8px 10px;font-size:11px;color:#6d756e}
.sev{display:inline-block;padding:2px 8px;border-radius:999px;font-size:10px;text-transform:uppercase;letter-spacing:.1em;border:1px solid}
.critical{color:#ff6b6b;border-color:#ff6b6b}.high{color:#ff9f43;border-color:#ff9f43}
.medium{color:#ffd166;border-color:#ffd166}.low{color:#6d756e;border-color:#42424c}
.alert{border-color:#ca061e;background:rgba(202,6,30,.06)}
code{font-family:ui-monospace,monospace;color:#151e18}
</style></head><body>
<h1>PIE HIRE — EVIDENCE PACK</h1>
<p class="muted">${esc(input.candidate)} · ${esc(input.email)} · ${esc(input.assessment)} · generated ${new Date().toLocaleString()}</p>
${
  input.integrity?.cheating_detected
    ? `<div class="card alert"><strong>Cheating confirmed — integrity breach.</strong><p>${esc(input.integrity.verdict)}</p>
${input.terminated ? `<p class="muted">Assessment force-terminated. ${esc(input.terminationReason ?? "")}</p>` : ""}
<p class="muted">Integrity score ${input.integrity.integrity_score}/100 · severity ${esc(input.integrity.severity)} · authenticity ${input.authenticityScore}/100</p></div>`
    : `<div class="card"><p class="muted">Authenticity ${input.authenticityScore}/100 · integrity ${input.integrity?.integrity_score ?? "-"} /100 · severity ${esc(input.integrity?.severity ?? "clean")}</p></div>`
}

<h2>Authenticity deductions (${totalPenalty} penalty points)</h2>
<table><thead><tr><th>Signal</th><th>Severity</th><th>Count</th><th>Points</th><th>What was recorded</th></tr></thead><tbody>
${
  rows.length
    ? rows
        .map(
          (r) =>
            `<tr><td>${esc(r.short)}</td><td><span class="sev ${r.severity}">${r.severity}</span></td><td>${r.count}</td><td>-${r.penalty}</td><td>${esc(r.label)}</td></tr>`,
        )
        .join("")
    : `<tr><td colspan="5" class="muted">No integrity signals were recorded.</td></tr>`
}
</tbody></table>

<h2>Typing / authoring forensics</h2>
<table><tbody>
${typingKeys
  .filter((k) => input.proctor[k] !== undefined)
  .map((k) => `<tr><td>${esc(k.replace(/([A-Z])/g, " $1").toLowerCase())}</td><td><code>${input.proctor[k]}</code></td></tr>`)
  .join("")}
</tbody></table>

<h2>Signal timeline (${input.timeline.length})</h2>
<table><thead><tr><th>Elapsed</th><th>Clock</th><th>Signal</th><th>Detail</th></tr></thead><tbody>
${
  input.timeline.length
    ? input.timeline
        .map(
          (e) =>
            `<tr><td><code>${clock(e.at_s)}</code></td><td class="muted">${new Date(e.t).toLocaleTimeString()}</td><td>${esc(SIGNAL_BY_KEY[e.kind]?.short ?? e.kind)}</td><td>${esc(e.detail)}</td></tr>`,
        )
        .join("")
    : `<tr><td colspan="4" class="muted">No timestamped signals were captured for this attempt.</td></tr>`
}
</tbody></table>

<h2>Camera evidence (${input.evidence.length})</h2>
<div class="grid">
${
  input.evidence.length
    ? input.evidence
        .map(
          (e, i) =>
            `<figure><img src="${e.image}" alt="Evidence ${i + 1}: ${esc(e.reason)}"/><figcaption><strong>${esc(e.reason)}</strong><br/>${new Date(e.t).toLocaleString()}</figcaption></figure>`,
        )
        .join("")
    : `<p class="muted">No camera stills were captured.</p>`
}
</div>
<p class="muted" style="margin-top:32px">Generated by the PIE HIRE proctoring engine. Images are embedded in this file — it can be archived or emailed as-is.</p>
</body></html>`;
}

export function downloadEvidencePack(input: PackInput) {
  const html = buildEvidencePack(input);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `piehire-evidence-pack-${input.candidate.replace(/\s+/g, "-").toLowerCase() || "candidate"}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
