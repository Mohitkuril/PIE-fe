// Local development for the PIE micro frontends (@originjs/vite-plugin-federation).
//
// That plugin only produces remoteEntry.js from a build, so every app runs from a development build:
//   1. build each app once into <app>/dist-dev (skipped when dist-dev is newer than its sources),
//      a few at a time (BUILD_JOBS, default 2) to keep memory low;
//   2. serve every dist-dev on the app's fixed port from this one process (see scripts/apps.mjs),
//      with /api proxied to pie-backend on :8000 and CORS open so root can load the remotes;
//   3. rebuild an app when its src/ (or a workspace package it depends on) changes.
// Refresh the browser after a rebuild. Remotes are built with --base http://localhost:<port>/ so the
// shell loads their chunks from their own port. Production builds (`pnpm build`) go to <app>/dist.
//
// Usage: node scripts/dev.mjs [app ...]   (default: every app in scripts/apps.mjs)
import { spawn } from "node:child_process";
import { createReadStream, existsSync, readFileSync, readdirSync, statSync, watch, writeFileSync } from "node:fs";
import { createServer, request } from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { APPS } from "./apps.mjs";

process.env.LOCAL_DEV = "1"; // root/vite.config.mjs: load remotes from localhost
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = "dist-dev";
const STAMP = ".built";
const JOBS = Number(process.env.BUILD_JOBS) || 2;
const BACKEND = { host: "localhost", port: 8000 };
const TYPES = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".webp": "image/webp",
  ".woff": "font/woff", ".woff2": "font/woff2", ".wasm": "application/wasm", ".map": "application/json", ".txt": "text/plain",
};

const requested = process.argv.slice(2);
const unknown = requested.filter((a) => !APPS.some((x) => x.name === a));
if (unknown.length) throw new Error(`unknown app(s): ${unknown.join(", ")}`);
// Remotes first so their remoteEntry.js exists before the shell is opened.
const apps = APPS.filter((a) => !requested.length || requested.includes(a.name)).sort((a, b) => (a.name === "root") - (b.name === "root"));

const log = (app, line) => process.stdout.write(`[${app}] ${line}\n`);
const workspaceDeps = (app) =>
  Object.keys(JSON.parse(readFileSync(path.join(repo, app, "package.json"), "utf8")).dependencies ?? {})
    .filter((d) => d.startsWith("@pie/"))
    .map((d) => d.slice("@pie/".length));

function newestMtime(dir) {
  if (!existsSync(dir)) return 0;
  let newest = statSync(dir).mtimeMs;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith("dist")) continue;
    const p = path.join(dir, e.name);
    newest = Math.max(newest, e.isDirectory() ? newestMtime(p) : statSync(p).mtimeMs);
  }
  return newest;
}

function sourcesOf(app) {
  return [path.join(repo, app), ...workspaceDeps(app).map((p) => path.join(repo, "packages", p, "src"))];
}

function upToDate(app) {
  const stamp = path.join(repo, app, OUT_DIR, STAMP);
  if (!existsSync(stamp)) return false;
  return statSync(stamp).mtimeMs > Math.max(...sourcesOf(app).map(newestMtime));
}

function viteBin(appDir) {
  const require = createRequire(path.join(appDir, "package.json"));
  return path.join(path.dirname(require.resolve("vite/package.json")), "bin", "vite.js");
}

// One build at a time per app, at most JOBS builds at once.
let running = 0;
const queue = [];
const state = new Map(); // app -> "building" | "again"
function build({ name, port }) {
  return new Promise((resolve) => {
    queue.push({ name, port, resolve });
    pump();
  });
}
function pump() {
  while (running < JOBS && queue.length) {
    const job = queue.shift();
    running++;
    runBuild(job).then((ok) => {
      running--;
      job.resolve(ok);
      pump();
    });
  }
}
function runBuild({ name, port }) {
  const cwd = path.join(repo, name);
  const base = name === "root" ? [] : ["--base", `http://localhost:${port}/`];
  const args = ["build", "--mode", "development", "--outDir", OUT_DIR, "--emptyOutDir", "--minify", "false", ...base];
  log(name, "building...");
  const started = Date.now();
  return new Promise((resolve) => {
    // Production React (NODE_ENV) in every app keeps the one shared React identical across builds.
    const child = spawn(process.execPath, [viteBin(cwd), ...args], { cwd, env: { ...process.env, NODE_ENV: "production" }, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (d) => (output += d));
    child.stderr.on("data", (d) => (output += d));
    child.on("exit", (code) => {
      if (code === 0) {
        writeFileSync(path.join(cwd, OUT_DIR, STAMP), "");
        log(name, `built in ${((Date.now() - started) / 1000).toFixed(1)}s`);
      } else {
        log(name, `build failed (exit ${code}):\n${output.trim().split(/\r?\n/).slice(-15).join("\n")}`);
      }
      resolve(code === 0);
    });
  });
}

function proxy(req, res) {
  const upstream = request({ ...BACKEND, method: req.method, path: req.url, headers: { ...req.headers, host: `${BACKEND.host}:${BACKEND.port}` } }, (r) => {
    res.writeHead(r.statusCode ?? 502, r.headers);
    r.pipe(res);
  });
  upstream.on("error", () => {
    if (!res.headersSent) res.writeHead(502, { "Content-Type": "text/plain" });
    res.end("pie-backend is not reachable on :8000");
  });
  req.pipe(upstream);
}

function serve({ name, port }) {
  const dir = path.join(repo, name, OUT_DIR);
  const server = createServer((req, res) => {
    if (req.url.startsWith("/api")) return proxy(req, res);
    let file = path.normalize(path.join(dir, decodeURIComponent(req.url.split("?")[0])));
    if (!file.startsWith(dir)) return res.writeHead(403).end();
    if (!existsSync(file) || statSync(file).isDirectory()) {
      // Single-page app: unknown paths get index.html; missing assets stay 404.
      if (path.extname(file) && path.extname(file) !== ".html") return res.writeHead(404, { "Access-Control-Allow-Origin": "*" }).end();
      file = path.join(dir, "index.html");
      if (!existsSync(file)) return res.writeHead(503, { "Content-Type": "text/plain" }).end(`${name} has no build yet`);
    }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
    });
    createReadStream(file).pipe(res);
  });
  server.on("error", (e) => {
    log(name, `cannot listen on ${port}: ${e.message}`);
    process.exit(1);
  });
  server.listen(port, () => log(name, `http://localhost:${port}/`));
}

function rebuildOnChange(app) {
  const rebuild = async () => {
    if (state.get(app.name)) return state.set(app.name, "again");
    state.set(app.name, "building");
    do {
      state.set(app.name, "building");
      await build(app);
    } while (state.get(app.name) === "again");
    state.delete(app.name);
  };
  let timer;
  for (const dir of sourcesOf(app.name).map((d) => (d.endsWith("src") ? d : path.join(d, "src")))) {
    if (!existsSync(dir)) continue;
    watch(dir, { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(rebuild, 300);
    });
  }
}

const stale = apps.filter((a) => !upToDate(a.name));
const remotes = apps.filter((a) => a.name !== "root");
await Promise.all(remotes.map(async (a) => (stale.includes(a) ? build(a) : true)));
const root = apps.find((a) => a.name === "root");
if (root && stale.includes(root)) await build(root);
for (const a of apps) {
  serve(a);
  rebuildOnChange(a);
}
console.log(`\nPIE dev is up (${apps.length} apps). Edits rebuild the app they belong to; refresh the browser to see them. Ctrl+C stops everything.\n`);
