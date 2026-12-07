import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "New.css"), "utf8");

/** The text before each "{": a selector list or an at-rule. */
function preludes(source: string) {
  const clean = source.replace(/\/\*[\s\S]*?\*\//g, "");
  return [...clean.matchAll(/([^{};]+)\{/g)].map((m) => m[1].trim());
}

describe("public website stylesheet", () => {
  it("keeps every rule inside .site-shell so it can't restyle the app (for example the --ink token)", () => {
    expect(css).not.toMatch(/:root\s*\{/);
    const selectors = preludes(css)
      .filter((p) => !p.startsWith("@"))
      .flatMap((p) => p.split(",").map((s) => s.trim()))
      .filter(Boolean);
    expect(selectors.length).toBeGreaterThan(50);
    expect(selectors.filter((s) => !s.startsWith(".site-shell"))).toEqual([]);
  });
});
