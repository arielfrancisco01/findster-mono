"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Inbox, Search } from "lucide-react";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { RecoveryBadge } from "@/components/recovery/recovery-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { errorMessage } from "@/lib/api/client";
import { myRecoveryRequests } from "@/lib/api/recovery";
import { formatDateTimePt } from "@/lib/format";

export default function PedidosPage() {
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["recovery", "list", page],
    queryFn: () => myRecoveryRequests(page),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Pedidos de recuperação
        </h1>
        <p className="text-muted-foreground">
          Acompanhe o estado dos seus pedidos. A entrega só ocorre após
          validação pela equipa, num ponto de recolha.
        </p>
      </div>
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <LoadError
          message={errorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      ) : list.data.items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border bg-card px-8 py-16 text-center">
          <Inbox size="40" className="text-muted-foreground" />
          <div>
            <p className="font-medium">Sem pedidos</p>
            <p className="text-sm text-muted-foreground">
              Procure o seu documento e, se o encontrar, peça a recuperação.
            </p>
          </div>
          <Button asChild>
            <Link href="/cidadao/procurar">
              <Search size="16" /> Procurar o meu documento
            </Link>
          </Button>
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {list.data.items.map((r) => (
              <li key={r.code}>
                <Link href={`/cidadao/pedidos/${r.code}`} className="block">
                  <Card className="transition-shadow hover:shadow-md">
                    <CardContent className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold">{r.found.type.name}</p>
                        {r.found.masked_name && (
                          <p className="text-sm">
                            Titular: {r.found.masked_name}
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          {r.code} · {formatDateTimePt(r.created_at)}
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
