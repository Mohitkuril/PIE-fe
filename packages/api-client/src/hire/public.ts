/**
 * pie-backend Hire public routes (transcription, retention cron, enhancements integration API).
 * These are not fn* operations; they are called directly from assessment / BH / docs surfaces.
 */
import { hireFetch, hireJson, hireUrl, parseHireError, type HireAuthMode } from "./client";

export function hirePublicUrl(path: string): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return hireUrl(`/hire/public${suffix}`);
}

/** Multipart spoken-answer transcription. Returns the SSE Response `readTranscript` expects. */
export async function postHireAssessmentTranscribe(attemptId: string, file: Blob, extra?: { headers?: HeadersInit }): Promise<Response> {
  const form = new FormData();
  form.append("file", file);
  const response = await hireFetch(hirePublicUrl(`/assessment-transcribe?attemptId=${encodeURIComponent(attemptId)}`), {
    method: "POST",
    body: form,
    headers: extra?.headers,
    mode: "attempt",
    attemptId,
    json: false,
    data: { attemptId },
  });
  if (!response.ok) {
    throw await parseHireError(response);
  }
  return response;
}

/** Phase-D enhancement transcription. Headers: x-application + x-candidate-capability, or x-attempt. */
export async function postHireEnhancementTranscribe(
  file: Blob,
  opts?: { application?: string; capability?: string; attempt?: string; headers?: HeadersInit },
): Promise<Response> {
  const form = new FormData();
  form.append("file", file);
  const headers = new Headers(opts?.headers || {});
  if (opts?.application) headers.set("x-application", opts.application);
  if (opts?.capability) headers.set("x-candidate-capability", opts.capability);
  if (opts?.attempt) headers.set("x-attempt", opts.attempt);
  const response = await hireFetch(hirePublicUrl("/enhancement-transcribe"), {
    method: "POST",
    body: form,
    headers,
    mode: "public",
    json: false,
  });
  if (!response.ok) {
    throw await parseHireError(response);
  }
  return response;
}

/** Cron / super-admin cleanup of expired assessment observations. */
export async function postHireAssessmentRetention(opts?: { cronSecret?: string }): Promise<{ deleted: number }> {
  const headers = new Headers();
  if (opts?.cronSecret) headers.set("X-Hire-Cron-Secret", opts.cronSecret);
  const mode: HireAuthMode = opts?.cronSecret ? "public" : "staff";
  return hireJson("/hire/public/assessment-retention", { method: "POST", headers, mode, json: true, body: JSON.stringify({}) });
}

export async function getHirePublicEnhancements(
  query: { page?: number; size?: number; view?: "applications" | "intelligence" },
  apiKey: string,
): Promise<unknown> {
  const params = new URLSearchParams();
  if (query.page != null) params.set("page", String(query.page));
  if (query.size != null) params.set("size", String(query.size));
  if (query.view) params.set("view", query.view);
  const qs = params.toString();
  return hireJson(`/hire/public/enhancements${qs ? `?${qs}` : ""}`, {
    method: "GET",
    mode: "public",
    apiKey,
    json: false,
  });
}

export async function postHirePublicEnhancements(
  body: Record<string, unknown>,
  apiKey: string,
): Promise<unknown> {
  return hireJson("/hire/public/enhancements", {
    method: "POST",
    mode: "public",
    apiKey,
    json: true,
    body: JSON.stringify(body),
    data: body,
  });
}
