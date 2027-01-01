import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { cacheClear, getCachedUser, setCachedUser } from '@/lib/offlineCache';
import type { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.get<{ user: User }>('/auth/me');
      setUser(data.user);
      setCachedUser(data.user);
    } catch (err) {
      // Keep cached user signed in when offline so saved study decks remain accessible!
      const isOfflineErr =
        (err instanceof ApiError && (err.status === 0 || err.status >= 502)) ||
        (typeof navigator !== 'undefined' && !navigator.onLine);
      if (isOfflineErr) {
        const cached = getCachedUser<User>();
        setUser(cached);
      } else {
        setUser(null);
        setCachedUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const data = await api.post<{ user: User }>('/auth/login', { email, password });
    setUser(data.user);
    setCachedUser(data.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const data = await api.post<{ user: User }>('/auth/register', { name, email, password });
    setUser(data.user);
    setCachedUser(data.user);
  };

  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    setUser(null);
    await cacheClear();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
