export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? "/api/v1" : "https://api.piehire.com/api/v1");

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

export const api = {
  auth: {
    register: async (data: any) => {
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
    login: async (data: any) => {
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
      const response = await fetchWithAuth(`${BASE_URL}/auth/logout`, {
        method: "POST",
      });
      return response.json().catch(() => null);
    },
    verifyOTP: async (data: { email: string; otp: string }) => {
      const response = await fetch(`${BASE_URL}/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || (json && json.success === false)) {
        throw new Error(json?.message || "OTP Verification failed");
      }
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
    refreshToken: async (refreshToken: string) => {
      const response = await fetch(`${BASE_URL}/auth/refresh-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!response.ok) {
        throw new Error("Failed to refresh token");
      }
      return response.json();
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
    updateMe: async (data: { name: string }) => {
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

export const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const getAccessToken = () => localStorage.getItem("pie_access_token");
  const getRefreshToken = () => localStorage.getItem("pie_refresh_token");

  const headers = new Headers(options.headers || {});
  const token = getAccessToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, { ...options, headers });
  
  // Clone the response to check for specific error messages without consuming the original stream
  const clone = response.clone();
  const body = await clone.json().catch(() => null);
  const isAuthError = response.status === 401 || (body && body.detail === "Could not validate credentials");

  if (isAuthError) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      localStorage.removeItem("pie_access_token");
      localStorage.removeItem("pie_refresh_token");
      localStorage.removeItem("pie_user");
      window.location.href = "/login";
      throw new Error("Unauthorized");
    }

    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshResponse = await api.auth.refreshToken(refreshToken);
        // Handle both { data: { access_token } } and { access_token } structures
        const newAccessToken = refreshResponse?.data?.access_token || refreshResponse?.access_token;
        const newRefreshToken = refreshResponse?.data?.refresh_token || refreshResponse?.refresh_token;

        if (!newAccessToken) {
          throw new Error("No access token returned in refresh response");
        }

        localStorage.setItem("pie_access_token", newAccessToken);
        if (newRefreshToken) {
          localStorage.setItem("pie_refresh_token", newRefreshToken);
        }

        isRefreshing = false;
        onRefreshed(newAccessToken);
      } catch (err) {
        console.error("Token refresh failed:", err);
        isRefreshing = false;
        localStorage.removeItem("pie_access_token");
        localStorage.removeItem("pie_refresh_token");
        localStorage.removeItem("pie_user");
        window.location.href = "/login";
        throw err;
      }
    }

    // Wait for the token refresh to complete, then replay the request
    return new Promise((resolve) => {
      subscribeTokenRefresh((newToken: string) => {
        headers.set("Authorization", `Bearer ${newToken}`);
        resolve(fetch(url, { ...options, headers }));
      });
    }) as Promise<Response>;
  }

  return response;
};
