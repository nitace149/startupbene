'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';
import { authApi } from '@/lib/api';

// ─── Context shape ───────────────────────────────────────
interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  verify: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Storage key ─────────────────────────────────────────
const TOKEN_KEY = 'startupbene_token';

// ─── Provider ────────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // ── Hydrate from storage on mount ──────────────────────
  useEffect(() => {
    const stored = sessionStorage.getItem(TOKEN_KEY);
    if (stored) {
      setToken(stored);
      // Validate token by fetching current user
      authApi
        .getMe(stored)
        .then((res) => {
          setUser(res.data.user);
        })
        .catch(() => {
          // Token expired or invalid – clear
          sessionStorage.removeItem(TOKEN_KEY);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // ── Persist token changes ──────────────────────────────
  useEffect(() => {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  // ── Login ──────────────────────────────────────────────
  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    setUser(res.data.user);
    setToken(res.data.token);
  }, []);

  // ── Register ───────────────────────────────────────────
  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await authApi.register(name, email, password);
    setUser(res.data.user);
    setToken(res.data.token);
  }, []);

  // ── Logout ─────────────────────────────────────────────
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
  }, []);

  // ── Verify ─────────────────────────────────────────────
  const verify = useCallback(async () => {
    if (!token) throw new Error('Not authenticated');
    const res = await authApi.verify(token);
    setUser(res.data.user);
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, verify }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within <AuthProvider>');
  }
  return ctx;
}
