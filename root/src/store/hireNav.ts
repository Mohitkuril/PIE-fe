import {
  LayoutDashboard, Users, BrainCircuit, Plug, Wallet, Sparkles, UserRoundCheck, Code2, ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export interface SidebarItem {
  title: string;
  path: string;
  icon: LucideIcon;
}

export interface HireNavItem extends SidebarItem {
  /** Paths (exact or as a prefix followed by "/") that keep this item highlighted. */
  match: string[];
}

export const hireNavItems: HireNavItem[] = [
  { title: "Hire Dashboard", path: "/hire/dashboard", icon: LayoutDashboard, match: ["/hire", "/hire/dashboard", "/hire/jobs", "/hire/reports"] },
  { title: "ATS", path: "/hire/ats", icon: Users, match: ["/hire/ats"] },
  { title: "Intelligence", path: "/hire/ats/intelligence", icon: BrainCircuit, match: ["/hire/ats/intelligence", "/hire/ats/intelligence-settings"] },
  { title: "Integrations", path: "/hire/ats/integrations", icon: Plug, match: ["/hire/ats/integrations"] },
  { title: "C2H", path: "/hire/c2h", icon: Wallet, match: ["/hire/c2h"] },
  { title: "Enhancements", path: "/hire/enhancements", icon: Sparkles, match: ["/hire/enhancements", "/hire/enhancement-settings"] },
  { title: "Candidate Enhancements", path: "/hire/candidate-enhancements", icon: UserRoundCheck, match: ["/hire/candidate-enhancements"] },
  { title: "Enhancement API", path: "/hire/enhancement-api", icon: Code2, match: ["/hire/enhancement-api"] },
  { title: "Hire Admin", path: "/hire/admin", icon: ShieldCheck, match: ["/hire/admin"] },
];
