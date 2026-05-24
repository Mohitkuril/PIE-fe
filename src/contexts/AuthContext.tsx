import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { api } from "@/api/auth";

export type UserRole = "super_admin" | "admin" | "user";

export interface UserPermissions {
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
}

interface AuthContextType {
  user: User | null;
  login: (userData: any, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const DEFAULT_OTP = "987654"; // Kept just in case there are references, though we're using real API

const mapRole = (apiRole: string): UserRole => {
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const refreshToken = localStorage.getItem("pie_refresh_token");
      
      if (refreshToken) {
        try {
          // Proactively refresh the token on load to keep session alive
          console.log("Auth Init - Proactively refreshing token...");
          const refreshRes = await api.auth.refreshToken(refreshToken);
          const newAccessToken = refreshRes?.data?.access_token || refreshRes?.access_token;
          const newRefreshToken = refreshRes?.data?.refresh_token || refreshRes?.refresh_token;

          if (newAccessToken) {
            console.log("Auth Init - Refresh successful, setting tokens...");
            localStorage.setItem("pie_access_token", newAccessToken);
            if (newRefreshToken) {
              localStorage.setItem("pie_refresh_token", newRefreshToken);
            }
            
            // Now fetch the user with the fresh token
            console.log("Auth Init - Fetching profile...");
            const res = await api.auth.getMe();
            console.log("Auth Init - Profile response:", res);
            
            if (res.data && res.data.user) {
              const userData = res.data.user;
              const mappedRole = mapRole(userData.role);
              console.log("Auth Init - Mapping role:", userData.role, "->", mappedRole);
              setUser({
                ...userData,
                role: mappedRole,
                originalRole: userData.role,
              });
              console.log("Auth Init - User state set!");
            } else {
              console.error("Auth Init - Profile fetch returned no user data", res.data);
              logout();
            }
          } else {
            console.warn("Auth Init - Refresh returned no token");
            logout();
          }
        } catch (error) {
          console.error("Auth Init - Session restoration failed:", error);
          logout();
        }
      }
      setIsLoading(false);
    };
    
    initAuth();
  }, []);

  const login = (userData: any, accessToken: string, refreshToken: string) => {
    // Map the API role string to our frontend enum
    const mappedRole = mapRole(userData.role);
    
    const formattedUser: User = {
      ...userData,
      role: mappedRole,
      originalRole: userData.role,
    };

    setUser(formattedUser);
    localStorage.setItem("pie_access_token", accessToken);
    if (refreshToken) {
      localStorage.setItem("pie_refresh_token", refreshToken);
    }
  };

  const logout = async () => {
    console.warn("Logout called. Trace:");
    console.trace();
    try {
      if (localStorage.getItem("pie_access_token")) {
        await api.auth.logout();
      }
    } catch (e) {
      console.error("Logout API call failed:", e);
    } finally {
      setUser(null);
      localStorage.removeItem("pie_access_token");
      localStorage.removeItem("pie_refresh_token");
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
