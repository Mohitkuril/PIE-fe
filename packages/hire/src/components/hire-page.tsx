import { useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@pie/auth";
import { mapPieRoleToHire, type HireRole } from "@pie/api-client";
import { saveSession } from "../utils/session-client";
import { HireWriteAccess } from "./write-guard";

/** Scoped Hire styles (the `hire-app` class in hire.css), shared by workspace and public candidate routes. */
export function HireProviders({ children }: { children: ReactNode }) {
  return <div className="hire-app">{children}</div>;
}

/** Keep ported screens that call readSession() in sync with the PIE login. */
function HireSessionBridge() {
  const { user, isAuthenticated } = useAuth();
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const token = localStorage.getItem("pie_access_token") || "";
    const role: HireRole = mapPieRoleToHire(user.originalRole || user.role);
    saveSession({
      token,
      user: {
        id: String(user.id),
        email: user.email,
        full_name: user.name,
        role,
      },
    });
  }, [user, isAuthenticated]);
  return null;
}

/** Signed-in Hire workspace around a screen: loading and signed-out states, view-only mode, session bridge. */
export function HireWorkspace({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="min-h-[50vh] w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // When a Hire app is opened on its own port, bounce to the shared PIE login.
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <button className="rounded-lg bg-primary px-4 py-2 text-primary-foreground" onClick={() => navigate("/")}>
          Sign in to PIE to open Hire
        </button>
      </div>
    );
  }

  return (
    <HireWriteAccess>
      <HireSessionBridge />
      {children}
    </HireWriteAccess>
  );
}
