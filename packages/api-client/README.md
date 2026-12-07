# @pie/api-client

Everything that talks to the backend.

- `src/auth.ts`: the `api` object (login, OTP, profile, team, jobs, analysis, ...), the base URL, and
  token refresh (one refresh at a time when a token expires).
- `src/session.ts`: how the session is stored (HttpOnly cookie or bearer token) and the CSRF header.
- `src/admin.ts`, `src/superAdmin.ts`, `src/candidates.ts`, `src/credits.ts`: API calls by area.
- `src/types.ts`: shared response types.
- `src/hire/`: PIE Hire client, imported as `@pie/api-client/hire`. `methods.ts` lists all 154 Hire operations.
