# Polish pass (IN PROGRESS), from her feedback on Dec 6
Backup: `%TEMP%\pie-uiux11-backup-<ts>`. Estimate: 3.5–4.5 hours.

1. **Sidebar active state.** The first CORE item shows only an icon, with no "Dashboard" label, and the current page isn't highlighted.
   - Show the label.
   - Make the active item clearly marked with red, in both light and dark themes.
   - Apply this in every layout that has a sidebar.
2. **Dashboard ("Hiring Command Center").** Today it's three rows of zero stat cards (Overview, PIE Screening, PIE Hire). Rework it around what needs action:
   - A navy summary panel.
   - Charts from real API data: CV analyses over time, score distribution, pipeline candidates by stage, and credits used vs remaining (whatever the endpoints support).
   - Clean empty states with no fake numbers.
   - Keep the "New CV analysis" button and the card links working.
   - Use the repo's existing chart approach.
3. **Consistent page spacing.** Define the gap between the sidebar and the content, plus the max width, once (a shared page container in `@pie/ui` or the layout).
   - Fix Job Descriptions, Optional candidate evidence (CV Analysis), Invitations and Profile Settings.
   - Audit every other page.

## Done (6 Dec 2026, verified)
Backup: `C:\Users\HP\AppData\Local\Temp\pie-uiux11-backup-20261206-104133` (+ .zip). Package tag uiux11.
- Root cause of the invisible "Dashboard" label and white stat cards: `root/src/views/website/New.css` set an unlayered `:root { --ink: #FFFFFF }` plus global selectors, which overrode the app's navy `--ink`. Every rule is now scoped under `.site-shell` (test: `websiteCss.test.ts`).
- Sidebar (all layouts): active item = red tint, red left bar, red icon, label in foreground colour (light and dark). `NavButton` lives in `SidebarNav.tsx` (that module is exposed by the root vite config, so it must stay). Unused `SidebarNav`/hireNav helpers removed.
- Dashboard: added charts from real APIs only, under the navy "Workspace pulse" panel: CV analyses per week (8 weeks) and score bands from `/company-users/analyses` (latest 100), credits used vs remaining from `/credits/ledger` + wallets, Hire pipeline by stage from `fnAtsDashboard`. Empty/error states, no fake zeros ("—" when missing).
- Spacing rule: `PAGE_FRAME` in `packages/ui/src/components/page-style.ts` (`w-full max-w-[1440px] p-4 sm:p-6 lg:px-10 lg:py-8`, left-aligned) used by `Page` and Hire `PlatformShell`; "Optional candidate evidence" now uses `Page`.
