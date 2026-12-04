import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  ShieldAlert,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/documents/status-badge";
import { foundReports, documentTypeLabel } from "@/lib/data";
import { formatDatePt } from "@/lib/format";
import { Fragment } from "react";

export function generateStaticParams() {
  return foundReports.map((r) => ({ id: r.id }));
}

export default function AchadoDetalhePage({
  params,
}: {
  params: { id: string };
}) {
  const report = foundReports.find((r) => r.id === params.id);
  if (!report) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-14 space-y-8">
      <Button variant="ghost" asChild className="text-muted-foreground">
        <Link href="/achados">
          <ArrowLeft size="16" /> Voltar aos achados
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
          <div className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-md bg-black/60 px-2 py-1 text-xs text-white backdrop-blur">
            <ShieldAlert size="16" className="shrink-0" />
            Versão pública redigida — a imagem original não é acessível nem
            descarregável.
          </div>
        </div>
        <div className="space-y-8">
          <div>
            <div className="space-y-2">
              <StatusBadge status={report.status} />
              <h1 className="text-2xl font-bold md:text-3xl">
                {documentTypeLabel(report.type)}
              </h1>
              <p className="text-sm text-muted-foreground">
                Registo {report.id}
              </p>
            </div>
          </div>
          <Card>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-2">
                <MapPin size="16" className="mt-1 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">Zona aproximada</p>
                  <p className="text-muted-foreground">
                    {report.municipality}, {report.neighbourhood}
                    {report.landmark ? ` — junto a ${report.landmark}` : ""}
                  </p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-2">
                <CalendarDays
                  size="16"
                  className="mt-1 shrink-0 text-primary"
                />
                <div>
                  <p className="font-medium">Data do achado</p>
                  <p className="text-muted-foreground">
                    {formatDatePt(report.foundDate)}
                  </p>
                </div>
              </div>
              {report.description && (
                <Fragment>
                  <Separator />
                  <div>
                    <p className="font-medium">Descrição do achador</p>
                    <p className="text-muted-foreground">
                      {report.description}
                    </p>
                  </div>
                </Fragment>
              )}
            </CardContent>
          </Card>
          <Card className="space-y-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lock size="16" className="text-primary" /> Informação restrita
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-4">
              <p>
                Os campos identificativos, o número do documento e o nome do
                titular não são apresentados publicamente. A confirmação de
                titularidade acontece num pedido de recuperação privado,
                analisado por um operador autorizado.
              </p>
              <Button asChild>
                <Link href="/entrar">Entrar para solicitar recuperação</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
