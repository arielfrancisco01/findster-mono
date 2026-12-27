import { api, ApiRequestError, csrf } from "./client";
import type { User } from "./types";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  terms: boolean;
}

export interface ResetPasswordInput {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

/** Devolve null quando não há sessão (401). */
export async function fetchMe(): Promise<User | null> {
  try {
    return (await api<{ user: User }>("/me")).user;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) return null;
    throw error;
  }
}

export async function login(email: string, password: string) {
  await csrf();
  return (
    await api<{ user: User }>("/auth/login", {
      method: "POST",
      body: { email, password },
    })
  ).user;
}

export async function register(input: RegisterInput) {
  await csrf();
  return (
    await api<{ user: User }>("/auth/register", { method: "POST", body: input })
  ).user;
}

export const logout = () => api<unknown>("/auth/logout", { method: "POST" });

export const forgotPassword = (email: string) =>
  api<unknown>("/auth/forgot-password", { method: "POST", body: { email } });

export const resetPassword = (input: ResetPasswordInput) =>
  api<unknown>("/auth/reset-password", { method: "POST", body: input });

export const changePassword = (input: {
  current_password: string;
  password: string;
  password_confirmation: string;
}) => api<unknown>("/me/password", { method: "PUT", body: input });
