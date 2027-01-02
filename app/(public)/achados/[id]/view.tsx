"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  ShieldAlert,
  Lock,
} from "lucide-react";
import { ClaimDialog } from "@/components/recovery/claim-dialog";
import { apiAsset } from "@/lib/api/asset";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/documents/status-badge";
import { LoadError, Loading } from "@/components/documents/list-state";
import { ApiRequestError, errorMessage } from "@/lib/api/client";
import { usePublicDocument } from "@/lib/api/public";
import { useAuth } from "@/lib/auth-context";
import { formatDatePt, formatZone } from "@/lib/format";
import { Fragment } from "react";

export function FoundDetail() {
  const pathname = usePathname();
  const [code, setCode] = useState("");
  const { user } = useAuth();
  // Lido depois de montar: no build só existe a página modelo.
  useEffect(
    () => setCode(pathname.split("/").filter(Boolean).at(-1) ?? ""),
    [pathname],
  );
  const detail = usePublicDocument(code);

  if (detail.isError) {
    const missing =
      detail.error instanceof ApiRequestError && detail.error.status === 404;
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <LoadError
          message={
            missing
              ? "Este registo não existe ou já não está disponível."
              : errorMessage(detail.error)
          }
          onRetry={() => detail.refetch()}
        />
        <p className="text-center text-sm">
          <Link href="/achados" className="text-foreground underline">
            Voltar aos achados
          </Link>
        </p>
      </div>
    );
  }
  const report = detail.data;
  if (!report) return <Loading />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-14 space-y-8">
      <Button variant="ghost" asChild className="text-muted-foreground">
        <Link href="/achados">
          <ArrowLeft size="16" /> Voltar aos achados
        </Link>
      </Button>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-secondary">
          {report.public_image_url ? (
            <Image
              src={apiAsset(report.public_image_url)}
              alt="Imagem protegida do documento"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Sem imagem pública
            </p>
          )}
          <div className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-md bg-black/60 px-2 py-2 text-xs text-white backdrop-blur">
            <ShieldAlert size="16" className="shrink-0" />
            Versão pública redigida — a imagem original não é acessível nem
            descarregável.
          </div>
        </div>
        <div className="space-y-8">
          <div>
            <div className="space-y-2">
              <StatusBadge status={report.status} />
              <h1 className="text-2xl font-medium tracking-tight md:text-3xl">
                {report.type.name}
              </h1>
              <p className="text-sm text-muted-foreground">
                Registo {report.code}
              </p>
            </div>
          </div>
          <Card>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-2">
                <MapPin size="16" className="mt-2 shrink-0 text-foreground" />
                <div>
                  <p className="font-medium">Zona aproximada</p>
                  <p className="text-muted-foreground">
                    {formatZone(report.municipality, report.neighbourhood)}
                    {report.landmark ? ` — junto a ${report.landmark}` : ""}
                  </p>
                </div>
              </div>
              <Separator />
              <div className="flex items-start gap-2">
                <CalendarDays
                  size="16"
                  className="mt-2 shrink-0 text-foreground"
                />
                <div>
                  <p className="font-medium">Data do achado</p>
                  <p className="text-muted-foreground">
                    {report.event_date
                      ? formatDatePt(report.event_date)
                      : "Não indicada"}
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
                <Lock size="16" className="text-foreground" /> Informação restrita
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-4">
              {report.masked_name && <p>Titular: {report.masked_name}</p>}
              <p>
                Os campos identificativos, o número do documento e o nome do
                titular não são apresentados publicamente. A confirmação de
                titularidade acontece num pedido de recuperação privado,
                analisado por um operador autorizado.
              </p>
              {user ? (
                <ClaimDialog foundCode={report.code} />
              ) : (
                <Button asChild>
                  <Link
                    href={`/entrar?next=${encodeURIComponent(`/achados/${report.code}`)}`}
                  >
                    Entrar para pedir a recuperação
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
