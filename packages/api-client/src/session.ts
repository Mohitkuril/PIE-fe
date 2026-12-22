/**
 * Browser session storage for pie-backend auth.
 *
 * pie-backend sets HttpOnly `pie_access` / `pie_refresh` cookies plus a readable `pie_csrf` cookie on login and
 * refresh, and still returns the tokens in the body. After login we probe `/auth/session` without a Bearer
 * header: when the browser really sends the cookie ("cookie" mode) the tokens are dropped from localStorage and
 * only a placeholder marks the session as signed in; otherwise ("bearer" mode, e.g. a cross-site API host) the
 * tokens stay in localStorage and the Authorization header is used as before.
 *
 * Unsafe requests always carry `X-CSRF-Token` (cookie value first, else the value the API returned).
 */
export const ACCESS_TOKEN_KEY = "pie_access_token";
export const REFRESH_TOKEN_KEY = "pie_refresh_token";
export const AUTH_MODE_KEY = "pie_auth_mode";
export const CSRF_STORAGE_KEY = "pie_csrf_token";
export const CSRF_COOKIE = "pie_csrf";
export const CSRF_HEADER = "X-CSRF-Token";
/** Stored in `pie_access_token` in cookie mode so "is signed in" checks keep working; never sent as a Bearer. */
export const COOKIE_SESSION_MARKER = "cookie-session";

export type AuthMode = "cookie" | "bearer";

const UNSAFE = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const storage = (): Storage | null => {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
};

const session = (): Storage | null => {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
};

export function getAuthMode(): AuthMode {
  return storage()?.getItem(AUTH_MODE_KEY) === "cookie" ? "cookie" : "bearer";
}

export function isCookieSession(): boolean {
  return getAuthMode() === "cookie";
}

/** Real access JWT for the Authorization header, or null (cookie mode / signed out). */
export function getAccessToken(): string | null {
  const token = storage()?.getItem(ACCESS_TOKEN_KEY) ?? null;
  return token && token !== COOKIE_SESSION_MARKER ? token : null;
}

export function getRefreshToken(): string | null {
  return storage()?.getItem(REFRESH_TOKEN_KEY) ?? null;
}

/** True while signed in, in either mode. */
export function hasSession(): boolean {
  return !!storage()?.getItem(ACCESS_TOKEN_KEY);
}

export function readCookie(name: string): string | null {
  if (typeof document === "undefined" || !document.cookie) return null;
  for (const part of document.cookie.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) {
      try {
        return decodeURIComponent(rest.join("="));
      } catch {
        return rest.join("=");
      }
    }
  }
  return null;
}

export function getCsrfToken(): string | null {
  return readCookie(CSRF_COOKIE) || session()?.getItem(CSRF_STORAGE_KEY) || null;
}

export function rememberCsrfToken(token: unknown): void {
  if (typeof token === "string" && token) session()?.setItem(CSRF_STORAGE_KEY, token);
}

/** Persist what login / refresh returned, respecting the current mode. */
export function storeTokens(accessToken?: string | null, refreshToken?: string | null, csrfToken?: unknown): void {
  const ls = storage();
  rememberCsrfToken(csrfToken);
  if (!ls) return;
  if (isCookieSession()) {
    ls.setItem(ACCESS_TOKEN_KEY, COOKIE_SESSION_MARKER);
    ls.removeItem(REFRESH_TOKEN_KEY);
    return;
  }
  if (accessToken) ls.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) ls.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function setAuthMode(mode: AuthMode): void {
  const ls = storage();
  if (!ls) return;
  ls.setItem(AUTH_MODE_KEY, mode);
  if (mode === "cookie") {
    ls.setItem(ACCESS_TOKEN_KEY, COOKIE_SESSION_MARKER);
    ls.removeItem(REFRESH_TOKEN_KEY);
  }
}

let generation = 0;
export const sessionGeneration = () => generation;

export function beginSessionChange(): void {
  generation++;
  storage()?.removeItem("plutus_session");
}

export function clearSessionStorage(): void {
  beginSessionChange();
  const ls = storage();
  ls?.removeItem(ACCESS_TOKEN_KEY);
  ls?.removeItem(REFRESH_TOKEN_KEY);
  ls?.removeItem(AUTH_MODE_KEY);
  session()?.removeItem(CSRF_STORAGE_KEY);
}

/** Authorization (when a real token is held) and CSRF headers for a request. */
export function applyAuthHeaders(headers: Headers, method?: string): Headers {
  const token = getAccessToken();
  if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
  if (UNSAFE.has((method || "GET").toUpperCase())) {
    const csrf = getCsrfToken();
    if (csrf && !headers.has(CSRF_HEADER)) headers.set(CSRF_HEADER, csrf);
  }
  return headers;
}
