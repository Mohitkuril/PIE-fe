import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "@pie/auth";
import { ShellCaption, WorkspaceShell } from "./WorkspaceShell";
import { superAdminNavSections } from "../store/navConfig";

export default function SuperAdminLayout({ children }: { children?: ReactNode } = {}) {
  const { user } = useAuth();
  return (
    <WorkspaceShell
      subtitle={<ShellCaption>Super Admin</ShellCaption>}
      sections={superAdminNavSections}
      initials={user?.name?.charAt(0) || "S"}
    >
      {children ?? <Outlet />}
    </WorkspaceShell>
  );
}
