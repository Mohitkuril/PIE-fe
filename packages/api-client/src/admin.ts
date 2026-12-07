import { BASE_URL } from "./auth";
import { jsonRequest, requestJson } from "./http";

export interface AnalyzeResumePayload {
  resume_id: number;
  job_description_id: number;
  optional_data?: Record<string, unknown>;
}

export const adminApi = {
  getTeamDashboard: async () => {
    return requestJson(`${BASE_URL}/company-users/team-dashboard`, { method: "GET" }, "Failed to fetch team dashboard");
  },
  getDashboard: async () => {
    return requestJson(`${BASE_URL}/company-users/dashboard`, { method: "GET" }, "Failed to fetch dashboard");
  },
  getJDs: async (page: number = 1, pageSize: number = 20, search?: string, status?: string, experience_level?: string) => {
    let url = `${BASE_URL}/jds?page=${page}&page_size=${pageSize}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (status) url += `&status=${encodeURIComponent(status)}`;
    if (experience_level) url += `&experience_level=${encodeURIComponent(experience_level)}`;
    
    return requestJson(url, { method: "GET" }, "Failed to fetch JDs");
  },
  getJD: async (id: number) => {
    return requestJson(`${BASE_URL}/jds/${id}`, { method: "GET" }, "Failed to fetch JD");
  },
  createJD: async (data: { title: string; department: string; experience_level: string; description: string; status: string; nice_to_have_skills?: string[]; skills?: string[] | string; type?: string; location?: string; responsibilities?: string; qualifications?: string; }) => {
    return requestJson(`${BASE_URL}/jds`, jsonRequest("POST", data), "Failed to create JD");
  },
  updateJD: async (id: number, data: { title: string; department: string; experience_level: string; description: string; status: string; must_have_skills?: string[]; budget?: string; }) => {
    return requestJson(`${BASE_URL}/jds/${id}`, jsonRequest("PUT", data), "Failed to update JD");
  },
  assignUserToJD: async (jobId: number, userId: number) => {
    return requestJson(`${BASE_URL}/jds/${jobId}/assignments`, jsonRequest("POST", { user_id: userId }), "Failed to assign user to JD");
  },
  revokeUserFromJD: async (jobId: number, userId: number) => {
    return requestJson(`${BASE_URL}/jds/${jobId}/assignments/${userId}`, { method: "DELETE" }, "Failed to revoke user assignment");
  },
  deleteJD: async (id: number) => {
    return requestJson(`${BASE_URL}/jds/${id}`, { method: "DELETE" }, "Failed to delete JD");
  },
  parseJD: async (formData: FormData) => {
    return requestJson(`${BASE_URL}/jds/parse`, {
      method: "POST",
      body: formData,
    }, "Failed to parse JD");
  },
  getCreditBalance: async () => {
    return requestJson(`${BASE_URL}/company-users/credits/balance`, { method: "GET" }, "Failed to fetch credit balance");
  },
  getCreditHistory: async (page: number = 1, pageSize: number = 20) => {
    return requestJson(`${BASE_URL}/company-users/credits/history?page=${page}&page_size=${pageSize}`, { method: "GET" }, "Failed to fetch credit history");
  },
  getCreditPurchases: async (page: number = 1, pageSize: number = 20) => {
    return requestJson(`${BASE_URL}/company-users/credits/purchases?page=${page}&page_size=${pageSize}`, { method: "GET" }, "Failed to fetch credit purchases");
  },
  uploadResume: async (job_description_id: number, file: File) => {
    const formData = new FormData();
    formData.append("job_description_id", String(job_description_id));
    formData.append("file", file);

    return requestJson(`${BASE_URL}/resumes`, {
      method: "POST",
      body: formData,
    }, "Failed to upload resume");
  },
  createOptionalAnalysis: async (data: Record<string, unknown>) => {
    return requestJson(`${BASE_URL}/optional-analysis/`, jsonRequest("POST", data), "Failed to save optional analysis");
  },
  analyzeResume: async (data: AnalyzeResumePayload) => {
    try {
      return await requestJson(`${BASE_URL}/analysis/analyze`, jsonRequest("POST", data), "Failed to start analysis");
    } catch (error) {
      if ((error as Error).message.toLowerCase().includes("insufficient credits")) {
        throw new Error("Insufficient credits. Kindly purchase credits to continue.");
      }
      throw error;
    }
  },
  inviteUser: async (data: { email: string; role: string }) => {
    return requestJson(`${BASE_URL}/company-users/users/invite`, jsonRequest("POST", data), "Failed to invite user");
  },
  getUsers: async (page: number = 1, pageSize: number = 20) => {
    return requestJson(`${BASE_URL}/company-users/users?page=${page}&page_size=${pageSize}`, { method: "GET" }, "Failed to fetch users");
  },
  updateUser: async (id: number | string, data: Record<string, unknown>) => {
    return requestJson(`${BASE_URL}/company-users/users/${id}`, jsonRequest("PUT", data), "Failed to update user");
  },
  activateUser: async (id: number) => {
    return requestJson(`${BASE_URL}/company-users/users/${id}/activate`, { method: "PATCH" }, "Failed to activate user");
  },
  deactivateUser: async (id: number) => {
    return requestJson(`${BASE_URL}/company-users/users/${id}/deactivate`, { method: "PATCH" }, "Failed to deactivate user");
  },
  createUser: async (data: {
    name: string;
    email: string;
    role: string;
    allocated_credits: number;
    phone_number?: string;
    password?: string;
  }) => {
    return requestJson(`${BASE_URL}/company-users/users`, jsonRequest("POST", data), "Failed to create user");
  },
  deleteUser: async (id: number) => {
    return requestJson(`${BASE_URL}/company-users/users/${id}`, { method: "DELETE" }, "Failed to delete user");
  },
  getAnalyses: async (page: number = 1, pageSize: number = 20, search?: string, extraParams?: { analysis_id?: number, job_description_id?: number, company_id?: number }) => {
    let url = `${BASE_URL}/company-users/analyses?page=${page}&page_size=${pageSize}`;
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }
    if (extraParams?.analysis_id) url += `&analysis_id=${extraParams.analysis_id}`;
    if (extraParams?.job_description_id) url += `&job_description_id=${extraParams.job_description_id}`;
    if (extraParams?.company_id) url += `&company_id=${extraParams.company_id}`;
    return requestJson(url, { method: "GET" }, "Failed to fetch analyses");
  },
  getComparison: async (data: { job_description_id: number; analysis_request_ids: number[] }) => {
    return requestJson(`${BASE_URL}/comparison`, jsonRequest("POST", data), "Failed to fetch comparison");
  },
  requestRoleUpgrade: async (data: { requested_role: string; reason: string }) => {
    return requestJson(`${BASE_URL}/company-users/users/request-role-upgrade`, jsonRequest("POST", data), "Failed to request role upgrade");
  },
  /** Shared Core: open this JD in PIE Hire ATS (creates or returns the linked role). Needs the HIRE feature. */
  enableHiring: async (id: number) => {
    return requestJson<{
      success: boolean;
      message: string;
      data: { job_description_id: number; hire_role_id: string; hiring_enabled: boolean; created: boolean };
    }>(`${BASE_URL}/jds/${id}/enable-hiring`, { method: "POST" }, "Failed to enable hiring");
  },
};
