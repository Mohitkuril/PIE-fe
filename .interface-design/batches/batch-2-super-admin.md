# Batch 2: Super admin (DONE)
Backup: `%TEMP%\pie-uiux9-backup-20261205-223440` (12 files)

Files: `pie/src/views/super-admin/*`, `root/src/layout/SuperAdminLayout.tsx` and `packages/api-client/src/types.ts` (unused AdminAccount fields removed).

- Overview: navy "Platform pulse" panel and a credits card with a usage bar. Two per-company charts replace the old growth chart, which had mixed axes.
- Admins:
  - Cleaner table that shows "Blocked" status.
  - Details view with a header and key numbers. The plan comes from the company's real credits.
  - Team users show the real total.
  - Tidier edit and credit dialogs.
- Analytics: "Last 6 months" summary panel with the busiest month, and restyled charts.
- Global Database:
  - New header with search, and details you only edit after clicking Edit.
  - Cancel undoes edits.
  - Resume re-upload saves only when you click Save.
  - The total count updates when you add or delete.
- Features: "Save all" and "Discard" buttons for unsaved changes.
- Audit logs: tidier filters, quick date ranges (Today, 7 days, 30 days) and expandable row details.
