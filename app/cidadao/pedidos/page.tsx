"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Inbox,
  Paperclip,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MapPin,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { recoveryRequests, matches, pickupPoints } from "@/lib/data";
import { formatDateTimePt } from "@/lib/format";
import { useAuth } from "@/lib/auth-context";
import type { RequestStatus } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_META: Record<RequestStatus, { label: string; className: string }> =
  {
    submetido: {
      label: "Submetido",
      className: "bg-muted text-muted-foreground border-border",
    },
    em_analise: {
      label: "Em análise",
      className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    informacao_adicional: {
      label: "Informação adicional pedida",
      className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    aprovado: {
      label: "Aprovado",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    rejeitado: {
      label: "Rejeitado",
      className: "bg-red-50 text-red-700 border-red-200",
    },
    entregue: {
      label: "Entregue",
      className: "bg-emerald-100 text-emerald-800 border-emerald-300",
    },
  };

const VERIFICATION_QUESTIONS = [
  "Qual é o nome completo do titular?",
  "Em que data nasceu o titular?",
  "Descreva uma característica visível do documento (dobras, assinaturas, carimbos).",
];

function NewRequestDialog() {
  const [open, setOpen] = useState(false);
  const [matchId, setMatchId] = useState(matches[0]?.id ?? "");
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const [attachment, setAttachment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const match = matches.find((m) => m.id === matchId);

  const submit = async () => {
    setError("");
    if (answers.some((a) => a.trim().length < 2)) {
      return setError("Responda a todas as perguntas de verificação.");
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    setSubmitted(true);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) {
          setSubmitted(false);
          setError("");
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <ClipboardList size="16" /> Novo pedido de recuperação
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        {submitted ? (
          <div className="flex flex-col items-center py-4 space-y-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 size="24" />
            </span>
            <DialogHeader>
              <DialogTitle>Pedido submetido</DialogTitle>
              <DialogDescription>
                As suas respostas são confidenciais e serão analisadas por um
                operador autorizado. Será notificado quando houver uma decisão.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="w-full sm:justify-center">
              <Button onClick={() => setOpen(false)}>Fechar</Button>
            </DialogFooter>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Solicitar recuperação</DialogTitle>
              <DialogDescription>
                Processo privado. As respostas não são apresentadas ao público
                nem a outros reclamantes.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle size="16" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="match">Documento a recuperar</Label>
                <Select value={matchId} onValueChange={setMatchId}>
                  <SelectTrigger id="match" className="h-9 w-full">
                    <SelectValue placeholder="Seleccionar correspondência" />
                  </SelectTrigger>
                  <SelectContent>
                    {matches.map((m) => (
                      <SelectItem key={m.id} value={String(m.id)}>
                        {m.id} — {m.foundLabel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <p className="text-sm font-medium">Perguntas de verificação</p>
              {VERIFICATION_QUESTIONS.map((q, i) => (
                <div key={q} className="space-y-2">
                  <Label
                    htmlFor={`q-${i}`}
                    className="text-xs text-muted-foreground"
                  >
                    {q}
                  </Label>
                  <Textarea
                    id={`q-${i}`}
                    rows={2}
                    value={answers[i]}
                    onChange={(e) =>
                      setAnswers((a) =>
                        a.map((x, j) => (j === i ? e.target.value : x)),
                      )
                    }
                  />
                </div>
              ))}
              <div className="space-y-2">
                <Label htmlFor="att">Comprovativos (opcional)</Label>
                <Input
                  id="att"
                  type="file"
                  onChange={(e) =>
                    setAttachment(e.target.files?.[0]?.name ?? "")
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Enviados para análise reservada por um operador autorizado.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={submit} disabled={submitting}>
                {submitting && <Loader2 size="16" className="animate-spin" />}
                Submeter pedido
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function PedidosPage() {
  const { user } = useAuth();
  const myRequests = recoveryRequests.filter((r) => r.userId === user?.id);
  const othersVisible = recoveryRequests.filter((r) => !myRequests.includes(r));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold md:text-3xl">
            Pedidos de recuperação
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Acompanhe o estado dos seus pedidos. A entrega só ocorre após
            validação por um operador autorizado, num ponto de recolha.
          </p>
        </div>
        <NewRequestDialog />
      </div>
      {myRequests.length === 0 && othersVisible.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center space-y-4">
          <Inbox size="40" className="text-muted-foreground" />
          <div className="space-y-2">
            <p className="font-medium">Sem pedidos</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Submeta um pedido quando identificar um possível documento seu.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {[...myRequests, ...othersVisible].map((r) => {
            const point = pickupPoints.find((p) => p.id === r.pickupPointId);
            return (
              <Card key={r.id}>
                <CardHeader className="flex-row items-start justify-between space-y-0">
                  <div>
                    <CardTitle className="text-base">{r.foundLabel}</CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.id} · submetido em {formatDateTimePt(r.submittedAt)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_META[r.status].className}`}
                  >
                    {STATUS_META[r.status].label}
                  </span>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <Badge variant="secondary">
                      <Paperclip size="16"/> {r.attachments}{" "}
                      comprovativo{r.attachments === 1 ? "" : "s"}
                    </Badge>
                    <Badge variant="secondary">
                      {r.answers.length} respostas de verificação
                    </Badge>
                  </div>
                  {r.status === "aprovado" && point && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-2 text-sm">
                      <p className="font-medium text-emerald-800">
                        Entrega autorizada
                      </p>
                      <p className="flex items-start gap-2 text-emerald-700">
                        <MapPin size="16" className="mt-1 shrink-0" />
                        {point.name} — {point.address}, {point.municipality} ·{" "}
                        {point.hours}
                      </p>
                      <p className="text-xs text-emerald-700">
                        Leve um documento com fotografia para confirmação no
                        ponto de recolha.
                      </p>
                    </div>
                  )}
                  {r.status === "rejeitado" && r.decisionNote && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      {r.decisionNote}
                    </div>
                  )}

                  {r.status === "entregue" && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                      Documento devolvido e entrega registada. Operação
                      encerrada.
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
