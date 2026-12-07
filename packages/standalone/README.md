# @pie/standalone

Runs one micro frontend on its own, without the root app: `pnpm --filter ./<app> dev:standalone`.
Each app's `src/main.tsx` calls `renderStandalone(pages)`, which lists the exposed pages at `/` and
opens each one at `/<PageName>` inside the auth, query and theme providers.
