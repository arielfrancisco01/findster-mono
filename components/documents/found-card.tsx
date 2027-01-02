import { DocumentRow } from "@/components/documents/document-row";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { apiAsset } from "@/lib/api/asset";
import type { PublicDocument } from "@/lib/api/types";
import { formatDatePt, formatZone } from "@/lib/format";

type FoundCardData = Pick<
  PublicDocument,
  "type" | "status" | "public_image_url" | "masked_name" | "municipality" | "neighbourhood" | "event_date"
>;

export function FoundCard({ report }: { report: FoundCardData }) {
  return (
    <DocumentRow
      media={
        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-background text-muted-foreground">
          {report.public_image_url ? (
            <Image src={apiAsset(report.public_image_url)} alt="Imagem protegida do documento" fill sizes="64px" className="object-cover" />
          ) : (
            <ImageOff size="24" aria-label="Sem imagem" />
          )}
        </span>
      }
      title={report.type.name}
      owner={report.masked_name}
      zone={formatZone(report.municipality, report.neighbourhood)}
      dateLabel="Encontrado em"
      date={report.event_date ? formatDatePt(report.event_date) : null}
      status={report.status}
    />
  );
}
