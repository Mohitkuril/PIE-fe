# auth: sign-in screens (port 5174)

Login, register, verify OTP, forgot password and accept invite (`create-user/:token`).

- `src/views/`: one file per screen. `views/index.ts` lists what the shell can load (`auth/pages`).
- `src/components/OTPInput.tsx`: the 6-digit code input.

Sign-in uses `@pie/auth` and `@pie/api-client`, so the session is shared with the other apps.
Run with `pnpm dev` from the repo root, or `pnpm dev:auth` for this app only.
