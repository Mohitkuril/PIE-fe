# Deployment

## How it is hosted

The production frontend is https://pie-plutus.vercel.app/. Vercel (`vercel.json`) builds with `pnpm run build` and serves `root/dist`.
One AWS Amplify app can serve the same folder:


```
root/dist/
├── index.html, remoteEntry.js, *.js, *.css   the shell (root app)
├── customHttp.yml                            cache headers
└── remotes/
    ├── auth/remoteEntry.js + files
    ├── dashboard/remoteEntry.js + files
    └── ... one folder per app in scripts/apps.mjs
```

`pnpm build` builds every app (root, auth and one app per sidebar screen; list in `scripts/apps.mjs`) and `scripts/assemble-dist.mjs` copies each remote into
`root/dist/remotes/<name>/`. The shell loads them from `/remotes/<name>/remoteEntry.js`
(written in `root/vite.config.mjs`). On Vercel that is `https://pie-plutus.vercel.app/remotes/<name>/remoteEntry.js`.
`vercel.json` does not rewrite `/remotes/**` or existing asset files to `index.html`. Each `remoteEntry.js` is served as JavaScript, is not cached, and allows CORS.

## Build steps (amplify.yml and .gitlab-ci.yml)

```
pnpm install --frozen-lockfile
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run verify:dist
```

If any step fails, nothing is deployed and the live site stays as it is.
`verify:dist` checks that every `remoteEntry.js` exists, has no localhost URLs, uses relative
paths, and that all apps share one copy of React.

## Settings in Amplify or Vercel

Set these in the Amplify or Vercel project (Environment Variables). Never commit values.

- `VITE_API_BASE_URL`: the backend API address for that branch. If unset, a production build uses `https://api.piehire.com/api/v1`.
- `VITE_PUBLIC_ORIGIN`: optional, the site address used in assessment links. If unset, the current site is used (`https://pie-plutus.vercel.app` on Vercel).
- `TARGET_BRANCH`: optional; `main` means production.

The backend must allow the frontend origin in `CORS_ORIGINS` (add `https://pie-plutus.vercel.app`). That is a backend setting, not a Vercel `VITE_*` key.

## Cache headers

`customHttp.yml`: `index.html` and every `remoteEntry.js` are never cached, so a new deploy shows
at once. Other `.js` / `.css` files have a hash in their name and are cached for a year.

## Local dev vs production

`pnpm dev` (scripts/dev.mjs) sets `LOCAL_DEV=1`, so the shell loads the remotes from
`http://localhost:<port>/` (ports in `scripts/apps.mjs`). Production builds load them from `/remotes/<name>/`.

Each remote's base path is set by its scripts, not in `vite.config.mjs`: `build` uses
`--base /remotes/<name>/` and `scripts/dev.mjs` uses `--base http://localhost:<port>/`. The base must be
absolute; a relative `./` base makes the federation CSS loader build broken URLs on `localhost`
(`verify:dist` checks this).

## Docker (optional)

`root/Dockerfile` builds the same `root/dist` and serves it with nginx:

```
docker build -f root/Dockerfile --build-arg TARGET_BRANCH=main -t pie-shell .
```

## Hosting each app on its own domain

Not used today. To do it, deploy each app's `dist` folder separately, then in `root/vite.config.mjs`
switch the `remotes` entries to the commented `https://<name>...piehire.com/remoteEntry.js` lines.
