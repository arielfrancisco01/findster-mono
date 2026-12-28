"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Trash2 } from "lucide-react";
import { LoadError, Loading } from "@/components/documents/list-state";
import { StatusBadge } from "@/components/documents/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiRequestError, errorMessage } from "@/lib/api/client";
import {
  deleteDocument,
  getDocument,
  originalImageUrl,
} from "@/lib/api/documents";
import { formatDatePt, formatZone } from "@/lib/format";

export function DocumentDetail() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  // Lido depois de montar: no build só existe a página modelo.
  useEffect(
    () => setCode(pathname.split("/").filter(Boolean).at(-1) ?? ""),
    [pathname],
  );

  const detail = useQuery({
    queryKey: ["document", code],
    queryFn: () => getDocument(code),
    enabled: Boolean(code),
    staleTime: 0,
  });
  const remove = useMutation({
    mutationFn: () => deleteDocument(code),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["my-documents"] });
      router.replace("/cidadao/meus-documentos");
    },
  });

  if (detail.isError) {
    const hidden =
      detail.error instanceof ApiRequestError &&
      [403, 404].includes(detail.error.status);
    return (
      <LoadError
        message={
          hidden
            ? "Este registo não existe ou não é seu."
            : errorMessage(detail.error)
        }
        onRetry={() => detail.refetch()}
      />
    );
  }
  const doc = detail.data;
  if (!doc) return <Loading />;

  const rows: [string, string | null | undefined][] = [
    ...doc.fields.map((f): [string, string] => [f.label, f.value]),
    [
      doc.kind === "lost" ? "Data da perda" : "Data do achado",
      doc.event_date && formatDatePt(doc.event_date),
    ],
    ["Zona", formatZone(doc.municipality?.name ?? null, doc.neighbourhood)],
    ["Ponto de referência", doc.landmark],
    ["Descrição", doc.description],
  ];

  return (
    <div className="space-y-6">
      <Button variant="ghost" asChild className="text-muted-foreground">
        <Link href="/cidadao/meus-documentos">
          <ArrowLeft size="16" /> Os meus documentos
        </Link>
      </Button>
      <div className="space-y-2">
        <StatusBadge status={doc.status} />
        <h1 className="text-2xl font-bold md:text-3xl">
          {doc.type?.name ?? "Documento por identificar"}
        </h1>
        <p className="text-sm text-muted-foreground">{doc.code}</p>
      </div>
      {doc.review_note && (
        <Alert variant="destructive">
          <AlertCircle size="16" />
          {/* Texto livre da equipa: sempre como texto simples. */}
          <AlertDescription>{doc.review_note}</AlertDescription>
        </Alert>
      )}
      <Card>
        <CardContent className="space-y-4">
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            {rows
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
          </dl>
          {doc.has_image && (
            // Imagem privada: <img> simples, para o pedido levar o cookie de sessão.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={originalImageUrl(doc.code)}
              alt="Fotografia que enviou"
              className="max-h-96 w-full rounded-xl border border-border bg-secondary object-contain"
            />
          )}
        </CardContent>
      </Card>
      {doc.status === "pendente" && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Este rascunho ainda não foi submetido.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" disabled={remove.isPending}>
                <Trash2 size="16" /> Eliminar rascunho
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Eliminar este rascunho?</AlertDialogTitle>
                <AlertDialogDescription>
                  Os dados e a fotografia são apagados. Não é possível anular.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => remove.mutate()}>
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          {remove.isError && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage(remove.error)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
