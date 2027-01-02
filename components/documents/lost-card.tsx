import { DocumentRow } from '@/components/documents/document-row';
import type { PublicListing } from '@/lib/api/public';
import { formatDatePt, formatZone } from '@/lib/format';

export function LostCard({ report, detailed = false }: { report: PublicListing; detailed?: boolean }) {
  return (
    <DocumentRow
      title={report.type.name}
      owner={report.masked_name}
      zone={formatZone(report.municipality, report.neighbourhood)}
      dateLabel="Perdido em"
      date={report.event_date ? formatDatePt(report.event_date) : null}
      status={report.status}
      extra={detailed && (
        <p className="mt-4 border-t pt-4 text-sm text-muted-foreground line-clamp-1">
          {report.landmark && `Referência: ${report.landmark}. `}
          {report.description || 'Sem descrição adicional.'}
        </p>
      )}
    />
  );
}
