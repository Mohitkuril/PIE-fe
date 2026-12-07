# @pie/hire

Code shared by the PIE Hire micro frontends (hire-dashboard, ats, intelligence, c2h, ...).

- `src/components/hire-page.tsx`: `HireProviders` (the scoped `hire-app` styles) and `HireWorkspace` (loading and
  signed-out states, view-only mode, session bridge).
- `src/utils/with-hire.ts`: `withHireWorkspace(Page)` for signed-in screens, `withHireProviders(Page)` for
  public pages. Each Hire app wraps its exposed pages with one of them.
- `src/components/`: shared page parts (`platform-shell`, `ui-kit`, `ats-ui`, `write-guard`, ...).
- `src/utils/`: shared helpers (session, ATS, CV screening, forensics, file parsing, ...).
- `src/hire.css`: Hire styles, imported by root and by each Hire app's standalone `App.css`.

Import by path: `@pie/hire/components/<name>`, `@pie/hire/utils/<name>`, `@pie/hire/hire.css`.
