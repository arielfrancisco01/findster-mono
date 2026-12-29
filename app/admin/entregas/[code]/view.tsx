"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { DeliveryCard } from "@/components/admin/delivery-card";
import { LoadError, Loading } from "@/components/documents/list-state";
import { Button } from "@/components/ui/button";
import { adminDelivery } from "@/lib/api/admin";
import { errorMessage } from "@/lib/api/client";
import { useRouteCode } from "@/lib/use-route-code";

export function DeliveryDetail() {
  const code = useRouteCode();
  const detail = useQuery({
    queryKey: ["admin", "delivery", code],
    queryFn: () => adminDelivery(code),
    enabled: Boolean(code),
    staleTime: 0,
  });

  return (
    <div className="space-y-6">
      <Button variant="ghost" asChild className="text-muted-foreground">
        <Link href="/admin/entregas">
          <ArrowLeft size="16" /> Entregas
        </Link>
      </Button>
      {detail.isError ? (
        <LoadError
          message={errorMessage(detail.error)}
          onRetry={() => detail.refetch()}
        />
      ) : !detail.data ? (
        <Loading />
      ) : (
        <DeliveryCard delivery={detail.data} />
      )}
    </div>
  );
}
