# Batch 3: PIE Hire (NEXT)
Backup: `%TEMP%\pie-uiux12-backup-<ts>`. Estimate: 5–7 hours. App: `hire` (5176).

Apply Ink & Signal and the shared page container to each screen, keep every flow working, and flag broken features.
- **ATS summary:** navy pipeline panel with a stage number strip (applied, screened, interview, offer, hired).
- **Roles:** a clean role list with status pills, filters and search; a clear create/edit form; a role detail page with a header and a pipeline count.
- **Candidates:** a table with stage and score; candidate detail with a header, a timeline and stage actions.
- **Clients:** a client list and detail page with linked roles and a summary of access.
- **Intelligence:** insight cards and charts from real data only, with clean empty states.
- **C2H:** contract-to-hire tracking with a clear status per candidate. No hint boxes.
- **Enhancements and Candidate Enhancement:** clear input and result layout, plus a credit cost and status indicator.
- **Admin:** team and settings screens that match the PIE admin screens from batch 1.
- **Reports:** a report list and viewer with consistent tables and charts, plus export actions.

## Done (6 Dec 2026, verified)
Backup: `C:\Users\HP\AppData\Local\Temp\pie-uiux12-backup-20261206-111222` (+ .zip). Package tag uiux12.
- Shared header: `AppShell`/`PlatformShell` take `title`, `description`, `back`, `actions`; inner duplicate h1s and loose "Back to…" links on Integrations, Integration contract, Intelligence, Intelligence access, Enhancements, Enhancement access, Client, Candidate and Report moved into the one PIE page header.
- ATS: removed the "Need help?" popover and the example-text map; new `AtsSearch` (kit SearchInput, Ctrl/⌘K kept); tabs use the kit segmented control; summary leads with a navy pipeline panel + stage number strip (real `stageCounts`).
- Candidate page: real error state with retry (it used to spin forever on failure); skeleton loading. Back links return to the right ATS tab.
- Admin: numbers in a SectionCard + MetricGrid ("—" when missing); "Interview console" moved to header actions. C2H: kit skeleton/error. AI interviews: hint boxes replaced by one plain line. "Nothing due" callout box removed.
- Dead code removed: `AuthenticityPanel` (superseded by ProctoringPanel), `BackLink`, unused imports, ~40 unused CSS rules/variables in `hire.css` (old sidebar/login/summary shell).
- Credits chart now counts usage as debits minus refunds, excluding grants and user allocations.
- Flags: candidate evidence link fixed to `/hire/candidate-enhancements`, but that route is login-protected, so candidates without a PIE login can't open it (needs a public route; root/hire vite exposes can't change).
