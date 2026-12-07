// Hire screens whose job moved to PIE: Hire's own staff provisioning ("invites" with access codes),
// recruiter suspend/reactivate and organisation create/suspend duplicated PIE Team Management,
// Invitations and the Super Admin Admins screen. Their old routes redirect here by role.
export type ManagedKind = "team" | "invites" | "organisations";
type Role = "super_admin" | "admin" | "user";

export const PIE_MANAGED_LINKS = {
  admin: [
    { label: "Team Management", to: "/admin/team-management", hint: "Add team members, roles (Analyzer / Viewer) and activate or deactivate access" },
    { label: "Invitations", to: "/admin/invitations", hint: "Invite people to your workspace" },
  ],
  super_admin: [
    { label: "Admins", to: "/super-admin/admins", hint: "Create companies (each gets its Hire organisation), block or unblock them" },
    { label: "Features", to: "/super-admin/features", hint: "Turn PIE / PIE Hire on or off per Admin" },
  ],
} as const;

const TARGETS: Record<ManagedKind, Record<Role, string>> = {
  team: { admin: "/admin/team-management", super_admin: "/super-admin/admins", user: "/user" },
  invites: { admin: "/admin/invitations", super_admin: "/super-admin/admins", user: "/user" },
  organisations: { admin: "/hire/admin", super_admin: "/super-admin/admins", user: "/user" },
};

/** Old Hire admin paths (relative to /hire) and the kind of PIE screen that replaces each. */
export const RETIRED_HIRE_ROUTES: Array<[string, ManagedKind]> = [
  ["admin/recruiters", "team"],
  ["admin/team", "team"],
  ["recruiters", "team"],
  ["team", "team"],
  ["admin/invites", "invites"],
  ["admin/invitations", "invites"],
  ["invites", "invites"],
  ["invitations", "invites"],
  ["admin/organisations", "organisations"],
  ["admin/organizations", "organisations"],
  ["admin/access", "organisations"],
  ["organisations", "organisations"],
  ["organizations", "organisations"],
];

export function pieTargetFor(kind: ManagedKind, role: string | undefined): string {
  const r: Role = role === "super_admin" || role === "admin" ? role : "user";
  return TARGETS[kind][r];
}
