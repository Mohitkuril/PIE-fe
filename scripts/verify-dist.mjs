// Verifies the assembled host dist (root/dist) is safe to deploy. Exits non-zero on any
// failure so Amplify / CI keep the previous live version.
//
// Layout (@originjs/vite-plugin-federation, build.assetsDir ""):
//   root/dist/index.html, root/dist/remoteEntry.js (the shell's own exposes), root/dist/*.js|css
//   root/dist/remotes/<name>/remoteEntry.js + that remote's chunks, side by side
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { REMOTES } from "./apps.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.resolve(root, process.argv.includes("--qa") ? "node_modules/.cache/pie-final-shell" : "root/dist");
const remotes = REMOTES;
const errors = [];

const fail = (msg) => errors.push(msg);
const read = (p) => readFileSync(p, "utf8");
const sizeOf = (p) => statSync(p).size;
const rel = (p) => path.relative(root, p).replaceAll(path.sep, "/");
const LOCALHOST = /https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?/i;

if (!existsSync(dist)) {
  console.error("verify-dist failed: root/dist is missing; run `pnpm run build` first");
  process.exit(1);
}

function looksLikeHtml(text) {
  const head = text.trim().slice(0, 512);
  return /<!doctype html/i.test(head) && /<html[\s>]/i.test(text);
}

function looksLikeJs(text) {
  const t = text.trim();
  if (!t) return false;
  const head = t.slice(0, 256);
  if (head.startsWith("<") || /<!doctype/i.test(head) || /<html[\s>]/i.test(head)) return false;
  return /\b(import|export|function|const|let|var|=>|from)\b/.test(t);
}

function isExternal(ref) {
  return !ref || ref.startsWith("data:") || ref.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(ref) || ref.startsWith("//");
}

/** Relative module/asset references in built JS: from"./x.js", import("./x.js"), "./x.css", "../x.js". */
function relativeRefs(js) {
  const refs = new Set();
  for (const m of js.matchAll(/["'`](\.\.?\/[^"'`?#\s]+\.(?:js|mjs|css|wasm|json))["'`]/g)) refs.add(m[1]);
  return [...refs];
}

/** Checks that every local file referenced from `source` exists inside the deploy directory. */
function checkRefs(refs, baseDir, label) {
  for (const raw of refs) {
    if (isExternal(raw)) continue;
    const stripped = raw.split("?")[0].split("#")[0];
    const resolved = stripped.startsWith("/")
      ? path.join(dist, stripped.replace(/^\/+/, ""))
      : path.normalize(path.join(baseDir, stripped));
    if (!path.extname(resolved)) continue;
    const relToDist = path.relative(dist, resolved);
    if (relToDist.startsWith("..") || path.isAbsolute(relToDist)) {
      fail(`${label} has a path outside the deploy directory: ${raw}`);
      continue;
    }
    if (!existsSync(resolved)) {
      fail(`${label} references missing file: ${raw} (expected ${relToDist.replaceAll(path.sep, "/")})`);
    }
  }
}

function checkEntry(entry, label, { remote }) {
  if (!existsSync(entry) || sizeOf(entry) === 0) {
    fail(`${label} is missing or empty`);
    return;
  }
  const js = read(entry);
  if (!looksLikeJs(js)) fail(`${label} is not valid JavaScript (empty, HTML, or missing module syntax)`);
  if (!/__federation_shared__/.test(js) || !/\bget\b/.test(js) || !/\binit\b/.test(js)) {
    fail(`${label} does not look like an @originjs/vite-plugin-federation remote entry (get/init/shared scope missing)`);
  }
  if (LOCALHOST.test(js)) fail(`${label} contains localhost URLs; this build would break in production`);
  if (remote) {
    // Remotes are served under /remotes/<name>/, so site-root paths would 404 or collide with the shell.
    if (/(['"`])\/(?:assets\/|__federation_|[\w@.-]+\.(?:js|css)\1)/.test(js)) {
      fail(`${label} contains root-absolute asset paths; remotes must be built with --base /remotes/<name>/ (see the remote's package.json build script)`);
    }
    // A relative CSS base ("./") makes exposed styles 404 when the shell loads the remote.
    if (/lastIndexOf\(\s*["']remoteEntry\.js["']\s*\)\s*\)\s*[,;]\s*(?:const\s+)?[\w$]+\s*=\s*(["'])\.\/\1/.test(js)) {
      fail(`${label} still uses a relative CSS base; exposed styles would 404 on http://localhost (build the remote with --base /remotes/<name>/)`);
    }
  }
  checkRefs(relativeRefs(js), path.dirname(entry), label);
}

/**
 * Duplicate-React guard: code reachable from a remote's exposed modules must get React/ReactDOM
 * through the federation share scope (the shell's copy), never by importing the remote's own
 * bundled copy directly. Two Reacts on one page break hooks and context (AuthProvider, router).
 */
function checkSingletonReact(dir, label) {
  const files = new Set(readdirSync(dir));
  const localCopies = new Set();
  for (const f of files) {
    if (!/^__federation_shared_react(?:-dom)?-[\w-]{8}\.js$/.test(f)) continue;
    for (const ref of relativeRefs(read(path.join(dir, f)))) localCopies.add(path.normalize(path.join(dir, ref)));
  }
  if (!localCopies.size) {
    fail(`${label}: no shared react / react-dom chunks found; check the federation "shared" list`);
    return;
  }
  const queue = [...files].filter((f) => f.startsWith("__federation_expose_") && f.endsWith(".js")).map((f) => path.join(dir, f));
  if (!queue.length) fail(`${label}: no exposed modules (__federation_expose_*.js) found`);
  const seen = new Set(queue);
  while (queue.length) {
    const file = queue.shift();
    if (localCopies.has(file)) {
      fail(`${label}: ${path.basename(file)} (the remote's own React copy) is imported directly by exposed code`);
      continue;
    }
    for (const ref of relativeRefs(read(file))) {
      if (!ref.endsWith(".js")) continue;
      const next = path.normalize(path.join(path.dirname(file), ref));
      if (path.basename(next).startsWith("__federation_shared_") || seen.has(next) || !existsSync(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
}

// Shell
const indexPath = path.join(dist, "index.html");
if (!existsSync(indexPath) || sizeOf(indexPath) === 0) {
  fail("root/dist/index.html is missing or empty");
} else {
  const html = read(indexPath);
  if (!looksLikeHtml(html)) fail("root/dist/index.html is not valid HTML");
  if (LOCALHOST.test(html)) fail("root/dist/index.html contains localhost URLs; this build would break in production");
  checkRefs([...html.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)].map((m) => m[1]), dist, "root/dist/index.html");
  const entries = [...html.matchAll(/await import\("([^"]+\.js)"\)/g)].map(m => m[1]);
  const shell = html.match(/data-shell="([^"]+)"/)?.[1];
  if (!entries.includes(shell) || !entries.some(url => url.startsWith("/landing/"))) {
    fail("Missing shell or public homepage bootstrap in root/dist/index.html");
  }
  checkRefs(entries, dist, "homepage and shell bootstrap");
  if (!html.includes('id="public-markup"') || !html.includes('id="hero-title"') || !html.includes('id="website-css"')) {
    fail("Missing prerendered homepage or its styles");
  }
}
checkEntry(path.join(dist, "remoteEntry.js"), "root/dist/remoteEntry.js", { remote: false });
// Every built JS file (shell + remotes) must have had its federation placeholders filled in.
const walkJs = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walkJs(path.join(dir, e.name)) : e.name.endsWith(".js") ? [path.join(dir, e.name)] : [],
  );
for (const file of walkJs(dist)) {
  if (/__rf_(?:placeholder|var)__\w+/.test(read(file))) {
    fail(`${rel(file)} still contains an unreplaced @originjs/vite-plugin-federation placeholder (__rf_*)`);
  }
}
for (const f of readdirSync(dist)) {
  if (!f.endsWith(".js")) continue;
  const js = read(path.join(dist, f));
  if (/https?:\/\/localhost:5[12]\d\d/.test(js)) {
    fail(`root/dist/${f} points at a local dev server (localhost:5173+); build without --mode development`);
  }
}

// Remotes
for (const name of remotes) {
  const dir = path.join(dist, "remotes", name);
  const label = `root/dist/remotes/${name}/remoteEntry.js`;
  checkEntry(path.join(dir, "remoteEntry.js"), label, { remote: true });
  if (existsSync(dir)) checkSingletonReact(dir, rel(dir));
}

if (errors.length) {
  console.error(`verify-dist failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):\n${errors.map((e) => ` - ${e}`).join("\n")}`);
  process.exit(1);
}

console.log(
  `verify-dist ok: root/dist/index.html, root/dist/remoteEntry.js and ${remotes.length} remotes/<name>/remoteEntry.js are present, valid, relative, and share one React.`,
);
