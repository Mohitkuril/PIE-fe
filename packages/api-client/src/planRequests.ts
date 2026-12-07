// Plan requests: an Admin asks the Super Admin for a subscription plan; the Super Admin approves by assigning it.
import { BASE_URL } from "./auth";
import { jsonRequest, requestJson } from "./http";
import type { ProductScope } from "./credits";

export type PlanRequest = {
  company_id: number;
  plan_id: number | null;
  plan_name: string | null;
  product_scope: ProductScope | null;
  requested_by: string | null;
  requested_at: string | null;
};

/** A pending request as the Super Admin sees it, with the company it came from. */
export type PendingPlanRequest = PlanRequest & { company_name: string | null; company_email: string | null };

export const planRequestsApi = {
  /** Admin: ask for a plan. `already_requested` is true when the same plan was already waiting for approval. */
  request: (planId: number) =>
    requestJson<{ success: boolean; message: string; data: { request: PlanRequest; already_requested: boolean; notified: number } }>(
      `${BASE_URL}/subscriptions/request`,
      jsonRequest("POST", { plan_id: planId }),
      "Failed to send the plan request",
    ),
  /** Admin: the company's latest pending request, or null. */
  getMine: () =>
    requestJson<{ success: boolean; data: PlanRequest | null }>(`${BASE_URL}/subscriptions/request`, { method: "GET" }, "Failed to load your plan request"),
  /** Super Admin: every pending request. */
  listPending: () =>
    requestJson<{ success: boolean; data: { items: PendingPlanRequest[]; total: number } }>(
      `${BASE_URL}/subscriptions/requests`,
      { method: "GET" },
      "Failed to load plan requests",
    ),
};
