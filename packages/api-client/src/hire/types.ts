export type HireRole = "super_admin" | "admin" | "recruiter";

export type BusinessModel = "direct_company" | "recruitment_consultancy";

export type OrganizationRow = {
  id: string;
  name: string;
  plan: string;
  business_model: BusinessModel;
  is_active: boolean;
  created_at: string;
  member_count?: number;
};

export type Proficiency = "expert" | "advanced" | "intermediate" | "beginner" | "missing";
export type ScreenLabel = "Strong Hire" | "Good Match" | "Partial Match" | "Low Match";

export interface ScreenInputs {
  current_ctc?: string;
  expected_ctc?: string;
  notice_period?: string;
  offers_in_hand?: string;
  actively_looking?: string;
  salary_alignment?: string;
  notes?: string;
}

export interface Extraction {
  must_have: Array<{ skill: string; proficiency: Proficiency; evidence: string }>;
  additional: Array<{ skill: string; status: "strong" | "present" | "missing" }>;
  role_fit: number;
  seniority_mismatch: boolean;
  ramp_up_months: number;
  stability_score: number;
  transition_score: number;
  severe_instability: boolean;
  market: { demand_trend: string; talent_scarcity: number; hiring_difficulty: number; competition_level: number; insights: string };
  risk: { offer_drop_risk: number; counter_offer_risk: number; joining_probability: number };
  authenticity: { tenure_consistency: string; career_progression: string; gap_detection: string; resume_confidence: number };
  summary: string;
  strengths: string[];
  gaps: string[];
  confidence: number;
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
  /** pie-backend analysis engine ids, when the shared screening path ran. */
  analysis_id?: number | string;
  resume_id?: number | string;
  job_description_id?: number | string;
}

export interface ScreenCvInput {
  token?: string;
  title?: string;
  jd_text?: string;
  must_have: string[];
  additional?: string[];
  cv_text: string;
  inputs?: ScreenInputs;
  role_id?: string;
  strict?: boolean;
  person?: {
    full_name?: string;
    email?: string;
    phone?: string;
    current_company?: string;
    resume_name?: string;
  };
}

export const ATS_STAGES = ["sourced", "submitted", "interview", "offered", "hired", "rejected"] as const;

export function emptyAtsDashboard(role: HireRole = "recruiter") {
  const stageCounts: Record<string, number> = Object.fromEntries(ATS_STAGES.map((s) => [s, 0]));
  return {
    role,
    totals: {
      candidates: 0,
      pending_review: 0,
      clients: 0,
      roles: 0,
      open_roles: 0,
      submissions: 0,
      interviews: 0,
      offers: 0,
      closures: 0,
    },
    stageCounts,
    followUps: [] as Array<{ id: string; name: string; at: string }>,
    upcoming: [] as Array<Record<string, unknown>>,
    recruiters: [] as Array<Record<string, unknown>>,
    sources: [] as Array<Record<string, unknown>>,
    clientPerf: [] as Array<{ name: string; roles: number; candidates: number; hires: number }>,
    aging: [] as Array<Record<string, unknown>>,
    revenue: { open: 0, offered: 0, hired: 0 },
  };
}

export function emptyC2hPerms(role: HireRole | string) {
  const su = role === "super_admin";
  return {
    view: su || role === "admin",
    ops: su,
    payroll: su,
    finance: su,
    approve: su,
    seeSalary: su,
    seeBank: su,
    manageAccess: su,
  };
}

export function mapPieRoleToHire(role?: string | null): HireRole {
  const r = (role || "").toLowerCase();
  if (r === "super_admin") return "super_admin";
  if (r === "admin") return "admin";
  return "recruiter";
}
