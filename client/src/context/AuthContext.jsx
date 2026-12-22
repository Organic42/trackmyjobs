import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, SESSION_EXPIRED, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED, logout);
    return () => window.removeEventListener(SESSION_EXPIRED, logout);
  }, [logout]);

  // On first load, turn a saved token back into a user.
  useEffect(() => {
    if (!tokenStore.get()) return;
    authApi
      .me()
      .then((res) => setUser(res.user))
      .catch(() => {}) // an expired token is already handled by the listener above
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => {
    const startSession = (res) => {
      tokenStore.set(res.token);
      setUser(res.user);
    };
    return {
      user,
      loading,
      logout,
      login: async (credentials) => startSession(await authApi.login(credentials)),
      register: async (details) => startSession(await authApi.register(details)),
    };
  }, [user, loading, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
