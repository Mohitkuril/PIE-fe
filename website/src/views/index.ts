// Exposed to the root app as "website/pages" (types in root/src/declaration.d.ts).
// The website ships its own stylesheet so a website change only needs this remote rebuilt.
import { lazy } from "react";
import "../website.css";

export { default as WebsiteHome } from "./Home";
export { default as HireSiteRedirect } from "./HireSiteRedirect";

// The standalone router uses the export name as the path. Load GSAP only on /new2.
export const new2 = lazy(() => import("./New2"));
