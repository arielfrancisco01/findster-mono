"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canOpen } from "@/lib/admin-access";
import { useAuth } from "@/lib/auth-context";

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      {children}
    </div>
  );
}

/** Protege a navegação. Quem protege os dados é a API. */
export function RequireAuth({
  area,
  children,
}: {
  area: "citizen" | "staff";
  children: React.ReactNode;
}) {
  const { user, status, retry, isAdmin, hasRole, can } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "ready" && !user) {
      router.replace(`/entrar?next=${encodeURIComponent(pathname)}`);
    }
  }, [status, user, pathname, router]);

  if (status === "error") {
    return (
      <Screen>
        <p className="text-sm text-muted-foreground">
          Não foi possível contactar o servidor.
        </p>
        <Button onClick={retry}>Tentar novamente</Button>
      </Screen>
    );
  }

  if (!user) {
    return (
      <Screen>
        <Loader2
          size="24"
          className="animate-spin text-foreground"
          aria-label="A carregar"
        />
      </Screen>
    );
  }

  if (
    area === "staff" &&
    (!isAdmin ||
      !canOpen(pathname.replace(/\/$/, ""), hasRole("administrador"), can))
  ) {
    return (
      <Screen>
        <h1 className="text-xl font-bold">Sem acesso</h1>
        <p className="text-sm text-muted-foreground">
          A sua conta não tem permissão para esta página.
        </p>
        <Button asChild variant="outline">
          <Link href={isAdmin ? "/admin" : "/cidadao"}>Voltar</Link>
        </Button>
      </Screen>
    );
  }

  return <>{children}</>;
}
