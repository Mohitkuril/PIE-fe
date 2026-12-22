import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import type { Plugin } from "vite";
import { APPS as APP_LIST } from "./scripts/apps.mjs";

const APPS = APP_LIST.map((a) => a.name);

/** Resolve `@/` from the importing micro frontend's (or package's) `src/` directory. */
function aliasAtFromImporter(): Plugin {
  const appSrc = new RegExp(`^(.*/(?:${APPS.join("|")}|packages/[^/]+)/src)/`);
  return {
    name: "alias-at-from-importer",
    resolveId(id, importer) {
      if (!id.startsWith("@/") || !importer) return;
      const m = importer.replaceAll("\\", "/").match(appSrc);
      if (!m) return;
      return this.resolve(path.join(m[1], id.slice(2)), importer, { skipSelf: true });
    },
  };
}

// One test run for the whole workspace: tests live next to their code in every app
// (scripts/apps.mjs) and packages/*. Each micro frontend's vite.config.mjs also carries the same `test`
// settings (jsdom, globals, ./vitest.setup.mjs) for running its tests on their own.
export default defineConfig({
  plugins: [react(), aliasAtFromImporter()],
  test: {
    // Mirror production expose paths for shell tests without starting 28 Vite servers.
    alias: {
      ...Object.fromEntries(APPS.filter(name => name !== "root").map(name => [
        name + "/pages", path.resolve(name, "src/views/index.ts"),
      ])),
    },
    environment: "jsdom",
    globals: true,
    setupFiles: ["./packages/config/vitest.setup.ts"],
    include: [`{${APPS.join(",")}}/src/**/*.{test,spec}.{ts,tsx}`, "packages/*/src/**/*.{test,spec}.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/dist/**", "**/dist-dev/**"],
  },
});
