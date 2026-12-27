"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as auth from "@/lib/api/auth";
import type { Permission, User } from "@/lib/api/types";
import { homeFor, safeNext } from "@/lib/redirect";
import type { AppUser, UserRole } from "@/lib/types";

interface AuthContextValue {
  user: AppUser | null;
  /** Há um pedido de autenticação em curso (login, registo, recuperação). */
  loading: boolean;
  /** Estado da sessão: enquanto for "loading", não se sabe se há utilizador. */
  status: "loading" | "ready" | "error";
  retry: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (input: auth.RegisterInput) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<AppUser>) => void;
  isAdmin: boolean;
  hasRole: (role: UserRole) => boolean;
  can: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const ME = ["me"] as const;

function toAppUser(user: User): AppUser {
  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    phone: user.phone ?? undefined,
    role: user.role,
    twoFactor: false,
    createdAt: user.created_at,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [patch, setPatch] = useState<Partial<AppUser>>({});

  const me = useQuery({
    queryKey: ME,
    queryFn: auth.fetchMe,
    staleTime: 5 * 60 * 1000,
  });
  const signOut = useMutation({ mutationFn: auth.logout });

  const user = useMemo(
    () => (me.data ? { ...toAppUser(me.data), ...patch } : null),
    [me.data, patch],
  );

  const clearSession = useCallback(() => {
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== ME[0],
    });
    queryClient.setQueryData(ME, null);
    setPatch({});
  }, [queryClient]);

  // Sessão expirada: só redirecciona quem estava autenticado.
  useEffect(() => {
    const onUnauthorized = () => {
      if (!queryClient.getQueryData(ME)) return;
      const next = window.location.pathname + window.location.search;
      clearSession();
      router.replace(`/entrar?next=${encodeURIComponent(next)}`);
    };
    window.addEventListener("findster:unauthorized", onUnauthorized);
    return () =>
      window.removeEventListener("findster:unauthorized", onUnauthorized);
  }, [clearSession, queryClient, router]);

  const enter = useCallback(
    async (request: () => Promise<User>) => {
      setBusy(true);
      try {
        const signedIn = await request();
        clearSession();
        queryClient.setQueryData(ME, signedIn);
        const next = safeNext(
          new URLSearchParams(window.location.search).get("next"),
        );
        router.push(next ?? homeFor(signedIn.role));
      } finally {
        setBusy(false);
      }
    },
    [clearSession, queryClient, router],
  );

  const login = useCallback(
    (email: string, password: string) =>
      enter(() => auth.login(email, password)),
    [enter],
  );
  const register = useCallback(
    (input: auth.RegisterInput) => enter(() => auth.register(input)),
    [enter],
  );

  const requestPasswordReset = useCallback(async (email: string) => {
    setBusy(true);
    try {
      await auth.forgotPassword(email);
    } finally {
      setBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut.mutateAsync();
    } catch {
      // Mesmo que o pedido falhe, o utilizador sai desta aplicação.
    }
    // Navegação completa: descarta todo o estado em memória e evita que a guarda
    // da página actual redireccione para o login antes de sairmos dela.
    window.location.assign("/");
  }, [signOut]);

  const updateProfile = useCallback((changes: Partial<AppUser>) => {
    setPatch((previous) => ({ ...previous, ...changes }));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading: busy,
      status: me.isPending
        ? "loading"
        : me.isError && !me.data
          ? "error"
          : "ready",
      retry: () => void me.refetch(),
      login,
      register,
      requestPasswordReset,
      logout,
      updateProfile,
      isAdmin: user?.role === "administrador" || user?.role === "operador",
      hasRole: (role) => user?.role === role,
      can: (permission) =>
        me.data?.role === "administrador" ||
        Boolean(me.data?.permissions.includes(permission)),
    }),
    [
      user,
      busy,
      me,
      login,
      register,
      requestPasswordReset,
      logout,
      updateProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
