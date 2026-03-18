import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getCurrentUser, loginUser, signupUser } from "../services/authService";
import {
  AUTH_EXPIRED_EVENT,
  clearAuthSession,
  getStoredAuthSession,
  isTokenExpired,
  saveAuthSession,
} from "../utils/authStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const logoutTimerRef = useRef(null);

  const clearLogoutTimer = () => {
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
  };

  const logout = () => {
    clearLogoutTimer();
    clearAuthSession();
    setUser(null);
    setToken("");
  };

  const scheduleAutoLogout = (expiresAt) => {
    clearLogoutTimer();
    const timeoutMs = new Date(expiresAt).getTime() - Date.now();
    if (timeoutMs <= 0) {
      logout();
      return;
    }

    logoutTimerRef.current = setTimeout(() => {
      logout();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }, timeoutMs);
  };

  const applySession = (session) => {
    saveAuthSession(session);
    setUser(session.user);
    setToken(session.token);
    scheduleAutoLogout(session.expiresAt);
  };

  useEffect(() => {
    let isMounted = true;

    const bootstrapAuth = async () => {
      const storedSession = getStoredAuthSession();
      if (!storedSession?.token || !storedSession?.user || isTokenExpired(storedSession?.expiresAt)) {
        clearAuthSession();
        if (isMounted) {
          setIsCheckingAuth(false);
        }
        return;
      }

      setUser(storedSession.user);
      setToken(storedSession.token);
      scheduleAutoLogout(storedSession.expiresAt);

      try {
        const response = await getCurrentUser();
        if (!isMounted) {
          return;
        }

        const refreshedSession = {
          ...storedSession,
          user: response.user,
        };
        saveAuthSession(refreshedSession);
        setUser(response.user);
      } catch {
        if (isMounted) {
          logout();
        }
      } finally {
        if (isMounted) {
          setIsCheckingAuth(false);
        }
      }
    };

    bootstrapAuth();

    const handleExpiredSession = () => {
      logout();
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpiredSession);

    return () => {
      isMounted = false;
      clearLogoutTimer();
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpiredSession);
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isCheckingAuth,
      isAuthenticated: Boolean(user && token),
      login: async (payload) => {
        const session = await loginUser(payload);
        applySession(session);
        return session;
      },
      signup: async (payload) => {
        const session = await signupUser(payload);
        applySession(session);
        return session;
      },
      logout,
    }),
    [isCheckingAuth, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
