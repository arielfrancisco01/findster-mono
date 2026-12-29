"use client";

import { useState } from "react";
import Link from "next/link";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AlertCircle, SearchX } from "lucide-react";
import { FoundCard } from "@/components/documents/found-card";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { ClaimDialog } from "@/components/recovery/claim-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/client";
import { dismissMatch, myMatches } from "@/lib/api/recovery";
import { MATCH_LABEL } from "@/lib/recovery-status";

export default function CorrespondenciasPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["matches", page],
    queryFn: () => myMatches(page),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
  const dismiss = useMutation({
    mutationFn: dismissMatch,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["matches"] }),
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Possíveis correspondências
        </h1>
        <p className="text-muted-foreground">
          Documentos encontrados que podem ser os que comunicou como perdidos.
        </p>
      </div>
      <Alert>
        <AlertCircle size="16" />
        <AlertDescription>
          Uma correspondência é uma sugestão, nunca uma confirmação de
          propriedade.
        </AlertDescription>
      </Alert>
      {dismiss.isError && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage(dismiss.error)}
        </p>
      )}
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <LoadError
          message={errorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      ) : list.data.items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <SearchX size="40" className="text-muted-foreground" />
          <div>
            <p className="font-medium">Sem correspondências</p>
            <p className="text-sm text-muted-foreground">
              Continuamos a procurar. Será notificado quando surgir uma.
            </p>
          </div>
        </div>
      ) : (
        <>
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {list.data.items.map((match) => (
              <li key={match.id} className="space-y-3">
                <Badge variant="secondary">
                  {MATCH_LABEL[match.classification]}
                </Badge>
                <Link href={`/achados/${match.found.code}`} className="block">
                  <FoundCard report={match.found} />
                </Link>
                <p className="text-sm text-muted-foreground">
                  Relacionada com o seu registo{" "}
                  <Link
                    href={`/cidadao/documentos/${match.lost_document_code}`}
                    className="text-primary underline"
                  >
                    {match.lost_document_code}
                  </Link>
                </p>
                <div className="flex flex-wrap gap-2">
                  <ClaimDialog
                    foundCode={match.found.code}
                    lostCode={match.lost_document_code}
                  />
                  <Button
                    variant="ghost"
                    disabled={dismiss.isPending}
                    onClick={() => dismiss.mutate(match.id)}
                  >
                    Não é o meu
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <Pager
            page={page}
            last={list.data.meta.last_page}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
