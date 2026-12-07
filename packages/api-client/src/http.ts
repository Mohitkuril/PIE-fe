// One way to call the PIE API: send the request with the session, parse JSON, and turn any failure
// into an Error whose message is the server's own reason when it gave one.
import { fetchWithAuth } from "./auth";

type ErrorBody = { message?: unknown; detail?: unknown } | null;

export function apiErrorMessage(body: ErrorBody, fallback: string): string {
  const detail = body?.detail;
  if (typeof detail === "string" && detail) return detail;
  if (Array.isArray(detail) && typeof detail[0]?.msg === "string") return detail[0].msg; // FastAPI validation error
  if (detail && typeof detail === "object" && typeof (detail as { message?: unknown }).message === "string") {
    return (detail as { message: string }).message;
  }
  if (typeof body?.message === "string" && body.message) return body.message;
  return fallback;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- callers read untyped API envelopes
export async function requestJson<T = any>(url: string, init: RequestInit, fallback: string): Promise<T> {
  const response = await fetchWithAuth(url, init);
  const body = await response.json().catch(() => null);
  if (!response.ok || (body && body.success === false)) {
    throw new Error(apiErrorMessage(body, `${fallback} (${response.status})`));
  }
  return body as T;
}

export const jsonRequest = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
