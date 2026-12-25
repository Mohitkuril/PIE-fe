/**
 * Shapes of the records the backend returns. The API client returns the parsed JSON untyped,
 * so these interfaces describe only the fields the UI reads. Everything is optional because
 * the backend is not consistent about which fields it sends.
 */

/**
 * Deliberately loose type for the AI analysis report payloads. Their shape varies with the
 * analysis version and several keys are accepted under multiple aliases (snake_case, camelCase,
 * "Title Case"). The pages normalise them immediately into typed view models.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped, alias-heavy AI report JSON; normalised by the pages
export type LooseJson = any;

export interface TeamUser {
  id?: number;
  name?: string;
  email?: string;
  admin_name?: string;
  role?: string;
  role_id?: number;
  status?: string;
  is_active?: boolean;
  allocated_credits?: number;
  credits?: number;
  created_at?: string;
}

export interface JobDescription {
  id?: number;
  jd_id?: number;
  title?: string;
  department?: string;
  description?: string;
  experience_level?: string;
  budget?: string;
  status?: string;
  skills?: string;
  must_have_skills?: string[] | string;
  assigned_user_id?: number;
  assigned_user_name?: string;
  assigned_user_email?: string;
  user_id?: number;
  user_name?: string;
  candidates?: number;
  candidates_analyzed?: number;
  cvs_analyzed?: number;
  /** Shared Core: linked PIE Hire ATS role (set once hiring is enabled for this JD). */
  hire_role_id?: string | null;
  hiring_enabled?: boolean;
}

/** Product feature managed by Super Admin (`/api/v1/features`). */
export interface ProductFeature {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
}

/** Admin account with its assigned features (`/api/v1/features/admins`). */
export interface AdminFeatureAssignment {
  id: number;
  admin_name?: string | null;
  email: string;
  company_name?: string | null;
  is_active: boolean;
  is_blocked: boolean;
  feature_ids: number[];
  features: ProductFeature[];
}

export interface AdminAccount {
  id?: number;
  name?: string;
  admin_name?: string;
  email?: string;
  industry?: string;
  is_active?: boolean;
  is_blocked?: boolean;
  remaining_credits?: number;
}

export interface CreditHistoryEntry {
  id?: number | string;
  /** Wallet the entry belongs to: "pie_report" or "hire". */
  credit_type?: string;
  /** Wallet label: "Pie" or "Hire". */
  credit?: string;
  amount?: number | string;
  created_at?: string;
  date?: string;
  description?: string;
  note?: string;
  transaction_type?: string;
  type?: string;
}

export interface CreditPurchase {
  id?: number | string;
  amount?: number | string;
  cost?: number | string;
  price?: number | string;
  credits?: number | string;
  created_at?: string;
  date?: string;
  description?: string;
  plan?: string;
  plan_name?: string;
}

export interface CompanyResume {
  id?: number;
  company_id?: number;
  file_name?: string;
  job_description_id?: number;
  analysis?: LooseJson;
}

export interface SubscriptionPlan {
  id?: number;
  name?: string;
  price?: number;
  description?: string;
  features?: string[];
  is_popular?: boolean;
  product_scope?: "PIE" | "HIRE" | "BOTH";
  pie_report_credits?: number;
  hire_credits?: number;
}

export interface AnalysisRecord {
  id?: number | string;
  analysis_id?: number | string;
  resume_id?: number | string;
  status?: string;
  candidate?: string;
  candidate_name?: string;
  candidate_email?: string;
  email?: string;
  resume_file_name?: string;
  job_description_id?: number | string;
  job_description?: { id?: number; title?: string };
  job_title?: string;
  jd?: LooseJson;
  score?: number;
  overall_score?: number;
  overallScore?: number;
  success_pct?: number;
  success_probability?: number;
  authenticity?: LooseJson;
  authenticity_score?: number;
  truthfulness?: LooseJson;
  decision?: string;
  hiringDecision?: { successProbability?: number; classification?: string };
  optional_data?: LooseJson;
  raw_json?: LooseJson;
  created_at?: string;
  date?: string;
}

export interface CandidateApiItem {
  id?: number | string;
  name?: string;
  email?: string;
  phone_number?: string;
  current_company?: string;
  skills?: string;
  current_ctc?: string;
  expected_ctc?: string;
  location?: string;
  notice_period?: string;
  resume_file_path?: string;
}

export interface CreditUsageItem {
  name?: string;
  user_id?: number | string;
  credits_used?: number | string;
}
