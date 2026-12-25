import {
  LayoutDashboard, FileText, Users, Upload, GitCompare, UserCog, CreditCard, Coins, Mail, Settings, BarChart3, Database, ToggleRight, ClipboardList,
} from "lucide-react";
import type { FeatureCode } from "@pie/auth";
import { hireNavItems, type SidebarItem } from "./hireNav";

/**
 * Admin sidebar: flat, grouped sections (no accordion, no lock icons). A section or item with a
 * `feature` renders only when the Admin has that feature in `/auth/me`; unassigned modules are simply
 * absent. The backend still enforces every route with `require_feature(...)`.
 */
export type NavSectionId = "core" | "screening" | "hire" | "enhancements" | "integrations" | "workspace" | "platform" | "hire-platform";

export interface NavItem extends SidebarItem {
  /** Paths (exact, or as a prefix followed by "/") that keep this item highlighted. Defaults to `[path]`. */
  match?: string[];
  feature?: FeatureCode;
}

export interface NavSection {
  id: NavSectionId;
  title: string;
  feature?: FeatureCode;
  items: NavItem[];
}

function hire(path: string, title?: string): NavItem {
  const item = hireNavItems.find((i) => i.path === path);
  if (!item) throw new Error(`Unknown Hire nav path ${path}`);
  return { title: title ?? item.title, path: item.path, icon: item.icon, match: item.match };
}

export const adminNavSections: NavSection[] = [
  {
    id: "core",
    title: "Core",
    items: [
      { title: "Dashboard", path: "/admin", icon: LayoutDashboard },
      { title: "Job Descriptions", path: "/admin/jobs", icon: FileText },
      { title: "Candidates", path: "/admin/candidates", icon: Users },
    ],
  },
  {
    id: "screening",
    title: "PIE Screening",
    feature: "PIE",
    items: [
      { title: "CV Analysis", path: "/admin/analysis", icon: Upload },
      { title: "Compare", path: "/admin/compare", icon: GitCompare },
    ],
  },
  {
    id: "hire",
    title: "PIE Hire",
    feature: "HIRE",
    items: [hire("/hire/dashboard"), hire("/hire/ats"), hire("/hire/ats/intelligence"), hire("/hire/c2h")],
  },
  {
    id: "enhancements",
    title: "Enhancements",
    feature: "HIRE",
    items: [hire("/hire/enhancements"), hire("/hire/candidate-enhancements")],
  },
  {
    id: "integrations",
    title: "API & Integrations",
    feature: "HIRE",
    items: [hire("/hire/ats/integrations"), hire("/hire/enhancement-api")],
  },
  {
    id: "workspace",
    title: "Workspace",
    items: [
      { title: "Team Management", path: "/admin/team-management", icon: UserCog },
      { title: "Credits", path: "/admin/credits", icon: Coins },
      { title: "Invitations", path: "/admin/invitations", icon: Mail },
      { title: "Subscription", path: "/admin/subscription", icon: CreditCard },
      { title: "Settings", path: "/admin/settings", icon: Settings },
      { ...hire("/hire/admin"), feature: "HIRE" },
    ],
  },
];

const HIRE_WORKSPACE_ITEMS = [hire("/hire/dashboard"), hire("/hire/ats"), hire("/hire/ats/intelligence"), hire("/hire/c2h")];

/**
 * Company user (team member) sidebar, same grouping as the Admin's. Features are inherited from the Admin;
 * Viewers are read-only, so Compare and the API / integration settings are left out for them.
 * `credits` adds the Credits item for roles that may open /user/credits; team and Hire Admin screens stay with the Admin.
 */
export function userNavSections({ viewer = false, credits = false }: { viewer?: boolean; credits?: boolean } = {}): NavSection[] {
  const sections: NavSection[] = [
    {
      id: "core",
      title: "Core",
      items: [
        { title: "Dashboard", path: "/user", icon: LayoutDashboard },
        { title: "Job Descriptions", path: "/user/jobs", icon: FileText },
        { title: "Candidates", path: "/user/candidates", icon: Users },
      ],
    },
    {
      id: "screening",
      title: "PIE Screening",
      feature: "PIE",
      items: [
        { title: "CV Analysis", path: "/user/analysis", icon: Upload },
        ...(viewer ? [] : [{ title: "Compare", path: "/user/compare", icon: GitCompare }]),
      ],
    },
    { id: "hire", title: "PIE Hire", feature: "HIRE", items: HIRE_WORKSPACE_ITEMS },
    { id: "enhancements", title: "Enhancements", feature: "HIRE", items: [hire("/hire/enhancements"), hire("/hire/candidate-enhancements")] },
    ...(viewer ? [] : [{ id: "integrations" as const, title: "API & Integrations", feature: "HIRE" as const, items: [hire("/hire/ats/integrations"), hire("/hire/enhancement-api")] }]),
    {
      id: "workspace",
      title: "Workspace",
      items: [
        ...(credits ? [{ title: "Credits", path: "/user/credits", icon: Coins }] : []),
        { title: "Settings", path: "/user/settings", icon: Settings },
      ],
    },
  ];
  return sections;
}

/**
 * Super Admin sidebar: platform administration, never feature-gated. Tenant workspaces (ATS, C2H ...) belong to
 * each Admin, so Hire shows only its platform console (analytics, forensics, workspace classification).
 */
export const superAdminNavSections: NavSection[] = [
  {
    id: "platform",
    title: "Platform",
    items: [
      { title: "Dashboard", path: "/super-admin", icon: LayoutDashboard },
      { title: "Admins", path: "/super-admin/admins", icon: Users },
      { title: "Subscriptions", path: "/super-admin/subscriptions", icon: CreditCard },
      { title: "Analytics", path: "/super-admin/analytics", icon: BarChart3 },
      { title: "Global Database", path: "/super-admin/global-database", icon: Database },
      { title: "Features", path: "/super-admin/features", icon: ToggleRight },
      { title: "Audit logs", path: "/super-admin/audit-logs", icon: ClipboardList },
      { title: "Website Enquiries", path: "/super-admin/website-enquiries", icon: Mail },
    ],
  },
  { id: "hire-platform", title: "PIE Hire", items: [hire("/hire/admin")] },
  { id: "workspace", title: "Workspace", items: [{ title: "Settings", path: "/super-admin/settings", icon: Settings }] },
];

/** Sections (and items) the Admin may see, given a feature predicate such as `(c) => hasFeature(user, c)`. */
export function visibleNavSections(sections: NavSection[], allowed: (code: FeatureCode) => boolean): NavSection[] {
  return sections
    .filter((section) => !section.feature || allowed(section.feature))
    .map((section) => ({ ...section, items: section.items.filter((item) => !item.feature || allowed(item.feature)) }))
    .filter((section) => section.items.length > 0);
}

// Roots only highlight on an exact match ("/admin" must not light up for "/admin/report/5").
const EXACT_ONLY = new Set(["/admin", "/hire", "/user", "/super-admin"]);

function normalise(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/** Path of the sidebar item to highlight for `pathname` (longest matching pattern wins), or null. */
export function activeNavPath(pathname: string, sections: NavSection[]): string | null {
  const path = normalise(pathname);
  let best: { path: string; length: number } | null = null;
  for (const section of sections) {
    for (const item of section.items) {
      for (const pattern of item.match ?? [item.path]) {
        const hit = path === pattern || (!EXACT_ONLY.has(pattern) && path.startsWith(`${pattern}/`));
        if (hit && pattern.length > (best?.length ?? -1)) best = { path: item.path, length: pattern.length };
      }
    }
  }
  return best?.path ?? null;
}
