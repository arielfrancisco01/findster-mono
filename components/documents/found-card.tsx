import Image from 'next/image';
import { ShieldAlert } from 'lucide-react';
import type { FoundReport } from '@/lib/types';
import { documentTypeLabel } from '@/lib/data';
import { StatusBadge } from '@/components/documents/status-badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatDatePt } from '@/lib/format';

export function FoundCard({ report }: { report: FoundReport }) {
  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <Image
          src={report.imagePublic}
          alt="Imagem protegida do documento"
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1 rounded-md bg-black/55 px-2 py-1 text-[11px] text-white backdrop-blur">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          Imagem protegida — dados pessoais ocultos
        </div>
      </div>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight">{documentTypeLabel(report.type)}</h3>
          <StatusBadge status={report.status} />
        </div>
        <div className="space-y-1 text-sm text-muted-foreground">
          <p>Zona aproximada: {report.municipality}, {report.neighbourhood}</p>
          <p>Encontrado em {formatDatePt(report.foundDate)}</p>
        </div>
      </CardContent>
    </Card>
  );
}
