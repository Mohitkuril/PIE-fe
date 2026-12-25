// Website contact enquiries: the public website form sends them; the Super Admin lists them and marks them handled.
import { BASE_URL } from "./auth";
import { jsonRequest, requestJson } from "./http";

export type ContactEnquiry = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message?: string;
};

export type WebsiteEnquiry = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
  status: "new" | "handled";
  created_at: string | null;
  handled_at: string | null;
};

export const contactApi = {
  /** Public: send the website contact form. No sign-in needed. */
  sendEnquiry: async (data: ContactEnquiry) => {
    const response = await fetch(`${BASE_URL}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || (body && body.success === false)) {
      const detail = body?.detail;
      const message = typeof detail === "string" ? detail
        : Array.isArray(detail) && typeof detail[0]?.msg === "string" ? detail[0].msg
        : typeof body?.message === "string" ? body.message
        : response.status === 429 ? "Too many enquiries. Please try again later." : "Could not send your enquiry. Please try again.";
      throw new Error(message);
    }
    return body as { success: boolean; message: string; data: { id: number } };
  },
  /** Super Admin: website enquiries, newest first. */
  listEnquiries: (page = 1, pageSize = 20) =>
    requestJson<{ success: boolean; data: { items: WebsiteEnquiry[]; page: number; page_size: number; total: number } }>(
      `${BASE_URL}/super-admin/website-enquiries?page=${page}&page_size=${pageSize}`,
      { method: "GET" },
      "Failed to load website enquiries",
    ),
  /** Super Admin: mark one enquiry as handled. */
  markHandled: (id: number) =>
    requestJson<{ success: boolean; message: string; data: WebsiteEnquiry }>(
      `${BASE_URL}/super-admin/website-enquiries/${id}/handled`,
      { method: "PATCH" },
      "Failed to mark the enquiry as handled",
    ),
};
