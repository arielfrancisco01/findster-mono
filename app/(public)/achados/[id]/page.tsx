import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, MapPin, ShieldAlert, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { StatusBadge } from '@/components/documents/status-badge';
import { foundReports, documentTypeLabel } from '@/lib/data';
import { formatDatePt } from '@/lib/format';

export function generateStaticParams() {
  return foundReports.map((r) => ({ id: r.id }));
}

export default function AchadoDetalhePage({ params }: { params: { id: string } }) {
  const report = foundReports.find((r) => r.id === params.id);
  if (!report) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-14">
      <Button variant="ghost" asChild className="mb-6 -ml-2 text-muted-foreground">
        <Link href="/achados">
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar aos achados
        </Link>
      </Button>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-secondary">
          <Image
            src={report.imagePublic}
            alt="Imagem protegida do documento"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-md bg-black/60 px-3 py-2 text-xs text-white backdrop-blur">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            Versão pública redigida — a imagem original não é acessível nem descarregável.
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold md:text-3xl">{documentTypeLabel(report.type)}</h1>
              <StatusBadge status={report.status} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Registo {report.id}</p>
          </div>

          <Card>
            <CardContent className="space-y-4 p-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">Zona aproximada</p>
                  <p className="text-muted-foreground">
                    {report.municipality}, {report.neighbourhood}
                    {report.landmark ? ` — junto a ${report.landmark}` : ''}
                  </p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">Data do achado</p>
                  <p className="text-muted-foreground">{formatDatePt(report.foundDate)}</p>
                </div>
              </div>
              {report.description && (
                <>
                  <Separator />
                  <div>
                    <p className="font-medium">Descrição do achador</p>
                    <p className="text-muted-foreground">{report.description}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Lock className="h-4 w-4 text-primary" /> Informação restrita
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>
                Os campos identificativos, o número do documento e o nome do titular não são
                apresentados publicamente. A confirmação de titularidade acontece num pedido
                de recuperação privado, analisado por um operador autorizado.
              </p>
              <Button asChild className="mt-4">
                <Link href="/entrar">Entrar para solicitar recuperação</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
