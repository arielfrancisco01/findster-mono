import { StubCut } from '@/components/documents/stub-cut';
import { StatusBadge } from '@/components/documents/status-badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { PublicListing } from '@/lib/api/public';
import { formatDatePt, formatZone } from '@/lib/format';

export function LostCard({ report, detailed = false }: { report: PublicListing; detailed?: boolean }) {
  return (
    <Card className="overflow-hidden">
      <CardContent>
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold leading-tight">{report.type.name}</h3>
          <StatusBadge status={report.status} className="shrink-0" />
        </div>
        <StubCut />
        <div className="text-sm text-muted-foreground">
          {report.masked_name && <p>Titular: {report.masked_name}</p>}
          <p>Zona aproximada: {formatZone(report.municipality, report.neighbourhood)}</p>
          {detailed && report.landmark && <p>Referência: {report.landmark}</p>}
          {report.event_date && <p>Perdido em {formatDatePt(report.event_date)}</p>}
        </div>
        {detailed && (
          <>
            <Separator />
            <p className="text-sm text-muted-foreground line-clamp-1">
              {report.description || 'Sem descrição adicional.'}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
