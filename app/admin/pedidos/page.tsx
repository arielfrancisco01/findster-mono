"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { RecoveryBadge } from "@/components/recovery/recovery-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminRequests } from "@/lib/api/admin";
import { errorMessage } from "@/lib/api/client";
import type { RecoveryStatus } from "@/lib/api/types";
import { formatDateTimePt } from "@/lib/format";
import { RECOVERY_STATUS } from "@/lib/recovery-status";

export default function AdminPedidosPage() {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("todos");
  const [page, setPage] = useState(1);
  const filters = {
    code: code.trim().toUpperCase() || undefined,
    status: status === "todos" ? undefined : (status as RecoveryStatus),
    page,
  };
  const list = useQuery({
    queryKey: ["admin", "requests", filters],
    queryFn: () => adminRequests(filters),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Gestão de pedidos de recuperação
        </h1>
        <p className="text-muted-foreground">
          Compare as respostas com o documento antes de decidir. A aprovação
          nunca depende apenas do OCR ou da correspondência.
        </p>
      </div>
      <Card>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Input
            aria-label="Código do pedido"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setPage(1);
            }}
            placeholder="Código exacto (ex.: R-1001)"
          />
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="Estado">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os estados</SelectItem>
              {Object.entries(RECOVERY_STATUS).map(([value, meta]) => (
                <SelectItem key={value} value={value}>
                  {value === "aguarda_informacao"
                    ? "Aguarda o requerente"
                    : meta.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <LoadError
          message={errorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      ) : list.data.items.length === 0 ? (
        <p className="text-center text-muted-foreground">
          Nenhum pedido encontrado.
        </p>
      ) : (
        <>
          <ul className="space-y-3">
            {list.data.items.map((r) => (
              <li key={r.code}>
                <Link href={`/admin/pedidos/${r.code}`} className="block">
                  <Card className="transition-shadow hover:shadow-md">
                    <CardContent className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          {r.document_type ?? "Documento"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {r.code} · {r.claimant_name} ·{" "}
                          {formatDateTimePt(r.created_at)}
                          {r.reviewer_name
                            ? ` · em análise por ${r.reviewer_name}`
                            : ""}
                        </p>
                      </div>
                      <RecoveryBadge status={r.status} />
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
          <Pager
            page={page}
            last={list.data.meta.last_page}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
