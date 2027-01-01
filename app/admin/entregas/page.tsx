"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PackageCheck } from "lucide-react";
import { DeliveryCard } from "@/components/admin/delivery-card";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { adminDeliveries } from "@/lib/api/admin";
import { errorMessage } from "@/lib/api/client";

export default function AdminEntregasPage() {
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["admin", "deliveries", page],
    queryFn: () => adminDeliveries(page),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">Gestão de entregas</h1>
        <p className="text-muted-foreground">
          Pedidos aprovados que aguardam levantamento.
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
          <PackageCheck size="40" className="text-muted-foreground" />
          <p className="font-medium">Sem entregas pendentes</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            {list.data.items.map((d) => (
              <DeliveryCard key={d.code} delivery={d} />
            ))}
          </div>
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
