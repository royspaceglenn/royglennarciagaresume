import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PORTFOLIO_ADMIN_PASSWORD } from "./portfolioPassword";

export type PortfolioRole = "guest" | "admin";

type AuthState = {
  role: PortfolioRole | null;
  checking: boolean;
  enterGuest: () => void;
  loginWithPassword: (password: string) => Promise<boolean>;
  logout: () => void;
};

const STORAGE_MODE = "portfolio_session_mode";

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<PortfolioRole | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_MODE);
    if (stored === "guest" || stored === "admin") {
      setRole(stored);
    }
    setChecking(false);
  }, []);

  const enterGuest = useCallback(() => {
    sessionStorage.setItem(STORAGE_MODE, "guest");
    setRole("guest");
  }, []);

  const loginWithPassword = useCallback(async (password: string) => {
    if (password === PORTFOLIO_ADMIN_PASSWORD) {
      sessionStorage.setItem(STORAGE_MODE, "admin");
      setRole("admin");
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_MODE);
    setRole(null);
  }, []);

  const value = useMemo(
    () => ({ role, checking, enterGuest, loginWithPassword, logout }),
    [role, checking, enterGuest, loginWithPassword, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
