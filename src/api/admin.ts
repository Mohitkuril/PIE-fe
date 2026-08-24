import { BASE_URL, fetchWithAuth } from "./auth";

export const adminApi = {
  getTeamDashboard: async () => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/team-dashboard`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch team dashboard (${response.status})`);
    }
    return json;
  },
  getDashboard: async () => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/dashboard`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch dashboard (${response.status})`);
    }
    return json;
  },
  getJDs: async (page: number = 1, pageSize: number = 20, search?: string, status?: string, experience_level?: string) => {
    let url = `${BASE_URL}/jds?page=${page}&page_size=${pageSize}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (status) url += `&status=${encodeURIComponent(status)}`;
    if (experience_level) url += `&experience_level=${encodeURIComponent(experience_level)}`;
    
    const response = await fetchWithAuth(url, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch JDs (${response.status})`);
    }
    return json;
  },
  getJD: async (id: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/jds/${id}`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch JD (${response.status})`);
    }
    return json;
  },
  createJD: async (data: { title: string; department: string; experience_level: string; description: string; status: string; nice_to_have_skills?: string[]; skills?: string[] | string; type?: string; location?: string; responsibilities?: string; qualifications?: string; }) => {
    const response = await fetchWithAuth(`${BASE_URL}/jds`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to create JD (${response.status})`);
    }
    return json;
  },
  updateJD: async (id: number, data: { title: string; department: string; experience_level: string; description: string; status: string; must_have_skills?: string[]; budget?: string; }) => {
    const response = await fetchWithAuth(`${BASE_URL}/jds/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to update JD (${response.status})`);
    }
    return json;
  },
  assignUserToJD: async (jobId: number, userId: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/jds/${jobId}/assignments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId }),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to assign user to JD (${response.status})`);
    }
    return json;
  },
  revokeUserFromJD: async (jobId: number, userId: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/jds/${jobId}/assignments/${userId}`, {
      method: "DELETE",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to revoke user assignment (${response.status})`);
    }
    return json;
  },
  deleteJD: async (id: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/jds/${id}`, {
      method: "DELETE",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to delete JD (${response.status})`);
    }
    return json;
  },
  parseJD: async (formData: FormData) => {
    const response = await fetchWithAuth(`${BASE_URL}/jds/parse`, {
      method: "POST",
      body: formData,
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to parse JD (${response.status})`);
    }
    return json;
  },
  getCreditBalance: async () => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/credits/balance`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch credit balance (${response.status})`);
    }
    return json;
  },
  getCreditHistory: async (page: number = 1, pageSize: number = 20) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/credits/history?page=${page}&page_size=${pageSize}`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch credit history (${response.status})`);
    }
    return json;
  },
  getCreditPurchases: async (page: number = 1, pageSize: number = 20) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/credits/purchases?page=${page}&page_size=${pageSize}`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch credit purchases (${response.status})`);
    }
    return json;
  },
  uploadResume: async (job_description_id: number, file: File) => {
    const formData = new FormData();
    formData.append("job_description_id", String(job_description_id));
    formData.append("file", file);

    const response = await fetchWithAuth(`${BASE_URL}/resumes`, {
      method: "POST",
      body: formData,
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to upload resume (${response.status})`);
    }
    return json;
  },
  createOptionalAnalysis: async (data: any) => {
    const response = await fetchWithAuth(`${BASE_URL}/optional-analysis/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to save optional analysis (${response.status})`);
    }
    return json;
  },
  analyzeResume: async (data: any) => {
    const response = await fetchWithAuth(`${BASE_URL}/analysis/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      const errMsg = json?.detail || json?.message || `Failed to start analysis (${response.status})`;
      if (errMsg.toLowerCase().includes("insufficient credits")) {
        throw new Error("Insufficient credits. Kindly purchase credits to continue.");
      }
      throw new Error(errMsg);
    }
    return json;
  },
  inviteUser: async (data: { email: string; role: string }) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/users/invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to invite user (${response.status})`);
    }
    return json;
  },
  getUsers: async (page: number = 1, pageSize: number = 20) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/users?page=${page}&page_size=${pageSize}`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch users (${response.status})`);
    }
    return json;
  },
  updateUser: async (id: number, data: any) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to update user (${response.status})`);
    }
    return json;
  },
  activateUser: async (id: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/users/${id}/activate`, {
      method: "PATCH",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to activate user (${response.status})`);
    }
    return json;
  },
  deactivateUser: async (id: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/users/${id}/deactivate`, {
      method: "PATCH",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to deactivate user (${response.status})`);
    }
    return json;
  },
  createUser: async (data: {
    name: string;
    email: string;
    role: string;
    allocated_credits: number;
    phone_number?: string;
    password?: string;
  }) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to create user (${response.status})`);
    }
    return json;
  },
  deleteUser: async (id: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/users/${id}`, {
      method: "DELETE",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to delete user (${response.status})`);
    }
    return json;
  },
  getAnalyses: async (page: number = 1, pageSize: number = 20, search?: string, extraParams?: { analysis_id?: number, job_description_id?: number, company_id?: number }) => {
    let url = `${BASE_URL}/company-users/analyses?page=${page}&page_size=${pageSize}`;
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }
    if (extraParams?.analysis_id) url += `&analysis_id=${extraParams.analysis_id}`;
    if (extraParams?.job_description_id) url += `&job_description_id=${extraParams.job_description_id}`;
    if (extraParams?.company_id) url += `&company_id=${extraParams.company_id}`;
    const response = await fetchWithAuth(url, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch analyses (${response.status})`);
    }
    return json;
  },
  getComparison: async (data: { job_description_id: number; analysis_request_ids: number[] }) => {
    const response = await fetchWithAuth(`${BASE_URL}/comparison`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch comparison (${response.status})`);
    }
    return json;
  },
  requestRoleUpgrade: async (data: { requested_role: string; reason: string }) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/users/request-role-upgrade`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to request role upgrade (${response.status})`);
    }
    return json;
  },
};
