import { BASE_URL, fetchWithAuth } from "./auth";
import { jsonRequest, requestJson } from "./http";
import type { AdminFeatureAssignment, ProductFeature } from "./types";

export type SubscriptionPayload = {
  name: string;
  price: number;
  description: string;
  features: string[];
  is_popular: boolean;
  product_scope?: "PIE" | "HIRE" | "BOTH";
  pie_report_credits?: number;
  ai_screening_credits?: number;
  ai_interview_credits?: number;
};

export type CandidatePayload = Record<string, unknown>;

export type AuditLogEntry = {
  id: number;
  created_at: string | null;
  actor_type: string | null;
  actor_id: number | null;
  actor_email: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  company_id: number | null;
  success: boolean;
  ip_address: string | null;
  details: Record<string, unknown> | null;
};

export type AuditLogPage = {
  items: AuditLogEntry[];
  page: number;
  page_size: number;
  total: number;
};

export type AuditLogQuery = {
  page?: number;
  page_size?: number;
  action?: string;
  actor_email?: string;
  company_id?: number;
  success?: boolean;
  since?: string;
  until?: string;
};


export const superAdminApi = {
  parseCV: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return requestJson(`${BASE_URL}/super-admin/global-database/parse-cv`, {
      method: "POST",
      body: formData,
    }, "Failed to parse CV");
  },
  saveCandidate: async (file: File | null, payload: CandidatePayload) => {
    const formData = new FormData();

    if (file) {
      formData.append("file", file);
      
      // The /candidates/upload endpoint expects individual fields
      Object.keys(payload).forEach(key => {
        if (payload[key] !== undefined && payload[key] !== null && payload[key] !== "") {
          formData.append(key, String(payload[key]));
        }
      });

      const json = await requestJson(`${BASE_URL}/super-admin/global-database/candidates/upload`, {
        method: "POST",
        body: formData,
      }, "Failed to save candidate with file");
      return json.data || json;
    } else {
      const json = await requestJson(`${BASE_URL}/super-admin/global-database/candidates`, jsonRequest("POST", payload), "Failed to save candidate");
      return json.data || json;
    }
  },
  getCandidates: async (page: number = 1, pageSize: number = 20, search?: string, skills?: string, ctc?: string) => {
    let url = `${BASE_URL}/super-admin/global-database/candidates?page=${page}&page_size=${pageSize}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (skills) url += `&skills=${encodeURIComponent(skills)}`;
    if (ctc) url += `&ctc=${encodeURIComponent(ctc)}`;
    
    const json = await requestJson(url, { method: "GET" }, "Failed to fetch candidates");
      return json.data || json;
  },
  updateCandidate: async (candidateId: string, payload: CandidatePayload, file?: File | null) => {
    const formData = new FormData();
    if (file) {
      formData.append("file", file);
    }

    Object.keys(payload).forEach(key => {
      if (payload[key] !== undefined && payload[key] !== null) {
        formData.append(key, String(payload[key]));
      }
    });

    const json = await requestJson(`${BASE_URL}/super-admin/global-database/candidates/${candidateId}`, {
      method: "PUT",
      body: formData,
    }, "Failed to update candidate");
      return json.data || json;
  },
  deleteCandidate: async (candidateId: string) => {
    return requestJson(`${BASE_URL}/super-admin/global-database/candidates/${candidateId}`, { method: "DELETE" }, "Failed to delete candidate");
  },
  getDashboard: async () => {
    return requestJson(`${BASE_URL}/super-admin/dashboard`, { method: "GET" }, "Failed to fetch dashboard data");
  },
  /** Provision a new company and its admin login (POST /super-admin/companies). */
  createCompany: async (data: { company_name: string; admin_name: string; admin_email: string; admin_password: string }) => {
    return requestJson(`${BASE_URL}/super-admin/companies`, jsonRequest("POST", data), "Failed to create admin");
  },
  getAdmins: async (page: number = 1, pageSize: number = 20, search?: string) => {
    const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
    return requestJson(`${BASE_URL}/super-admin/companies?page=${page}&page_size=${pageSize}${searchParam}`, { method: "GET" }, "Failed to fetch companies");
  },
  downloadCandidateResume: async (candidateId: string) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/global-database/candidates/${candidateId}/download-resume`, { method: "GET" });
    if (!response.ok) {
      const json = await response.json().catch(() => null);
      throw new Error(json?.message || "Failed to download resume");
    }
    return response.blob();
  },
  updateCompany: async (companyId: number, data: { name: string; is_active: boolean; is_blocked: boolean }) => {
    return requestJson(`${BASE_URL}/super-admin/companies/${companyId}`, jsonRequest("PUT", data), "Failed to update company");
  },
  assignCredits: async (companyId: number, data: { amount: number; notes: string }) => {
    return requestJson(`${BASE_URL}/super-admin/companies/${companyId}/credits`, jsonRequest("POST", data), "Failed to assign credits");
  },
  blockCompany: async (companyId: number) => {
    return requestJson(`${BASE_URL}/super-admin/companies/${companyId}/block`, { method: "PATCH" }, "Failed to block company");
  },
  unblockCompany: async (companyId: number) => {
    return requestJson(`${BASE_URL}/super-admin/companies/${companyId}/unblock`, { method: "PATCH" }, "Failed to unblock company");
  },
  getCompanyUsers: async (companyId: number, page: number = 1, pageSize: number = 20) => {
    return requestJson(`${BASE_URL}/super-admin/companies/${companyId}/users?page=${page}&page_size=${pageSize}`, { method: "GET" }, "Failed to fetch company users");
  },
  getCompanyResumes: async (companyId: number, page: number = 1, pageSize: number = 20) => {
    return requestJson(`${BASE_URL}/super-admin/companies/${companyId}/resumes?page=${page}&page_size=${pageSize}`, { method: "GET" }, "Failed to fetch company resumes");
  },
  downloadCompanyResume: async (companyId: number, resumeId: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies/${companyId}/resumes/${resumeId}/download`, { method: "GET" });
    if (!response.ok) {
      const json = await response.json().catch(() => null);
      throw new Error(json?.message || "Failed to download resume");
    }
    return await response.blob();
  },
  getCompanyDetails: async (companyId: number) => {
    return requestJson(`${BASE_URL}/super-admin/companies/${companyId}/details`, { method: "GET" }, "Failed to fetch company details");
  },
  getAnalytics: async () => {
    return requestJson(`${BASE_URL}/super-admin/analytics`, { method: "GET" }, "Failed to fetch analytics");
  },
  getSubscriptions: async () => {
    return requestJson(`${BASE_URL}/subscriptions/`, { method: "GET" }, "Failed to fetch subscriptions");
  },
  createSubscription: async (data: SubscriptionPayload) => {
    return requestJson(`${BASE_URL}/subscriptions/`, jsonRequest("POST", data), "Failed to create subscription");
  },
  updateSubscription: async (id: number, data: SubscriptionPayload) => {
    return requestJson(`${BASE_URL}/subscriptions/${id}`, jsonRequest("PUT", data), "Failed to update subscription");
  },
  deleteSubscription: async (id: number) => {
    return requestJson(`${BASE_URL}/subscriptions/${id}`, { method: "DELETE" }, "Failed to delete subscription");
  },
  // ---- Features (PIE / PIE Hire ...) and Admin assignment ----
  getFeatures: () => featureRequest<ProductFeature[]>("", { method: "GET" }, "Failed to fetch features"),
  createFeature: (payload: { name: string; code?: string; is_active: boolean }) =>
    featureRequest<ProductFeature>("", jsonRequest("POST", payload), "Failed to create feature"),
  updateFeature: (featureId: number, payload: { name?: string; is_active?: boolean }) =>
    featureRequest<ProductFeature>(`/${featureId}`, jsonRequest("PATCH", payload), "Failed to update feature"),
  getFeatureAdmins: () => featureRequest<AdminFeatureAssignment[]>("/admins", { method: "GET" }, "Failed to fetch admins"),
  getFeaturesByUser: (userId: number) =>
    featureRequest<AdminFeatureAssignment>(`/by-user/${userId}`, { method: "GET" }, "Failed to fetch admin features"),
  assignFeatures: (userId: number, featureIds: number[]) =>
    featureRequest<AdminFeatureAssignment>(`/assign/${userId}`, jsonRequest("PUT", { feature_ids: featureIds }), "Failed to assign features"),

  getAuditLogs: async (query: AuditLogQuery = {}): Promise<AuditLogPage> => {
    const params = new URLSearchParams();
    if (query.page) params.set("page", String(query.page));
    if (query.page_size) params.set("page_size", String(query.page_size));
    if (query.action) params.set("action", query.action);
    if (query.actor_email) params.set("actor_email", query.actor_email);
    if (query.company_id != null) params.set("company_id", String(query.company_id));
    if (query.success !== undefined) params.set("success", String(query.success));
    if (query.since) params.set("since", query.since);
    if (query.until) params.set("until", query.until);
    const q = params.toString();
    const json = await requestJson(`${BASE_URL}/super-admin/audit-logs${q ? `?${q}` : ""}`, { method: "GET" }, "Failed to fetch audit logs");
    const data = json?.data ?? json;
    return {
      items: data?.items ?? [],
      page: data?.page ?? query.page ?? 1,
      page_size: data?.page_size ?? query.page_size ?? 50,
      total: data?.total ?? 0,
    };
  },
};

async function featureRequest<T>(path: string, init: RequestInit, fallback: string): Promise<T> {
  const json = await requestJson(`${BASE_URL}/features${path}`, init, fallback);
  return (json?.data ?? json) as T;
}
