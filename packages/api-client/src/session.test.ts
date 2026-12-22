import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  COOKIE_SESSION_MARKER,
  CSRF_HEADER,
  applyAuthHeaders,
  clearSessionStorage,
  getAccessToken,
  getCsrfToken,
  hasSession,
  rememberCsrfToken,
  setAuthMode,
  storeTokens,
} from "./session";
import { api, establishSession, fetchWithAuth, refreshSession } from "./auth";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const clearCookies = () => {
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  clearCookies();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("session storage", () => {
  it("clears legacy Hire data and ignores an old response after sign-out", async () => {
    localStorage.setItem("plutus_session", "old");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ data: "old" })));
    const pending = fetchWithAuth("/old");
    clearSessionStorage();
    expect(localStorage.getItem("plutus_session")).toBeNull();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
  });

  it("never clones successful JSON, empty or binary responses", async () => {
    for (const response of [json({ ok: true }), new Response(null, { status: 204 }), new Response(new Uint8Array(1024))]) {
      const clone = vi.spyOn(response, "clone");
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
      expect(await fetchWithAuth("/download")).toBe(response);
      expect(clone).not.toHaveBeenCalled();
      expect(response.bodyUsed).toBe(false);
    }
  });

  it("bearer mode keeps tokens and sends the Authorization header", () => {
    storeTokens("acc", "ref");
    expect(getAccessToken()).toBe("acc");
    expect(applyAuthHeaders(new Headers(), "GET").get("Authorization")).toBe("Bearer acc");
  });

  it("cookie mode drops tokens, keeps a signed-in marker and never sends it as a Bearer", () => {
    storeTokens("acc", "ref");
    setAuthMode("cookie");
    expect(localStorage.getItem("pie_access_token")).toBe(COOKIE_SESSION_MARKER);
    expect(localStorage.getItem("pie_refresh_token")).toBeNull();
    expect(hasSession()).toBe(true);
    expect(getAccessToken()).toBeNull();
    expect(applyAuthHeaders(new Headers(), "POST").has("Authorization")).toBe(false);
    storeTokens("acc2", "ref2"); // a refresh in cookie mode stores nothing readable
    expect(localStorage.getItem("pie_refresh_token")).toBeNull();
  });

  it("sends the CSRF header on unsafe methods only, preferring the cookie", () => {
    rememberCsrfToken("from-body");
    expect(getCsrfToken()).toBe("from-body");
    document.cookie = "pie_csrf=from-cookie; path=/";
    expect(getCsrfToken()).toBe("from-cookie");
    expect(applyAuthHeaders(new Headers(), "DELETE").get(CSRF_HEADER)).toBe("from-cookie");
    expect(applyAuthHeaders(new Headers(), "GET").has(CSRF_HEADER)).toBe(false);
  });

  it("clearSessionStorage signs out of both modes", () => {
    setAuthMode("cookie");
    rememberCsrfToken("x");
    clearSessionStorage();
    expect(hasSession()).toBe(false);
    expect(localStorage.getItem("pie_auth_mode")).toBeNull();
    expect(sessionStorage.getItem("pie_csrf_token")).toBeNull();
  });
});

describe("fetchWithAuth", () => {
  it("includes credentials, Bearer and CSRF headers", async () => {
    storeTokens("acc", "ref");
    rememberCsrfToken("csrf-1");
    const fetchMock = vi.fn().mockResolvedValue(json({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    await fetchWithAuth("/api/v1/x", { method: "POST" });
    const [, init] = fetchMock.mock.calls[0];
    expect(init.credentials).toBe("include");
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer acc");
    expect(new Headers(init.headers).get(CSRF_HEADER)).toBe("csrf-1");
  });

  it("refreshes once for concurrent 401s and replays every request", async () => {
    storeTokens("old", "ref-1");
    let refreshCalls = 0;
    const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      if (url.endsWith("/auth/refresh-token")) {
        refreshCalls += 1;
        await new Promise((r) => setTimeout(r, 5));
        return json({ success: true, data: { access_token: "new", refresh_token: "ref-2", csrf_token: "c2" } });
      }
      const auth = new Headers(init.headers).get("Authorization");
      return auth === "Bearer new" ? json({ ok: true }) : json({ detail: "Could not validate credentials" }, 403);
    });
    vi.stubGlobal("fetch", fetchMock);
    const [a, b] = await Promise.all([fetchWithAuth("/api/v1/a"), fetchWithAuth("/api/v1/b")]);
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(refreshCalls).toBe(1);
    expect(localStorage.getItem("pie_refresh_token")).toBe("ref-2");
    expect(sessionStorage.getItem("pie_csrf_token")).toBe("c2");
  });

  it("cookie mode refreshes with the cookie (no token in the body)", async () => {
    setAuthMode("cookie");
    const bodies: unknown[] = [];
    let calls = 0;
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      if (url.endsWith("/auth/refresh-token")) {
        bodies.push(JSON.parse(String(init.body)));
        return json({ success: true, data: { access_token: "a", refresh_token: "r", csrf_token: "c" } });
      }
      calls += 1;
      return calls === 1 ? json({ detail: "Not authenticated" }, 401) : json({ ok: true });
    }));
    const res = await fetchWithAuth("/api/v1/me");
    expect(res.status).toBe(200);
    expect(bodies).toEqual([{}]);
    expect(localStorage.getItem("pie_refresh_token")).toBeNull();
  });

  it("treats refresh_superseded (another tab rotated) as success", async () => {
    setAuthMode("cookie");
    expect(await (async () => {
      vi.stubGlobal("fetch", vi.fn(async () => json({ success: false, code: "refresh_superseded" })));
      return refreshSession();
    })()).toBe(true);
  });

  it("sends the user to /login when the session cannot be refreshed", async () => {
    storeTokens("old", "ref-1");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async (url: string) =>
      url.endsWith("/auth/refresh-token") ? json({ success: false, code: "reuse_detected" }) : json({ detail: "x" }, 401)));
    await expect(fetchWithAuth("/api/v1/a")).rejects.toThrow("Session expired");
    expect(localStorage.getItem("pie_access_token")).toBeNull();
    expect(localStorage.getItem("pie_refresh_token")).toBeNull();
  });
});

describe("establishSession", () => {
  it("switches to cookie mode when the API sees the session cookie", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ success: true, data: { authenticated: true, via: "cookie" } })));
    expect(await establishSession("acc", "ref")).toBe("cookie");
    expect(localStorage.getItem("pie_refresh_token")).toBeNull();
    expect(getAccessToken()).toBeNull();
  });

  it("stays in bearer mode when cookies do not reach the API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ success: true, data: { authenticated: false, via: null } })));
    expect(await establishSession("acc", "ref")).toBe("bearer");
    expect(getAccessToken()).toBe("acc");
    expect(localStorage.getItem("pie_refresh_token")).toBe("ref");
  });

  it("stays in bearer mode when the probe fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    expect(await establishSession("acc", "ref")).toBe("bearer");
  });

  it("logout posts the stored refresh token with credentials", async () => {
    storeTokens("acc", "ref");
    const fetchMock = vi.fn().mockResolvedValue(json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);
    await api.auth.logout();
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("/auth/logout");
    expect(init.credentials).toBe("include");
    expect(JSON.parse(init.body)).toEqual({ refresh_token: "ref" });
  });
});

import { profileUpdatePayload } from "./auth";

describe("profileUpdatePayload", () => {
  it("keeps profile fields and drops role, email, credits and company id", () => {
    expect(profileUpdatePayload({
      name: "Asha Kumar",
      admin_name: "Asha Kumar",
      company_name: "Acme",
      phone_number: "123",
      email: "hacker@evil.example",
      role: "SUPER_ADMIN",
      allocated_credits: 99,
      remaining_credits: 99,
      company_id: 9,
      feature_ids: [1, 2],
      is_blocked: true,
    })).toEqual({
      name: "Asha Kumar",
      admin_name: "Asha Kumar",
      company_name: "Acme",
      phone_number: "123",
    });
  });
});
