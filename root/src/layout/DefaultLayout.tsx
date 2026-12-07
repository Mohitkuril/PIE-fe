import type { ReactNode } from "react";
import { useAuth } from "@pie/auth";
import AdminLayout from "./AdminLayout";
import SuperAdminLayout from "./SuperAdminLayout";
import UserLayout from "./UserLayout";

/**
 * The signed-in user's own PIE layout (sidebar, header, credits) picked by role.
 * Used by routes that are shared across roles, such as the PIE Hire workspace, and exposed
 * to remotes as "router/DefaultLayout".
 */
export default function DefaultLayout({ children }: { children?: ReactNode }) {
  const { user } = useAuth();
  if (user?.role === "super_admin") return <SuperAdminLayout>{children}</SuperAdminLayout>;
  if (user?.role === "admin") return <AdminLayout>{children}</AdminLayout>;
  return <UserLayout>{children}</UserLayout>;
}
