"use client";

import { FieldError } from "@/components/forms/field-error";
import { textError } from "@/lib/validation";
import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { ActionDialog } from "@/components/admin/action-dialog";
import { Facts } from "@/components/admin/facts";
import { LoadError, Loading } from "@/components/documents/list-state";
import { RecoveryBadge } from "@/components/recovery/recovery-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  adminRequest,
  approveRequest,
  rejectRequest,
  requestInfo,
  startAnalysis,
} from "@/lib/api/admin";
import { errorMessage } from "@/lib/api/client";
import { originalImageUrl } from "@/lib/api/documents";
import { useCollectionPoints } from "@/lib/api/public";
import type { AdminRecoveryDetail, RecoveryEventType } from "@/lib/api/types";
import { useAuth } from "@/lib/auth-context";
import { formatDatePt, formatDateTimePt, formatZone } from "@/lib/format";
import { OPEN_STATUSES, MATCH_LABEL } from "@/lib/recovery-status";
import { useRouteCode } from "@/lib/use-route-code";

const EVENTS: Record<RecoveryEventType, string> = {
  criado: "Pedido criado",
  analise_iniciada: "Análise iniciada",
  informacao_pedida: "Informação pedida",
  informacao_enviada: "Informação enviada",
  aprovado: "Aprovado",
  rejeitado: "Rejeitado",
  cancelado: "Cancelado",
  expirado: "Prazo expirado",
  concluido: "Entregue",
};

export function RequestReview() {
  const code = useRouteCode();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const points = useCollectionPoints();
  const [pointId, setPointId] = useState("");
  const [note, setNote] = useState("");
  const [question, setQuestion] = useState("");
  const [reason, setReason] = useState("");
  const [startError, setStartError] = useState("");
  const detail = useQuery({
    queryKey: ["admin", "request", code],
    queryFn: () => adminRequest(code),
    enabled: Boolean(code),
    staleTime: 0,
  });

  if (detail.isError)
    return (
      <LoadError
        message={errorMessage(detail.error)}
        onRetry={() => detail.refetch()}
      />
    );
  const request = detail.data;
  if (!request) return <Loading />;
  const found = request.found_document;

  const updated = (next: AdminRecoveryDetail) => {
    queryClient.setQueryData(["admin", "request", code], next);
    queryClient.invalidateQueries({ queryKey: ["admin", "requests"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "summary"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "deliveries"] });
  };
  const own = request.claimant.email === user?.email;
  const start = () => {
    setStartError("");
    startAnalysis(request.code).then(updated, (err) =>
      setStartError(errorMessage(err)),
    );
  };

  return (
    <div className="space-y-8">
      <Button variant="ghost" asChild className="text-muted-foreground">
        <Link href="/admin/pedidos">
          <ArrowLeft size="16" /> Pedidos
        </Link>
      </Button>
      <div className="space-y-2">
        <RecoveryBadge status={request.status} />
        <h1 className="text-2xl font-bold md:text-3xl">
          {found.type?.name ?? "Documento"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Pedido {request.code} · {formatDateTimePt(request.created_at)}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Requerente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Facts
              rows={[
                ["Nome", request.claimant.name],
                ["Email", request.claimant.email],
                ["Telefone", request.claimant.phone],
                ["Mensagem", request.claimant_message],
                ...request.answers.map((a): [string, string] => [
                  a.question,
                  a.answer,
                ]),
                [
                  "Registo de perda",
                  request.lost_document &&
                    [
                      request.lost_document.code,
                      request.lost_document.match_classification &&
                        MATCH_LABEL[request.lost_document.match_classification],
                      request.lost_document.match_score !== null &&
                        `pontuação ${request.lost_document.match_score}`,
                    ]
                      .filter(Boolean)
                      .join(" · "),
                ],
              ]}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Documento encontrado ({found.code})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Facts
              rows={[
                ...found.fields.map((f): [string, string] => [
                  f.label,
                  f.value,
                ]),
                [
                  "Data do achado",
                  found.event_date && formatDatePt(found.event_date),
                ],
                [
                  "Zona",
                  formatZone(
                    found.municipality?.name ?? null,
                    found.neighbourhood,
                  ),
                ],
                ["Referência", found.landmark],
                ["Descrição", found.description],
              ]}
            />
            {found.has_image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={originalImageUrl(found.code)}
                alt="Fotografia original do documento"
                className="max-h-96 w-full rounded-xl bg-secondary object-contain"
              />
            )}
          </CardContent>
        </Card>
      </div>

      {request.collection_point && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Levantamento</CardTitle>
          </CardHeader>
          <CardContent>
            <Facts
              rows={[
                ["Ponto", request.collection_point.name],
                [
                  "Até",
                  request.collect_until && formatDatePt(request.collect_until),
                ],
              ]}
            />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Histórico</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4">
            {request.history.map((item, i) => (
              <li key={i} className="border-l-2 border-border pl-4 text-sm">
                <p className="font-medium">{EVENTS[item.type]}</p>
                {item.note && (
                  <p className="whitespace-pre-line">{item.note}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {item.by?.name ?? "Sistema"} · {formatDateTimePt(item.at)}
                </p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {own && OPEN_STATUSES.includes(request.status) ? (
        <p className="text-sm text-muted-foreground">
          Foi você que submeteu este pedido: a análise cabe a outra pessoa da
          equipa.
        </p>
      ) : (
        <div className="flex flex-wrap gap-4">
          {request.status === "pendente" && (
            <Button onClick={start}>Iniciar análise</Button>
          )}
          {request.status === "em_analise" && (
            <>
              <ActionDialog
                label="Aprovar"
                title="Aprovar o pedido"
                description="O requerente é avisado e tem um prazo para levantar o documento."
                ready={Boolean(pointId) && !textError(note, { optional: true })}
                onConfirm={async () =>
                  updated(
                    await approveRequest(
                      request.code,
                      Number(pointId),
                      note.trim() || undefined,
                    ),
                  )
                }
              >
                <Select value={pointId} onValueChange={setPointId}>
                  <SelectTrigger aria-label="Ponto de recolha">
                    <SelectValue placeholder="Escolha o ponto de recolha" />
                  </SelectTrigger>
                  <SelectContent>
                    {points.data?.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {points.data?.length === 0 && (
                  <p className="text-sm text-destructive">
                    Ainda não há pontos de recolha activos.
                  </p>
                )}
                <Textarea
                  aria-label="Nota"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Nota para o requerente (opcional)"
                />
                <FieldError
                  message={textError(note, { optional: true, min: 2 })}
                />
              </ActionDialog>
              <ActionDialog
                label="Pedir informação"
                variant="outline"
                title="Pedir informação ao requerente"
                description="Não escreva dados do documento na pergunta."
                ready={!textError(question, { min: 3 })}
                onConfirm={async () => {
                  updated(await requestInfo(request.code, question.trim()));
                  setQuestion("");
                }}
              >
                <Textarea
                  aria-label="Pergunta"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                />
                <FieldError
                  message={textError(question, { optional: true, min: 3 })}
                />
              </ActionDialog>
            </>
          )}
          {OPEN_STATUSES.includes(request.status) && (
            <ActionDialog
              label="Rejeitar"
              variant="destructive"
              title="Rejeitar o pedido"
              description="O motivo é mostrado ao requerente."
              ready={
                reason.trim().length >= 5 && !textError(reason, { min: 3 })
              }
              onConfirm={async () =>
                updated(await rejectRequest(request.code, reason.trim()))
              }
            >
              <Textarea
                aria-label="Motivo"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Motivo da rejeição"
              />
              <FieldError
                message={textError(reason, { optional: true, min: 3 })}
              />
            </ActionDialog>
          )}
        </div>
      )}
      {startError && (
        <p role="alert" className="text-sm text-destructive">
          {startError}
        </p>
      )}
    </div>
  );
}
