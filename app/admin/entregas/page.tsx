"use client";

import { useState } from "react";
import {
  PackageCheck,
  MapPin,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

export default function AdminEntregasPage() {
  const [requests, setRequests] = useState(
    recoveryRequests.map((r) => ({ ...r })),
  );
  const [detail, setDetail] = useState<(typeof requests)[number] | null>(null);
  const [registered, setRegistered] = useState<string[]>([]);

  const deliveries = requests.filter(
    (r) =>
      r.status === "aprovado" ||
      r.status === "entregue" ||
      registered.includes(r.id),
  );

  const register = () => {
    if (!detail) return;
    setRequests((rs) =>
      rs.map((r) =>
        r.id === detail.id ? { ...r, status: "entregue" as const } : r,
      ),
    );
    setRegistered((ids) => [...ids, detail.id]);
    setDetail(null);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">Gestão de entregas</h1>
        <p className="max-w-2xl text-muted-foreground">
          Pedidos aprovados aguardam levantamento no ponto de recolha indicado.
          Registe a entrega para actualizar o estado do documento e guardar o
          histórico da operação.
        </p>
      </div>
      {deliveries.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center space-y-4">
          <PackageCheck size="40" className="text-muted-foreground" />
          <div className="space-y-2">
            <p className="font-medium">Sem entregas em curso</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Aprove pedidos de recuperação para gerar entregas.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {deliveries.map((r) => {
            const point = pickupPoints.find((p) => p.id === r.pickupPointId);
            const done = r.status === "entregue";
            return (
              <Card key={r.id}>
                <CardHeader className="flex-row items-start justify-between space-y-0">
                  <CardTitle className="text-base">{r.foundLabel}</CardTitle>
                  <Badge
                    variant={done ? "default" : "secondary"}
                    className={done ? "bg-emerald-600" : ""}
                  >
                    {done ? "Entregue" : "Aguarda levantamento"}
                  </Badge>
                </CardHeader>
                <CardContent className="text-sm">
                  <p className="text-muted-foreground">
                    {r.id} · {r.userName} · aprovado em{" "}
                    {formatDateTimePt(r.submittedAt)}
                  </p>
                  {point && (
                    <p className="flex items-start gap-2 rounded-lg bg-secondary/60 p-3 text-muted-foreground">
                      <MapPin
                        size="16"
                        className="mt-1 shrink-0 text-primary"
                      />
                      <span>
                        <span className="font-medium text-foreground">
                          {point.name}
                        </span>
                        <br />
                        {point.address}, {point.municipality} · {point.hours}
                      </span>
                    </p>
                  )}
                  {done ? (
                    <p className="flex items-center gap-2 text-emerald-600">
                      <CheckCircle2 size="16" /> Entrega registada, documento
                      devolvido.
                    </p>
                  ) : (
                    <Button size="sm" onClick={() => setDetail(r)}>
                      <ClipboardList size="16" /> Registar entrega
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      <Dialog open={!!detail} onOpenChange={(v) => !v && setDetail(null)}>
        <DialogContent className="sm:max-w-md">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle>Registar entrega</DialogTitle>
                <DialogDescription>
                  Confirme a entrega de {detail.foundLabel} a {detail.userName}.
                </DialogDescription>
              </DialogHeader>
              <div
                className={cn(
                  "rounded-lg bg-secondary/60 p-4 text-sm text-muted-foreground",
                )}
              >
                A entrega deve ocorrer mediante confirmação de identidade no
                ponto de recolha. A operação fica registada no histórico do
                documento.
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetail(null)}>
                  Cancelar
                </Button>
                <Button onClick={register}>
                  <PackageCheck size="16" /> Confirmar entrega
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
