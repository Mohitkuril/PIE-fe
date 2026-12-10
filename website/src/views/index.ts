// Exposed to the root app as "website/pages" (types in root/src/declaration.d.ts).
// The website ships its own stylesheet so a website change only needs this remote rebuilt.
import "../website.css";

export { default as WebsiteHome } from "./Home";
export { default as HireSiteRedirect } from "./HireSiteRedirect";
