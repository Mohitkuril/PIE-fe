/**
 * Shared (client-safe) forensics catalogue.
 *
 * One source of truth for: what each cheating signal is called, how heavily it
 * penalises the authenticity score, and how sensitive the authoring-forensics
 * detector should be. Imported by the candidate runtime, the recruiter report
 * views, the PDF builder and the server-side integrity engine.
 */

export type ForensicsSensitivity = {
  /** Pause (ms) long enough to read an answer off a second screen. */
  idle_ms: number;
  /** Gap (ms) that closes a typing burst. */
  burst_gap_ms: number;
  /** Smallest burst worth analysing (characters). */
  min_burst_chars: number;
  /** Below this deletion ratio the text is being transcribed, not composed. */
  low_edit_ratio: number;
  /** Inter-key rhythm CV below this is metronomic (machine-like reading). */
  rhythm_cv_max: number;
  /** Share of a burst typed while looking away that counts as off-screen typing. */
  offscreen_ratio: number;
  /** Character jump with no keystroke/paste that counts as injected text. */
  injected_char_delta: number;
  /** Independent tells needed in one burst to confirm a second-device event. */
  second_device_confidence: number;
};

export const DEFAULT_FORENSICS_SENSITIVITY: ForensicsSensitivity = {
  idle_ms: 18000,
  burst_gap_ms: 2500,
  min_burst_chars: 60,
  low_edit_ratio: 0.04,
  rhythm_cv_max: 0.55,
  offscreen_ratio: 0.3,
  injected_char_delta: 25,
  second_device_confidence: 2,
};

export const SENSITIVITY_FIELDS: Array<{
  key: keyof ForensicsSensitivity;
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
}> = [
  { key: "idle_ms", label: "Idle pause before a dump counts", hint: "milliseconds", min: 4000, max: 60000, step: 1000 },
  { key: "burst_gap_ms", label: "Gap that ends a typing burst", hint: "milliseconds", min: 800, max: 8000, step: 100 },
  { key: "min_burst_chars", label: "Minimum burst size analysed", hint: "characters", min: 20, max: 400, step: 10 },
  { key: "low_edit_ratio", label: "Correction ratio below = transcribing", hint: "0–1", min: 0.01, max: 0.3, step: 0.01 },
  { key: "rhythm_cv_max", label: "Rhythm variance below = metronomic", hint: "0–1", min: 0.1, max: 1, step: 0.05 },
  { key: "offscreen_ratio", label: "Off-screen share that flags typing", hint: "0–1", min: 0.1, max: 1, step: 0.05 },
  { key: "injected_char_delta", label: "Unexplained text jump flagged", hint: "characters", min: 10, max: 200, step: 5 },
  { key: "second_device_confidence", label: "Tells needed to confirm 2nd device", hint: "1–3", min: 1, max: 3, step: 1 },
];

export type SignalRule = {
  key: string;
  weight: number;
  group: "authoring" | "focus" | "presence" | "environment";
  short: string;
  label: (n: number) => string;
};

/** Severity-weighted signal catalogue. Weight = authenticity points lost per event. */
export const SIGNAL_RULES: SignalRule[] = [
  { key: "tabSwitches", weight: 18, group: "focus", short: "Tab switching", label: (n) => `Left the assessment tab ${n} time(s)` },
  { key: "fullscreenExits", weight: 15, group: "focus", short: "Fullscreen exits", label: (n) => `Exited locked fullscreen ${n} time(s)` },
  { key: "pasteCount", weight: 20, group: "authoring", short: "Paste", label: (n) => `Pasted external content ${n} time(s)` },
  { key: "windowBlur", weight: 8, group: "focus", short: "Window blur", label: (n) => `Window lost focus ${n} time(s)` },
  { key: "screenShareStops", weight: 25, group: "environment", short: "Screen share stopped", label: (n) => `Stopped mandatory screen sharing ${n} time(s)` },
  { key: "faceAwayEvents", weight: 6, group: "presence", short: "Face out of frame", label: (n) => `Face not detected in frame ${n} time(s)` },
  { key: "typingAnomalies", weight: 5, group: "authoring", short: "Copy/paste shortcuts", label: (n) => `Copy/paste keyboard shortcuts used ${n} time(s)` },
  { key: "windowResizes", weight: 20, group: "focus", short: "Split screen", label: (n) => `Split-screen / resized the assessment window ${n} time(s)` },
  { key: "presenceViolations", weight: 15, group: "presence", short: "Presence violations", label: (n) => `Repeatedly looked away or left the camera frame (${n} sustained event(s))` },
  { key: "cameraBlockedEvents", weight: 4, group: "environment", short: "Camera blocked", label: (n) => `Camera view blocked or too dark on ${n} sample(s)` },
  { key: "gazeOffEvents", weight: 7, group: "presence", short: "Gaze off-screen", label: (n) => `Gaze tracked off-screen ${n} time(s) (reading from elsewhere)` },
  { key: "multiFaceEvents", weight: 22, group: "presence", short: "Second person in frame", label: (n) => `More than one person detected in frame ${n} time(s)` },
  {
    key: "secondDeviceEvents",
    weight: 45,
    group: "authoring",
    short: "Second-device answer",
    label: (n) => `${n} unusual authoring pattern(s); external-device use is not established`,
  },
  {
    key: "offScreenTypingEvents",
    weight: 16,
    group: "authoring",
    short: "Off-screen typing",
    label: (n) => `${n} long typing burst(s) during an uncertain camera-presence signal; source unknown`,
  },
  {
    key: "transcriptionBursts",
    weight: 12,
    group: "authoring",
    short: "Transcription burst",
    label: (n) => `${n} regular, low-correction typing burst(s); authorship cannot be inferred`,
  },
  {
    key: "idleThenDumpEvents",
    weight: 12,
    group: "authoring",
    short: "Idle-then-dump",
    label: (n) => `${n} answer(s) appeared in one dump after a long idle pause (external lookup pattern)`,
  },
  {
    key: "injectedTextEvents",
    weight: 18,
    group: "authoring",
    short: "Injected text",
    label: (n) => `Text appeared ${n} time(s) without any typing or paste event (autofill / injected answer)`,
  },
  {
    key: "phoneLookupEvents",
    weight: 20,
    group: "presence",
    short: "Phone / second screen lookup",
    label: (n) =>
      `${n} legacy posture observation(s); no phone object was identified by this signal`,
  },
  {
    key: "lookupThenAnswerEvents",
    weight: 45,
    group: "authoring",
    short: "Phone lookup → answer",
    label: (n) =>
      `${n} typing burst(s) following a posture observation; external assistance is unverified`,
  },
  {
    key: "rhythmShiftEvents",
    weight: 14,
    group: "authoring",
    short: "Sudden rhythm change",
    label: (n) =>
      `${n} answer(s) were typed at a speed and rhythm sharply different from the candidate's own baseline — a different authoring process took over`,
  },
  {
    key: "llmPhrasingEvents",
    weight: 16,
    group: "authoring",
    short: "LLM-style phrasing",
    label: (n) => `${n} phrasing-pattern observation(s); AI authorship is not established`,
  },
  {
    key: "postLookupLlmAnswers",
    weight: 45,
    group: "authoring",
    short: "Phone lookup → LLM answer",
    label: (n) =>
      `${n} phrasing observations following a posture signal; neither phone use nor AI authorship is established`,
  },
];

export const SIGNAL_BY_KEY: Record<string, SignalRule> = Object.fromEntries(
  SIGNAL_RULES.map((r) => [r.key, r]),
);

export type ForensicsEvent = {
  /** ISO timestamp of the flag. */
  t: string;
  /** Seconds since the assessment started. */
  at_s: number;
  kind: string;
  detail: string;
  severity?: "low" | "medium" | "high" | undefined;
};

/**
 * Explicit link between a camera / phone-lookup event and the text produced right
 * after it — the exact segment, its timestamps, its typing physics and the
 * strike-level reasoning. This is what makes the verdict defensible.
 */
export type LookupCorrelation = {
  lookup_t: string;
  lookup_at_s: number;
  lookup_reason: string;
  segment_t: string;
  segment_at_s: number;
  /** Seconds between the lookup and the first keystroke of the segment. */
  gap_s: number;
  excerpt: string;
  chars: number;
  wpm: number;
  rhythm_cv: number;
  edit_ratio: number;
  llm_score: number;
  llm_markers: string[];
  strike: boolean;
  severity: "low" | "medium" | "high" | "critical";
  reasoning: string;
};

export type SignalBreakdownRow = {
  key: string;
  short: string;
  group: SignalRule["group"];
  count: number;
  weight: number;
  penalty: number;
  severity: "low" | "medium" | "high" | "critical";
  label: string;
};

const sev = (p: number): SignalBreakdownRow["severity"] =>
  p >= 40 ? "critical" : p >= 20 ? "high" : p >= 10 ? "medium" : "low";

/** Turns the raw proctor counters into an explainable authenticity deduction table. */
export function authenticityBreakdown(proctor: Record<string, number> = {}): {
  rows: SignalBreakdownRow[];
  totalPenalty: number;
  baseScore: number;
} {
  const rows: SignalBreakdownRow[] = [];
  let totalPenalty = 0;
  for (const r of SIGNAL_RULES) {
    const count = Math.max(0, Math.round(Number(proctor[r.key] ?? 0)));
    if (!count) continue;
    const penalty = Math.min(r.weight * 3, r.weight * count);
    totalPenalty += penalty;
    rows.push({
      key: r.key,
      short: r.short,
      group: r.group,
      count,
      weight: r.weight,
      penalty,
      severity: sev(penalty),
      label: r.label(count),
    });
  }
  rows.sort((a, b) => b.penalty - a.penalty);
  return { rows, totalPenalty, baseScore: Math.max(0, 100 - totalPenalty) };
}
