// Copies each remote's build into root/dist/remotes/<name>/ so one Amplify app (serving root/dist)
// hosts the shell and every remote (scripts/apps.mjs). Run by `pnpm build`.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { REMOTES } from "./apps.mjs";
import { buildPublic } from "../website/build-public.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootDist = path.resolve(repo, process.argv.includes("--qa") ? "node_modules/.cache/pie-final-shell" : "root/dist");
if (!existsSync(rootDist)) throw new Error("root/dist is missing; build the root app first");

for (const name of REMOTES) {
  const from = path.join(repo, name, "dist");
  if (!existsSync(from)) throw new Error(`${name}/dist is missing; build that remote first`);
  const to = path.join(rootDist, "remotes", name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  console.log(`copied ${name}/dist -> ${path.relative(repo, to)}`);
}

cpSync(path.join(repo, "customHttp.yml"), path.join(rootDist, "customHttp.yml"));
// Discover hashed chunks from this build only. Fetch public routes in parallel
// with the shell without evaluating a remote before federation is initialized.
function resources(name, entry) {
  const dir = path.join(rootDist, "remotes", name);
  const files = readdirSync(dir);
  const seen = new Set();
  function visit(file) {
    if (seen.has(file) || !files.includes(file)) return;
    seen.add(file);
    if (!file.endsWith(".js") || file === "remoteEntry.js") return;
    const source = readFileSync(path.join(dir, file), "utf8");
    for (const [, dependency] of source.matchAll(/(?:from\s*|import\s*)["']\.\/([\w.-]+\.js)["']/g)) {
      visit(dependency);
    }
  }
  visit("remoteEntry.js");
  files.filter(file => entry.test(file)).forEach(visit);
  return [...seen].map(file => `/remotes/${name}/${file}`);
}
const pages = resources("website", /^(?:__federation_expose_Pages-.*\.(js|css)|website-.*\.css)$/);
const login = resources("auth", /^__federation_expose_Pages-.*\.js$/);
// These shell singletons would otherwise be discovered via sequential dynamic imports.
const shared = [];
for (const dir of ["", "__federation_shared_@pie", "__federation_shared_@tanstack"]) {
  const folder = path.join(rootDist, dir);
  if (!existsSync(folder)) continue;
  for (const file of readdirSync(folder)) {
    if (/^(?:__federation_shared_react(?:-dom|-router-dom)?|auth|api-client|react-query|ui)-[\w-]+\.js$/.test(file)) {
      shared.push(path.posix.join("/", dir, file));
    }
  }
}
const htmlPath = path.join(rootDist, "index.html");
const { markup, client } = await buildPublic(rootDist);
const html = readFileSync(htmlPath, "utf8")
  .replace(/<link data-modulepreload="([^"]+)">/g, '<link rel="modulepreload" crossorigin href="$1">')
  .replace(/<script id="route-hints">[\s\S]*?<\/script>/, "")
  .replace(/<style id="website-css">[\s\S]*?<\/style>\s*<script id="website-css-scope">[\s\S]*?<\/script>/, "")
  .replace(/<!--home:start-->[\s\S]*?<!--home:end-->/, '<div id="root"></div>');
const shell = html.match(/<script type="module" crossorigin (?:src|data-shell)="([^"]+)"><\/script>/);
if (!shell || !html.includes('<div id="root"></div>')) throw new Error("Missing shell bootstrap");
const css = pages.filter(url => url.endsWith(".css"));
if (!css.length || !markup.includes("hero-title")) throw new Error("Missing public page assets");
// Inline the website CSS so the prerendered homepage is styled on the first paint.
// A <link> added later by JavaScript does not block painting, which showed the page unstyled.
const websiteCss = css.map(url => readFileSync(path.join(rootDist, url), "utf8")).join("\n");
if (/<\/style/i.test(websiteCss)) throw new Error("Website CSS cannot be inlined");
const websiteStyle = `<style id="website-css">${websiteCss}</style>
<script id="website-css-scope">
  if (location.pathname !== "/") document.getElementById("website-css").remove();
</script>`;
const shellHints = Array.from(html.matchAll(/<link rel="modulepreload" crossorigin href="([^"]+)">/g), m => m[1]);
const script = `<script id="route-hints">
  const home = location.pathname === "/";
  const routeAssets = ["/old", "/new", "/new2"].includes(location.pathname)
    ? ${JSON.stringify(pages)} : location.pathname === "/login" ? ${JSON.stringify(login)} : [];
  for (const url of home ? ${JSON.stringify([client])} : ${JSON.stringify([...shared, ...shellHints, shell[1]])}.concat(routeAssets)) {
    const link = document.createElement('link');
    link.rel = url.endsWith('.css') ? (home ? 'stylesheet' : 'preload') : 'modulepreload';
    if (link.rel === 'preload') link.as = 'style';
    link.href = url;
    document.head.appendChild(link);
  }
</script>`;
// Keep the normal shell on every other route. Only one React entry runs per document.
const body = `<!--home:start--><div id="root"></div>
<template id="public-markup">${markup}</template>
<script>
  const template = document.getElementById('public-markup');
  if (home) document.getElementById('root').append(template.content);
  template.remove();
</script>
<script type="module">
  if (home) await import(${JSON.stringify(client)});
  else await import(${JSON.stringify(shell[1])});
</script><!--home:end-->`;
writeFileSync(htmlPath, html
  .replace(shell[0], shell[0].replace(" src=", " data-shell="))
  .replace(/<link rel="modulepreload" crossorigin href="([^"]+)">/g, '<link data-modulepreload="$1">')
  .replace("</head>", () => websiteStyle + script + "</head>")
  .replace('<div id="root"></div>', () => body));
console.log("Assembled", path.relative(repo, rootDist));
