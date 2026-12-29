"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Camera, FilePlus2, FolderOpen } from "lucide-react";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { StatusBadge } from "@/components/documents/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { errorMessage } from "@/lib/api/client";
import { myDocuments } from "@/lib/api/documents";
import type { DocumentKind } from "@/lib/api/types";
import { formatDatePt, formatZone } from "@/lib/format";

export default function MeusDocumentosPage() {
  const [kind, setKind] = useState<DocumentKind | "all">("all");
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["my-documents", kind, page],
    queryFn: () => myDocuments(kind, page),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">Os meus documentos</h1>
        <p className="text-muted-foreground">
          As perdas que comunicou e os achados que registou.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/cidadao/comunicar-perda">
            <FilePlus2 size="16" /> Comunicar perda
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/cidadao/registar-achado">
            <Camera size="16" /> Registar achado
          </Link>
        </Button>
      </div>
      <Tabs
        value={kind}
        onValueChange={(v) => {
          setKind(v as DocumentKind | "all");
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="lost">Perdidos</TabsTrigger>
          <TabsTrigger value="found">Achados</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <LoadError
          message={errorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      ) : list.data.items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <FolderOpen size="32" className="text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Ainda não tem registos aqui.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <ul className="space-y-3">
            {list.data.items.map((doc) => (
              <li key={doc.code}>
                <Link
                  href={`/cidadao/documentos/${doc.code}`}
                  className="block"
                >
                  <Card className="transition-shadow hover:shadow-md">
                    <CardContent className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          {doc.type?.name ?? "Documento por identificar"}
                        </p>
                        {doc.masked_name && (
                          <p className="text-sm">Titular: {doc.masked_name}</p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          {doc.code} ·{" "}
                          {doc.kind === "lost" ? "Perdido" : "Achado"}
                          {doc.event_date
                            ? ` em ${formatDatePt(doc.event_date)}`
                            : ""}{" "}
                          · {formatZone(doc.municipality, doc.neighbourhood)}
                        </p>
                      </div>
                      <StatusBadge status={doc.status} />
                    </CardContent>
                  </Card>
                </Link>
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
