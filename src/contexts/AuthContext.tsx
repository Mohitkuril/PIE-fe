import React, { createContext, useContext, useState, ReactNode } from "react";

export type UserRole = "super_admin" | "admin" | "user";

export interface UserPermissions {
  canWrite: boolean;
  canManageUsers: boolean;
  canAssignCredits: boolean;
  canManageSubscription: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  company?: string;
  plan?: string;
  adminId?: string;
  isBlocked?: boolean;
  creditBalance?: number;
  permissions?: UserPermissions;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Demo users
export const DEMO_USERS = {
  super_admin: {
    id: "sa-001",
    email: "superadmin@plutus.ai",
    password: "Super@123",
    name: "Plutus Super Admin",
    role: "super_admin" as UserRole,
  },
  admin: {
    id: "admin-001",
    email: "admin@plutus.ai",
    password: "Admin@123",
    name: "Demo Admin",
    role: "admin" as UserRole,
    company: "TechCorp Inc.",
    plan: "Professional",
    creditBalance: 340,
    permissions: {
      canWrite: true,
      canManageUsers: true,
      canAssignCredits: true,
      canManageSubscription: true,
    },
  },
  user: {
    id: "user-001",
    email: "user@plutus.ai",
    password: "User@123",
    name: "Demo User",
    role: "user" as UserRole,
    company: "TechCorp Inc.",
    plan: "Professional",
    adminId: "admin-001",
    isBlocked: false,
    creditBalance: 80,
    permissions: {
      canWrite: true,
      canManageUsers: false,
      canAssignCredits: false,
      canManageSubscription: false,
    },
  },
};

export const DEFAULT_OTP = "987654";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("pie_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = (email: string, role: UserRole) => {
    const demoUser = DEMO_USERS[role];
    const userData: User = {
      id: demoUser.id,
      email,
      name: demoUser.name,
      role,
      company: (demoUser as any).company,
      plan: (demoUser as any).plan,
      adminId: (demoUser as any).adminId,
      isBlocked: (demoUser as any).isBlocked,
      creditBalance: (demoUser as any).creditBalance,
      permissions: (demoUser as any).permissions,
    };
    setUser(userData);
    localStorage.setItem("pie_user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("pie_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
