import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "@pie/auth";
import { RETIRED_HIRE_ROUTES, pieTargetFor, type ManagedKind } from "@pie/hire/utils/pie-managed";

/** Retired Hire admin screens (team, invites, organisations) open their PIE equivalent for the signed-in role. */
function ManagedInPieRedirect({ kind }: { kind: ManagedKind }) {
  const { user } = useAuth();
  return <Navigate to={pieTargetFor(kind, user?.role)} replace />;
}

/** Old Hire links under /hire that are not a screen: keep them working. Mounted at /hire/* by Router.tsx. */
export default function HireRedirects() {
  return (
    <Routes>
      {/* The job board is now a tab inside the recruiter dashboard. */}
      <Route path="jobs" element={<Navigate to="/hire/dashboard" replace />} />
      {RETIRED_HIRE_ROUTES.map(([path, kind]) => (
        <Route key={path} path={path} element={<ManagedInPieRedirect kind={kind} />} />
      ))}
      {/* Hire uses the shared PIE login. */}
      <Route path="login" element={<Navigate to="/" replace />} />
      <Route path="reset-password" element={<Navigate to="/forgot-password" replace />} />
      <Route path="*" element={<Navigate to="/hire/dashboard" replace />} />
    </Routes>
  );
}
