"use client";

import { FieldError } from "@/components/forms/field-error";
import { textError } from "@/lib/validation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, MapPin } from "lucide-react";
import { FoundCard } from "@/components/documents/found-card";
import { LoadError, Loading } from "@/components/documents/list-state";
import { RecoveryBadge } from "@/components/recovery/recovery-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ApiRequestError, errorMessage } from "@/lib/api/client";
import {
  cancelRequest,
  getRecoveryRequest,
  respondToRequest,
} from "@/lib/api/recovery";
import type { MyRecoveryRequest } from "@/lib/api/types";
import { formatDatePt, formatDateTimePt } from "@/lib/format";
import { OPEN_STATUSES, RECOVERY_STATUS } from "@/lib/recovery-status";

const BY = { requerente: "Você", equipa: "Equipa", sistema: "Sistema" };

export function RequestDetail() {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [reply, setReply] = useState("");
  // Lido depois de montar: no build só existe a página modelo.
  useEffect(
    () => setCode(pathname.split("/").filter(Boolean).at(-1) ?? ""),
    [pathname],
  );

  const detail = useQuery({
    queryKey: ["recovery", "one", code],
    queryFn: () => getRecoveryRequest(code),
    enabled: Boolean(code),
    staleTime: 0,
  });
  const updated = (request: MyRecoveryRequest) => {
    queryClient.setQueryData(["recovery", "one", code], request);
    queryClient.invalidateQueries({ queryKey: ["recovery", "list"] });
  };
  const respond = useMutation({
    mutationFn: () => respondToRequest(code, reply.trim()),
    onSuccess: (request) => {
      setReply("");
      updated(request);
    },
  });
  const cancel = useMutation({
    mutationFn: () => cancelRequest(code),
    onSuccess: updated,
  });

  if (detail.isError) {
    const hidden =
      detail.error instanceof ApiRequestError &&
      [403, 404].includes(detail.error.status);
    return (
      <LoadError
        message={
          hidden
            ? "Este pedido não existe ou não é seu."
            : errorMessage(detail.error)
        }
        onRetry={() => detail.refetch()}
      />
    );
  }
  const request = detail.data;
  if (!request) return <Loading />;
  const point = request.collection_point;
  const failure = respond.error ?? cancel.error;

  return (
    <div className="space-y-8">
      <Button variant="ghost" asChild className="text-muted-foreground">
        <Link href="/cidadao/pedidos">
          <ArrowLeft size="16" /> Os meus pedidos
        </Link>
      </Button>
      <div className="space-y-2">
        <RecoveryBadge status={request.status} />
        <h1 className="text-2xl font-bold md:text-3xl">
          {request.found.type.name}
        </h1>
        <p className="text-sm text-muted-foreground">Pedido {request.code}</p>
      </div>

      {request.note && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {request.status === "rejeitado"
                ? "Motivo da rejeição"
                : request.status === "aguarda_informacao"
                  ? "A equipa pergunta"
                  : "Nota da equipa"}
            </CardTitle>
          </CardHeader>
          {/* Texto livre da equipa: sempre como texto simples. */}
          <CardContent>
            <p className="whitespace-pre-line text-sm">{request.note}</p>
          </CardContent>
        </Card>
      )}

      {point && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Onde levantar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="flex items-center gap-2 font-medium">
              <MapPin size="16" /> {point.name}
            </p>
            <p>
              {[point.address, point.municipality].filter(Boolean).join(", ")}
            </p>
            {point.opening_hours && <p>{point.opening_hours}</p>}
            {point.phone && <p>{point.phone}</p>}
            {request.collect_until && (
              <p className="font-medium">
                Levante até {formatDatePt(request.collect_until)}.
              </p>
            )}
            <p className="text-muted-foreground">
              Leve um documento com fotografia para confirmar a identidade.
            </p>
          </CardContent>
        </Card>
      )}

      {request.status === "aguarda_informacao" && (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (reply.trim() && !textError(reply)) respond.mutate();
          }}
        >
          <Textarea
            aria-label="A sua resposta"
            rows={3}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Escreva a sua resposta"
          />
          <FieldError message={textError(reply, { optional: true })} />
          <Button
            type="submit"
            disabled={Boolean(textError(reply)) || respond.isPending}
          >
            {respond.isPending && (
              <Loader2 size="16" className="animate-spin" />
            )}
            Enviar resposta
          </Button>
        </form>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <div><FoundCard report={request.found} /></div>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Histórico</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {request.history.map((item, i) => (
                <li key={i} className="border-l-2 border-border pl-4 text-sm">
                  <p className="font-medium">
                    {item.status
                      ? RECOVERY_STATUS[item.status].label
                      : "Actualização"}
                  </p>
                  {item.note && (
                    <p className="whitespace-pre-line">{item.note}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {BY[item.by]} · {formatDateTimePt(item.at)}
                  </p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      {request.answers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">As suas respostas</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              {request.answers.map((a, i) => (
                <div key={i}>
                  <dt className="text-muted-foreground">{a.question}</dt>
                  <dd className="whitespace-pre-line font-medium">
                    {a.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      )}

      {failure && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage(failure)}
        </p>
      )}

      {OPEN_STATUSES.includes(request.status) && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" disabled={cancel.isPending}>
              Cancelar o pedido
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancelar este pedido?</AlertDialogTitle>
              <AlertDialogDescription>
                Deixa de ser analisado. Se precisar, terá de criar um novo.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Voltar</AlertDialogCancel>
              <AlertDialogAction onClick={() => cancel.mutate()}>
                Cancelar pedido
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
