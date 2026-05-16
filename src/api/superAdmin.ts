import { BASE_URL, fetchWithAuth } from "./auth";

export const superAdminApi = {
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
      throw new Error(json?.message || `Failed to fetch company users (${response.status})`);
    }
    return json;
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
