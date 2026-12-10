// Typed credit wallets, ledger, plan assignment and the unified Admin dashboard.
import { BASE_URL } from "./auth";
import { jsonRequest, requestJson } from "./http";

export type CreditType = "pie_report" | "ai_screening" | "ai_interview";
export type ProductScope = "PIE" | "HIRE" | "BOTH";

export const CREDIT_TYPE_LABEL: Record<CreditType, string> = {
  pie_report: "PIE Report",
  ai_screening: "AI Screening",
  ai_interview: "AI Interview",
};

export const CREDIT_TYPE_FEATURE: Record<CreditType, "PIE" | "HIRE"> = {
  pie_report: "PIE",
  ai_screening: "HIRE",
  ai_interview: "HIRE",
};

/** Credit allowances a plan of each product scope carries (PIE -> PIE Report; Hire -> AI Screening + AI Interview). */
export const SCOPE_CREDIT_TYPES: Record<ProductScope, CreditType[]> = {
  PIE: ["pie_report"],
  HIRE: ["ai_screening", "ai_interview"],
  BOTH: ["pie_report", "ai_screening", "ai_interview"],
};

export const PLAN_CREDIT_FIELD: Record<CreditType, "pie_report_credits" | "ai_screening_credits" | "ai_interview_credits"> = {
  pie_report: "pie_report_credits",
  ai_screening: "ai_screening_credits",
  ai_interview: "ai_interview_credits",
};

export const PRODUCT_SCOPE_LABEL: Record<ProductScope, string> = { PIE: "PIE", HIRE: "Hire", BOTH: "PieHire" };

export interface CreditWallet {
  credit_type: CreditType;
  label: string;
  feature: "PIE" | "HIRE";
  enabled: boolean;
  balance: number;
  monthly_allowance: number;
  updated_at: string | null;
}

export interface WalletsResponse {
  company_id: number;
  wallets: CreditWallet[];
  plan: { id: number; name: string; product_scope: ProductScope } | null;
  user_allocation?: { credit_type: "pie_report"; balance: number };
}

export interface CreditLedgerItem {
  id: number;
  credit_type: CreditType;
  label: string;
  feature_module: string;
  action_type: string;
  reference_id: string | null;
  delta: number;
  balance_after: number;
  note: string | null;
  actor_id: number | null;
  created_at: string | null;
}

export interface CreditLedgerPage {
  items: CreditLedgerItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface UnifiedDashboard {
  scope: "company" | "user";
  features: ("PIE" | "HIRE")[];
  shared: {
    job_descriptions: { total: number; open: number };
    candidate_pool: { total: number };
    credits: CreditWallet[];
  };
  pie?: {
    analyses: { total: number; completed: number; pending: number; failed: number };
    average_score: number | null;
    recent: { analysis_id: number; job_description_id: number | null; job_title: string | null; candidate_name: string | null; score: number | null; status: string; created_at: string | null }[];
  };
  hire?: {
    organization_id: string | null;
    roles: { active: number; total: number };
    candidates: { total: number; pending_review: number };
    interviews: { upcoming: number };
    assessments: { open: number; in_progress: number; completed: number };
    recent_activity: { id: string; candidate_id: string; candidate_name: string; kind: string; summary: string; created_at: string | null }[];
  };
}



export const creditsApi = {
  getWallets: (includeDisabled = false) =>
    requestJson<WalletsResponse>(`${BASE_URL}/credits/wallets${includeDisabled ? "?include_disabled=true" : ""}`, { method: "GET" }, "Failed to load credit wallets"),
  getLedger: (page = 1, pageSize = 20, creditType?: CreditType | "") => {
    let url = `${BASE_URL}/credits/ledger?page=${page}&page_size=${pageSize}`;
    if (creditType) url += `&credit_type=${creditType}`;
    return requestJson<CreditLedgerPage>(url, { method: "GET" }, "Failed to load credit ledger");
  },
  getUnifiedDashboard: () => requestJson<UnifiedDashboard>(`${BASE_URL}/dashboard/unified`, { method: "GET" }, "Failed to load dashboard"),
  // Super Admin
  getCompanyWallets: (companyId: number) =>
    requestJson<WalletsResponse>(`${BASE_URL}/credits/admin/companies/${companyId}/wallets`, { method: "GET" }, "Failed to load wallets"),
  grantCredits: (companyId: number, creditType: CreditType, amount: number, note?: string) =>
    requestJson<{ entry: CreditLedgerItem; wallets: CreditWallet[] }>(
      `${BASE_URL}/credits/admin/companies/${companyId}/grant`,
      jsonRequest("POST", { credit_type: creditType, amount, ...(note ? { note } : {}) }),
      "Failed to grant credits",
    ),
  setAllowance: (companyId: number, creditType: CreditType, monthlyAllowance: number, grantNow = false) =>
    requestJson<{ wallets: CreditWallet[] }>(
      `${BASE_URL}/credits/admin/companies/${companyId}/allowance`,
      jsonRequest("PUT", { credit_type: creditType, monthly_allowance: monthlyAllowance, grant_now: grantNow }),
      "Failed to set allowance",
    ),
  assignPlan: (companyId: number, planId: number, applyFeatures = true) =>
    requestJson<{ success: boolean; message: string; data: { features: string[] | null; wallets: CreditWallet[] } }>(
      `${BASE_URL}/subscriptions/assign/${companyId}`,
      jsonRequest("POST", { plan_id: planId, apply_features: applyFeatures }),
      "Failed to assign plan",
    ),
};

/** Wallets the signed-in account can use, given its feature check. */
export function visibleWallets(wallets: CreditWallet[] | undefined, has: (code: "PIE" | "HIRE") => boolean): CreditWallet[] {
  return (wallets || []).filter((w) => has(CREDIT_TYPE_FEATURE[w.credit_type]));
}

/** Credit allowance fields a plan form shows for a scope, with the others zeroed (mirrors the backend). */
export function normalizePlanCredits<T extends Partial<Record<(typeof PLAN_CREDIT_FIELD)[CreditType], number>>>(scope: ProductScope, data: T): T {
  const out = { ...data };
  (Object.keys(PLAN_CREDIT_FIELD) as CreditType[]).forEach((t) => {
    if (!SCOPE_CREDIT_TYPES[scope].includes(t)) (out as Record<string, number>)[PLAN_CREDIT_FIELD[t]] = 0;
  });
  return out;
}
