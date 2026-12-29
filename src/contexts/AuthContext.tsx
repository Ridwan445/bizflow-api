import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "@/types";
import { authService, type LoginInput, type RegisterInput } from "@/services/authService";
import { setAuthTokenGetter } from "@/services/api";

const TOKEN_KEY = "bizflow.token";
const USER_KEY = "bizflow.user";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => void;
  updateUser: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [isBootstrapping, setBootstrapping] = useState(true);

  /* Every API request reads the JWT from here, so the Express backend can be
     dropped in without touching a single page. */
  useEffect(() => {
    setAuthTokenGetter(() => localStorage.getItem(TOKEN_KEY));
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    clearSession();
  }, [clearSession]);

  /* A stored session is only trusted while the account behind it still exists
     and is not suspended. */
  useEffect(() => {
    const stored = readStoredUser();
    if (!stored || !localStorage.getItem(TOKEN_KEY)) {
      setBootstrapping(false);
      return;
    }
    if (!authService.restore(stored)) clearSession();
    setBootstrapping(false);
  }, [clearSession]);

  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener("bizflow:unauthorized", onUnauthorized);
    return () => window.removeEventListener("bizflow:unauthorized", onUnauthorized);
  }, [logout]);

  const persist = useCallback((nextToken: string, nextUser: User) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (input: LoginInput) => {
      const session = await authService.login(input);
      persist(session.token, session.user);
      return session.user;
    },
    [persist],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const session = await authService.register(input);
      persist(session.token, session.user);
      return session.user;
    },
    [persist],
  );

  const updateUser = useCallback((patch: Partial<User>) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...patch };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
    authService.updateProfile({ name: patch.name, phone: patch.phone });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isBootstrapping,
      login,
      register,
      logout,
      updateUser,
    }),
    [user, token, isBootstrapping, login, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
