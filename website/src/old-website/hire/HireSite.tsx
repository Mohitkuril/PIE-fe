import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./Home";
import Platform from "./Platform";
import AccessLayers from "./AccessLayers";
import Integrity from "./Integrity";
import Contact from "./Contact";

/** Public marketing pages for PIE Hire, mounted at `/old/hire/site/*`. */
export default function HireSite() {
  return (
    <div className="hire-app">
      <Routes>
        <Route index element={<Home />} />
        <Route path="platform" element={<Platform />} />
        <Route path="access-layers" element={<AccessLayers />} />
        <Route path="integrity" element={<Integrity />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="." replace />} />
      </Routes>
    </div>
  );
}
