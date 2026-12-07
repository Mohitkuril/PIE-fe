// PIE v3 deterministic CV scoring. AI only extracts; this file decides. Client-safe (no secrets).

export const PROFICIENCY_TO_SCORE: Record<string, number> = { expert: 100, advanced: 85, intermediate: 70, beginner: 45 };
export const MISSING_SKILL_PENALTY = -8;
export const MISSING_SKILL_CAP = -20;
export const ADDITIONAL_SKILL_BONUS = { present: 3, strong: 5 };
export const SCORE_WEIGHTS = { must_have: 0.5, additional: 0.2, role_fit: 0.3 };
export const HARD_GATE_SKILL_THRESHOLD = 0.6;
export const HARD_GATE_ROLE_FIT_MIN = 40;
export const LABEL_THRESHOLDS = { strong_hire: 85, good_match: 70, partial_match: 50 };
export const SENIORITY_PENALTY = -8;
export const RAMP_UP_PENALTIES: Record<number, number> = { 0: 0, 1: 0, 2: -3, 3: -6, 6: -10 };

export type Proficiency = "expert" | "advanced" | "intermediate" | "beginner" | "missing";
export type ScreenLabel = "Strong Hire" | "Good Match" | "Partial Match" | "Low Match";

export interface Extraction {
  must_have: Array<{ skill: string; proficiency: Proficiency; evidence: string }>;
  additional: Array<{ skill: string; status: "strong" | "present" | "missing" }>;
  role_fit: number; // 0-100
  seniority_mismatch: boolean;
  ramp_up_months: number;
  stability_score: number; // 0-100
  transition_score: number; // 0-100
  severe_instability: boolean;
  market: { demand_trend: string; talent_scarcity: number; hiring_difficulty: number; competition_level: number; insights: string };
  risk: { offer_drop_risk: number; counter_offer_risk: number; joining_probability: number };
  authenticity: { tenure_consistency: string; career_progression: string; gap_detection: string; resume_confidence: number };
  summary: string;
  strengths: string[];
  gaps: string[];
  confidence: number; // 0-100
}

export interface ScreenInputs {
  current_ctc?: string | undefined;
  expected_ctc?: string | undefined;
  notice_period?: string | undefined;
  offers_in_hand?: string | undefined;
  actively_looking?: string | undefined;
  salary_alignment?: string | undefined;
  notes?: string | undefined;
}

export interface ScreenResult {
  extraction: Extraction;
  inputs: ScreenInputs;
  must_have_score: number;
  additional_score: number;
  role_fit_score: number;
  penalties: Array<{ label: string; points: number }>;
  success_score: number;
  retention_probability: number;
  overall_confidence: number;
  gates: string[];
  label: ScreenLabel;
  screened_at: string;
}

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Number.isFinite(n) ? n : 0));

function rampPenalty(months: number) {
  if (months <= 1) return 0;
  if (months <= 2) return RAMP_UP_PENALTIES[2]!;
  if (months < 6) return RAMP_UP_PENALTIES[3]!;
  return RAMP_UP_PENALTIES[6]!;
}

export function scoreExtraction(x: Extraction, inputs: ScreenInputs): ScreenResult {
  const present = x.must_have.filter((s) => s.proficiency !== "missing");
  const missing = x.must_have.length - present.length;
  const base = present.length ? present.reduce((a, s) => a + (PROFICIENCY_TO_SCORE[s.proficiency] ?? 0), 0) / present.length : 0;
  const missPen = Math.max(MISSING_SKILL_CAP, missing * MISSING_SKILL_PENALTY);
  const mustHave = clamp(base + missPen);

  const bonus = x.additional.reduce((a, s) => a + (s.status === "strong" ? ADDITIONAL_SKILL_BONUS.strong : s.status === "present" ? ADDITIONAL_SKILL_BONUS.present : 0), 0);
  const maxBonus = Math.max(1, x.additional.length * ADDITIONAL_SKILL_BONUS.strong);
  const additional = x.additional.length ? clamp(Math.round(40 + (bonus / maxBonus) * 60)) : 70;

  const roleFit = clamp(x.role_fit);
  const penalties: ScreenResult["penalties"] = [];
  if (missing) penalties.push({ label: `${missing} must-have skill(s) missing`, points: missPen });
  if (x.seniority_mismatch) penalties.push({ label: "Seniority mismatch", points: SENIORITY_PENALTY });
  const ramp = rampPenalty(x.ramp_up_months);
  if (ramp) penalties.push({ label: `Ramp-up ~${x.ramp_up_months} months`, points: ramp });

  const weighted = mustHave * SCORE_WEIGHTS.must_have + additional * SCORE_WEIGHTS.additional + roleFit * SCORE_WEIGHTS.role_fit;
  const success = Math.round(clamp(weighted + (x.seniority_mismatch ? SENIORITY_PENALTY : 0) + ramp));

  const gates: string[] = [];
  if (x.must_have.length && missing / x.must_have.length >= HARD_GATE_SKILL_THRESHOLD) gates.push("Gate A — missing 60%+ of must-have skills");
  if (roleFit < HARD_GATE_ROLE_FIT_MIN) gates.push("Gate B — role fit below 40");
  const offers = inputs.offers_in_hand === "2+" ? 2 : inputs.offers_in_hand === "1" ? 1 : 0;
  if (x.severe_instability && (x.risk.offer_drop_risk >= 7 || offers >= 2) && x.risk.counter_offer_risk >= 7) gates.push("Gate C — instability + offer-drop + counter-offer risk");

  let label: ScreenLabel =
    success >= LABEL_THRESHOLDS.strong_hire ? "Strong Hire" : success >= LABEL_THRESHOLDS.good_match ? "Good Match" : success >= LABEL_THRESHOLDS.partial_match ? "Partial Match" : "Low Match";
  if (gates.length) label = "Low Match";

  const retention = Math.round(clamp(0.75 * x.stability_score + 0.25 * x.transition_score));
  const conf = clamp((x.confidence + x.authenticity.resume_confidence) / 2);
  const overall = Math.round(success >= 50 && success < 70 ? Math.min(80, conf) : conf);

  return {
    extraction: x, inputs, must_have_score: Math.round(mustHave), additional_score: additional, role_fit_score: Math.round(roleFit),
    penalties, success_score: success, retention_probability: retention, overall_confidence: overall, gates, label, screened_at: new Date().toISOString(),
  };
}
