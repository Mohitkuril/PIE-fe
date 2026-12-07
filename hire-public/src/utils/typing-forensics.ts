/**
 * Keystroke / authoring forensics.
 *
 * Catches the "second device" cheat: the candidate photographs the question with a
 * phone, gets an answer from an external AI, then transcribes it back by hand. No
 * paste event ever fires, so the classic paste/tab-switch signals stay clean — but
 * the *authoring rhythm* is unmistakable:
 *   - a long think-pause, then a large uninterrupted dump of text
 *   - almost no backspaces (you don't debug text you're copying)
 *   - metronomic inter-key timing (reading-then-typing is very regular)
 *   - eyes off the screen while the keys are moving
 */
import {
  DEFAULT_FORENSICS_SENSITIVITY,
  type ForensicsSensitivity,
  type LookupCorrelation,
} from "@pie/hire/utils/forensics";
import { llmLikeness } from "./llm-likeness";

export type ForensicsSnapshot = {
  transcriptionBursts: number;
  idleThenDumpEvents: number;
  injectedTextEvents: number;
  offScreenTypingEvents: number;
  secondDeviceEvents: number;
  lookupThenAnswerEvents: number;
  rhythmShiftEvents: number;
  llmPhrasingEvents: number;
  postLookupLlmAnswers: number;
  keystrokes: number;
  backspaces: number;
  typingRhythmCv: number;
  peakBurstChars: number;
};


export class TypingForensics {
  private keyTimes: number[] = [];
  private burstChars = 0;
  private burstDeletes = 0;
  private burstGaps: number[] = [];
  private burstOffScreen = 0;
  private lastKey = 0;
  private lastIdleMs = 0;
  private burstStart = 0;
  /** Timestamp of the last sustained head-down / off-screen lookup reported by the camera loop. */
  private lookupAt = 0;
  private lookupReason = "";
  /** Rolling baseline of the candidate's own typing speed (wpm), from earlier bursts. */
  private wpmBaseline: number[] = [];
  private sessionStart = Date.now();
  /** Text typed since the last lookup, used to quote the exact segment in the report. */
  private segmentText = "";
  private correlations: LookupCorrelation[] = [];
  private lastLen: Record<string, number> = {};
  private pasteAt = 0;
  private away = false;
  private s: ForensicsSnapshot = {
    transcriptionBursts: 0,
    idleThenDumpEvents: 0,
    injectedTextEvents: 0,
    offScreenTypingEvents: 0,
    secondDeviceEvents: 0,
    lookupThenAnswerEvents: 0,
    rhythmShiftEvents: 0,
    llmPhrasingEvents: 0,
    postLookupLlmAnswers: 0,
    keystrokes: 0,
    backspaces: 0,
    typingRhythmCv: 0,
    peakBurstChars: 0,
  };

  private cfg: ForensicsSensitivity;

  constructor(
    private onFlag: (kind: keyof ForensicsSnapshot, detail: string) => void,
    sensitivity?: Partial<ForensicsSensitivity> | null,
  ) {
    this.cfg = { ...DEFAULT_FORENSICS_SENSITIVITY, ...(sensitivity ?? {}) };
  }

  /** Super-admin sensitivity can arrive after the engine is constructed. */
  setSensitivity(sensitivity?: Partial<ForensicsSensitivity> | null) {
    this.cfg = { ...DEFAULT_FORENSICS_SENSITIVITY, ...(sensitivity ?? {}) };
  }

  /** Camera loop tells us whether the candidate is currently looking away from the screen. */
  setAway(away: boolean) {
    this.away = away;
  }

  /**
   * Camera loop confirmed a sustained head-down episode with no keyboard activity —
   * the posture of photographing a question / reading an answer off a phone.
   */
  noteExternalLookup(reason = "Sustained head-down posture with no keyboard activity") {
    this.lookupAt = Date.now();
    this.lookupReason = reason;
    this.segmentText = "";
  }

  /** Aligns the correlation timestamps with the assessment clock. */
  setSessionStart(ts: number) {
    this.sessionStart = ts;
  }

  /** Correlation rows (camera event -> the text produced right after it). */
  getCorrelations(): LookupCorrelation[] {
    return [...this.correlations];
  }

  notePaste() {
    this.pasteAt = Date.now();
  }

  onKey(key: string) {
    const now = Date.now();
    const gap = this.lastKey ? now - this.lastKey : 0;
    if (this.lastKey && gap > this.cfg.burst_gap_ms) {
      this.closeBurst();
      this.lastIdleMs = gap;
    }
    this.lastKey = now;
    if (!this.burstStart) this.burstStart = now;
    this.s.keystrokes += 1;
    if (key === "Backspace" || key === "Delete") {
      this.s.backspaces += 1;
      this.burstDeletes += 1;
    } else if (key.length === 1 || key === "Enter" || key === "Tab") {
      this.burstChars += 1;
      if (gap > 0 && gap < this.cfg.burst_gap_ms) this.burstGaps.push(gap);
      if (this.away) this.burstOffScreen += 1;
    }
    this.keyTimes.push(now);
    if (this.keyTimes.length > 400) this.keyTimes.shift();
  }

  /** Detects text appearing in the field that no keystroke and no paste can explain. */
  onValue(value: string | number, field = "answer") {
    const text = typeof value === "string" ? value : "";
    const len = typeof value === "string" ? value.length : value;
    const delta = len - (this.lastLen[field] ?? 0);
    if (delta > 0 && this.lookupAt) this.segmentText = text.slice(-1200);
    this.lastLen[field] = len;
    if (delta >= this.cfg.injected_char_delta && Date.now() - this.pasteAt > 1500) {
      this.s.injectedTextEvents += 1;
      this.onFlag("injectedTextEvents", `${delta} characters appeared without typing or pasting`);
    }
  }

  /** Call when an answer is submitted so the final burst is analysed too. */
  flush() {
    this.closeBurst();
    return this.snapshot();
  }

  snapshot(): ForensicsSnapshot {
    const gaps = this.burstGaps.length ? this.burstGaps : [];
    this.s.typingRhythmCv = Math.round(cv(gaps) * 100) / 100;
    return { ...this.s };
  }

  private closeBurst() {
    const chars = this.burstChars;
    const deletes = this.burstDeletes;
    const gaps = [...this.burstGaps];
    const offScreen = this.burstOffScreen;
    const idle = this.lastIdleMs;
    const burstStart = this.burstStart || Date.now();
    const sinceLookup = this.lookupAt ? burstStart - this.lookupAt : Number.POSITIVE_INFINITY;
    const lookupTs = this.lookupAt;
    const lookupReason = this.lookupReason;
    this.burstChars = 0;
    this.burstDeletes = 0;
    this.burstGaps = [];
    this.burstOffScreen = 0;
    this.lastIdleMs = 0;
    this.burstStart = 0;
    if (chars < this.cfg.min_burst_chars) return;

    this.s.peakBurstChars = Math.max(this.s.peakBurstChars, chars);
    const editRatio = deletes / chars;
    const rhythm = cv(gaps);
    let confidence = 0;

    // Metronomic, edit-free authoring == reading from somewhere, not composing.
    if (editRatio < this.cfg.low_edit_ratio && rhythm > 0 && rhythm < this.cfg.rhythm_cv_max) {
      this.s.transcriptionBursts += 1;
      confidence += 1;
      this.onFlag(
        "transcriptionBursts",
        `${chars} characters typed in one metronomic burst with ${deletes} corrections — transcription pattern`,
      );
    }
    // Long silence, then a finished answer arrives in one go.
    if (idle >= this.cfg.idle_ms && chars >= 120 && editRatio < 0.08) {
      this.s.idleThenDumpEvents += 1;
      confidence += 1;
      this.onFlag(
        "idleThenDumpEvents",
        `${Math.round(idle / 1000)}s of no activity followed by ${chars} characters with almost no edits`,
      );
    }
    // Eyes off the screen for a large share of the keystrokes: reading a second device.
    if (offScreen / chars > this.cfg.offscreen_ratio && chars >= 80) {
      this.s.offScreenTypingEvents += 1;
      confidence += 1;
      this.onFlag(
        "offScreenTypingEvents",
        `${Math.round((offScreen / chars) * 100)}% of a ${chars}-character answer was typed while looking away from the screen`,
      );
    }
    // Sudden rhythm change: this burst is nothing like how the candidate types.
    const durationMs = Math.max(1, Date.now() - burstStart);
    const wpm = Math.round((chars / 5) / (durationMs / 60000));
    const baseline = this.wpmBaseline.length
      ? this.wpmBaseline.reduce((a, b) => a + b, 0) / this.wpmBaseline.length
      : 0;
    let rhythmShift = false;
    if (baseline > 10 && this.wpmBaseline.length >= 2) {
      const ratio = wpm / baseline;
      if (ratio > 1.8 || (ratio < 0.55 && rhythm > 0 && rhythm < this.cfg.rhythm_cv_max)) {
        rhythmShift = true;
        this.s.rhythmShiftEvents += 1;
        confidence += 1;
        this.onFlag(
          "rhythmShiftEvents",
          `Typing switched to ${wpm} wpm against a personal baseline of ${Math.round(baseline)} wpm (rhythm variance ${rhythm.toFixed(2)}) — a different authoring process`,
        );
      }
    }
    this.wpmBaseline.push(wpm);
    if (this.wpmBaseline.length > 8) this.wpmBaseline.shift();

    // Model-like prose in the text produced since the lookup.
    const segment = this.segmentText;
    const llm = llmLikeness(segment);
    if (llm.score >= 55) {
      this.s.llmPhrasingEvents += 1;
      confidence += 1;
      this.onFlag(
        "llmPhrasingEvents",
        `Answer reads as model-generated prose (${llm.score}/100: ${llm.markers.slice(0, 3).join(", ")})`,
      );
    }

    // The phone cheat: head down at a device, then a long answer starts within a minute.
    if (sinceLookup < 60000 && chars >= 80) {
      this.s.lookupThenAnswerEvents += 1;
      this.lookupAt = 0;
      confidence += 2;
      this.onFlag(
        "lookupThenAnswerEvents",
        `${chars} characters were typed ${Math.round(sinceLookup / 1000)}s after a head-down phone/second-screen lookup`,
      );
      if (llm.score >= 40) {
        this.s.postLookupLlmAnswers += 1;
        confidence += 2;
        this.onFlag(
          "postLookupLlmAnswers",
          `Model-generated phrasing (${llm.score}/100) appeared ${Math.round(sinceLookup / 1000)}s after a phone / second-screen lookup, with no paste and no tab switch`,
        );
      }
      const gapS = Math.round(sinceLookup / 1000);
      const strike = llm.score >= 40 || rhythmShift || editRatio < this.cfg.low_edit_ratio;
      const severity: LookupCorrelation["severity"] =
        llm.score >= 55 && (rhythmShift || editRatio < this.cfg.low_edit_ratio)
          ? "critical"
          : strike
            ? "high"
            : gapS < 20
              ? "medium"
              : "low";
      const reasons = [
        `Camera flagged "${lookupReason}" at ${clockOf(lookupTs, this.sessionStart)}.`,
        `${chars} characters started ${gapS}s later at ${clockOf(burstStart, this.sessionStart)}, typed at ${wpm} wpm.`,
        rhythmShift ? `Speed broke the candidate's own baseline of ${Math.round(baseline)} wpm.` : "",
        editRatio < this.cfg.low_edit_ratio
          ? `Only ${deletes} corrections across the whole segment — transcribed, not composed.`
          : "",
        llm.score >= 40 ? `Phrasing scores ${llm.score}/100 for model-generated prose (${llm.markers.slice(0, 3).join(", ")}).` : "",
        strike
          ? "Counted as a strike-level integrity violation: the answer was read back from an external device."
          : "Recorded as context; not strike-level on its own.",
      ].filter(Boolean);
      if (this.correlations.length < 40) {
        this.correlations.push({
          lookup_t: new Date(lookupTs).toISOString(),
          lookup_at_s: Math.max(0, Math.round((lookupTs - this.sessionStart) / 1000)),
          lookup_reason: lookupReason,
          segment_t: new Date(burstStart).toISOString(),
          segment_at_s: Math.max(0, Math.round((burstStart - this.sessionStart) / 1000)),
          gap_s: gapS,
          excerpt: segment.slice(0, 400),
          chars,
          wpm,
          rhythm_cv: Math.round(rhythm * 100) / 100,
          edit_ratio: Math.round(editRatio * 1000) / 1000,
          llm_score: llm.score,
          llm_markers: llm.markers.slice(0, 6),
          strike,
          severity,
          reasoning: reasons.join(" "),
        });
      }
      this.segmentText = "";
    }
    // Two or more independent tells in the same burst is the second-device signature.
    if (confidence >= this.cfg.second_device_confidence) {
      this.s.secondDeviceEvents += 1;
      this.onFlag(
        "secondDeviceEvents",
        "Answer authored from an external source (phone / second screen) — multiple authoring anomalies in one burst",
      );
    }
  }
}

function clockOf(ts: number, start: number) {
  const s = Math.max(0, Math.round((ts - start) / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function cv(xs: number[]) {
  if (xs.length < 6) return 0;
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  if (!mean) return 0;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length);
  return sd / mean;
}
