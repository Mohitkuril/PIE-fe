import { useEffect, type ReactNode } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { canWrite, hasFeature, useAuth } from "@pie/auth";
import { ShellCaption, WorkspaceShell } from "./WorkspaceShell";
import { userNavSections, visibleNavSections } from "../store/navConfig";

export default function UserLayout({ children }: { children?: ReactNode } = {}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const originalRole = user?.originalRole?.toUpperCase() || "";
  const isViewer = originalRole === "VIEWER" || !canWrite(user);
  const isAnalyzer = originalRole === "ANALYZER";

  useEffect(() => {
    if (isViewer) {
      if (
        location.pathname.startsWith("/user/compare") ||
        location.pathname.startsWith("/user/team-management") ||
        location.pathname.startsWith("/user/credits")
      ) {
        navigate("/user", { replace: true });
      }
    } else if (isAnalyzer) {
      if (
        location.pathname.startsWith("/user/team-management") ||
        location.pathname.startsWith("/user/credits")
      ) {
        navigate("/user", { replace: true });
      }
    }
  }, [user, location.pathname, navigate, isViewer, isAnalyzer]);

  // Team members inherit their Admin's features (PIE Screening needs PIE, PIE Hire needs HIRE).
  // Viewers and Analyzers are sent away from /user/credits above, so only other roles get the Credits item.
  const sections = visibleNavSections(
    userNavSections({ viewer: isViewer, credits: !isViewer && !isAnalyzer }),
    (code) => hasFeature(user, code),
  );

  return (
    <WorkspaceShell
      subtitle={<ShellCaption>User Workspace</ShellCaption>}
      sections={sections}
      initials={user?.name?.charAt(0) || "U"}
    >
      {children ?? <Outlet />}
    </WorkspaceShell>
  );
}
