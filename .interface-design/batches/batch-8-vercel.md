# Batch 8: Vercel deploy paths (7 Dec 2026)

Priyanka's frontend is at https://pie-plutus.vercel.app/. The live site was serving `index.html` for `/remotes/**/remoteEntry.js` (wrong content type), which crashes the shell.

Backup: `%TEMP%\pie-vercel-backup-20261207-224522` (+ .zip). Package tag vercel.

## Done
- Root remotes stay same-origin: `/remotes/<name>/remoteEntry.js` in production (that is `https://pie-plutus.vercel.app/remotes/<name>/remoteEntry.js` on Vercel) and `http://localhost:<port>/remoteEntry.js` when `LOCAL_DEV=1`. Vite configs cleaned to the flat SignalX style. No `base:` in remote configs; each remote's `package.json` `build` still uses `--base /remotes/<name>/`.
- `vercel.json`: `pnpm run build` + `root/dist`; `/remotes/:path*` is not rewritten to `index.html`; `remoteEntry.js` is JavaScript, no-cache, CORS `*`.
- Docs: `docs/mfe-deployment.md`. Vercel env keys: `VITE_API_BASE_URL`, `VITE_PUBLIC_ORIGIN` (optional), `TARGET_BRANCH` (optional). Backend `CORS_ORIGINS` must include `https://pie-plutus.vercel.app`.

Nothing was deployed.
