// Common candidate pool (shared core) + PIE <-> PIE Hire cross-flow.
import { BASE_URL } from "./auth";
import { requestJson } from "./http";

export interface PoolScreeningEntry {
  analysis_id: number;
  resume_id: number;
  job_description_id: number | null;
  job_title: string | null;
  score: number | null;
  status: string;
  recommendation: string | null;
  created_at: string | null;
}

export interface PoolScreeningSummary {
  count: number;
  best_score: number | null;
  latest: PoolScreeningEntry | null;
  history: PoolScreeningEntry[];
}

export interface PoolHireLink {
  hire_candidate_id: string;
  role_id: string | null;
  role_title: string | null;
  stage: string;
  review_status: string;
  via: "pipeline" | "application" | "pool";
}

export interface PoolCandidate {
  id: number;
  full_name: string;
  email: string | null;
  phone: string | null;
  source: string | null;
  current_company: string | null;
  skills: string | null;
  created_at: string | null;
  screening: PoolScreeningSummary;
  hire: PoolHireLink[];
  resumes?: { id: number; file_name: string; job_description_id: number | null; upload_status: string; created_at: string | null }[];
  created?: boolean;
}

export interface PoolCandidateList {
  items: PoolCandidate[];
  total: number;
  page: number;
  page_size: number;
}

export interface CandidateCreatePayload {
  full_name: string;
  email?: string;
  phone?: string;
  current_company?: string;
  skills?: string;
}

export interface SendToAtsResult {
  ok: boolean;
  candidate_id: number;
  hire_candidate_id: string;
  role_id: string;
  role_title: string | null;
  application_id: string | null;
  created_candidate: boolean;
  created_application: boolean;
  analysis_id: number | null;
  screening_id: string | null;
}

export interface CompareFromAtsCandidate {
  hire_candidate_id: string;
  full_name: string;
  pie_candidate_id: number | null;
  stage: string;
  analysis_id: number | null;
  job_description_id: number | null;
  score: number | null;
  included: boolean;
  skip_reason: string | null;
}

export interface CompareFromAtsResult {
  role_id: string;
  role_title: string;
  job_description_id: number | null;
  analysis_ids: number[];
  candidates: CompareFromAtsCandidate[];
  max: number;
}

/** PIE screening summary attached to Hire ATS candidate rows (``pie_screening``). */
export interface HirePieScreening extends PoolScreeningEntry {
  source: "attached" | "pool";
}


export const candidatePoolApi = {
  list: (page = 1, pageSize = 20, search?: string) => {
    let url = `${BASE_URL}/candidates?page=${page}&page_size=${pageSize}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    return requestJson<PoolCandidateList>(url, { method: "GET" }, "Failed to load candidates");
  },
  get: (id: number) => requestJson<PoolCandidate>(`${BASE_URL}/candidates/${id}`, { method: "GET" }, "Failed to load candidate"),
  create: (payload: CandidateCreatePayload) =>
    requestJson<PoolCandidate>(
      `${BASE_URL}/candidates`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) },
      "Failed to add candidate",
    ),
  upload: (file: File, fields: { full_name?: string; email?: string; phone?: string } = {}) => {
    const form = new FormData();
    form.append("file", file);
    Object.entries(fields).forEach(([k, v]) => {
      if (v) form.append(k, v);
    });
    return requestJson<PoolCandidate>(`${BASE_URL}/candidates/upload`, { method: "POST", body: form }, "Failed to upload CV");
  },
  syncFromScreening: () =>
    requestJson<{ linked: number; skipped: number }>(`${BASE_URL}/candidates/sync-from-screening`, { method: "POST" }, "Failed to sync"),
  sendToAts: (id: number, roleId: string, analysisId?: number | null) =>
    requestJson<SendToAtsResult>(
      `${BASE_URL}/candidates/${id}/send-to-ats`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(analysisId ? { role_id: roleId, analysis_id: analysisId } : { role_id: roleId }),
      },
      "Failed to send to ATS role",
    ),
  compareFromAts: (roleId: string, opts: { candidateIds?: string[]; shortlistedOnly?: boolean } = {}) => {
    const params = new URLSearchParams();
    (opts.candidateIds || []).forEach((id) => params.append("candidate_ids", id));
    if (opts.shortlistedOnly) params.set("shortlisted_only", "true");
    const qs = params.toString();
    return requestJson<CompareFromAtsResult>(
      `${BASE_URL}/candidates/compare-from-ats/${encodeURIComponent(roleId)}${qs ? `?${qs}` : ""}`,
      { method: "GET" },
      "Failed to prepare comparison",
    );
  },
};

/** URL of PIE Compare with candidates pre-selected (read back by ``parseComparePreselect``). */
export function buildCompareUrl(prefix: "/admin" | "/user", analysisIds: number[], jdId?: number | null): string {
  const params = new URLSearchParams();
  if (jdId) params.set("jd", String(jdId));
  if (analysisIds.length) params.set("analysis_ids", analysisIds.join(","));
  const qs = params.toString();
  return `${prefix}/compare${qs ? `?${qs}` : ""}`;
}

export function parseComparePreselect(search: string, max = 4): { jdId: string; analysisIds: string[] } {
  const params = new URLSearchParams(search);
  const jd = params.get("jd") || "";
  const ids = (params.get("analysis_ids") || "")
    .split(",")
    .map((x) => x.trim())
    .filter((x) => /^\d+$/.test(x));
  return { jdId: /^\d+$/.test(jd) ? jd : "", analysisIds: Array.from(new Set(ids)).slice(0, max) };
}
