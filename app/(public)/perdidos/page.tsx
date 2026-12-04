import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/documents/status-badge";
import { lostReports, documentTypeLabel } from "@/lib/data";
import { formatDatePt } from "@/lib/format";
import { Separator } from "@/components/ui/separator";

export const metadata = { title: "Perdidos — Findster" };

export default function PerdidosPage() {
  const active = lostReports.filter(
    (r) => r.status !== "devolvido" && r.status !== "encerrado",
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold md:text-4xl">Documentos perdidos</h1>
        <p className="max-w-2xl text-muted-foreground">
          Registos comunicados por cidadãos. Nunca são apresentados números de
          identificação, nomes completos ou localização exacta.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {active.map((r) => (
          <Card key={r.id}>
            <CardContent>
              <div className="space-y-2">
                <StatusBadge status={r.status} className="w-fit" />
                <h3 className="font-semibold leading-tight">
                  {documentTypeLabel(r.type)}
                </h3>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>
                  Zona aproximada: {r.municipality}, {r.neighbourhood}
                </p>
                {r.landmark && <p>Referência: {r.landmark}</p>}
                <p>Perdido em {formatDatePt(r.lostDate)}</p>
              </div>
              <Separator />
              {r.description ? (
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {r.description}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Sem descrição adicional.
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      {active.length === 0 && (
        <p className="text-center text-muted-foreground">
          Nenhum registo de perda publicado neste momento.
        </p>
      )}
    </div>
  );
}
