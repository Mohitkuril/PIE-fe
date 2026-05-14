import { BASE_URL, fetchWithAuth } from "./auth";

export const adminApi = {
  getJDs: async (page: number = 1, pageSize: number = 20) => {
    const response = await fetchWithAuth(`${BASE_URL}/jds?page=${page}&page_size=${pageSize}`, {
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
  createJD: async (data: { title: string; department: string; experience_level: string; description: string; status: string }) => {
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
  updateJD: async (id: number, data: { title: string; department: string; experience_level: string; description: string; status: string }) => {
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
  updateUser: async (id: number, data: { name: string; email: string; role: string; allocated_credits: number }) => {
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
      method: "POST",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to activate user (${response.status})`);
    }
    return json;
  },
  deactivateUser: async (id: number) => {
    const response = await fetchWithAuth(`${BASE_URL}/company-users/users/${id}/deactivate`, {
      method: "POST",
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || (json && json.success === false)) {
      throw new Error(json?.message || json?.detail || `Failed to deactivate user (${response.status})`);
    }
    return json;
  },
};
