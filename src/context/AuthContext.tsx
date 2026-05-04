import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import api, { clearApiToken, setApiToken } from "../services/api";
import {
  clearTokens,
  getRefreshToken,
  saveTokens,
  storage,
} from "../utils/storage";

type AuthSession = {
  accessToken: string;
  refreshToken?: string | null;
  user?: any;
};

type AuthContextType = {
  userToken: string | null;
  token: string | null;
  user: any;
  loading: boolean;
  setUser: (user: any) => Promise<void>;
  setAuthToken: (token: string | null) => Promise<void>;
  signIn: (session: AuthSession) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function clearStoredSession() {
  await Promise.all([
    clearTokens(),
    storage.remove("user"),
    storage.remove("permissions"),
  ]);
  clearApiToken();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [user, setUserState]      = useState<any>(null);
  const [loading, setLoading]     = useState(true);

  // Keep a stable ref to logout so the interceptor can call it without
  // capturing a stale closure
  const logoutRef = useRef<() => Promise<void>>();

  /* ── Restore session on mount ─────────────────────────────────────────── */
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      console.log("[Auth] restoreSession:start");
      try {
        const [storedToken, storedUser] = await Promise.all([
          storage.get("accessToken"),
          storage.getJSON("user"),
        ]);

        console.log("[Auth] restoreSession:storage", {
          hasToken:  Boolean(storedToken),
          hasUser:   Boolean(storedUser),
          userType:  storedUser?.user_type ?? null,
          role:      storedUser?.role ?? storedUser?.role_name ?? null,
        });

        if (!isMounted) {
          console.log("[Auth] restoreSession:aborted_unmounted");
          return;
        }

        if (!storedToken || !storedUser) {
          console.log("[Auth] restoreSession:clearing_partial_session");
          await clearStoredSession();
          if (isMounted) {
            setUserToken(null);
            setUserState(null);
          }
          return;
        }

        setApiToken(storedToken);

        try {
          await api.get("/permissions/my");
          console.log("[Auth] restoreSession:token_valid");
        } catch (error: any) {
          // If the server says the guest expired, clear and redirect
          const code = error?.response?.data?.code;
          if (code === "GUEST_EXPIRED") {
            console.log("[Auth] restoreSession:guest_expired");
          } else {
            console.log("Stored session is invalid:", error);
          }
          await clearStoredSession();
          if (isMounted) {
            setUserToken(null);
            setUserState(null);
          }
          return;
        }

        if (isMounted) {
          setUserToken(storedToken);
          setUserState(storedUser);
          console.log("[Auth] restoreSession:session_restored");
        }
      } catch (error) {
        console.log("Auth restore error:", error);
        await clearStoredSession();
        if (isMounted) {
          setUserToken(null);
          setUserState(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
          console.log("[Auth] restoreSession:done");
        }
      }
    };

    restoreSession();

    return () => { isMounted = false; };
  }, []);

  /* ── setUser ──────────────────────────────────────────────────────────── */
  const setUser = useCallback(async (nextUser: any) => {
    console.log("[Auth] setUser", {
      hasUser:  Boolean(nextUser),
      userType: nextUser?.user_type ?? null,
      role:     nextUser?.role ?? nextUser?.role_name ?? null,
    });
    try {
      if (nextUser == null) {
        await storage.remove("user");
        setUserState(null);
        return;
      }
      await storage.setJSON("user", nextUser);
      setUserState(nextUser);
    } catch (error) {
      console.log("Set user error:", error);
    }
  }, []);

  /* ── setAuthToken ─────────────────────────────────────────────────────── */
  const setAuthToken = useCallback(async (token: string | null) => {
    console.log("[Auth] setAuthToken", { hasToken: Boolean(token) });
    try {
      if (!token) {
        await clearStoredSession();
        setUserToken(null);
        setUserState(null);
        return;
      }
      await storage.set("accessToken", token);
      setApiToken(token);
      setUserToken(token);
    } catch (error) {
      console.log("Set auth token error:", error);
    }
  }, []);

  /* ── logout ───────────────────────────────────────────────────────────── */
  const logout = useCallback(async () => {
    console.log("[Auth] logout:start");
    try {
      const refreshToken = await getRefreshToken();
      if (refreshToken) {
        await api.post("/auth/logout", { refreshToken });
      }
    } catch (error: any) {
      console.log(
        "Logout API failed:",
        error?.response?.data?.message || error?.message || error
      );
    } finally {
      await clearStoredSession();
      setUserToken(null);
      setUserState(null);
      console.log("[Auth] logout:done");
    }
  }, []);

  // Keep ref in sync so the axios interceptor can call latest logout
  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  /* ── signIn ───────────────────────────────────────────────────────────── */
  const signIn = useCallback(
    async ({ accessToken, refreshToken, user: nextUser }: AuthSession) => {
      console.log("[Auth] signIn:start", {
        hasAccessToken:  Boolean(accessToken),
        hasRefreshToken: Boolean(refreshToken),
        hasUser:         Boolean(nextUser),
        userType:        nextUser?.user_type ?? null,
        role:            nextUser?.role ?? nextUser?.role_name ?? null,
      });
      try {
        if (nextUser == null) {
          throw new Error("Login response missing user data.");
        }

        if (refreshToken) {
          await saveTokens(accessToken, refreshToken);
        } else {
          await storage.set("accessToken", accessToken);
        }

        await storage.setJSON("user", nextUser);
        setUserState(nextUser);
        console.log("[Auth] signIn:user_set");
        setApiToken(accessToken);
        setUserToken(accessToken);
        console.log("[Auth] signIn:token_set");

        // AUTO-SET DEFAULT OUTLET AFTER LOGIN
        try {
          const outletsRes = await api.get("/clients/children");
          const outlets    = outletsRes?.data?.data || [];
          if (outlets.length > 0) {
            const defaultOutlet = outlets[0];
            localStorage.setItem("selectedOutletId", defaultOutlet.client_id);
            console.log("DEFAULT OUTLET SET:", defaultOutlet.client_id);
          } else {
            console.warn("No outlets found for user");
          }
        } catch (err) {
          console.error("Failed to fetch outlets on login:", err);
        }

      } catch (error) {
        console.log("Sign in error:", error);
        throw error;
      }
    },
    []
  );

  /* ── Register axios response interceptor — handles GUEST_EXPIRED ────────
     Any 403 with code=GUEST_EXPIRED across the entire app will
     automatically clear the session and redirect to login.
  ─────────────────────────────────────────────────────────────────────── */
  useEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const code   = error?.response?.data?.code;
        const status = error?.response?.status;

        if (status === 403 && code === "GUEST_EXPIRED") {
          console.log("[Auth] interceptor: GUEST_EXPIRED — forcing logout");
          // Show a brief alert then log out
          // (alert is synchronous so it blocks until dismissed)
          if (typeof alert !== "undefined") {
            alert("Your temporary access has expired. You will be logged out.");
          }
          await logoutRef.current?.();
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptorId);
    };
  }, []);

  /* ── GUEST AUTO-LOGOUT TIMER (FRONTEND ENFORCEMENT) ───────────────────── */
useEffect(() => {
  if (!user?.is_guest || !user?.guest_end_at) return;

  const expiryTime = new Date(user.guest_end_at).getTime();
  const nowTime    = Date.now();

  // If already expired → logout immediately
  if (expiryTime <= nowTime) {
    console.log("[Auth] guest already expired → logging out");
    logoutRef.current?.();
    return;
  }

  // Calculate exact remaining time
  const timeout = expiryTime - nowTime;

  console.log("[Auth] guest session timer set:", timeout, "ms");

  const timer = setTimeout(() => {
    console.log("[Auth] guest expired → auto logout");

    if (typeof alert !== "undefined") {
      alert("Your temporary access has expired. You will be logged out.");
    }

    logoutRef.current?.();
  }, timeout);

  return () => clearTimeout(timer);
}, [user]);

  /* ── Debug log ────────────────────────────────────────────────────────── */
  useEffect(() => {
    console.log("[Auth] state", {
      loading,
      hasToken: Boolean(userToken),
      hasUser:  Boolean(user),
      userType: user?.user_type ?? null,
      role:     user?.role ?? user?.role_name ?? null,
    });
  console.log("AUTH USER FULL DATA:", user);

  }, [loading, userToken, user]);

  const value = useMemo(
    () => ({
      userToken,
      token: userToken,
      user,
      loading,
      setUser,
      setAuthToken,
      signIn,
      logout,
    }),
    [loading, logout, setAuthToken, setUser, signIn, user, userToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}