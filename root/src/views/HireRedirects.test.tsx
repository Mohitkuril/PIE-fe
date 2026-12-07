import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const mocks = vi.hoisted(() => ({ role: "admin" as string }));

vi.mock("@pie/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/auth")>();
  return {
    ...actual,
    useAuth: () => ({ user: { id: 1, email: "a@example.com", name: "A", role: mocks.role, originalRole: "ADMIN", permissions: { can_write: true } }, isAuthenticated: true, isLoading: false }),
  };
});

import HireRedirects from "./HireRedirects";
import { RETIRED_HIRE_ROUTES, pieTargetFor } from "@pie/hire/utils/pie-managed";

function open(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/hire/*" element={<HireRedirects />} />
        <Route path="/hire/dashboard" element={<div data-testid="landed">hire-dashboard</div>} />
        <Route path="/" element={<div data-testid="landed">home</div>} />
        <Route path="/forgot-password" element={<div data-testid="landed">forgot-password</div>} />
        <Route path="/admin/team-management" element={<div data-testid="landed">team-management</div>} />
        <Route path="/admin/invitations" element={<div data-testid="landed">invitations</div>} />
        <Route path="/super-admin/admins" element={<div data-testid="landed">sa-admins</div>} />
        <Route path="/user" element={<div data-testid="landed">user-home</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => cleanup());

describe("retired Hire admin screens redirect to PIE", () => {
  it.each([
    ["admin", "/hire/admin/recruiters", "team-management"],
    ["admin", "/hire/invites", "invitations"],
    ["admin", "/hire/admin/invitations", "invitations"],
    ["super_admin", "/hire/admin/organisations", "sa-admins"],
    ["super_admin", "/hire/recruiters", "sa-admins"],
    ["user", "/hire/admin/team", "user-home"],
  ])("%s %s -> %s", async (role, path, landed) => {
    mocks.role = role;
    open(path);
    expect((await screen.findByTestId("landed")).textContent).toBe(landed);
  });

  it("keeps Hire Admin for an Admin's organisation link", () => {
    expect(pieTargetFor("organisations", "admin")).toBe("/hire/admin");
    expect(RETIRED_HIRE_ROUTES.every(([p]) => !p.startsWith("/"))).toBe(true);
  });
});

describe("other old Hire links", () => {
  it.each([
    ["/hire/jobs", "hire-dashboard"],
    ["/hire/login", "home"],
    ["/hire/reset-password", "forgot-password"],
    ["/hire/no-such-page", "hire-dashboard"],
  ])("%s -> %s", async (path, landed) => {
    open(path);
    expect((await screen.findByTestId("landed")).textContent).toBe(landed);
  });
});
