import { describe, expect, it } from "vitest";
import { activeNavPath, adminNavSections, superAdminNavSections, userNavSections, visibleNavSections } from "./navConfig";

const titles = (codes: string[]) =>
  visibleNavSections(adminNavSections, (c) => codes.includes(c)).map((s) => [s.title, s.items.map((i) => i.title)]);

describe("Admin grouped sidebar config", () => {
  it("shows everything for an Admin with PIE and HIRE", () => {
    expect(titles(["PIE", "HIRE"])).toEqual([
      ["Core", ["Dashboard", "Job Descriptions", "Candidates"]],
      ["PIE Screening", ["CV Analysis", "Compare"]],
      ["PIE Hire", ["Hire Dashboard", "ATS", "Intelligence", "C2H"]],
      ["Enhancements", ["Enhancements", "Candidate Enhancements"]],
      ["API & Integrations", ["Integrations", "Enhancement API"]],
      ["Workspace", ["Team Management", "Credits", "Invitations", "Subscription", "Settings", "Hire Admin"]],
    ]);
  });

  it("keeps Core and Workspace for a PIE-only Admin", () => {
    expect(titles(["PIE"]).map(([t]) => t)).toEqual(["Core", "PIE Screening", "Workspace"]);
    expect(titles(["PIE"]).at(-1)?.[1]).not.toContain("Hire Admin");
  });

  it("hides PIE Screening for a Hire-only Admin", () => {
    expect(titles(["HIRE"]).map(([t]) => t)).toEqual(["Core", "PIE Hire", "Enhancements", "API & Integrations", "Workspace"]);
  });

  it("shows only Core and Workspace with no features", () => {
    expect(titles([]).map(([t]) => t)).toEqual(["Core", "Workspace"]);
  });

  it.each([
    ["/admin", "/admin"],
    ["/admin/jobs", "/admin/jobs"],
    ["/admin/report/5", null],
    ["/hire", "/hire/dashboard"],
    ["/hire/reports/abc", "/hire/dashboard"],
    ["/hire/ats/candidates/9", "/hire/ats"],
    ["/hire/ats/intelligence-settings", "/hire/ats/intelligence"],
    ["/hire/ats/integrations", "/hire/ats/integrations"],
    ["/hire/enhancement-settings", "/hire/enhancements"],
    ["/hire/admin", "/hire/admin"],
  ])("highlights %s", (pathname, expected) => {
    expect(activeNavPath(pathname, adminNavSections)).toBe(expected);
  });
});

describe("User (team member) sidebar config", () => {
  const userTitles = (codes: string[], viewer = false) =>
    visibleNavSections(userNavSections({ viewer }), (c) => codes.includes(c)).map((s) => [s.title, s.items.map((i) => i.title)]);

  it("mirrors the Admin grouping without team, credit or Hire Admin screens", () => {
    expect(userTitles(["PIE", "HIRE"])).toEqual([
      ["Core", ["Dashboard", "Job Descriptions", "Candidates"]],
      ["PIE Screening", ["CV Analysis", "Compare"]],
      ["PIE Hire", ["Hire Dashboard", "ATS", "Intelligence", "C2H"]],
      ["Enhancements", ["Enhancements", "Candidate Enhancements"]],
      ["API & Integrations", ["Integrations", "Enhancement API"]],
      ["Workspace", ["Settings"]],
    ]);
  });

  it("adds Credits (linking to /user/credits) only when the role may open it", () => {
    const withCredits = visibleNavSections(userNavSections({ credits: true }), () => true);
    const workspace = withCredits.find((s) => s.id === "workspace");
    expect(workspace?.items.map((i) => [i.title, i.path])).toEqual([["Credits", "/user/credits"], ["Settings", "/user/settings"]]);
  });

  it("links the Admin's Credits item to Credit Management", () => {
    const item = adminNavSections.find((s) => s.id === "workspace")?.items.find((i) => i.title === "Credits");
    expect(item?.path).toBe("/admin/credits");
  });

  it("drops Compare and API settings for read-only Viewers", () => {
    const t = userTitles(["PIE", "HIRE"], true);
    expect(t.find(([s]) => s === "PIE Screening")?.[1]).toEqual(["CV Analysis"]);
    expect(t.map(([s]) => s)).not.toContain("API & Integrations");
  });

  it("follows the Admin's features", () => {
    expect(userTitles(["HIRE"]).map(([s]) => s)).toEqual(["Core", "PIE Hire", "Enhancements", "API & Integrations", "Workspace"]);
    expect(userTitles(["PIE"]).map(([s]) => s)).toEqual(["Core", "PIE Screening", "Workspace"]);
  });

  it("highlights user routes", () => {
    const sections = userNavSections();
    expect(activeNavPath("/user", sections)).toBe("/user");
    expect(activeNavPath("/user/jobs", sections)).toBe("/user/jobs");
    expect(activeNavPath("/hire/ats/candidates/1", sections)).toBe("/hire/ats");
  });
});

describe("Super Admin sidebar config", () => {
  it("is platform administration plus the Hire platform console", () => {
    expect(superAdminNavSections.map((s) => [s.title, s.items.map((i) => i.title)])).toEqual([
      ["Platform", ["Dashboard", "Admins", "Subscriptions", "Analytics", "Global Database", "Features", "Audit logs", "Website Enquiries"]],
      ["PIE Hire", ["Hire Admin"]],
      ["Workspace", ["Settings"]],
    ]);
    expect(superAdminNavSections.every((s) => !s.feature && s.items.every((i) => !i.feature))).toBe(true);
    expect(activeNavPath("/super-admin", superAdminNavSections)).toBe("/super-admin");
    expect(activeNavPath("/hire/admin", superAdminNavSections)).toBe("/hire/admin");
  });
});
