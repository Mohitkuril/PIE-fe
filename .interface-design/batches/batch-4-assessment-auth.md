# Batch 4: Assessment, apply, client access, auth (LAST)
Backup: `%TEMP%\pie-uiux13-backup-<ts>`. Estimate: 3.5–4 hours.

- **Candidate assessment:** a focused, distraction-free layout with progress, a timer if one exists, a clear submit step and a confirmation.
- **Public apply page:** the role summary, a simple form, upload, validation messages and a success state.
- **Client access:** a clean shared view of candidates and roles with the client's branding area, read-only where it should be.
- **Auth (auth app, 5174):** login, register, OTP and forgot/reset password.
  - Use one shared split layout: a navy brand panel and the form.
  - Clear errors, loading states, OTP inputs and a resend timer.
  - Keep every existing auth flow and redirect.
- Final step: run the full verification and a last spacing and sidebar audit across all apps.

## Done (6 Dec 2026, verified)
Backup: `C:\Users\HP\AppData\Local\Temp\pie-uiux13-backup-20261206-113431` (+ .zip). Package tag uiux13.
- Auth (login, register, OTP, forgot/reset, invite activation): one shared split layout in `AuthCard` (navy brand panel on large screens, form on the right; logo on small screens). Every flow and redirect unchanged.
- OTP: a wrong code clears the boxes and refocuses the first one; resend is a secondary button with a 30s timer (shared `useCountdown`). Password reset now has the same timed "Resend code" on its code step (calls the existing forgot-password endpoint again).
- Public apply page: kit fields with validation messages (name, email) instead of a silently disabled button; load failure shows an error with retry, separate from "This job link is not valid"; clearer upload drop area; success state kept.
- Client access: rewritten readable page with the kit: sign-in card, read-only pipeline table with stage badges, submit-candidate form, submissions with In pipeline / Pending review badges, skeleton and error states. Same API calls and session key.
- Candidate assessment: already focused (timer, progress bar, processing, submit, confirmation); removed dead state and imports; completion tick uses the success colour.
- Flag: the "phone-in-hand posture" check in the assessment camera loop was a stub (`downRun = 0`, never used), so it never detected anything. Removed the dead variable; the detector itself doesn't exist.
- Final audit: every workspace screen uses `Page`/`PlatformShell` (PAGE_FRAME); the only frames without it are public pages (auth, apply, assessment, client access, website, 404) and embedded panels.
