import { Navigate, Route, Routes } from "react-router-dom";
import OldHome from "./home/New";
import HireSite from "./hire/HireSite";

/**
 * The website as it was before the PieHire redesign, kept as an archive at `/old`.
 * The PIE home is `/old`; the Hire site is `/old/hire/site/*`. Its styles are scoped to `.old-site-shell`.
 */
export default function OldWebsite() {
  return (
    <Routes>
      <Route index element={<OldHome />} />
      <Route path="hire/site/*" element={<HireSite />} />
      <Route path="*" element={<Navigate to="/old" replace />} />
    </Routes>
  );
}
