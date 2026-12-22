/* eslint-disable @typescript-eslint/no-explicit-any -- adapter is intentionally wide for ported Hire screens */
/**
 * pie-backend Hire HTTP client.
 *
 * Staff calls use the shared PIE JWT (`Authorization: Bearer pie_access_token`) via fetchWithAuth.
 * Candidate assessment calls send `credentials: 'include'` and `X-Attempt-Key` when stored.
 * Client-portal calls send `X-Hire-Client-Token` (or the payload `token` field).
 */
import { fetchWithAuth } from "../auth";
import { hireApiBaseUrl } from "./env";
import { extractHireErrorCode, extractHireErrorDetail, HireApiError } from "./errors";

export type HireAuthMode = "staff" | "public" | "attempt" | "client";

const ATTEMPT_FNS = new Set<string>([
  "fnResumeAttempt",
  "fnCheckCandidateAccess",
  "fnFinalizeAttempt",
  "fnTerminateAttempt",
  "fnSubmitTurn",
  "fnIngestObservations",
  "fnLogVoiceEvent",
]);

const CLIENT_FNS = new Set<string>(["fnClientSubmit", "fnClientWorkspace"]);

const PUBLIC_FNS = new Set<string>([
  "fnGetInterviewByLink",
  "fnStartAttempt",
  "fnGetCandidateBrief",
  "fnPublicRole",
  "fnApplyToRole",
  "fnBhCandidate",
  "fnBhConsent",
  "fnBhCandidateResponse",
  "fnClientLogin",
  "fnSpeakQuestion",
  "fnTranscribeAnswer",
]);

const ATTEMPT_KEY_PREFIX = "pie_hire_attempt_key:";
const ATTEMPT_KEY_LATEST = "pie_hire_attempt_key";
export const HIRE_CLIENT_TOKEN_KEY = "pie_client_session";

export function hireAuthMode(fnName: string): HireAuthMode {
  if (ATTEMPT_FNS.has(fnName)) return "attempt";
  if (CLIENT_FNS.has(fnName)) return "client";
  if (PUBLIC_FNS.has(fnName)) return "public";
  return "staff";
}

export function rememberHireAttemptKey(attemptId?: string | null, attemptKey?: string | null): void {
  if (typeof window === "undefined" || !attemptKey) return;
  sessionStorage.setItem(ATTEMPT_KEY_LATEST, attemptKey);
  if (attemptId) sessionStorage.setItem(ATTEMPT_KEY_PREFIX + attemptId, attemptKey);
}

export function readHireAttemptKey(attemptId?: string | null): string {
  if (typeof window === "undefined") return "";
  if (attemptId) {
    const specific = sessionStorage.getItem(ATTEMPT_KEY_PREFIX + attemptId);
    if (specific) return specific;
  }
  return sessionStorage.getItem(ATTEMPT_KEY_LATEST) || "";
}

export function rememberHireClientToken(token?: string | null): void {
  if (typeof window === "undefined" || !token) return;
  sessionStorage.setItem(HIRE_CLIENT_TOKEN_KEY, token);
}

export function readHireClientToken(payloadToken?: string | null): string {
  if (payloadToken) return payloadToken;
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(HIRE_CLIENT_TOKEN_KEY) || "";
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function payloadAttemptId(data: unknown): string | undefined {
  const rec = asRecord(data);
  const id = rec?.attemptId ?? rec?.attempt_id;
  return typeof id === "string" && id ? id : undefined;
}

function payloadClientToken(data: unknown): string | undefined {
  const rec = asRecord(data);
  const token = rec?.token;
  return typeof token === "string" && token ? token : undefined;
}

export function hireUrl(path: string): string {
  const base = hireApiBaseUrl();
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}

export async function parseHireError(response: Response): Promise<HireApiError> {
  const body = await response.json().catch(() => null);
  const detail = extractHireErrorDetail(body) || response.statusText || `Hire request failed (${response.status})`;
  const code = extractHireErrorCode(body) ?? (response.status === 503 ? "ai_unavailable" : undefined);
  return new HireApiError(detail, response.status, code);
}

async function parseJsonBody(response: Response): Promise<any> {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function applyHireHeaders(headers: Headers, opts: { mode: HireAuthMode; data?: unknown; attemptId?: string | null; apiKey?: string | null }): void {
  const attemptId = opts.attemptId ?? payloadAttemptId(opts.data);
  const attemptKey = readHireAttemptKey(attemptId);
  if (attemptKey) {
    headers.set("X-Attempt-Key", attemptKey);
  }
  const clientToken = readHireClientToken(payloadClientToken(opts.data));
  if (clientToken && (opts.mode === "client" || opts.mode === "public")) {
    headers.set("X-Hire-Client-Token", clientToken);
  }
  if (opts.apiKey) {
    headers.set("Authorization", `Bearer ${opts.apiKey}`);
  }
}

export type HireRequestOptions = {
  signal?: AbortSignal | undefined;
  method?: string;
  data?: unknown;
  body?: BodyInit | null;
  headers?: HeadersInit;
  mode?: HireAuthMode;
  attemptId?: string | null;
  apiKey?: string | null;
  /** When true (default for JSON RPC), set Content-Type: application/json. */
  json?: boolean;
};

/**
 * Low-level Hire fetch. Staff mode uses fetchWithAuth (token refresh). Other modes
 * never redirect to /login on 401, so candidate and client flows stay intact.
 */
export async function hireFetch(path: string, options: HireRequestOptions = {}): Promise<Response> {
  const mode = options.mode ?? "staff";
  const headers = new Headers(options.headers || {});
  const isJson = options.json ?? (!options.body || typeof options.body === "string");
  if (isJson && options.body !== null && !headers.has("Content-Type") && options.method !== "GET" && options.method !== "HEAD") {
    headers.set("Content-Type", "application/json");
  }
  applyHireHeaders(headers, { mode, data: options.data, attemptId: options.attemptId, apiKey: options.apiKey });

  const init: RequestInit = {
    method: options.method ?? "GET",
    headers,
    credentials: "include",
    body: options.body,
    signal: options.signal ?? null,
  };

  const url = path.startsWith("http://") || path.startsWith("https://") ? path : hireUrl(path);
  if (mode === "staff") {
    return fetchWithAuth(url, init);
  }
  return fetch(url, init);
}

/** POST /api/v1/hire/rpc/{fnName} with the unwrapped `{ data }` payload the screens already send. */
export async function hireRpc<T = any>(fnName: string, data?: unknown, signal?: AbortSignal): Promise<T> {
  const mode = hireAuthMode(fnName);
  const payload = data === undefined ? {} : data;
  const response = await hireFetch(`/hire/rpc/${fnName}`, {
    method: "POST",
    data: payload,
    signal,
    body: JSON.stringify(payload),
    mode,
    json: true,
  });
  if (!response.ok) {
    throw await parseHireError(response);
  }
  const result = await parseJsonBody(response);
  if (fnName === "fnStartAttempt") {
    const rec = asRecord(result);
    if (rec) {
      rememberHireAttemptKey(
        typeof rec.attemptId === "string" ? rec.attemptId : typeof rec.attempt_id === "string" ? rec.attempt_id : undefined,
        typeof rec.attemptKey === "string" ? rec.attemptKey : typeof rec.attempt_key === "string" ? rec.attempt_key : undefined,
      );
    }
  }
  if (fnName === "fnClientLogin") {
    const rec = asRecord(result);
    if (rec && typeof rec.token === "string") rememberHireClientToken(rec.token);
  }
  return result as T;
}

export async function hireJson<T = any>(path: string, options: HireRequestOptions = {}): Promise<T> {
  const response = await hireFetch(path, options);
  if (!response.ok) {
    throw await parseHireError(response);
  }
  return parseJsonBody(response) as Promise<T>;
}
