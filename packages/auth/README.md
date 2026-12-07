# @pie/auth

Who is signed in and what they may do.

- `src/AuthContext.tsx`: `AuthProvider` and `useAuth()` (current user, role, login, logout).
- `src/features.ts`: which products (PIE, PIE Hire) are on, and `canWrite` (Viewers are read only).
- `src/ProtectedRoute.tsx`: sends signed-out users to login and blocks the wrong role.
