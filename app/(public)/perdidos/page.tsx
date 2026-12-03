import { Card, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/documents/status-badge';
import { lostReports, documentTypeLabel } from '@/lib/data';
import { formatDatePt } from '@/lib/format';

export const metadata = { title: 'Perdidos — Findster' };

export default function PerdidosPage() {
  const active = lostReports.filter((r) => r.status !== 'devolvido' && r.status !== 'encerrado');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <h1 className="text-3xl font-bold md:text-4xl">Documentos perdidos</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Registos comunicados por cidadãos. Nunca são apresentados números de identificação,
        nomes completos ou localização exacta.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {active.map((r) => (
          <Card key={r.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold leading-tight">{documentTypeLabel(r.type)}</h3>
                <StatusBadge status={r.status} />
              </div>
              <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                <p>Zona aproximada: {r.municipality}, {r.neighbourhood}</p>
                {r.landmark && <p>Referência: {r.landmark}</p>}
                <p>Perdido em {formatDatePt(r.lostDate)}</p>
              </div>
              {r.description && (
                <p className="mt-3 border-t border-border/70 pt-3 text-sm text-muted-foreground">
                  {r.description}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      {active.length === 0 && (
        <p className="mt-10 text-center text-muted-foreground">
          Nenhum registo de perda publicado neste momento.
        </p>
      )}
    </div>
  );
}
