# Batch 9: Website micro frontend (9 Dec 2026)

The public website moved out of root into its own remote, `website` (port 5203), so a website change only needs that remote rebuilt. It is **one site with one brand, PieHire**: one header, one footer, one home page. There is no separate "PIE" site and "PIE Hire" site. The visitor reads about PIE, Hire and both together, then picks what they need.

Backups: `%TEMP%\pie-website-backup-20261209-201458` (first pass) and `%TEMP%\pie-website2-backup-20261209-214714` (this rework), each with a .zip. Package tags: website, website2.
Skill: `npx skills add https://github.com/saifyxpro/ui-ux-design-pro-skill --skill ui-ux-design-pro` installed it at `E:\Projects\PIE-fe\.agents\skills\ui-ux-design-pro` (lock file `skills-lock.json`).

## The app
- `website/` (`@pie/mfe-website`), port 5203, exposes `./pages` with `WebsiteHome` and `HireSiteRedirect`, and `./old` with `OldWebsite`. Its `vite.config.mjs` is a copy of the other remote configs (one `defineConfig`, no `base:`), and `build` is `vite build --base /remotes/website/`.
- Root routes: `/` loads `WebsiteHome`; `/hire/site/*` loads `HireSiteRedirect`; `/old/*` loads `OldWebsite` (see below).
- Registered in `scripts/apps.mjs`, `pnpm-workspace.yaml`, root `vite.config.mjs` remotes, root `declaration.d.ts`, and `dev:website` / `build:website` scripts. `verify:dist`, `assemble-dist` and `vercel.json` read the app list or use `/remotes/**`, so they cover it with no change.
- `website/src/website.css` compiles only the website's Tailwind utilities (theme and base come from `@pie/ui` by `@reference`) and holds the motion CSS. The federation loader injects it with the remote, and root's stylesheet does not scan `website/`, so root is not rebuilt for website changes.

## Home page, in order
Each section has an anchor id; the header links are `/#about`, `/#pie`, `/#hire`, `/#together`, `/#plans`, `/#contact`.
1. Hero: what PieHire is, a number strip of real product facts (2 products, 6 dimensions, 3 interview modes, 3 ways to start), Sign in or sign up to `/login`.
2. `#about` What is PieHire: the two products side by side.
3. `#pie` PIE: `#pie-steps` four steps, `#pie-dimensions` six dimensions (tabs), `#pie-teams` roles and credits.
4. `#hire` Hire: `#hire-flow` four steps (tabs), `#hire-platform` modules and interview modes (includes the recruitment pipeline, ATS), `#hire-integrity` signals and fairness, `#hire-access` three access layers and the permissions table.
5. `#together` How PIE and Hire work together (one login, one team, one workspace, separate wallets).
6. `#plans` Choose what you need: **PIE**, **Hire**, **PieHire**, each with "Get started" to `/login`. No prices (none exist in code); credits shown per option. Labels and credits come from the backend product scope and credit labels (`PLAN_OPTIONS` in `views/content.ts`, checked in `Home.test.tsx` against `@pie/api-client`).
7. `#contact` Contact: mailto card and a validated enquiry form that opens a mail to **hello@piehire.com**, the only contact address on the site.

## Old URLs
`/hire/site` and any unknown `/hire/site/*` go to `/#hire`; `/hire/site/platform` to `/#hire-platform`; `/hire/site/integrity` to `/#hire-integrity`; `/hire/site/access-layers` to `/#hire-access`; `/hire/site/contact` to `/#contact`. Home scrolls to the hash on load, because the remote loads lazily.

## Old website archive (`/old`)
The website as it was before this redesign is kept in `website/src/old-website/`, restored from git HEAD 70edfa3 (same files as the first-pass backup), and served by the website remote through a second federation entry, `website/old` (`./old` in `website/vite.config.mjs`). Root has one route, `/old/*`.
- `/old`: the old PIE home (`home/New.tsx`, `home/New.css`; GSAP, Lenis, framer-motion).
- `/old/hire/site`, `/old/hire/site/platform`, `/old/hire/site/integrity`, `/old/hire/site/access-layers`, `/old/hire/site/contact`: the old Hire pages (`hire/*`), with their chrome (`components/site-chrome.tsx`, `interactive.tsx`, `theme-toggle.tsx`). Unknown `/old/*` goes to `/old`.
- Content, look and animations are as they were. Only these things changed: imports (`@/…` became relative, the Hire logo comes from `@pie/hire`), links (`/hire/site…` became `/old/hire/site…`, and "Sign in" links that pointed at `/` now point at `/login`), and the shell class `site-shell` became `old-site-shell` because the new site's shell uses `site-shell`. The old contact address in the archive is unchanged.
- Scoping: every rule in `New.css` starts with `.old-site-shell` (checked by `old-website/oldWebsiteCss.test.ts`), so nothing reaches the new site or the app. The Hire pages use Tailwind utilities compiled by `website.css` (it also references `@pie/hire/hire.css` for `panel` and `grid-bg`).
- Packages: `framer-motion`, `gsap`, `lenis` and `@pie/hire` are dependencies of `website` only (root still has none of the three).
- Tests: `old-website/OldWebsite.test.tsx` and `oldWebsiteCss.test.ts`.

## Deleted
- Root: `views/website/New.tsx`, `New.css`, old `websiteCss.test.ts`. Root no longer depends on `framer-motion`, `gsap` or `lenis`.
- hire-public: `views/site/*` and `components/site/*` (the Hire marketing pages; the old versions live on under `/old`). Apply, assessment and client access stay, unchanged.
- website: the separate Hire site pages and components (`views/hire/*`, `HireSite`), the second site identity and switcher, the call-to-action band, and the old contact address.

## Design
- Frosted sticky header (PieHire logo, section links, theme toggle, Sign in), skip link, mobile menu with `aria-expanded`, footer with real links only.
- 1440px layout, one ink hero, numbered sections, hairline-split grids. Real content only (no sample candidates, scores or outcome percentages).
- Accessibility: one `h1`, tablists with arrow/Home/End keys, a real permissions table, labelled form fields with inline errors, small text never in red.

## Motion
Brought back from the old site, with no animation library (plain CSS, `IntersectionObserver` and small components in `website/src/components/motion.tsx`):
- Sections and cards fade up as they scroll in; lists stagger; section hairlines draw.
- Hero headline words rise from a mask; the hero shows a drawn hexagon of the six dimension names with a slow orbit, a scan sweep and a pulse around the logo (decorative, `aria-hidden`, hidden below `lg`).
- The hero number strip counts up to the real numbers (screen readers get the final number).
- Cards have a cursor spotlight, the plan cards and hero tilt toward a mouse (mouse only, never touch).
- Smooth scrolling for anchor links, mobile menu drop-in, and a fade when a tab changes.
- All of it uses transform and opacity, and is off under `prefers-reduced-motion: reduce` (content is simply shown). `websiteCss.test.ts` checks that every animation rule is inside the reduced-motion block.

## Tests
`views/Home.test.tsx`, `views/HireSiteRedirect.test.tsx`, `components/motion.test.tsx`, `websiteCss.test.ts`, `old-website/OldWebsite.test.tsx`, `old-website/oldWebsiteCss.test.ts`.

## Follow-up (9 Dec, evening): labels, gitignore, visuals, two access layers
- **Option labels**: the three client options read **PIE**, **Hire** and **PieHire** everywhere in the frontend: `PRODUCT_SCOPE_LABEL` in `@pie/api-client` (BOTH was "Both"), the Subscriptions screen badges and current-plan line, `scopeSentence` used by the plan request panel and the request dialog (was "PIE only / PIE Hire only / PIE + PIE Hire"), the Admins plan labels, the Credits page plan scope, and the website `#plans` cards (was "PIE only / Hire only / PIE + Hire"). Backend `product_scope` values are unchanged.
- **.gitignore**: `.agents/` and `skills-lock.json` are ignored.
- **Visuals (new site only, `/old` untouched)**: `website/src/components/visuals/` holds original inline SVG/CSS illustrations built from lucide-react icons, with no images and no fake scores or names:
  - `DimensionsVisual`: a hexagon with the six PIE dimension names around a CV (the names are listed below the hexagon on phones).
  - `StepFlow`: numbered steps joined by a line, used for PIE's four steps and Hire's four steps (the Hire steps were a tab list before).
  - `PipelineVisual`: the Hire flow from job description to report, then the recruitment pipeline (apply link, pipeline stages, offer or rejection).
  - `ModesVisual`: the three interview modes (Text, Audio, Video) with abstract marks.
  - `IntegrityVisual`: the six integrity signals around a shield.
  - `TogetherVisual`: PIE and Hire joined by one login, one team, one workspace, with separate credit wallets.
  - `AccessVisual`: one organisation boundary with the Admin and the Recruiter inside.
  `Section` takes an optional `visual` (and `flip`) to put an illustration beside its heading, alternating sides. Copy was shortened throughout: cards are icon, title and one line.
- **Access layers**: Super User is gone. The heading is "Two layers. One org boundary. No accidental visibility." There are two cards (Admin, Recruiter) and the permissions table has the columns Capability, Admin, Recruiter with four rows: create assessments and share candidate links, view own candidates' reports, view the whole organisation's reports, provision and suspend recruiters. The OTP footnote is unchanged.

Nothing was deployed. Backend unchanged.
