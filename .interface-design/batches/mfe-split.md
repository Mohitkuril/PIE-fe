# MFE split: one micro frontend per sidebar screen

Goal: every sidebar item is its own Module Federation app with all of that screen's code, so it can be
developed, built and deployed on its own. Root stays the host (layout, sidebar, routing, auth guard,
404, public website) and loads each screen as a remote. Auth (5174) is unchanged.

## Status
| Stage | Scope | Status | Backup |
|---|---|---|---|
| 1 | PIE Screening + Core: dashboard, job-descriptions, candidates, cv-analysis, compare | Done | `%TEMP%\pie-mfe1-backup-20261206-121547` |
| 2 | PIE Hire: hire-dashboard, ats, intelligence, c2h (+ new package @pie/hire) | Done | `%TEMP%\pie-mfe2-backup-20261206-124128` |
| 3 | Enhancements, integrations, workspace (team, credits, invitations, subscriptions, settings, hire admin), super admin, hire-public | Done | `%TEMP%\pie-mfe3-backup-20261206-130831` |
| 4 | Remove pie/ and hire/, final cleanup (scripts, docs, README) | Done | `%TEMP%\pie-mfe4-backup-20261206-132733` |

## Apps and ports (fixed order, from 5177 up; `scripts/apps.mjs` is the source)
Root 5173 and auth 5174 stay. The old pie (5175) and hire (5176) apps were removed in stage 4; those ports are unused.

| App (folder) | Port | Stage | Exposed pages (`<app>/pages`) |
|---|---|---|---|
| dashboard | 5177 | 1 | Dashboard |
| job-descriptions | 5178 | 1 | JobsPage |
| candidates | 5179 | 1 | CandidatesPage |
| cv-analysis | 5180 | 1 | AnalysisPage, AnalysisReportPage |
| compare | 5181 | 1 | ComparisonPage |
| hire-dashboard | 5182 | 2 | HireDashboard, HireReports |
| ats | 5183 | 2 | AtsIndex, AtsCandidate, AtsClient |
| intelligence | 5184 | 2 | Intelligence, IntelligenceSettings |
| c2h | 5185 | 2 | C2h |
| enhancements | 5186 | 3 | Enhancements, EnhancementSettings |
| candidate-enhancements | 5187 | 3 | CandidateEnhancements |
| integrations | 5188 | 3 | Integrations |
| enhancement-api | 5189 | 3 | EnhancementApi |
| team-management | 5190 | 3 | TeamManagementPage |
| credits | 5191 | 3 | CreditManagementPage |
| invitations | 5192 | 3 | InvitationsPage |
| subscriptions | 5193 | 3 | SubscriptionPlans |
| settings | 5194 | 3 | SettingsPage |
| hire-admin | 5195 | 3 | HireAdmin |
| platform-dashboard | 5196 | 3 | PlatformDashboard |
| admins | 5197 | 3 | AdminsPage |
| analytics | 5198 | 3 | AnalyticsPage |
| global-database | 5199 | 3 | GlobalDatabase |
| features | 5200 | 3 | FeaturesPage |
| audit-logs | 5201 | 3 | AuditLogsPage |
| hire-public | 5202 | 3 | HireApplyPage, HireAssessmentPage, HireClientAccess, HireSite |

## Where things go
- Sub-routes and detail pages live with their sidebar app: report in cv-analysis, Hire reports in
  hire-dashboard, ATS candidate and client pages in ats, intelligence settings in intelligence,
  enhancement settings in enhancements.
- Admin and team-member routes (`/admin/...`, `/user/...`) load the same remote page; Settings and
  Subscriptions also serve the Super Admin routes.
- Public Hire pages (apply, assessment, client access, Hire site) are not sidebar items: they go to one
  `hire-public` app (stage 3), since the hire app they work in today is removed in stage 4.
- Code used by 2+ apps moves to packages: PIE score charts to `@pie/ui/charts/<Name>`; shared Hire code
  (Hire shell, view-only guard, session bridge, Mantine theme, hire.css, shared helpers) to the new
  `@pie/hire` package. The standalone harness for `pnpm --filter ./<app> dev:standalone` is `@pie/standalone`.
- Screen-only code moves into its app under `src/views`, `src/components`, `src/utils`.

## Each app
`package.json` (dev, dev:standalone, build with `--base /remotes/<name>/`, typecheck, test),
`vite.config.mjs` (same as the other remotes except name, exposes, port), `index.html`, `tsconfig.json`,
`vitest.setup.mjs`, `src/main.tsx` (standalone harness), `src/App.css`, `src/views/index.ts` (exposed).

## Dev and build
- `pnpm dev`: builds each app once (only changed ones), serves all of them from one process on their
  ports with `/api` proxied to :8000, and rebuilds an app when its files change. One watcher per app used
  ~600 MB to 1.6 GB each, which would not fit 28 apps in 16 GB; now node uses ~130 MB in total.
- `pnpm dev:<app>`, `pnpm build:<app>`; `pnpm build` builds all and copies remotes into `root/dist/remotes/`.

## Rules for this job
- Same rules as README.md, with one exception approved by Priyanka for this job only: new
  `vite.config.mjs` files may be created (SignalX pattern, flat defineConfig, literal remotes, no loadEnv,
  no helpers, no base line) and root's config gets the new remotes written literally. Nothing else in the
  existing root/auth configs changes.
- Separate backup per stage: `%TEMP%\pie-mfeN-backup-<ts>`.

## Verify after each stage
lint, typecheck, all tests, build, verify:dist; pytest 129; every app port and remoteEntry.js returns 200;
moved routes return 200 through root; hint/popup greps clean; restart dev servers and note PIDs.

### Stage 1 (done)
Backup `%TEMP%\pie-mfe1-backup-20261206-121547`. New apps dashboard 5177, job-descriptions 5178, candidates 5179, cv-analysis 5180 (CV analysis + report), compare 5181. Charts used by several screens (RadarChart, ConfidenceBadge, HiringClassificationBadge) moved to `@pie/ui/charts/*`; GaugeChart and RiskMeter went into cv-analysis. Root routes for `/admin`, `/user` and `/super-admin/report` now load these remotes. New `scripts/apps.mjs` (app/port list used by dev, assemble-dist, verify-dist and vitest), new low-memory `scripts/dev.mjs`, `@pie/standalone` harness, per-app dev/build scripts. Verified on Windows: lint 0/0, typecheck, 318 tests, build, verify:dist, pytest 129, 9 ports + remoteEntry 200, routes 200 through root.

### Stage 2 (done)
Backup `%TEMP%\pie-mfe2-backup-20261206-124128`. New apps hire-dashboard 5182 (dashboard + reports), ats 5183 (pipeline, candidate, client), intelligence 5184 (intelligence + settings), c2h 5185. New package `@pie/hire` holds the Hire providers/workspace wrapper (`hire-page`, `with-hire`), session client, Mantine theme, write guard, `hire.css` and the Hire code used by more than one screen. Root `/hire` is now a guarded layout route that loads these remotes; the remaining Hire screens still come from hire/. The ats screen file is `views/Ats.tsx` (not `Index.tsx`) so it does not clash with `views/index.ts` on Windows. Verified on Windows: lint 0/0, typecheck, 318 tests, build, verify:dist (12 remotes), pytest 129, 13 ports + remoteEntry 200, hire routes 200 through root.

### Stage 3 (done)
Backup `%TEMP%\pie-mfe3-backup-20261206-130831`. New apps enhancements 5186 (enhancements + settings), candidate-enhancements 5187, integrations 5188, enhancement-api 5189, team-management 5190, credits 5191, invitations 5192, subscriptions 5193, settings 5194 (every role), hire-admin 5195, platform-dashboard 5196, admins 5197, analytics 5198, global-database 5199, features 5200, audit-logs 5201 and hire-public 5202 (apply, assessment, client access, Hire site; it keeps `assets/vision/phone-model.json`). `pie-managed`, `transcript-stream` and `wav-recorder` moved to `@pie/hire`. Root routes for admin/user/super-admin settings, team, credits, invitations, subscriptions, the super admin screens and the Hire screens now load these remotes. pie/ has no pages left; hire/ only keeps the old-link redirects. Verified on Windows: lint 0/0, typecheck, 318 tests, build, verify:dist (29 remotes), pytest 129, 30 ports + remoteEntry 200, routes 200 through root.

### Stage 4 (done)
Backup `%TEMP%\pie-mfe4-backup-20261206-132733`. Removed the old pie/ and hire/ apps (folders deleted, including node_modules and builds). The old Hire link redirects (`/hire/jobs`, `/hire/login`, `/hire/reset-password`, retired team/invites/organisation paths, unknown `/hire/*`) now live in root (`root/src/views/HireRedirects.tsx`, test `HireRedirects.test.tsx` ported from `HireApp.redirects.test.tsx` plus 4 new cases). Deleted 7 Hire utils that nothing used except their own tests (access-code, application-rules, assessment-access, assessment-outcome, assessment-plan, cv-workflow, interview-introduction; 30 tests) and the last `hire/src/api/*.functions.ts` shims. pie/hire removed from `scripts/apps.mjs`, pnpm workspace, root scripts, root vite remotes, root App.css, `declaration.d.ts`, README, root README and `docs/mfe-deployment.md`. Verified on Windows: lint 0/0, typecheck, 68 files / 292 tests, build, verify:dist (27 remotes), pytest 129, 28 ports + remoteEntry 200, 33 routes 200 through root.
