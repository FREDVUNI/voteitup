"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  apiFetch,
  setToken as persistToken,
  getToken,
  isRememberedToken,
  getSessionItem,
  setSessionItem,
  clearSessionItem,
} from "../lib/api";
import { AuthSession, AuthUser, School } from "../lib/types";

const USER_KEY = "voteitup_user";
const SCHOOL_KEY = "voteitup_school";

interface RegisterSchoolInput {
  schoolName: string;
  adminName: string;
  email: string;
  password: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  school: School | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  registerSchool: (input: RegisterSchoolInput) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  refreshToken: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [school, setSchool] = useState<School | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    const storedUser = getSessionItem(USER_KEY);
    const storedSchool = getSessionItem(SCHOOL_KEY);
    if (token && storedUser && storedSchool) {
      setUser(JSON.parse(storedUser));
      setSchool(JSON.parse(storedSchool));
      // Re-assert the cross-port "signed in" cookie for sessions that were
      // already active before that cookie existed, or that outlived it
      // somehow — otherwise the marketing site never finds out.
      persistToken(token, isRememberedToken());
    }
    setIsLoading(false);
  }, []);

  const persistSession = useCallback((session: AuthSession, remember: boolean) => {
    persistToken(session.token, remember);
    setSessionItem(USER_KEY, JSON.stringify(session.user), remember);
    setSessionItem(SCHOOL_KEY, JSON.stringify(session.school), remember);
    setUser(session.user);
    setSchool(session.school);
  }, []);

  const login = useCallback(
    async (email: string, password: string, remember = true) => {
      const session = await apiFetch<AuthSession>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      persistSession(session, remember);
    },
    [persistSession],
  );

  const registerSchool = useCallback(
    async (input: RegisterSchoolInput) => {
      const session = await apiFetch<AuthSession>("/auth/register-school", {
        method: "POST",
        body: JSON.stringify(input),
      });
      persistSession(session, true);
    },
    [persistSession],
  );

  const verifyEmail = useCallback(
    async (token: string) => {
      const session = await apiFetch<AuthSession>("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token }),
      });
      persistSession(session, true);
    },
    [persistSession],
  );

  // Swaps in a freshly-issued token without touching user/school state —
  // used after changing your own password, which invalidates prior tokens.
  const refreshToken = useCallback((token: string) => {
    persistToken(token, isRememberedToken());
  }, []);

  const logout = useCallback(() => {
    persistToken(null);
    clearSessionItem(USER_KEY);
    clearSessionItem(SCHOOL_KEY);
    setUser(null);
    setSchool(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        school,
        isLoading,
        isAuthenticated: !!user,
        login,
        registerSchool,
        verifyEmail,
        refreshToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
