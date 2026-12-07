# Batch 5: full width, page header, theme switch (7 Dec 2026)

Feedback from Priyanka: content stopped at about 65% of a wide screen, the "Add job description" button sat far from
the filters, switching light/dark took 6 to 10 seconds, and Subscription Plans should offer PIE only / Hire only / both.

Backup: `%TEMP%\pie-uiux14-backup-20261207-201713` (+ .zip). Package tag uiux14.

## Done
- **Full width.** `PAGE_FRAME` (`packages/ui/src/components/page-style.ts`) no longer has `max-w-[1440px]`: same padding, content uses all the
  width beside the sidebar. Used by `Page` and Hire `PlatformShell`, so every screen follows. Job Descriptions cards go to 4 columns from 2xl,
  Hire KPI cards use `auto-fit` so a few cards fill the row instead of leaving empty tracks.
- **Header row.** `PageHeader` is one row (title + description left, primary action right) as wide as the content. Filter rows that sat in
  a narrower box now span it: search boxes on Job Descriptions, Candidates, candidate pool, ATS candidates and Global Database no longer have `max-w-md`.
  Checked with DOM metrics at 1280, 1440, 1920 and 2560 (header right edge = content right edge, no sideways scroll) on all admin, Hire and super admin screens that render with an empty API.
- **Theme switch.** One module, `packages/ui/src/lib/theme.ts` (`applyTheme`, `readStoredTheme`), one key `vite-ui-theme`, used by root, auth, the
  standalone harness, the public website, Hire public pages, Mantine (`forceColorScheme`) and toasts. `root/index.html` applies the saved
  theme before first paint. Root cause of the slowness: see the report; summary: the switch flips the `dark` class on `<html>`, every element
  re-resolves its colours and, because most controls have `transition-colors`/`transition-all`, thousands of elements also started animating at once; the class was
  also applied after React rendered (`useEffect`). Now the class flips in the click handler and `html.theme-switching` turns transitions off for two frames.
- Tests: `lib/theme.test.ts`, `ThemeProvider.test.tsx`, two frame tests in `page.test.tsx`.

## Subscription Plans PIE only / Hire only / both: investigation only
The backend already models it (`subscription_plans.product_scope` PIE/HIRE/BOTH with typed credit allowances, `POST /subscriptions/assign/{company_id}`
for Super Admin). It has no payment and no way for an Admin to choose a plan. No UI was added. Details are in the report.
