import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "website.css"), "utf8");
const code = css.replace(/\/\*[\s\S]*?\*\//g, "");

/** The text before each "{" outside @keyframes and at-rules: the selectors the file defines. */
function selectors() {
  const noKeyframes = code.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  return [...noKeyframes.matchAll(/([^{};]+)\{/g)]
    .map((m) => m[1].trim())
    .filter((p) => !p.startsWith("@"))
    .flatMap((p) => p.split(",").map((x) => x.trim()));
}

describe("website stylesheet", () => {
  it("emits only utilities and references the shared theme, so it can't restyle the app", () => {
    expect(code).toMatch(/@reference "@pie\/ui\/styles\.css";/);
    expect(code).toMatch(/\.piehire-site\s*\{\s*@tailwind utilities source\(none\);\s*\}/);
    expect(code).not.toContain('import "tailwindcss/utilities.css"');
    expect(code).not.toMatch(/@import "tailwindcss";|@import "@pie\/ui\/styles\.css"|:root|@theme/);
  });

  it("scans only the website's own files", () => {
    expect(code).toContain('@source "./";');
    expect(code).toContain('@source not "../../packages/ui/src";');
  });

  it("keeps every motion rule under a piehire- class and behind prefers-reduced-motion", () => {
    const own = selectors();
    expect(own.length).toBeGreaterThan(15);
    expect(own.filter((x) => !x.startsWith(".piehire-"))).toEqual([]);
    const motion = code.slice(code.indexOf("@media (prefers-reduced-motion: no-preference)"));
    for (const cls of ["piehire-reveal", "piehire-stagger", "piehire-word", "piehire-orbit", "piehire-scan"]) {
      expect(code.indexOf(`.${cls}`)).toBeGreaterThan(-1);
      expect(motion).toContain(`.${cls}`);
    }
    expect(code.slice(0, code.indexOf("@media (prefers-reduced-motion"))).not.toMatch(/animation:/);
  });
});
