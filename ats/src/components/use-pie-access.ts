import { hasFeature, useAuth } from "@pie/auth";

/** Whether the signed-in account has the PIE feature, and the PIE route prefix for its role. */
export function useCanUsePie() {
  const { user } = useAuth();
  return { canPie: hasFeature(user, "PIE"), prefix: (user?.role === "user" ? "/user" : "/admin") as "/admin" | "/user" };
}
