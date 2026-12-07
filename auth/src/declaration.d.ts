// Contract of what this remote exposes to the PIE shell as "auth/pages"
// (declared for the shell in root/src/declaration.d.ts; keep the two in sync).
export type ExposedPages = typeof import("./views/index");
