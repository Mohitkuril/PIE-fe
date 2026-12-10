import { Navigate, Route, Routes } from "react-router-dom";

/** Where each old Hire site page now lives on the home page. */
const HIRE_SITE_REDIRECTS: Record<string, string> = {
  platform: "/#hire-platform",
  integrity: "/#hire-integrity",
  "access-layers": "/#hire-access",
  contact: "/#contact",
};

/** Keeps old `/hire/site/*` links working: mounted by root at `/hire/site/*`, sends each to its home section. */
export default function HireSiteRedirect() {
  return (
    <Routes>
      {Object.entries(HIRE_SITE_REDIRECTS).map(([path, to]) => (
        <Route key={path} path={path} element={<Navigate to={to} replace />} />
      ))}
      <Route path="*" element={<Navigate to="/#hire" replace />} />
    </Routes>
  );
}
