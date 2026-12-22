import {
  applyAuthHeaders,
  beginSessionChange,
  sessionGeneration,
  clearSessionStorage,
  getRefreshToken,
  hasSession,
  isCookieSession,
  rememberCsrfToken,
  setAuthMode,
  storeTokens,
  type AuthMode,
} from "./session";

export * from "./session";

/** Profile fields Settings already posts to PATCH /auth/me. Privileged keys are omitted by `profileUpdatePayload`. */
export type ProfileUpdatePayload = {
  name?: string;
  admin_name?: string;
  company_name?: string;
  phone_number?: string;
  industry?: string;
  company_size?: string;
  city?: string;
  country?: string;
  website?: string;
  designation?: string;
  roles_hiring_for?: string;
  number_of_openings?: number;
  hiring_urgency?: string;
};

const PROFILE_FIELDS: (keyof ProfileUpdatePayload)[] = [
  "name", "admin_name", "company_name", "phone_number", "industry", "company_size",
  "city", "country", "website", "designation", "roles_hiring_for", "number_of_openings", "hiring_urgency",
];

/** Drop role, features, credits, company id, and email so they cannot ride along with a profile save. */
export function profileUpdatePayload(input: Record<string, unknown>): ProfileUpdatePayload {
  const out: ProfileUpdatePayload = {};
  for (const key of PROFILE_FIELDS) {
    const value = input[key];
    if (value === undefined || value === null) continue;
    if (key === "number_of_openings") {
      const n = Number(value);
      if (!Number.isNaN(n)) out.number_of_openings = n;
      continue;
    }
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "/api/v1" : "https://api.piehire.com/api/v1");

/** One refresh at a time per page: concurrent 401s wait for the same rotation. */
let refreshGeneration = -1;
let refreshInFlight: Promise<boolean> | null = null;

export const api = {
  auth: {
    register: async (data: Record<string, unknown>) => {
      const response = await fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "Registration failed");
      }
      return json;
    },
    registerFromInvite: async (data: { invite_token: string; name: string; password: string; phone_number: string }) => {
      const response = await fetch(`${BASE_URL}/company-users/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || json?.detail || "Registration from invitation failed");
      }
      return json;
    },
    login: async (data: { email: string; password: string }) => {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "Login failed");
      }
      return json;
    },
    logout: async () => {
      // Revokes the session's refresh-token family server-side and clears the HttpOnly cookies.
      const refreshToken = getRefreshToken();
      const headers = applyAuthHeaders(new Headers({ "Content-Type": "application/json" }), "POST");
      const response = await fetch(`${BASE_URL}/auth/logout`, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify(refreshToken ? { refresh_token: refreshToken } : {}),
      });
      return response.json().catch(() => null);
    },
    verifyOTP: async (data: { email: string; otp: string }) => {
      const response = await fetch(`${BASE_URL}/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // receives the HttpOnly session cookies
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "OTP Verification failed");
      }
      rememberCsrfToken(json?.data?.csrf_token);
      return json;
    },
    resendOTP: async (data: { email: string; context: "login" }) => {
      const response = await fetch(`${BASE_URL}/auth/resend-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "Failed to resend OTP");
      }
      return json;
    },
    forgotPassword: async (data: { email: string }) => {
      const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "Failed to send reset email");
      }
      return json;
    },
    verifyForgotPasswordOtp: async (data: { email: string; otp: string }) => {
      const response = await fetch(`${BASE_URL}/auth/verify-forgot-password-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "OTP verification failed");
      }
      return json;
    },
    resetPassword: async (data: { reset_token: string; new_password: string }) => {
      const response = await fetch(`${BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "Failed to reset password");
      }
      return json;
    },
    /** Rotate the refresh token. Without an argument the HttpOnly `pie_refresh` cookie is used. */
    refreshToken: async (refreshToken?: string | null) => {
      const response = await fetch(`${BASE_URL}/auth/refresh-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(refreshToken ? { refresh_token: refreshToken } : {}),
      });
      if (!response.ok) {
        throw new Error("Failed to refresh token");
      }
      return response.json();
    },
    /** Which credential the API saw: `cookie` when the browser sends the HttpOnly session cookie. */
    session: async (): Promise<{ authenticated: boolean; via: "cookie" | "header" | null }> => {
      const response = await fetch(`${BASE_URL}/auth/session`, { method: "GET", credentials: "include" });
      const json = await response.json().catch(() => null);
      return { authenticated: !!json?.data?.authenticated, via: json?.data?.via ?? null };
    },
    getMe: async () => {
      // Must use the exported fetchWithAuth defined below
      const response = await fetchWithAuth(`${BASE_URL}/auth/me`, {
        method: "GET",
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "Failed to fetch profile");
      }
      return json;
    },
    updateMe: async (data: ProfileUpdatePayload) => {
      const response = await fetchWithAuth(`${BASE_URL}/auth/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "Failed to update profile");
      }
      return json;
    },
  },
};

const AUTH_FAILURE_DETAILS = new Set(["Could not validate credentials", "CSRF token missing or invalid"]);

const redirectToLogin = () => {
  clearSessionStorage();
  localStorage.removeItem("pie_user");
  if (typeof window !== "undefined") window.location.href = "/login";
};

/**
 * Rotate the session (cookie or stored refresh token). Resolves true when a fresh access credential is in place,
 * including when another tab rotated it a moment earlier (`refresh_superseded`). Concurrent callers share one call.
 */
export const refreshSession = (): Promise<boolean> => {
  const generation = sessionGeneration();
  if (refreshInFlight && refreshGeneration === generation) return refreshInFlight;
  refreshGeneration = generation;
  refreshInFlight = (async () => {
    const cookieMode = isCookieSession();
    const refreshToken = getRefreshToken();
    if (!cookieMode && !refreshToken) return false;
    try {
      const res = await api.auth.refreshToken(cookieMode ? null : refreshToken);
      if (generation !== sessionGeneration()) return false;
      if (res?.code === "refresh_superseded") return true;
      const access = res?.data?.access_token || res?.access_token;
      if (!access) return false;
      storeTokens(access, res?.data?.refresh_token || res?.refresh_token, res?.data?.csrf_token);
      return true;
    } catch (err) {
      console.error("Token refresh failed:", err);
      return false;
    }
  })().finally(() => {
    if (refreshGeneration === generation) refreshInFlight = null;
  });
  return refreshInFlight;
};

/**
 * After login: keep the Bearer tokens, then switch to cookie-only storage if the browser demonstrably sends the
 * HttpOnly cookie to the API (same-site deployment / dev proxy). Never throws; returns the mode in use.
 */
export const establishSession = async (accessToken: string, refreshToken?: string | null): Promise<AuthMode> => {
  beginSessionChange();
  const generation = sessionGeneration();
  setAuthMode("bearer");
  storeTokens(accessToken, refreshToken);
  try {
    const probe = await api.auth.session();
    if (generation === sessionGeneration() && probe.authenticated && probe.via === "cookie") {
      setAuthMode("cookie");
      return "cookie";
    }
  } catch {
    /* keep bearer mode */
  }
  return "bearer";
};

export const fetchWithAuth = async (url: string, options: RequestInit = {}): Promise<Response> => {
  const generation = sessionGeneration();
  const checkSession = () => {
    if (generation !== sessionGeneration()) throw new DOMException("Session changed", "AbortError");
  };
  const send = () => {
    const headers = applyAuthHeaders(new Headers(options.headers || {}), options.method);
    return fetch(url, { credentials: "include", ...options, headers });
  };

  const response = await send();

  checkSession();
  if (response.ok) return response;

  // Only errors need inspection. Leave successful streams untouched.
  const clone = response.clone();
  const body = await clone.json().catch(() => null);
  checkSession();
  const isAuthError = response.status === 401 || (body && AUTH_FAILURE_DETAILS.has(body.detail));

  // Feature revoked mid-session (pie-backend require_feature): let the shell refresh /me and hide that module.
  if (response.status === 403 && body?.detail?.code === "feature_not_enabled" && typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("pie:feature-denied", { detail: body.detail }));
  }

  if (!isAuthError) return response;

  if (!hasSession() && !getRefreshToken()) {
    redirectToLogin();
    throw new Error("Unauthorized");
  }
  const refreshed = await refreshSession();
  checkSession();
  if (!refreshed) {
    redirectToLogin();
    throw new Error("Session expired");
  }
  // Replay once with the fresh credential (new cookie / stored token and CSRF value).
  const replay = await send();
  checkSession();
  return replay;
};
