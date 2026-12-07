// Copies each remote's build into root/dist/remotes/<name>/ so one Amplify app (serving root/dist)
// hosts the shell and every remote (scripts/apps.mjs). Run by `pnpm build`.
import { cpSync, existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { REMOTES } from "./apps.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rootDist = path.join(repo, "root", "dist");
if (!existsSync(rootDist)) throw new Error("root/dist is missing; build the root app first");

for (const name of REMOTES) {
  const from = path.join(repo, name, "dist");
  if (!existsSync(from)) throw new Error(`${name}/dist is missing; build that remote first`);
  const to = path.join(rootDist, "remotes", name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  console.log(`copied ${name}/dist -> root/dist/remotes/${name}`);
}

cpSync(path.join(repo, "customHttp.yml"), path.join(rootDist, "customHttp.yml"));
console.log("copied customHttp.yml -> root/dist/customHttp.yml");
