"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ClipboardList,
  FileCheck2,
  FileSearch,
  GitCompareArrows,
  PackageCheck,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { LoadError, Loading } from "@/components/documents/list-state";
import { Button } from "@/components/ui/button";
import { getSummary } from "@/lib/api/admin";
import { errorMessage } from "@/lib/api/client";

export default function AdminDashboard() {
  const summary = useQuery({
    queryKey: ["admin", "summary"],
    queryFn: getSummary,
    staleTime: 0,
    refetchInterval: 60_000,
  });

  if (summary.isPending) return <Loading />;
  if (summary.isError)
    return (
      <LoadError
        message={errorMessage(summary.error)}
        onRetry={() => summary.refetch()}
      />
    );
  // Cada bloco só vem se a conta tiver a permissão correspondente.
  const { documents, recovery_requests: requests, deliveries } = summary.data;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Dashboard administrativo
        </h1>
        <p className="text-muted-foreground">O que está à espera de si.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {documents && (
          <>
            <StatCard
              label="Achados por verificar"
              value={documents.awaiting_verification}
              icon={FileSearch}
              href="/admin/documentos"
              tone="primary"
            />
            <StatCard
              label="Documentos publicados"
              value={documents.published}
              icon={FileCheck2}
              href="/admin/documentos"
            />
            <StatCard
              label="Correspondências activas"
              value={documents.active_matches}
              icon={GitCompareArrows}
            />
          </>
        )}
        {requests && (
          <>
            <StatCard
              label="Pedidos por analisar"
              value={requests.pending}
              icon={ClipboardList}
              href="/admin/pedidos"
              tone="primary"
            />
            <StatCard
              label="Pedidos em análise"
              value={requests.in_analysis}
              icon={ClipboardList}
              href="/admin/pedidos"
            />
            <StatCard
              label="À espera do requerente"
              value={requests.awaiting_information}
              icon={ClipboardList}
              href="/admin/pedidos"
            />
          </>
        )}
        {deliveries && (
          <StatCard
            label="Por levantar"
            value={deliveries.awaiting_pickup}
            icon={PackageCheck}
            href="/admin/entregas"
            tone="success"
          />
        )}
      </div>
      <div className="flex flex-wrap gap-4">
        {documents && (
          <Button asChild variant="outline">
            <Link href="/admin/documentos">
              Documentos <ArrowRight size="16" />
            </Link>
          </Button>
        )}
        {requests && (
          <Button asChild variant="outline">
            <Link href="/admin/pedidos">
              Pedidos <ArrowRight size="16" />
            </Link>
          </Button>
        )}
        {deliveries && (
          <Button asChild variant="outline">
            <Link href="/admin/entregas">
              Entregas <ArrowRight size="16" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
