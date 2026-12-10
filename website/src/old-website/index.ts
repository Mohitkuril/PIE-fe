// Exposed to the root app as "website/old" (types in root/src/declaration.d.ts).
// The archive is its own entry so its libraries (framer-motion, gsap, lenis) only load on /old.
import "../website.css";

export { default as OldWebsite } from "./OldWebsite";
