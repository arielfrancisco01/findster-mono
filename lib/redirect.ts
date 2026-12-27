import type { UserRole } from "./types";

export const homeFor = (role: UserRole) =>
  role === "cidadao" ? "/cidadao" : "/admin";

/** Só aceita caminhos internos, para evitar redireccionamentos para outros sites. */
export function safeNext(next: string | null): string | null {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\")
  )
    return null;
  return next;
}
