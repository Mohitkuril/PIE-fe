import { useCallback, useRef, useState, useEffect, ReactNode } from "react";
import { api, clearSessionStorage, establishSession, getRefreshToken, hasSession, isCookieSession, refreshSession } from "@pie/api-client";
import { FEATURE_DENIED_EVENT, hasFeature as userHasFeature, type FeatureCode } from "./features";
import { AuthContext, mapRole, type ApiUser, type User } from "./auth-state";

export function AuthProvider({ children }: { children: ReactNode }) {
  const version = useRef(0);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initial = version.current;
    const initAuth = async () => {
      // Restore the session: rotate the refresh token (HttpOnly cookie in cookie mode, stored token otherwise),
      // then load the profile with the fresh credential.
      if (getRefreshToken() || isCookieSession()) {
        try {
          const refreshed = await refreshSession();
          if (initial !== version.current) return;
          if (!refreshed) {
            await logout();
          } else {
            const res = await api.auth.getMe();
            if (initial !== version.current) return;
            if (res.data && res.data.user) {
              const userData = res.data.user;
              setUser({
                ...userData,
                role: mapRole(userData.role),
                originalRole: userData.role,
              });
            } else {
              console.error("Auth Init - Profile fetch returned no user data", res.data);
              await logout();
            }
          }
        } catch (error) {
          if (initial !== version.current) return;
          console.error("Auth Init - Session restoration failed:", error);
          await logout();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const refreshUser = useCallback(async () => {
    if (!hasSession()) return;
    const current = version.current;
    try {
      const res = await api.auth.getMe();
      const userData = res?.data?.user;
      if (userData && current === version.current) {
        setUser({ ...userData, role: mapRole(userData.role), originalRole: userData.role });
      }
    } catch (error) {
      console.error("Auth - profile refresh failed:", error);
    }
  }, []);

  // A 403 `feature_not_enabled` means Super Admin changed this Admin's features: refresh /me so the
  // sidebar hides the revoked section.
  useEffect(() => {
    const onDenied = () => {
      void refreshUser();
    };
    window.addEventListener(FEATURE_DENIED_EVENT, onDenied);
    return () => window.removeEventListener(FEATURE_DENIED_EVENT, onDenied);
  }, [refreshUser]);

  const hasFeature = useCallback((code: FeatureCode | string) => userHasFeature(user, code), [user]);

  const login = (userData: ApiUser, accessToken: string, refreshToken: string) => {
    // Map the API role string to our frontend enum
    const mappedRole = mapRole(userData.role);
    
    const formattedUser: User = {
      ...userData,
      role: mappedRole,
      originalRole: userData.role,
    };

    version.current++;
    setIsLoading(false);
    setUser(formattedUser);
    // Stores the Bearer tokens now, then drops them in favour of the HttpOnly cookies once the API confirms
    // the browser sends them (see @pie/api-client session.ts).
    void establishSession(accessToken, refreshToken);
  };

  const logout = async () => {
    const current = ++version.current;
    try {
      if (hasSession() || getRefreshToken()) {
        await api.auth.logout();
      }
    } catch (e) {
      console.error("Logout API call failed:", e);
    } finally {
      if (current === version.current) {
        setUser(null);
        clearSessionStorage();
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isLoading, hasFeature, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
