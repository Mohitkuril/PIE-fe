# root: the shell app (port 5173)

The page the browser opens. It draws the layout and sidebar, decides which page to show
for each URL, and loads the page from the auth app or the screen's own app (see `scripts/apps.mjs`).

- `src/Router.tsx`: every URL and the page it shows.
- `src/layout/`: layouts for Super Admin, Admin, User and the Hire workspace, plus the sidebar (`layout/nav/`).
- `src/store/navConfig.ts`: sidebar items for each role. `store/hireNav.ts`: Hire menu.
- `src/components/RemotePage.tsx`: loads a page from another app, with loading and error states.
- `src/components/FeatureGate.tsx`: hides a page when PIE or PIE Hire is switched off.
- `src/views/NotFound.tsx`: the 404 page. The public website (the PieHire home at `/`, and the redirect for old `/hire/site/*` links) comes from the `website` remote.
- `src/declaration.d.ts`: types for the pages that come from each remote (`auth/pages`, `dashboard/pages`, ...).

Run with `pnpm dev` from the repo root. `pnpm dev:root` starts only this app; the other three must be running.
