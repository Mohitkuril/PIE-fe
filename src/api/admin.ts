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
};
