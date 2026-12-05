"use client";

import Link from "next/link";
import {
  Users,
  FileWarning,
  HandHeart,
  FileCheck2,
  ClipboardList,
  PackageCheck,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/documents/status-badge";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  adminUsers,
  lostReports,
  foundReports,
  recoveryRequests,
  auditLog,
  documentTypeLabel,
} from "@/lib/data";
import { formatDateTimePt } from "@/lib/format";
import { Fragment } from "react";
import { Separator } from "@/components/ui/separator";

export default function AdminDashboard() {
  const published = foundReports.filter((r) => r.status === "publicado").length;
  const pending = recoveryRequests.filter(
    (r) =>
      r.status === "submetido" ||
      r.status === "em_analise" ||
      r.status === "informacao_adicional",
  ).length;
  const delivered = recoveryRequests.filter(
    (r) => r.status === "entregue",
  ).length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Dashboard administrativo
        </h1>
        <p className="text-muted-foreground">
          Operação da plataforma em Luanda. Dados demonstrativos.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total de utilizadores"
          value={adminUsers.length}
          icon={Users}
          href="/admin/utilizadores"
        />
        <StatCard
          label="Documentos perdidos"
          value={lostReports.length}
          icon={FileWarning}
          href="/admin/documentos"
        />
        <StatCard
          label="Documentos encontrados"
          value={foundReports.length}
          icon={HandHeart}
          href="/admin/documentos"
        />
        <StatCard
          label="Documentos publicados"
          value={published}
          icon={FileCheck2}
          href="/admin/documentos"
          tone="primary"
        />
        <StatCard
          label="Pedidos pendentes"
          value={pending}
          icon={ClipboardList}
          href="/admin/pedidos"
          tone="primary"
        />
        <StatCard
          label="Documentos devolvidos"
          value={delivered}
          icon={PackageCheck}
          href="/admin/entregas"
          tone="success"
        />
      </div>
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Registos recentes</CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <Link href="/admin/documentos">
              Ver todos <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Registo</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="hidden md:table-cell">Zona</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...lostReports.slice(0, 3), ...foundReports.slice(0, 3)].map(
                (r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.id}</TableCell>
                    <TableCell className="text-sm">
                      {documentTypeLabel("type" in r ? r.type : "outro")}
                    </TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                      {r.municipality}, {r.neighbourhood}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={r.status} />
                    </TableCell>
                  </TableRow>
                ),
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-base">Auditoria recente</CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <Link href="/admin/auditoria">
              Ver histórico <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {auditLog.slice(0, 4).map((l, index, arr) => (
              <Fragment key={l.id}>
                <li className="text-sm space-y-2">
                  <Badge variant="secondary" className="shrink-0">
                    {l.action}
                  </Badge>
                  <div>
                    <p>
                      <span className="font-medium">{l.operator}</span> —{" "}
                      {l.detail}{" "}
                      <span className="font-mono text-xs text-muted-foreground">
                        ({l.target})
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTimePt(l.at)}
                    </p>
                  </div>
                </li>
                 {index !== arr.length - 1 && <Separator />}
              </Fragment>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
