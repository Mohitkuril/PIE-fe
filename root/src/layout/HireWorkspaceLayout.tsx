import type { ReactNode } from "react";
import DefaultLayout from "./DefaultLayout";

/**
 * Wraps the authenticated PIE Hire workspace (`/hire/*`) in the signed-in user's own PIE layout,
 * so the PIE sidebar (with its PIE HIRE section) stays on screen. Public Hire routes do not use it.
 */
export default function HireWorkspaceLayout({ children }: { children: ReactNode }) {
  return <DefaultLayout>{children}</DefaultLayout>;
}
