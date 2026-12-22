import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UserRole } from "@pie/auth";

let mockRole: UserRole = "admin";
// undefined = older /me payload without features (everything visible); otherwise the assigned codes.
let mockFeatures: string[] | undefined;
let mockOriginalRole: string | undefined;
vi.mock("@pie/auth", async () => {
  const features = await import("../../../packages/auth/src/features");
  return {
    ...features,
    useAuth: () => ({
      user: {
        id: 1, name: "Priya", email: "p@example.com", role: mockRole, originalRole: mockOriginalRole ?? mockRole,
        ...(mockFeatures ? { features: mockFeatures.map((code, i) => ({ id: i + 1, code, name: code })) } : {}),
      },
      isAuthenticated: true,
      isLoading: false,
      logout: vi.fn(),
    }),
  };
});
vi.mock("@pie/ui", () => {
  const Pass = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
  return {
    Button: (p: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...p} />,
    Dialog: () => null, DialogContent: Pass, DialogHeader: Pass, DialogTitle: Pass, DialogFooter: Pass,
    ThemeToggle: () => null, PieLogoIcon: () => <span />,
    cn: (...c: unknown[]) => c.filter(Boolean).join(" "),
    // The phone/tablet drawer: shows its content only while open, like the real Radix Sheet.
    Sheet: ({ open, children }: { open: boolean; children?: React.ReactNode }) => (open ? <div data-testid="nav-drawer">{children}</div> : null),
    SheetContent: Pass, SheetTitle: Pass,
  };
});

import HireWorkspaceLayout from "./HireWorkspaceLayout";
import { FeatureGate } from "../components/FeatureGate";

function renderAt(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/hire/*" element={<HireWorkspaceLayout><FeatureGate feature="HIRE"><div data-testid="hire-content">Hire screen</div></FeatureGate></HireWorkspaceLayout>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("HireWorkspaceLayout", () => {
  afterEach(() => {
    cleanup();
    mockFeatures = undefined;
    mockOriginalRole = undefined;
  });

  it("renders Hire inside the PIE Admin sidebar with the PIE HIRE section", () => {
    mockRole = "admin";
    renderAt("/hire/ats/candidates/9");
    expect(screen.getByTestId("hire-content")).toBeInTheDocument();
    const navs = screen.getAllByRole("navigation", { name: "Main navigation" });
    expect(navs).toHaveLength(1);
    const nav = navs[0];
    expect(within(nav).getByText("Job Descriptions")).toBeInTheDocument();
    expect(within(nav).getByText("PIE Hire")).toBeInTheDocument();
    expect(within(nav).getByText("Hire Admin")).toBeInTheDocument();
    expect(within(nav).getByText("ATS").closest("button")).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByText("Credits")).toBeInTheDocument();
  });

  it("keeps the current screen and accessible link names when the sidebar collapses", () => {
    mockRole = "admin";
    renderAt("/hire/ats");
    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("button", { name: "ATS" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("button", { name: "Settings" })).toBeInTheDocument();
    const expand = screen.getByRole("button", { name: "Expand sidebar" });
    expect(expand).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(expand);
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toHaveAttribute("aria-expanded", "true");
  });

  it("opens the same navigation in a drawer from the mobile menu button", () => {
    mockRole = "admin";
    renderAt("/hire/ats");
    expect(screen.queryByTestId("nav-drawer")).toBeNull();
    const menu = screen.getByRole("button", { name: "Open navigation menu" });
    expect(menu).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(menu);
    const drawer = screen.getByTestId("nav-drawer");
    expect(within(drawer).getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
    expect(menu).toHaveAttribute("aria-expanded", "true");
  });

  it("has a skip link to the main content", () => {
    mockRole = "admin";
    renderAt("/hire/ats");
    expect(screen.getByRole("link", { name: /skip to main content/i })).toHaveAttribute("href", "#main-content");
    expect(document.getElementById("main-content")?.tagName).toBe("MAIN");
  });

  it("renders the Admin sidebar as flat grouped sections for an Admin with both features", () => {
    mockRole = "admin";
    mockFeatures = ["PIE", "HIRE"];
    renderAt("/hire/enhancements");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const sections = within(nav).getAllByTestId(/^nav-section-/).map((el) => el.getAttribute("data-testid"));
    expect(sections).toEqual([
      "nav-section-core", "nav-section-screening", "nav-section-hire",
      "nav-section-enhancements", "nav-section-integrations", "nav-section-workspace",
    ]);
    expect(within(nav).queryByRole("button", { expanded: true })).toBeNull(); // no accordion
    expect(within(nav).getByText("Enhancements", { selector: "span" }).closest("button")).toHaveAttribute("aria-current", "page");
  });

  it("shows only Core, PIE Screening and Workspace to a PIE-only Admin", () => {
    mockRole = "admin";
    mockFeatures = ["PIE"];
    renderAt("/hire/ats");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByText("CV Analysis")).toBeInTheDocument();
    expect(within(nav).getByText("Team Management")).toBeInTheDocument();
    for (const hidden of ["PIE Hire", "ATS", "C2H", "Enhancement API", "Hire Admin"]) {
      expect(within(nav).queryByText(hidden)).toBeNull();
    }
    // A direct /hire link renders the "not enabled" panel instead of a wall of 403s.
    expect(screen.getByTestId("feature-not-enabled")).toHaveTextContent("PIE Hire is not enabled");
    expect(screen.queryByTestId("hire-content")).toBeNull();
  });

  it("hides PIE Screening from a Hire-only Admin", () => {
    mockRole = "admin";
    mockFeatures = ["HIRE"];
    renderAt("/hire/ats");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).queryByText("CV Analysis")).toBeNull();
    expect(within(nav).queryByText("Compare")).toBeNull();
    expect(within(nav).getByText("Candidates")).toBeInTheDocument();
    expect(within(nav).getByText("ATS").closest("button")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("hire-content")).toBeInTheDocument();
  });

  it("uses the Super Admin layout for super_admin", () => {
    mockRole = "super_admin";
    renderAt("/hire/admin");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByText("Global Database")).toBeInTheDocument();
    expect(within(nav).getByText("Hire Admin").closest("button")).toHaveAttribute("aria-current", "page");
  });

  it("hides the Hire section from a company user whose Admin lacks HIRE", () => {
    mockRole = "user";
    mockFeatures = ["PIE"];
    renderAt("/hire/c2h");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByText("CV Analysis")).toBeInTheDocument();
    expect(within(nav).queryByTestId("pie-hire-nav")).toBeNull();
  });

  it("uses the User layout for company users and hides Hire Admin", () => {
    mockRole = "user";
    renderAt("/hire/c2h");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByText("CV Analysis")).toBeInTheDocument();
    expect(within(nav).queryByText("Hire Admin")).toBeNull();
    expect(within(nav).getByText("C2H").closest("button")).toHaveAttribute("aria-current", "page");
  });
  it("shows one Credits nav item instead of the credit balance box", () => {
    mockRole = "admin";
    mockFeatures = ["PIE", "HIRE"];
    renderAt("/hire/ats");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByText("Credits").closest("button")).toBeInTheDocument();
    expect(within(nav).queryByText("Credit Management")).toBeNull();
    expect(screen.queryByText("Credit Balance")).toBeNull();
    expect(screen.queryByTestId("credit-footer")).toBeNull();
    cleanup();
    mockRole = "user";
    renderAt("/hire/ats");
    expect(within(screen.getByRole("navigation", { name: "Main navigation" })).getByText("Credits")).toBeInTheDocument();
    cleanup();
    mockOriginalRole = "VIEWER";
    renderAt("/hire/ats");
    expect(within(screen.getByRole("navigation", { name: "Main navigation" })).queryByText("Credits")).toBeNull();
  });
  it("gives company users the grouped sidebar and keeps Viewers read-only", () => {
    mockRole = "user";
    mockFeatures = ["PIE", "HIRE"];
    renderAt("/hire/ats");
    let nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getAllByTestId(/^nav-section-/).map((el) => el.getAttribute("data-testid"))).toEqual([
      "nav-section-core", "nav-section-screening", "nav-section-hire", "nav-section-enhancements", "nav-section-integrations", "nav-section-workspace",
    ]);
    expect(within(nav).getByText("Compare")).toBeInTheDocument();
    cleanup();
    mockOriginalRole = "VIEWER";
    renderAt("/hire/ats");
    nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).queryByText("Compare")).toBeNull();
    expect(within(nav).queryByTestId("nav-section-integrations")).toBeNull();
    expect(within(nav).getByText("ATS").closest("button")).toHaveAttribute("aria-current", "page");
  });

  it("shows Super Admin the platform sections and only the Hire platform console", () => {
    mockRole = "super_admin";
    renderAt("/hire/admin");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getAllByTestId(/^nav-section-/).map((el) => el.getAttribute("data-testid"))).toEqual([
      "nav-section-platform", "nav-section-hire-platform", "nav-section-workspace",
    ]);
    expect(within(nav).queryByText("ATS")).toBeNull();
    expect(within(nav).queryByText("C2H")).toBeNull();
  });
});
