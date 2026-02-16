import React, { createContext, useContext, useState, ReactNode } from "react";

export type UserRole = "super_admin" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  company?: string;
  plan?: string;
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
