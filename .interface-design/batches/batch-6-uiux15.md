# Batch 6: remove Mantine (7 Dec 2026)

Request from Priyanka: take Mantine out completely and keep PIE Hire on the `@pie/ui` Tailwind components ("Ink & Signal").

Backup: `%TEMP%\pie-uiux15-backup-20261207-205854` (+ .zip). Package tag uiux15.

## What Mantine was doing
No Hire screen rendered a Mantine component or used a Mantine hook; the ported screens already used `@pie/ui` and
`@pie/hire` parts. Mantine was only loaded by `HireProviders`: `MantineProvider` with a theme, plus its global CSS
(`@mantine/core/styles.layer.css`, a body reset in a `mantine` cascade layer). So no new `@pie/ui` primitive was needed.

## Done
- `HireProviders` (`packages/hire/src/components/hire-page.tsx`) is now only the scoped `<div className="hire-app">`.
  `packages/hire/src/utils/mantine-theme.ts` deleted. New test `hire-page.test.tsx`.
- `@layer theme, base, components, utilities;` in root and the 10 Hire app `App.css` files (no `mantine` layer).
  Root `App.css` lost the body rule that only undid Mantine's body reset (`@pie/ui` `styles.css` already sets it).
- `hire.css`: the dead `.mantine-Input-*` / `.mantine-Button-*` overrides removed.
- Theme: `applyTheme` (`packages/ui/src/lib/theme.ts`) and the pre-paint script in `root/index.html` no longer set
  `data-mantine-color-scheme`; class + `color-scheme` + the shared `vite-ui-theme` key are unchanged. Tests updated.
- Packages removed: `@mantine/core`, `@mantine/hooks` (packages/hire), `next-themes` (packages/ui, unused since batch 5).
  The lockfile also drops their sub-dependencies (`@floating-ui/*`, `react-number-format`, `tabbable`, `type-fest`, `tagged-tag`).
  No postcss-preset-mantine or vite config referenced Mantine.

## Not 1:1
- Mantine's body reset set `line-height: 1.55`; pages now use the Tailwind/PIE default (1.5) everywhere, the same
  as PIE pages before a Hire screen was opened.

## Size (Hire apps, dist JS + CSS)
- Before: 22,337 KB (CSS about 350 KB per app). After: 19,567 KB (CSS about 100 KB per app).
