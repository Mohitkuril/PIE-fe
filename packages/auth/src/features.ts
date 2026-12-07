/**
 * Product features (PIE screening, PIE Hire, ...) assigned to the signed-in Admin by Super Admin.
 *
 * `/auth/me` returns `features: [{ id, code, name }]` and `feature_ids`. This is a UI hint for the
 * sidebar and route guards only; pie-backend enforces `require_feature(...)` on every gated route.
 */
export type FeatureCode = "PIE" | "HIRE";

export interface UserFeature {
  id: number;
  code: string;
  name: string;
}

/**
 * Whether the account may change data (PIE writers are Admin / Analyzer; Viewers are read-only in PIE and Hire).
 * Uses the `/me` `permissions.can_write` hint when present, else the PIE role name.
 */
export function canWrite(user: { permissions?: { can_write?: boolean } | null; originalRole?: string | null } | null | undefined): boolean {
  if (!user) return false;
  if (typeof user.permissions?.can_write === "boolean") return user.permissions.can_write;
  return (user.originalRole ?? "").toUpperCase() !== "VIEWER";
}

export interface FeatureCarrier {
  role?: string;
  features?: UserFeature[] | null;
  feature_ids?: number[] | null;
}

/** Fired by the API client when pie-backend answers 403 `feature_not_enabled` (feature revoked mid-session). */
export const FEATURE_DENIED_EVENT = "pie:feature-denied";

/** True once `/me` (or login) has told us the user's features. */
export function featuresKnown(user: FeatureCarrier | null | undefined): boolean {
  return Array.isArray(user?.features);
}

/**
 * Whether `user` may use `code`.
 * - no user (not loaded / signed out): false
 * - super_admin: always true (Super Admin is never feature-gated)
 * - payload without `features` (older backend): true, so nothing disappears; the backend still enforces
 * - otherwise: the code must be in `features`
 */
export function hasFeature(user: FeatureCarrier | null | undefined, code: FeatureCode | string): boolean {
  if (!user) return false;
  if (user.role === "super_admin") return true;
  if (!Array.isArray(user.features)) return true;
  const wanted = code.toUpperCase();
  return user.features.some((f) => (f?.code ?? "").toUpperCase() === wanted);
}
