import { BASE_URL, fetchWithAuth } from "./auth";

export const superAdminApi = {
  parseCV: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/global-database/parse-cv`, {
      method: "POST",
      body: formData,
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || "Failed to parse CV");
    }
    return json;
  },
  saveCandidate: async (file: File | null, payload: any) => {
    const formData = new FormData();

    if (file) {
      formData.append("file", file);
      
      // The /candidates/upload endpoint expects individual fields
      Object.keys(payload).forEach(key => {
        if (payload[key] !== undefined && payload[key] !== null && payload[key] !== "") {
          formData.append(key, payload[key]);
        }
      });

      const response = await fetchWithAuth(`${BASE_URL}/super-admin/global-database/candidates/upload`, {
        method: "POST",
        body: formData,
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "Failed to save candidate with file");
      }
      return json.data || json;
    } else {
      const response = await fetchWithAuth(`${BASE_URL}/super-admin/global-database/candidates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "Failed to save candidate");
      }
      return json.data || json;
    }
  },
  getCandidates: async (page: number = 1, pageSize: number = 20, search?: string, skills?: string, ctc?: string) => {
    let url = `${BASE_URL}/super-admin/global-database/candidates?page=${page}&page_size=${pageSize}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (skills) url += `&skills=${encodeURIComponent(skills)}`;
    if (ctc) url += `&ctc=${encodeURIComponent(ctc)}`;
    
    const response = await fetchWithAuth(url, { method: "GET" });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || "Failed to fetch candidates");
    }
    return json.data || json;
  },
  updateCandidate: async (candidateId: string, payload: any, file?: File | null) => {
    const formData = new FormData();
    if (file) {
      formData.append("file", file);
    }

    Object.keys(payload).forEach(key => {
      if (payload[key] !== undefined && payload[key] !== null) {
        formData.append(key, payload[key]);
      }
    });

    const response = await fetchWithAuth(`${BASE_URL}/super-admin/global-database/candidates/${candidateId}`, {
      method: "PUT",
      body: formData,
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || "Failed to update candidate");
    }
    return json.data || json;
  },
  deleteCandidate: async (candidateId: string) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/global-database/candidates/${candidateId}`, {
      method: "DELETE",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || "Failed to delete candidate");
    }
    return json;
  },
  getDashboard: async () => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/dashboard`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch dashboard data (${response.status})`);
    }
    return json;
  },
  getAdmins: async (page: number = 1, pageSize: number = 20, search?: string) => {
    const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies?page=${page}&page_size=${pageSize}${searchParam}`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch companies (${response.status})`);
    }
    return json;
  },
  downloadCandidateResume: async (candidateId: string) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/global-database/candidates/${candidateId}/download-resume`, {
      method: "GET",
    });
    if (!response.ok) {
      const json = await response.json().catch(() => null);
      throw new Error(json?.message || "Failed to download resume");
    }
    return response.blob();
  },
  updateCompany: async (companyId: number, data: { name: string; is_active: boolean; is_blocked: boolean }) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies/${companyId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to update company (${response.status})`);
    }
    return json;
  },
  assignCredits: async (companyId: number, data: { amount: number; notes: string }) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies/${companyId}/credits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to assign credits (${response.status})`);
    }
    return json;
  },
  blockCompany: async (companyId: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies/${companyId}/block`, {
      method: "PATCH",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to block company (${response.status})`);
    }
    return json;
  },
  unblockCompany: async (companyId: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies/${companyId}/unblock`, {
      method: "PATCH",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to unblock company (${response.status})`);
    }
    return json;
  },
  getCompanyUsers: async (companyId: number, page: number = 1, pageSize: number = 20) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies/${companyId}/users?page=${page}&page_size=${pageSize}`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || "Failed to fetch company users");
    }
    return json;
  },
  getCompanyResumes: async (companyId: number, page: number = 1, pageSize: number = 20) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies/${companyId}/resumes?page=${page}&page_size=${pageSize}`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || "Failed to fetch company resumes");
    }
    return json;
  },
  downloadCompanyResume: async (companyId: number, resumeId: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies/${companyId}/resumes/${resumeId}/download`, {
      method: "GET",
    });
    if (!response.ok) {
      const json = await response.json().catch(() => null);
      throw new Error(json?.message || "Failed to download resume");
    }
    return await response.blob();
  },
  getCompanyDetails: async (companyId: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/companies/${companyId}/details`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch company details (${response.status})`);
    }
    return json;
  },
  getAnalytics: async () => {
    const response = await fetchWithAuth(`${BASE_URL}/super-admin/analytics`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch analytics (${response.status})`);
    }
    return json;
  },
  getSubscriptions: async () => {
    const response = await fetchWithAuth(`${BASE_URL}/subscriptions/`, {
      method: "GET",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to fetch subscriptions (${response.status})`);
    }
    return json;
  },
  createSubscription: async (data: { name: string; price: number; description: string; features: string[]; is_popular: boolean }) => {
    const response = await fetchWithAuth(`${BASE_URL}/subscriptions/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to create subscription (${response.status})`);
    }
    return json;
  },
  updateSubscription: async (id: number, data: { name: string; price: number; description: string; features: string[]; is_popular: boolean }) => {
    const response = await fetchWithAuth(`${BASE_URL}/subscriptions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to update subscription (${response.status})`);
    }
    return json;
  },
  deleteSubscription: async (id: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/subscriptions/${id}`, {
      method: "DELETE",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || `Failed to delete subscription (${response.status})`);
    }
    return json;
  },
};
