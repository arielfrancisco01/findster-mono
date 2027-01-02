"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FoundCard } from "@/components/documents/found-card";
import {
  LoadError,
  Loading,
  Pager,
  EmptyState,
} from "@/components/documents/list-state";
import { LostCard } from "@/components/documents/lost-card";
import { errorMessage } from "@/lib/api/client";
import {
  useDocumentTypes,
  useMunicipalities,
  usePublicList,
} from "@/lib/api/public";

export default function PesquisaPage() {
  const params = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const [q, setQ] = useState(urlQ);
  const [term, setTerm] = useState(urlQ);
  const [type, setType] = useState("todos");
  const [municipality, setMunicipality] = useState("todos");
  const [page, setPage] = useState(1);

  // A pesquisa do cabeçalho altera o URL mesmo já estando nesta página.
  useEffect(() => {
    setQ(urlQ);
    setTerm(urlQ);
    setPage(1);
  }, [urlQ]);

  const types = useDocumentTypes();
  const municipalities = useMunicipalities();
  const filters = {
    q: term,
    type: type === "todos" ? undefined : type,
    municipalityId: municipality === "todos" ? undefined : municipality,
    page,
  };
  const found = usePublicList("found", filters);
  const lost = usePublicList("lost", filters);

  const foundResults = found.data?.items ?? [];
  const lostResults = lost.data?.items ?? [];
  const pending = found.isPending || lost.isPending;
  const failed = found.error ?? lost.error;
  const total = (found.data?.meta.total ?? 0) + (lost.data?.meta.total ?? 0);
  const lastPage = Math.max(
    found.data?.meta.last_page ?? 1,
    lost.data?.meta.last_page ?? 1,
  );
  const change = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
          Pesquisa
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Pesquise por tipo, zona ou palavra-chave. Os resultados respeitam a
          protecção de dados: nenhuma informação identificativa é apresentada.
        </p>
        <p className="text-sm">
          Procura o seu documento?{" "}
          <Link
            href="/cidadao/procurar"
            className="font-medium text-foreground underline"
          >
            Procure pelo número
          </Link>
          .
        </p>
      </div>
      <Card>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setTerm(q);
              setPage(1);
            }}
            className="flex gap-2 sm:gap-4"
          >
            <div className="relative flex-1">
              <Search
                size="16"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Ex.: BI Maianga, passaporte Talatona..."
                className="pl-10"
              />
            </div>
            <Button type="submit">
              <Search size="16" className="text-card block sm:hidden" />
              <span className="hidden sm:block">Pesquisar</span>
            </Button>
          </form>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted-foreground">
                Tipo de documento
              </label>
              <Select value={type} onValueChange={change(setType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os tipos</SelectItem>
                  {types.data?.map((t) => (
                    <SelectItem key={t.slug} value={t.slug}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted-foreground">
                Município
              </label>
              <Select
                value={municipality}
                onValueChange={change(setMunicipality)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os municípios</SelectItem>
                  {municipalities.data?.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
      {pending ? (
        <Loading />
      ) : failed ? (
        <LoadError
          message={errorMessage(failed)}
          onRetry={() => {
            found.refetch();
            lost.refetch();
          }}
        />
      ) : total === 0 ? (
        <EmptyState message="Nenhum resultado">
          <p className="max-w-sm text-sm text-muted-foreground">
            Experimente remover filtros ou pesquisar por termos mais gerais,
            como o tipo de documento ou o município.
          </p>
        </EmptyState>
      ) : (
        <>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <SlidersHorizontal size="16" />
            {total === 1
              ? "1 resultado encontrado."
              : `${total} resultados encontrados.`}
          </div>
          {foundResults.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold">Achados correspondentes</h2>
              <div className="flex flex-col gap-2">
                {foundResults.map((r) => (
                  <Link
                    key={r.code}
                    href={`/achados/${r.code}`}
                    className="transition-transform hover:-translate-y-1"
                  >
                    <FoundCard report={r} />
                  </Link>
                ))}
              </div>
            </section>
          )}
          {lostResults.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold">Perdas correspondentes</h2>
              <div className="flex flex-col gap-2">
                {lostResults.map((r) => (
                  <LostCard key={r.code} report={r} />
                ))}
              </div>
            </section>
          )}
          <Pager page={page} last={lastPage} onChange={setPage} />
        </>
      )}
    </div>
  );
}
