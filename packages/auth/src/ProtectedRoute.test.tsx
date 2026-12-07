import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import type { UserRole } from "./auth-state";

vi.mock("./auth-state", () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from "./auth-state";
import { ProtectedRoute } from "./ProtectedRoute";

const mockedUseAuth = vi.mocked(useAuth);

function setAuth(role: UserRole | null, overrides: { isLoading?: boolean } = {}) {
  mockedUseAuth.mockReturnValue({
    user: role ? ({ id: 1, email: "u@example.com", name: "U", role } as never) : null,
    isAuthenticated: !!role,
    isLoading: overrides.isLoading ?? false,
    login: vi.fn(),
    logout: vi.fn(),
    hasFeature: vi.fn(() => true),
    refreshUser: vi.fn(async () => {}),
  });
}

function renderProtected(props: { requiredRole?: UserRole; allowedRoles?: UserRole[] } = {}) {
  return render(
    <MemoryRouter initialEntries={["/secret"]}>
      <Routes>
        <Route path="/" element={<div>home page</div>} />
        <Route
          path="/secret"
          element={
            <ProtectedRoute {...props}>
              <div>secret content</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects unauthenticated visitors to /", () => {
    setAuth(null);
    renderProtected();
    expect(screen.getByText("home page")).toBeInTheDocument();
    expect(screen.queryByText("secret content")).not.toBeInTheDocument();
  });

  it("shows neither content nor redirect while auth is loading", () => {
    setAuth(null, { isLoading: true });
    renderProtected();
    expect(screen.queryByText("secret content")).not.toBeInTheDocument();
    expect(screen.queryByText("home page")).not.toBeInTheDocument();
  });

  it("renders children for any authenticated user when no role is required", () => {
    setAuth("user");
    renderProtected();
    expect(screen.getByText("secret content")).toBeInTheDocument();
  });

  it("renders children when the user has the required role", () => {
    setAuth("admin");
    renderProtected({ requiredRole: "admin" });
    expect(screen.getByText("secret content")).toBeInTheDocument();
  });

  it("redirects to / when the user lacks the required role", () => {
    setAuth("user");
    renderProtected({ requiredRole: "admin" });
    expect(screen.getByText("home page")).toBeInTheDocument();
    expect(screen.queryByText("secret content")).not.toBeInTheDocument();
  });

  it("renders children when the role is in allowedRoles", () => {
    setAuth("super_admin");
    renderProtected({ allowedRoles: ["admin", "super_admin"] });
    expect(screen.getByText("secret content")).toBeInTheDocument();
  });

  it("redirects to / when the role is not in allowedRoles", () => {
    setAuth("user");
    renderProtected({ allowedRoles: ["admin", "super_admin"] });
    expect(screen.getByText("home page")).toBeInTheDocument();
    expect(screen.queryByText("secret content")).not.toBeInTheDocument();
  });
});