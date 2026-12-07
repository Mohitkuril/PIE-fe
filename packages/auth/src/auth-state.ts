import { createContext, useContext } from "react";
import { type FeatureCode, type UserFeature } from "./features";

export type UserRole = "super_admin" | "admin" | "user";

/** Role hints from `/auth/me` (`permissions`). UI only: every route enforces its own role and feature check. */
export interface UserPermissions {
  role?: string;
  can_write?: boolean;
  can_manage_team?: boolean;
  is_platform_admin?: boolean;
  canWrite?: boolean;
  canManageUsers?: boolean;
  canAssignCredits?: boolean;
  canManageSubscription?: boolean;
}

export interface User {
  id: string | number;
  email: string;
  name: string;
  role: UserRole;
  company_id?: string | number | null;
  company?: string;
  plan?: string;
  adminId?: string;
  isBlocked?: boolean;
  creditBalance?: number;
  permissions?: UserPermissions;
  originalRole?: string;
  phone_number?: string;
  company_name?: string;
  admin_name?: string;
  industry?: string;
  company_size?: string;
  city?: string;
  country?: string;
  website?: string;
  remaining_credits?: number;
  designation?: string;
  allocated_credits?: number;
  credits?: number;
  company_details?: {
    id: string | number;
    name: string;
    admin_name?: string;
    industry?: string;
    company_size?: string;
    city?: string;
    country?: string;
    website?: string;
    remaining_credits?: number;
  };
  /** Product features assigned by Super Admin (from /auth/me). Undefined on older backends. */
  features?: UserFeature[];
  feature_ids?: number[];
}

/** User record as returned by the API, before the role is mapped to the frontend enum. */
export type ApiUser = Omit<User, "role" | "originalRole"> & { role: string };

export interface AuthContextType {
  user: User | null;
  login: (userData: ApiUser, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** Whether the signed-in user may use a product feature (UI hint; the backend enforces). */
  hasFeature: (code: FeatureCode | string) => boolean;
  /** Re-fetch /auth/me (e.g. after a feature was revoked mid-session). */
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const mapRole = (apiRole: string): UserRole => {
  if (!apiRole) return "admin";
  const normalized = apiRole.toLowerCase().trim();
  // Handle "Super Admin", "superadmin", "super_admin"
  if (normalized.includes("super")) return "super_admin";
  if (
    normalized === "user" ||
    normalized === "recruiter_user" ||
    normalized === "viewer" ||
    normalized === "analyzer"
  ) {
    return "user";
  }
  return "admin";
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
