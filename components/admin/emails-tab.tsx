"use client";

import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { errorMessage } from "@/lib/api/client";
import { emailDeliveries, retryEmail, sendTestEmail } from "@/lib/api/manage";
import type { EmailStatus } from "@/lib/api/types";
import { formatDateTimePt } from "@/lib/format";

const STATUS: Record<EmailStatus, string> = {
  pendente: "Pendente",
  enviado: "Enviado",
  falhado: "Falhado",
  cancelado: "Cancelado",
};

export function EmailsTab() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("todos");
  const [page, setPage] = useState(1);
  const filters = {
    status: status === "todos" ? undefined : (status as EmailStatus),
    page,
  };
  const list = useQuery({
    queryKey: ["admin", "emails", filters],
    queryFn: () => emailDeliveries(filters),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
  const retry = useMutation({
    mutationFn: retryEmail,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "emails"] }),
  });
  const test = useMutation({ mutationFn: sendTestEmail });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        >
          <SelectTrigger aria-label="Estado do email" className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            {Object.entries(STATUS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label} ({list.data?.counts[value as EmailStatus] ?? 0})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          disabled={test.isPending}
          onClick={() => test.mutate()}
        >
          Enviar email de teste
        </Button>
        {test.isSuccess && (
          <span role="status" className="text-sm text-emerald-700">
            Email de teste enviado.
          </span>
        )}
      </div>
      {(test.isError || retry.isError) && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage(test.error ?? retry.error)}
        </p>
      )}
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <LoadError
          message={errorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      ) : list.data.items.length === 0 ? (
        <p className="text-center text-muted-foreground">
          Sem emails neste filtro.
        </p>
      ) : (
        <>
          <ul className="space-y-3">
            {list.data.items.map((email) => (
              <li key={email.id}>
                <Card>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium">{email.subject}</p>
                      <p className="text-muted-foreground">
                        {email.user?.name ?? "—"} ·{" "}
                        {formatDateTimePt(email.created_at)} ·{" "}
                        {STATUS[email.status]} · {email.attempts} tentativa(s)
                      </p>
                      {email.last_error && (
                        <p className="text-destructive">{email.last_error}</p>
                      )}
                    </div>
                    {email.status === "falhado" && (
                      <Button
                        variant="outline"
                        disabled={retry.isPending}
                        onClick={() => retry.mutate(email.id)}
                      >
                        Reenviar
                      </Button>
                    )}
                  </CardContent>
                </Card>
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
