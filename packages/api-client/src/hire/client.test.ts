import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  HireApiError,
  fnClientWorkspace,
  fnListJobs,
  fnScreenCv,
  fnStartAttempt,
  fnSubmitTurn,
  hireUrl,
  postHireAssessmentTranscribe,
  rememberHireAttemptKey,
  rememberHireClientToken,
} from "./index";
import * as hire from "./index";


/** Assert a Hire path under whatever API prefix this workspace uses. Do not print the prefix. */
function expectHirePath(url: string, path: string) {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  expect(url.endsWith(suffix), `url should end with ${suffix}`).toBe(true);
}

function jsonResponse(body: unknown, status = 200, extra?: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...(extra as Record<string, string>) },
  });
}

describe("pie-backend Hire adapter", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("pie_access_token", "staff-token");
  });

  it("POSTs staff RPC calls to /hire/rpc/{fnName} with Bearer token and credentials", async () => {
    fetchMock.mockResolvedValue(jsonResponse([{ id: "job-1" }]));
    const result = await fnListJobs({ data: { q: "eng" } });
    expect(result).toEqual([{ id: "job-1" }]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expectHirePath(url, "/api/v1/hire/rpc/fnListJobs");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("include");
    const headers = new Headers(init.headers);
    expect(headers.get("Authorization")).toBe("Bearer staff-token");
    expect(headers.get("Content-Type")).toContain("application/json");
    expect(JSON.parse(String(init.body))).toEqual({ q: "eng" });
  });

  it("forwards X-Attempt-Key and credentials on candidate assessment RPCs", async () => {
    rememberHireAttemptKey("att-1", "attempt-secret");
    fetchMock.mockResolvedValue(jsonResponse({ ok: true, turn: { id: "t2" } }));
    await fnSubmitTurn({ data: { attemptId: "att-1", turnId: "t1", answer: "hello" } });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expectHirePath(url, "/api/v1/hire/rpc/fnSubmitTurn");
    expect(init.credentials).toBe("include");
    const headers = new Headers(init.headers);
    expect(headers.get("X-Attempt-Key")).toBe("attempt-secret");
    expect(headers.get("Authorization")).toBeNull();
    expect(JSON.parse(String(init.body))).toEqual({ attemptId: "att-1", turnId: "t1", answer: "hello" });
  });

  it("stores attemptKey from fnStartAttempt and sends it later", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ attemptId: "att-9", attemptKey: "key-9", total: 8, turn: {} }));
    await fnStartAttempt({ data: { linkToken: "tok", name: "A" } });
    fetchMock.mockResolvedValueOnce(jsonResponse({ ok: true }));
    await fnSubmitTurn({ data: { attemptId: "att-9", turnId: "t1", answer: "x" } });
    const headers = new Headers((fetchMock.mock.calls[1] as [string, RequestInit])[1].headers);
    expect(headers.get("X-Attempt-Key")).toBe("key-9");
  });

  it("sends X-Hire-Client-Token for client portal calls", async () => {
    rememberHireClientToken("client-tok");
    fetchMock.mockResolvedValue(jsonResponse({ applications: [], roles: [], submissions: [] }));
    await fnClientWorkspace({ data: { token: "client-tok" } });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expectHirePath(url, "/api/v1/hire/rpc/fnClientWorkspace");
    const headers = new Headers(init.headers);
    expect(headers.get("X-Hire-Client-Token")).toBe("client-tok");
    expect(headers.get("Authorization")).toBeNull();
  });

  it("throws HireApiError with code ai_unavailable on 503", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: "Gemini is unreachable", code: "ai_unavailable" }, 503));
    const err = await fnScreenCv({ data: { must_have: ["Python"], cv_text: "x".repeat(40) } }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(HireApiError);
    const apiErr = err as HireApiError;
    expect(apiErr.status).toBe(503);
    expect(apiErr.code).toBe("ai_unavailable");
    expect(apiErr.aiUnavailable).toBe(true);
    expect(apiErr.message).toMatch(/Gemini is unreachable/);
    const [url] = fetchMock.mock.calls[0] as [string];
    expectHirePath(url, "/api/v1/hire/rpc/fnScreenCv");
  });

  it("surfaces business-rule detail on 400", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: "Rejection needs a reason" }, 400));
    await expect(fnListJobs({ data: {} })).rejects.toMatchObject({ name: "HireApiError", status: 400, message: "Rejection needs a reason" });
  });

  it("posts assessment transcription to /hire/public/assessment-transcribe with attempt key and no JSON content type", async () => {
    rememberHireAttemptKey("att-1", "attempt-secret");
    fetchMock.mockResolvedValue(new Response("data: {\"type\":\"transcript.text.done\",\"text\":\"hi\"}\n\n", { status: 200, headers: { "Content-Type": "text/event-stream" } }));
    const file = new File([new Uint8Array(3000)], "answer.wav", { type: "audio/wav" });
    const res = await postHireAssessmentTranscribe("att-1", file);
    expect(res.ok).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expectHirePath(url, "/api/v1/hire/public/assessment-transcribe?attemptId=att-1");
    expect(init.credentials).toBe("include");
    expect(init.body).toBeInstanceOf(FormData);
    const headers = new Headers(init.headers);
    expect(headers.get("X-Attempt-Key")).toBe("attempt-secret");
    expect(headers.get("Content-Type")).toBeNull();
  });

  it("builds hire URLs under the pie-backend /api/v1 prefix", () => {
    expectHirePath(hireUrl("/hire/rpc/fnListJobs"), "/api/v1/hire/rpc/fnListJobs");
  });

  it("does not export Supabase or pending-backend stubs", () => {
    expect(hire).not.toHaveProperty("getHireSupabase");
    expect(hire).not.toHaveProperty("HirePendingBackendError");
    expect(hire).not.toHaveProperty("isHireSupabaseConfigured");
    expect(hire).not.toHaveProperty("hireBackendKind");
    expect(hire).not.toHaveProperty("runSharedCvScreening");
  });
});
