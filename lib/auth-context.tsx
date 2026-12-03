'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AppUser, UserRole } from '@/lib/types';
import { authService } from '@/lib/services';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { name: string; email: string; password: string }) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  logout: () => void;
  updateProfile: (patch: Partial<AppUser>) => void;
  isAdmin: boolean;
  hasRole: (role: UserRole) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      try {
        const u = await authService.login(email, password);
        setUser(u);
        router.push(u.role === 'cidadao' ? '/cidadao' : '/admin');
      } finally {
        setLoading(false);
      }
    },
    [router],
  );

  const register = useCallback(
    async (input: { name: string; email: string; password: string }) => {
      setLoading(true);
      try {
        const u = await authService.register(input);
        setUser(u);
        router.push('/cidadao');
      } finally {
        setLoading(false);
      }
    },
    [router],
  );

  const requestPasswordReset = useCallback(async (email: string) => {
    setLoading(true);
    try {
      await authService.requestPasswordReset(email);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    router.push('/');
  }, [router]);

  const updateProfile = useCallback((patch: Partial<AppUser>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      register,
      requestPasswordReset,
      logout,
      updateProfile,
      isAdmin: user?.role === 'administrador' || user?.role === 'operador',
      hasRole: (role: UserRole) => user?.role === role,
    }),
    [user, loading, login, register, requestPasswordReset, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
