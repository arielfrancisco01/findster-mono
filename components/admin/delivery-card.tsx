"use client";

import { FieldError } from "@/components/forms/field-error";
import { textError } from "@/lib/validation";
import { useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { ActionDialog } from "@/components/admin/action-dialog";
import { Facts } from "@/components/admin/facts";
import { RecoveryBadge } from "@/components/recovery/recovery-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { completeDelivery } from "@/lib/api/admin";
import type { Delivery } from "@/lib/api/types";
import { formatDatePt } from "@/lib/format";

export function DeliveryCard({ delivery }: { delivery: Delivery }) {
  const queryClient = useQueryClient();
  const [verified, setVerified] = useState(false);
  const [note, setNote] = useState("");
  const point = delivery.collection_point;

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-base">
          {delivery.document_type ?? "Documento"}
        </CardTitle>
        <RecoveryBadge status={delivery.status} />
      </CardHeader>
      <CardContent className="space-y-4">
        <Facts
          rows={[
            [
              "Pedido",
              <Link
                key="c"
                href={`/admin/entregas/${delivery.code}`}
                className="text-foreground underline"
              >
                {delivery.code}
              </Link>,
            ],
            ["Titular", delivery.masked_name],
            ["Quem levanta", delivery.claimant_name],
            [
              "Levantar até",
              delivery.collect_until && formatDatePt(delivery.collect_until),
            ],
          ]}
        />
        {point && (
          <p className="flex items-center gap-2 text-sm">
            <MapPin size="16" />{" "}
            {[point.name, point.address, point.municipality]
              .filter(Boolean)
              .join(", ")}
          </p>
        )}
        {delivery.status === "aprovado" && (
          <ActionDialog
            label="Registar entrega"
            title={`Entregar ${delivery.code}`}
            description="O documento passa a devolvido. Não é possível anular."
            ready={verified && !textError(note, { optional: true })}
            onConfirm={async () => {
              await completeDelivery(delivery.code, note.trim() || undefined);
              await queryClient.invalidateQueries({ queryKey: ["admin"] });
            }}
          >
            <div className="flex items-start gap-2">
              <Checkbox
                id={`v-${delivery.code}`}
                checked={verified}
                onCheckedChange={(v) => setVerified(v === true)}
              />
              <label htmlFor={`v-${delivery.code}`} className="text-sm">
                Verifiquei a identidade de quem levanta o documento.
              </label>
            </div>
            <Textarea
              aria-label="Nota"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Nota (opcional)"
            />
            <FieldError message={textError(note, { optional: true, min: 2 })} />
          </ActionDialog>
        )}
      </CardContent>
    </Card>
  );
}
