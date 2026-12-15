// Exposed to the root app as "website/pages" (types in root/src/declaration.d.ts).
// The website ships its own stylesheet so a website change only needs this remote rebuilt.
import { createElement, lazy } from "react";
import "../website.css";

export { default as WebsiteHome } from "./Home";
export { default as HireSiteRedirect } from "./HireSiteRedirect";

const New2Lazy = lazy(() => import("./New2"));

// Root lazy-loads each named export. Both routers already provide Suspense.
export function new2() {
  return createElement(New2Lazy);
}
