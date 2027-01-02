"use client";

import { isValidNumber, normalizeNumber } from "@/lib/document-number";
import { useDocumentTypes } from "@/lib/api/public";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldError } from "@/components/forms/field-error";
import { nameError, textError } from "@/lib/validation";
import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { ActionDialog } from "@/components/admin/action-dialog";
import { Facts } from "@/components/admin/facts";
import { LoadError, Loading } from "@/components/documents/list-state";
import { StatusBadge } from "@/components/documents/status-badge";
import { RecoveryBadge } from "@/components/recovery/recovery-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  adminDocument,
  approveDocument,
  correctDocument,
  rejectDocument,
} from "@/lib/api/admin";
import { errorMessage } from "@/lib/api/client";
import { originalImageUrl } from "@/lib/api/documents";
import type { AdminDocumentDetail } from "@/lib/api/types";
import { useAuth } from "@/lib/auth-context";
import { formatDatePt, formatDateTimePt, formatZone } from "@/lib/format";
import { useRouteCode } from "@/lib/use-route-code";

export function DocumentReview() {
  const code = useRouteCode();
  const { user, can } = useAuth();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [typeId, setTypeId] = useState("");
  const types = useDocumentTypes();
  const detail = useQuery({
    queryKey: ["admin", "document", code],
    queryFn: () => adminDocument(code),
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
  if (!detail.data) return <Loading />;
  const {
    document: doc,
    owner,
    review,
    recovery_requests,
    has_public_image,
    type_recognised,
  } = detail.data;

  const updated = (next: AdminDocumentDetail) => {
    queryClient.setQueryData(["admin", "document", code], next);
    queryClient.invalidateQueries({ queryKey: ["admin", "documents"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "summary"] });
  };
  const own = owner.email === user?.email;
  const reviewable = doc.kind === "found" && doc.status === "em_verificacao";
  const editable = [
    "em_verificacao",
    "publicado",
    "com_correspondencia",
  ].includes(doc.status);
  const newType = types.data?.find(
    (t) => String(t.id) === typeId && t.id !== doc.type?.id,
  );
  // O número (novo ou actual) tem de ser válido para o tipo escolhido.
  const format = (newType ?? types.data?.find((t) => t.id === doc.type?.id))
    ?.number_format;
  const candidate =
    number.trim() ||
    (newType ? (doc.fields.find((f) => f.key === "numero")?.value ?? "") : "");
  const numberProblem =
    candidate && format && !isValidNumber(candidate, format)
      ? `${format.hint}${format.example ? ` Exemplo: ${format.example}` : ""}`
      : "";
  const current = (key: string) =>
    doc.fields.find((f) => f.key === key)?.value ?? "";

  return (
    <div className="space-y-8">
      <Button variant="ghost" asChild className="text-muted-foreground">
        <Link href="/admin/documentos">
          <ArrowLeft size="16" /> Documentos
        </Link>
      </Button>
      <div className="space-y-2">
        <StatusBadge status={doc.status} />
        <h1 className="text-2xl font-bold md:text-3xl">
          {doc.type?.name ?? "Documento por identificar"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {doc.code} ·{" "}
          {doc.kind === "lost" ? "Perda comunicada" : "Achado registado"}
        </p>
      </div>

      {doc.kind === "found" &&
        doc.status === "em_verificacao" &&
        type_recognised === false && (
          <p
            role="alert"
            className="rounded-xl border border-warning/40 bg-warning/15 p-4 text-sm text-foreground"
          >
            O OCR não reconheceu o tipo de documento nesta fotografia. Confirme
            que é mesmo um documento, do tipo indicado, antes de aprovar.
          </p>
        )}

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dados reservados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Facts
              rows={[
                ...doc.fields.map((f): [string, string] => [f.label, f.value]),
                ["Data", doc.event_date && formatDatePt(doc.event_date)],
                [
                  "Zona",
                  formatZone(doc.municipality?.name ?? null, doc.neighbourhood),
                ],
                ["Referência", doc.landmark],
                ["Descrição", doc.description],
                [
                  "Registado por",
                  `${owner.name}\n${owner.email}${owner.phone ? `\n${owner.phone}` : ""}`,
                ],
                [
                  "Imagem pública",
                  doc.kind === "found"
                    ? has_public_image
                      ? "Gerada"
                      : "Sem imagem pública"
                    : null,
                ],
                [
                  "Revisão",
                  review &&
                    `${review.by ?? "—"} em ${formatDateTimePt(review.at)}${review.note ? `\n${review.note}` : ""}`,
                ],
              ]}
            />
          </CardContent>
        </Card>
        {doc.has_image && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Fotografia original (privada)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* <img> simples: o pedido tem de levar o cookie de sessão. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={originalImageUrl(doc.code)}
                alt="Fotografia original do documento"
                className="max-h-96 w-full rounded-xl bg-secondary object-contain"
              />
            </CardContent>
          </Card>
        )}
      </div>

      {recovery_requests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pedidos de recuperação</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recovery_requests.map((r) => (
              <div key={r.code} className="flex items-center gap-4 text-sm">
                {can("validar_pedidos") ? (
                  <Link
                    href={`/admin/pedidos/${r.code}`}
                    className="font-medium text-foreground underline"
                  >
                    {r.code}
                  </Link>
                ) : (
                  <span className="font-medium">{r.code}</span>
                )}
                <RecoveryBadge status={r.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {own && (reviewable || editable) ? (
        <p className="text-sm text-muted-foreground">
          Foi você que submeteu este registo: a revisão cabe a outra pessoa da
          equipa.
        </p>
      ) : (
        <div className="flex flex-wrap gap-4">
          {reviewable && (
            <>
              <ActionDialog
                label="Aprovar e publicar"
                title="Publicar este achado?"
                description="Confirme que o nome e o número coincidem com a fotografia."
                onConfirm={async () => updated(await approveDocument(doc.code))}
              />
              <ActionDialog
                label="Rejeitar"
                variant="destructive"
                title="Rejeitar este achado"
                description="O motivo é mostrado a quem registou."
                ready={
                  reason.trim().length >= 5 && !textError(reason, { min: 3 })
                }
                onConfirm={async () =>
                  updated(await rejectDocument(doc.code, reason.trim()))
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
            </>
          )}
          {editable && (
            <ActionDialog
              label="Corrigir dados"
              variant="outline"
              title="Corrigir tipo, nome e número"
              description="A alteração recalcula as validações e as correspondências. Deixe em branco o que não muda."
              onOpen={() => setTypeId(String(doc.type?.id ?? ""))}
              ready={
                Boolean(newType || name.trim() || number.trim()) &&
                !(name.trim() && nameError(name)) &&
                !numberProblem
              }
              onConfirm={async () => {
                updated(
                  await correctDocument(
                    doc.code,
                    {
                      nome: name.trim() || undefined,
                      numero: normalizeNumber(number) || undefined,
                    },
                    newType?.id,
                  ),
                );
                setName("");
                setNumber("");
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="fix-type">Tipo de documento</Label>
                <Select value={typeId} onValueChange={setTypeId}>
                  <SelectTrigger id="fix-type">
                    <SelectValue placeholder="Escolha o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {types.data?.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError message={name.trim() ? nameError(name) : ""} />
                <FieldError message={numberProblem} />
                <Label htmlFor="fix-name">Nome completo</Label>
                <Input
                  id="fix-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={current("nome")}
                />
                <Label htmlFor="fix-number">Número</Label>
                <Input
                  id="fix-number"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder={current("numero")}
                  autoComplete="off"
                />
              </div>
            </ActionDialog>
          )}
        </div>
      )}
    </div>
  );
}
