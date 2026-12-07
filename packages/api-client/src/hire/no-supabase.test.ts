import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../");
const tokens = ["@" + "supabase", "VITE_" + "SUPABASE", "VITE_" + "HIRE_BACKEND"];
const banned = new RegExp(tokens.join("|"));

function walk(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "dist", ".git", "coverage", ".__mf__temp"].includes(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else if (/\.(ts|tsx|js|mjs|cjs|json|md|yml|yaml|example)$/.test(ent.name)) acc.push(p);
  }
  return acc;
}

describe("legacy Hire backend removed", () => {
  it("has zero leftover adapter or env references in source, config, and docs", () => {
    const files = [
      ...walk(path.join(repoRoot, "packages")),
      ...["root", "auth", "pie", "hire"].flatMap((app) => walk(path.join(repoRoot, app))),
      ...walk(path.join(repoRoot, "docs")),
      path.join(repoRoot, ".env.example"),
      path.join(repoRoot, "package.json"),
      path.join(repoRoot, "pnpm-workspace.yaml"),
    ].filter((p) => {
      if (!fs.existsSync(p)) return false;
      const base = path.basename(p);
      if (base === "pnpm-lock.yaml") return false;
      if (/\.(test|spec)\.(ts|tsx)$/.test(base)) return false;
      return true;
    });

    const hits: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      if (banned.test(text)) hits.push(path.relative(repoRoot, file));
    }
    expect(hits).toEqual([]);
  }, 60_000); // walks the whole repo; slow under a full parallel test run
});
