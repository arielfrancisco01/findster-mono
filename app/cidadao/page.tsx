"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Camera,
  ClipboardList,
  FilePlus2,
  FileWarning,
  GitCompareArrows,
  HandHeart,
  Search,
} from "lucide-react";
import { NotificationList } from "@/components/dashboard/notification-list";
import { StatCard } from "@/components/dashboard/stat-card";
import { LoadError, Loading } from "@/components/documents/list-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { errorMessage } from "@/lib/api/client";
import { myDocuments } from "@/lib/api/documents";
import { listNotifications } from "@/lib/api/notifications";
import { myMatches, myRecoveryRequests } from "@/lib/api/recovery";
import { useAuth } from "@/lib/auth-context";
import { useOpenNotification } from "@/lib/use-open-notification";

export default function CitizenDashboard() {
  const { user } = useAuth();
  const open = useOpenNotification();
  const fresh = { staleTime: 0 };
  const lost = useQuery({
    queryKey: ["my-documents", "lost", 1],
    queryFn: () => myDocuments("lost", 1),
    ...fresh,
  });
  const found = useQuery({
    queryKey: ["my-documents", "found", 1],
    queryFn: () => myDocuments("found", 1),
    ...fresh,
  });
  const matches = useQuery({
    queryKey: ["matches", 1],
    queryFn: () => myMatches(1),
    ...fresh,
  });
  const requests = useQuery({
    queryKey: ["recovery", "list", 1],
    queryFn: () => myRecoveryRequests(1),
    ...fresh,
  });
  const notices = useQuery({
    queryKey: ["notifications", "recent"],
    queryFn: () => listNotifications(1, 5),
    ...fresh,
  });

  const total = (q: { data?: { meta: { total: number } } }) =>
    q.data?.meta.total ?? "—";
  const actions = [
    {
      href: "/cidadao/procurar",
      label: "Procurar o meu documento",
      icon: Search,
    },
    {
      href: "/cidadao/comunicar-perda",
      label: "Comunicar perda",
      icon: FilePlus2,
    },
    {
      href: "/cidadao/registar-achado",
      label: "Registar achado",
      icon: Camera,
    },
    {
      href: "/cidadao/pedidos",
      label: "Consultar pedidos",
      icon: ClipboardList,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Olá, {user?.name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Aqui está o resumo da sua actividade no KIAME.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Documentos perdidos comunicados"
          value={total(lost)}
          icon={FileWarning}
          href="/cidadao/meus-documentos"
        />
        <StatCard
          label="Documentos encontrados registados"
          value={total(found)}
          icon={HandHeart}
          href="/cidadao/meus-documentos"
        />
        <StatCard
          label="Possíveis correspondências"
          value={total(matches)}
          icon={GitCompareArrows}
          href="/cidadao/correspondencias"
          tone="primary"
        />
        <StatCard
          label="Pedidos de recuperação"
          value={total(requests)}
          icon={ClipboardList}
          href="/cidadao/pedidos"
          tone="success"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map((action) => (
          <Button
            key={action.href}
            asChild
            variant={action.href === "/cidadao/procurar" ? "default" : "outline"}
            className="h-auto justify-start py-4"
          >
            <Link href={action.href}>
              <action.icon size="20" /> {action.label}
            </Link>
          </Button>
        ))}
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Notificações recentes</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/cidadao/notificacoes">Ver todas</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {notices.isPending ? (
            <Loading />
          ) : notices.isError ? (
            <LoadError
              message={errorMessage(notices.error)}
              onRetry={() => notices.refetch()}
            />
          ) : (
            <NotificationList items={notices.data.items} onOpen={open} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
