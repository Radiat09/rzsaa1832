import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api, API_CONFIGURED, setAccessToken, setUnauthorizedHandler, tryRefresh } from "./api";
import type { Role, User } from "./types";
import { demoUsers } from "./demo-data";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
  /** Preview helper: lets reviewers inspect member/admin UI before the API exists. */
  signInAsDemo: (role: Role) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_KEY = "rzsaa.demo-role";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const signInAsDemo = useCallback((role: Role) => {
    const demo = demoUsers[role];
    setUser(demo);
    if (typeof window !== "undefined") window.sessionStorage.setItem(DEMO_KEY, role);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setUnauthorizedHandler(() => setUser(null));

    (async () => {
      const refreshed = await tryRefresh();
      if (refreshed) {
        try {
          const me = await api.auth.me();
          if (!cancelled) setUser(me);
        } catch {
          if (!cancelled) setUser(null);
        }
      } else if (typeof window !== "undefined") {
        const stored = window.sessionStorage.getItem(DEMO_KEY) as Role | null;
        if (stored && demoUsers[stored] && !cancelled) setUser(demoUsers[stored]);
      }
      if (!cancelled) setIsLoading(false);
    })();

    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (!API_CONFIGURED) throw new Error("Preview mode: use a demo role to sign in.");
    const result = await api.auth.login({ email, password });
    setAccessToken(result.accessToken);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    if (API_CONFIGURED) {
      try {
        await api.auth.logout();
      } catch {
        /* the cookie is cleared server-side; ignore transport failures */
      }
    }
    setAccessToken(null);
    setUser(null);
    if (typeof window !== "undefined") window.sessionStorage.removeItem(DEMO_KEY);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      setUser(await api.auth.me());
    } catch {
      /* keep current state */
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refreshUser,
      hasRole: (...roles: Role[]) => (user ? roles.includes(user.role) : false),
      signInAsDemo,
    }),
    [user, isLoading, login, logout, refreshUser, signInAsDemo],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
