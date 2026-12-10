# PIE UI/UX redesign: batch plan

Drag this folder into a new chat to continue. Do the batches in order, one after another.

## Status
| Batch | File | Status |
|---|---|---|
| Phase 1, foundation | batch-0-phase1-foundation.md | Done |
| Batch 1, PIE screens | batch-1-pie-screens.md | Done |
| Batch 2, Super admin | batch-2-super-admin.md | Done |
| Polish pass | batch-2b-polish-pass.md | Done |
| Batch 3, PIE Hire | batch-3-pie-hire.md | Done |
| Batch 4, Assessment, apply, client, auth | batch-4-assessment-auth.md | Done |
| MFE split, one app per sidebar screen | mfe-split.md | Done |
| Full width, page header, theme switch | batch-5-uiux14.md | Done (plans: investigation only) |
| Remove Mantine | batch-6-uiux15.md | Done |
| Request this plan | batch-7-plan-requests.md | Done |
| Vercel deploy paths | batch-8-vercel.md | Done |
| Website micro frontend | batch-9-website-mfe.md | Done |

## Repos
- Frontend: `E:\Projects\PIE-fe` (branch `fr/mkpie`, base HEAD f2658ab). This is a pnpm Module Federation workspace.
  - Apps: root 5173, auth 5174, one app per sidebar screen 5177 to 5202, and the public website 5203 (`scripts/apps.mjs`).
  - Packages: `packages/{ui,auth,api-client,config,hire,standalone}`.
- Backend: `E:\Projects\pie-backend` (FastAPI :8000 with Postgres, 129 pytest tests).
- `E:\Projects\PIE-Hire-project-source-latest` is read-only and for reference only.
- Stack: React 19, Tailwind 4, Vite 5.

## Design system: "Ink & Signal" (full rules in `.interface-design/system.md`)
- Navy ink #0e1a2b. Red #e02a2a is used only for primary actions and the current state.
- Fonts: Bricolage Grotesque for display, Figtree for body, JetBrains Mono for labels.
- Shapes: 22px card radius, pill buttons.
- Signature element: a navy headline panel plus a number strip.
- Shared tokens and components live in `@pie/ui`. Reuse them and don't restyle per page.

## Rules (must follow)
- Edit locally and leave everything uncommitted. Never commit, push, reset, stash or clean.
- Never read, print or edit `.env` values. Check key names only.
- Back up every file to `%TEMP%\pie-uiuxNN-backup-<timestamp>` before editing it.
- Don't touch any `vite.config.*`.
- No dummy or mock data in app screens. Use the real API only. Marketing copy on the public website is fine.
- No popups or "how it works" hint boxes.
- Keep code plain. Delete unused code only after confirming nothing breaks.
- Keep every flow and feature working. Improve a flow only when it's safe, and flag a broken feature instead of removing it.
- Don't change the backend. Write down backend issues instead.
- Add or update tests for the components you change.

## Verify after every batch
1. `pnpm lint`, `pnpm typecheck` and `pnpm test` pass (318+ tests).
2. `pnpm build` and `verify:dist` are OK.
3. Backend `pytest` passes with 129 tests.
4. Every port in `scripts/apps.mjs` and 8000 return 200.
5. `git diff` shows no change to any vite config.
6. A grep for hint boxes and popups finds 0 matches.
7. `git status` shows the changes are still uncommitted.

## Known backend issues (flagged, not fixed)
- `get_company_detailed_info` always returns the plan "Enterprise".
- Used credits are stored as negative in some records and positive in others.
- The admin team list loads only the first 20 users.
- The Jobs status toggle sends a placeholder description and level.
