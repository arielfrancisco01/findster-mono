import Image from "next/image";
import { ImageOff, ShieldAlert } from "lucide-react";
import { StatusBadge } from "@/components/documents/status-badge";
import { apiAsset } from "@/lib/api/asset";
import { Card, CardContent } from "@/components/ui/card";
import type { PublicDocument } from "@/lib/api/types";
import { formatDatePt, formatZone } from "@/lib/format";

type FoundCardData = Pick<
  PublicDocument,
  "type" | "status" | "public_image_url" | "masked_name" | "municipality" | "neighbourhood" | "event_date"
>;

export function FoundCard({ report }: { report: FoundCardData }) {
  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md !p-0">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        {report.public_image_url ? (
          <Image
            src={apiAsset(report.public_image_url)}
            alt="Imagem protegida do documento"
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-muted-foreground">
            <ImageOff size="32" aria-label="Sem imagem" />
          </span>
        )}
        <StatusBadge status={report.status} className="absolute top-2 right-2" />
        {report.public_image_url && (
          <div className="absolute bottom-2 left-2 right-2 flex items-center gap-2 rounded-md bg-black/55 px-2 py-1 text-xs text-white backdrop-blur">
            <ShieldAlert size="16" className="shrink-0" />
            Imagem protegida — dados pessoais ocultos
          </div>
        )}
      </div>
      <CardContent className="p-4 sm:p-6">
        <h3 className="font-semibold leading-tight">{report.type.name}</h3>
        <div className="text-sm text-muted-foreground">
          {report.masked_name && <p>Titular: {report.masked_name}</p>}
          <p>Zona aproximada: {formatZone(report.municipality, report.neighbourhood)}</p>
          {report.event_date && <p>Encontrado em {formatDatePt(report.event_date)}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
