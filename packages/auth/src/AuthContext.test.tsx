import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return {
    ...actual,
    api: {
      auth: {
        refreshToken: vi.fn(),
        getMe: vi.fn(),
        logout: vi.fn(),
      },
    },
    refreshSession: vi.fn(),
    // Default: the API did not see the cookie, so the Bearer tokens stay (the pre-cookie behaviour).
    establishSession: vi.fn(async (access: string, refresh?: string | null) => {
      actual.setAuthMode("bearer");
      actual.storeTokens(access, refresh);
      return "bearer";
    }),
  };
});

import { api, establishSession, refreshSession, setAuthMode, storeTokens, COOKIE_SESSION_MARKER } from "@pie/api-client";
import { AuthProvider } from "./AuthContext";
import { useAuth, mapRole } from "./auth-state";

function Consumer() {
  const { user, login, logout, isAuthenticated, isLoading } = useAuth();
  return (
    <div>
      <span data-testid="state">
        {isLoading ? "loading" : isAuthenticated ? `auth:${user?.role}` : "anon"}
      </span>
      <button
        onClick={() =>
          login({ id: 1, email: "a@example.com", name: "A", role: "Super Admin" }, "access-1", "refresh-1")
        }
      >
        do-login
      </button>
      <button onClick={() => logout()}>do-logout</button>
    </div>
  );
}

async function renderReady() {
  render(
    <AuthProvider>
      <Consumer />
    </AuthProvider>,
  );
  await waitFor(() => expect(screen.getByTestId("state").textContent).not.toBe("loading"));
}

describe("mapRole", () => {
  it("maps super admin variants to super_admin", () => {
    expect(mapRole("Super Admin")).toBe("super_admin");
    expect(mapRole("superadmin")).toBe("super_admin");
    expect(mapRole("SUPER_ADMIN")).toBe("super_admin");
  });

  it("maps recruiter-level roles to user", () => {
    for (const role of ["user", "recruiter_user", "viewer", "analyzer", "  ANALYZER "]) {
      expect(mapRole(role)).toBe("user");
    }
  });

  it("maps admin and unknown or empty roles to admin", () => {
    expect(mapRole("admin")).toBe("admin");
    expect(mapRole("ADMIN")).toBe("admin");
    expect(mapRole("something-else")).toBe("admin");
    expect(mapRole("")).toBe("admin");
  });
});

describe("AuthProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.mocked(api.auth.logout).mockResolvedValue({} as never);
  });

  it("login maps the role and stores both tokens", async () => {
    await renderReady();
    expect(screen.getByTestId("state").textContent).toBe("anon");

    fireEvent.click(screen.getByText("do-login"));

    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("auth:super_admin"));
    expect(localStorage.getItem("pie_access_token")).toBe("access-1");
    expect(localStorage.getItem("pie_refresh_token")).toBe("refresh-1");
  });

  it("logout clears the user and both tokens and calls the logout API", async () => {
    await renderReady();
    fireEvent.click(screen.getByText("do-login"));
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("auth:super_admin"));

    fireEvent.click(screen.getByText("do-logout"));

    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("anon"));
    expect(localStorage.getItem("pie_access_token")).toBeNull();
    expect(localStorage.getItem("pie_refresh_token")).toBeNull();
    expect(api.auth.logout).toHaveBeenCalledTimes(1);
  });

  it("logout still clears tokens when the logout API call fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(api.auth.logout).mockRejectedValue(new Error("network down"));
    await renderReady();
    fireEvent.click(screen.getByText("do-login"));
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("auth:super_admin"));

    fireEvent.click(screen.getByText("do-logout"));

    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("anon"));
    expect(localStorage.getItem("pie_access_token")).toBeNull();
    expect(localStorage.getItem("pie_refresh_token")).toBeNull();
    errorSpy.mockRestore();
  });

  it("login in a cookie session keeps no tokens in localStorage", async () => {
    vi.mocked(establishSession).mockImplementationOnce(async (access: string, refresh?: string | null) => {
      setAuthMode("bearer");
      storeTokens(access, refresh);
      setAuthMode("cookie");
      return "cookie";
    });
    await renderReady();
    fireEvent.click(screen.getByText("do-login"));
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("auth:super_admin"));
    await waitFor(() => expect(localStorage.getItem("pie_auth_mode")).toBe("cookie"));
    expect(localStorage.getItem("pie_access_token")).toBe(COOKIE_SESSION_MARKER);
    expect(localStorage.getItem("pie_refresh_token")).toBeNull();
  });

  it("restores a cookie session on load via the refresh cookie", async () => {
    setAuthMode("cookie");
    vi.mocked(refreshSession).mockResolvedValue(true);
    vi.mocked(api.auth.getMe).mockResolvedValue({ data: { user: { id: 2, email: "b@example.com", name: "B", role: "ADMIN" } } } as never);
    await renderReady();
    expect(screen.getByTestId("state").textContent).toBe("auth:admin");
    expect(refreshSession).toHaveBeenCalledTimes(1);
  });

  it("signs out when the stored session can no longer be refreshed", async () => {
    localStorage.setItem("pie_refresh_token", "stale");
    vi.mocked(refreshSession).mockResolvedValue(false);
    await renderReady();
    expect(screen.getByTestId("state").textContent).toBe("anon");
    expect(localStorage.getItem("pie_refresh_token")).toBeNull();
    expect(api.auth.getMe).not.toHaveBeenCalled();
  });

  it("logout does not call the API when there is no access token", async () => {
    await renderReady();
    fireEvent.click(screen.getByText("do-logout"));
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("anon"));
    expect(api.auth.logout).not.toHaveBeenCalled();
  });
});