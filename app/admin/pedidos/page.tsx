"use client";

import { useState } from "react";
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  PackageCheck,
  MapPin,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { recoveryRequests, pickupPoints } from "@/lib/data";
import { formatDateTimePt } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/lib/types";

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
      label: "Info. adicional",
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

export default function AdminPedidosPage() {
  const [requests, setRequests] = useState(
    recoveryRequests.map((r) => ({ ...r })),
  );
  const [detail, setDetail] = useState<(typeof requests)[number] | null>(null);
  const [note, setNote] = useState("");
  const [pointId, setPointId] = useState<string>(pickupPoints[0]?.id ?? "");
  const [action, setAction] = useState<
    "aprovar" | "rejeitar" | "entregar" | null
  >(null);

  const openAction = (
    r: (typeof requests)[number],
    kind: "aprovar" | "rejeitar" | "entregar",
  ) => {
    setDetail(r);
    setAction(kind);
    setNote(r.decisionNote ?? "");
    setPointId(r.pickupPointId ?? pickupPoints[0]?.id ?? "");
  };

  const confirm = () => {
    if (!detail || !action) return;
    setRequests((rs) =>
      rs.map((r) =>
        r.id === detail.id
          ? {
              ...r,
              status:
                action === "aprovar"
                  ? "aprovado"
                  : action === "rejeitar"
                    ? "rejeitado"
                    : "entregue",
              decisionNote: note,
              pickupPointId: action === "rejeitar" ? undefined : pointId,
            }
          : r,
      ),
    );
    setDetail(null);
    setAction(null);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Gestão de pedidos de recuperação
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Analise respostas e comprovativos, aprove ou rejeite pedidos com
          justificação e autorize a entrega num ponto de recolha. A aprovação
          nunca depende apenas do OCR ou da correspondência automática.
        </p>
      </div>
      <div className="space-y-4">
        {requests.map((r) => (
          <Card key={r.id}>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <div className="space-y-2">
                <CardTitle className="text-base">{r.foundLabel}</CardTitle>
                <p className="text-xs text-muted-foreground">
                  {r.id} · {r.userName} · submetido em{" "}
                  {formatDateTimePt(r.submittedAt)}
                </p>
              </div>

              <span
                className={cn(
                  "inline-flex items-center rounded-sm border px-2 py-1 text-xs font-medium",
                  STATUS_META[r.status].className,
                )}
              >
                {STATUS_META[r.status].label}
              </span>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-2 space-y-0">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {r.attachments} comprovativo(s)
                </Badge>
                <Badge variant="secondary">{r.answers.length} respostas</Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDetail(r);
                    setAction(null);
                  }}
                >
                  <ClipboardList size="16" /> Analisar
                </Button>
                {r.status !== "entregue" && r.status !== "rejeitado" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openAction(r, "rejeitar")}
                    >
                      <XCircle size="16" className="text-red-600" /> Rejeitar
                    </Button>
                    <Button size="sm" onClick={() => openAction(r, "aprovar")}>
                      <CheckCircle2 size="16" /> Aprovar
                    </Button>
                  </>
                )}
                {r.status === "aprovado" && (
                  <Button size="sm" onClick={() => openAction(r, "entregar")}>
                    <PackageCheck size="16" /> Registar entrega
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={!!detail} onOpenChange={(v) => !v && setDetail(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle>
                  Pedido {detail.id} — {detail.userName}
                </DialogTitle>
                <DialogDescription>{detail.foundLabel}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    Respostas às perguntas de verificação
                  </p>
                  <ul className="space-y-4">
                    {detail.answers.map((a, i) => (
                      <li
                        key={i}
                        className="rounded-lg border border-border bg-secondary/40 p-4 space-y-2 text-sm"
                      >
                        <p className="text-xs text-muted-foreground">
                          {a.question}
                        </p>
                        <p className="font-medium">{a.answer}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-sm text-muted-foreground">
                  Comprovativos anexados:{" "}
                  <span className="font-medium">{detail.attachments}</span>{" "}
                  (consulta reservada, visível apenas a operadores autorizados).
                </p>
                {action && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="note">Justificação da decisão</Label>
                      <Textarea
                        id="note"
                        rows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Registre a fundamentação da decisão..."
                      />
                    </div>
                    {action !== "rejeitar" && (
                      <div className="space-y-2">
                        <Label>Ponto de recolha</Label>
                        <Select value={pointId} onValueChange={setPointId}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {pickupPoints
                              .filter((p) => p.active)
                              .map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                  {p.name} — {p.municipality}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                        {pointId && (
                          <p className="flex items-start gap-2 text-xs text-muted-foreground">
                            <MapPin size="16" className="shrink-0" />
                            {
                              pickupPoints.find((p) => p.id === pointId)
                                ?.address
                            }{" "}
                            ·{" "}
                            {pickupPoints.find((p) => p.id === pointId)?.hours}
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetail(null)}>
                  Fechar
                </Button>
                {action && (
                  <Button
                    onClick={confirm}
                    className={
                      action === "rejeitar" ? "bg-red-600 hover:bg-red-700" : ""
                    }
                  >
                    Confirmar{" "}
                    {action === "aprovar"
                      ? "aprovação"
                      : action === "rejeitar"
                        ? "rejeição"
                        : "entrega"}
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
