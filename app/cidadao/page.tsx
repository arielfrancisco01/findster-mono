"use client";

import Link from "next/link";
import {
  FileWarning,
  HandHeart,
  GitCompareArrows,
  ClipboardList,
  FilePlus2,
  Camera,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/documents/status-badge";
import { NotificationList } from "@/components/dashboard/notification-list";
import {
  lostReports,
  foundReports,
  matches,
  recoveryRequests,
  notifications,
  documentTypeLabel,
} from "@/lib/data";
import { formatDatePt } from "@/lib/format";
import { useAuth } from "@/lib/auth-context";

const ACTIVITY = [
  {
    text: "Possível correspondência para o BI perdido na Maianga",
    at: "2026-11-27T09:05:00",
  },
  { text: "Pedido de recuperação R-501 submetido", at: "2026-11-27T10:00:00" },
  {
    text: "Achado A-2033 publicado com imagem protegida",
    at: "2026-11-28T08:20:00",
  },
  { text: "Comunicação de perda P-1042 submetida", at: "2026-11-21T08:05:00" },
];

export default function CitizenDashboard() {
  const { user } = useAuth();
  const myLost = lostReports.filter((r) => r.userId === user?.id);
  const myFound = foundReports.filter((r) => r.reporterId === user?.id);
  const myMatches = matches.filter((m) => m.state !== "sem_correspondencia");
  const myRequests = recoveryRequests.filter((r) => r.userId === user?.id);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Olá, {user?.name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Aqui está o resumo da sua actividade no Findster.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Documentos perdidos comunicados"
          value={myLost.length}
          icon={FileWarning}
          href="/cidadao/meus-documentos"
        />
        <StatCard
          label="Documentos encontrados registados"
          value={myFound.length}
          icon={HandHeart}
          href="/cidadao/meus-documentos"
        />
        <StatCard
          label="Possíveis correspondências"
          value={myMatches.length}
          icon={GitCompareArrows}
          href="/cidadao/correspondencias"
          tone="primary"
        />
        <StatCard
          label="Pedidos de recuperação"
          value={myRequests.length}
          icon={ClipboardList}
          href="/cidadao/pedidos"
          tone="success"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Button
          asChild
          variant="outline"
          className="h-auto justify-start border-primary/30 bg-card p-4"
        >
          <Link href="/cidadao/comunicar-perda">
            <FilePlus2 size="20" className="text-primary" /> Comunicar perda
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-auto justify-start border-primary/30 bg-card p-4"
        >
          <Link href="/cidadao/registar-achado">
            <Camera size="20" className="text-primary" /> Registar achado
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-auto justify-start border-primary/30 bg-card p-4"
        >
          <Link href="/cidadao/correspondencias">
            <GitCompareArrows size="20" className="text-primary" /> Ver
            correspondências
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-auto justify-start border-primary/30 bg-card p-4"
        >
          <Link href="/cidadao/pedidos">
            <ClipboardList size="20" className="text-primary" /> Consultar
            pedidos
          </Link>
        </Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Actividade recente</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {ACTIVITY.map((a, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p>{a.text}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDatePt(a.at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Notificações recentes</CardTitle>
            <Button variant="ghost" size="sm" asChild className="text-primary">
              <Link href="/cidadao/notificacoes">Ver todas</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <NotificationList items={notifications.slice(0, 3)} />
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Os seus documentos</CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <Link href="/cidadao/meus-documentos">Ver todos</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border/70">
            {[...myLost, ...myFound].slice(0, 4).map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="text-sm font-medium">
                    {documentTypeLabel("type" in r ? r.type : "outro")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {r.id} · {r.municipality}, {r.neighbourhood} ·{" "}
                    {"lostDate" in r
                      ? `perdido em ${formatDatePt(r.lostDate)}`
                      : `encontrado em ${formatDatePt((r as { foundDate: string }).foundDate)}`}
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </li>
            ))}
            {myLost.length + myFound.length === 0 && (
              <li className="py-8 text-center text-sm text-muted-foreground">
                Ainda não registou documentos. Comece por comunicar uma perda ou
                registar um achado.
              </li>
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
