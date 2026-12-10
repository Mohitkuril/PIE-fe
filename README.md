# PIE frontend

One web app for two products:

- **PIE**: CV screening. Upload a job description and CVs, get a scored report per candidate.
- **PIE Hire**: an applicant tracking system (jobs, candidates, AI screening, AI interviews, reports).

It is built as 28 small apps that load into one page (micro frontends). Every sidebar screen is
its own app, so it can be changed, built and deployed on its own. `scripts/apps.mjs` lists them:

| App | Folder | Port | What it shows |
|---|---|---|---|
| Shell | `root/` | 5173 | Layout, sidebar, routing, auth guard, 404, the marketing page. Loads every other app. |
| Auth | `auth/` | 5174 | Login, register, OTP, forgot password, accept invite. |
| Dashboard | `dashboard/` | 5177 | Admin and team dashboard (PIE + Hire overview, charts). |
| Job Descriptions | `job-descriptions/` | 5178 | Job descriptions. |
| Candidates | `candidates/` | 5179 | Candidates and the candidate pool. |
| CV Analysis | `cv-analysis/` | 5180 | CV analysis and the analysis report. |
| Compare | `compare/` | 5181 | Compare candidates. |
| Hire Dashboard | `hire-dashboard/` | 5182 | Hire dashboard, job board and Hire reports. |
| ATS | `ats/` | 5183 | ATS: pipeline, candidate and client pages. |
| Intelligence | `intelligence/` | 5184 | ATS intelligence and its settings. |
| C2H | `c2h/` | 5185 | Contract-to-hire. |
| Enhancements | `enhancements/` | 5186 | Enhancements and enhancement settings. |
| Candidate Enhancements | `candidate-enhancements/` | 5187 | Candidate enhancements. |
| Integrations | `integrations/` | 5188 | ATS integrations. |
| Enhancement API | `enhancement-api/` | 5189 | Enhancement API. |
| Team Management | `team-management/` | 5190 | Team management. |
| Credits | `credits/` | 5191 | Credits. |
| Invitations | `invitations/` | 5192 | Invitations. |
| Subscriptions | `subscriptions/` | 5193 | Subscription plans (Admin and Super Admin). |
| Settings | `settings/` | 5194 | Profile settings (every role). |
| Hire Admin | `hire-admin/` | 5195 | Hire admin console. |
| Platform Dashboard | `platform-dashboard/` | 5196 | Super Admin dashboard. |
| Admins | `admins/` | 5197 | Super Admin: admins. |
| Analytics | `analytics/` | 5198 | Super Admin: analytics. |
| Global Database | `global-database/` | 5199 | Super Admin: global database. |
| Features | `features/` | 5200 | Super Admin: features per Admin. |
| Audit Logs | `audit-logs/` | 5201 | Super Admin: audit logs. |
| Hire public pages | `hire-public/` | 5202 | Public Hire pages: apply, assessment, client access. |
| Public website | `website/` | 5203 | One PieHire home page (`/`) that explains PIE, Hire and both together. Old `/hire/site/*` links redirect to its sections. The previous website is kept as an archive at `/old` (`website/src/old-website/`). Ships its own CSS, so a website change only needs `pnpm build:website`. |

The backend is the `pie-backend` repo (FastAPI on port 8000).

## Run it on Windows

You need Node 22 and pnpm 10 (`corepack enable`), and pie-backend running on http://localhost:8000.

```powershell
cd E:\Projects\PIE-fe
pnpm install
pnpm dev
```

Open http://localhost:5173. `pnpm dev` builds every app (only the ones that changed since the last run),
serves each on its port (5173 to 5203) and rebuilds an app when you save one of its files. Refresh the
browser after a rebuild. Ctrl+C stops everything. `pnpm dev:<app>` runs a single app. `pnpm dev:<app>` runs a single app. `pnpm dev:<app>` runs a single app. `pnpm dev:<app>` runs a single app. `pnpm dev:<app>` runs a single app.
Calls to `/api` are passed to the backend on port 8000.

Port 5173 must not change: the backend only accepts requests from it (CORS).

## Settings (.env)

Put a `.env.local` file in this folder (never commit it). `.env.example` lists the keys:

- `VITE_API_BASE_URL`: backend API address. Locally use `/api/v1` (goes through the proxy to port 8000)
  or `http://localhost:8000/api/v1`. If it is not set, the app calls `https://api.piehire.com/api/v1`.
- `VITE_PUBLIC_ORIGIN`: optional. Site address used in assessment invite links.

The build also reads `TARGET_BRANCH` (set by CI): `main` means production, anything else means dev.

## Common commands

| Command | What it does |
|---|---|
| `pnpm dev` | Run everything locally (5173 to 5203). |
| `pnpm dev:<app>` / `pnpm build:<app>` | Run or build one app, e.g. `pnpm dev:ats`. |
| `pnpm lint` | ESLint. |
| `pnpm typecheck` | TypeScript check for every app and package. |
| `pnpm test` | All unit tests (Vitest). |
| `pnpm build` | Production build. Remotes are copied into `root/dist/remotes/<name>/`. |
| `pnpm verify:dist` | Checks `root/dist` is safe to deploy. |
| `pnpm build:gated` | lint, typecheck, test, build, verify:dist in one go (what CI runs). |
| `pnpm preview` | Serve the production build of `root/dist` locally. |

## Folder map

```
PIE-fe/
├── root/        Shell app (layouts, sidebars, routes)
├── auth/        Auth screens
├── dashboard/, job-descriptions/, ... one folder per sidebar screen (table above)
├── hire-public/ Public Hire pages (apply, assessment, client access)
├── website/     Public website: one PieHire home page
├── packages/
│   ├── api-client/   Talks to the backend (login session, refresh, every API call)
│   ├── auth/         Who is signed in, their role and features, route guards
│   ├── ui/           Shared buttons, inputs, dialogs, theme, charts (`@pie/ui/charts/*`)
│   ├── hire/         Shared PIE Hire code: providers, write guard, Hire helpers (`@pie/hire`)
│   ├── standalone/   Runs one screen app on its own (`pnpm --filter <app> dev:standalone`)
│   └── config/       Shared tsconfig and test setup
├── scripts/     dev.mjs (local dev), assemble-dist.mjs and verify-dist.mjs (build)
├── docs/        Deployment notes, product spec, AI scoring logic, logos
├── amplify.yml, customHttp.yml   AWS Amplify build and cache headers
├── .gitlab-ci.yml                CI: lint, typecheck, test, build
└── vercel.json                   Rewrites for a Vercel deploy of root/dist
```

Each app's code is in `<app>/src/`:

```
src/
├── views/        Pages. views/index.ts is what the shell loads.
├── components/   Pieces of pages
├── store/        React Query client and app state
├── utils/        Plain helper functions
├── main.tsx      Entry point (standalone run)
└── App.css       Styles for the standalone run
```

Small apps only have the folders they need.

## Users, features and credits

**Users.** Super Admin runs the platform. Each company has one **Admin**. An Admin adds team members:
**Analyzer** (can change data) or **Viewer** (read only).

**Features.** Super Admin switches **PIE** and **PIE Hire** on or off for each Admin. Team members get
their Admin's features. The sidebar only shows what is switched on, and the backend blocks the rest.
In PIE Hire, Viewers see a "view only" banner and no edit buttons.

**Credits.** Each company has three credit wallets:

| Wallet | Used by | Cost |
|---|---|---|
| PIE Report | PIE CV analysis | 1 per CV report |
| AI Screening | PIE Hire CV screening | 1 per screening |
| AI Interview | PIE Hire AI interview | 1 per interview started |

Super Admin adds credits directly or through a subscription plan. A plan covers PIE, Hire or both.
If a wallet is empty the action stops with "Insufficient credits".

## Deployment

One AWS Amplify app serves `root/dist`, with the three remotes under `/remotes/<name>/`.
See [docs/mfe-deployment.md](docs/mfe-deployment.md).
