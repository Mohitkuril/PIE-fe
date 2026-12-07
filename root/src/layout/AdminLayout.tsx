import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { hasFeature, useAuth } from "@pie/auth";
import { ShellCaption, WorkspaceShell } from "./WorkspaceShell";
import { adminNavSections, visibleNavSections } from "../store/navConfig";

export default function AdminLayout({ children }: { children?: ReactNode } = {}) {
  const { user } = useAuth();

  // Core and Workspace always; PIE Screening / PIE Hire groups only for the Admin's assigned features.
  const sections = visibleNavSections(adminNavSections, (code) => hasFeature(user, code));

  return (
    <WorkspaceShell
      subtitle={<ShellCaption>{user?.company || "Admin"}</ShellCaption>}
      sections={sections}
      initials={user?.name?.charAt(0) || "A"}
    >
      {children ?? <Outlet />}
    </WorkspaceShell>
  );
}
