'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FoundCard } from '@/components/documents/found-card';
import { LoadError, Loading, Pager } from '@/components/documents/list-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { errorMessage } from '@/lib/api/client';
import { usePublicList } from '@/lib/api/public';

export function FoundList() {
  const [page, setPage] = useState(1);
  const list = usePublicList('found', { page });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold md:text-4xl">Documentos encontrados</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Achados publicados com dados pessoais protegidos. Consulte livremente; para pedir a
          recuperação é necessário ter conta.
        </p>
      </div>
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <LoadError message={errorMessage(list.error)} onRetry={() => list.refetch()} />
      ) : list.data.items.length === 0 ? (
        <p className="text-center text-muted-foreground">Nenhum achado publicado neste momento.</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.data.items.map((r) => (
              <Link key={r.code} href={`/achados/${r.code}`} className="transition-transform hover:-translate-y-1">
                <FoundCard report={r} />
              </Link>
            ))}
          </div>
          <Pager page={page} last={list.data.meta.last_page} onChange={setPage} />
        </>
      )}
      <Card>
        <CardContent className="text-center">
          <p className="text-sm text-muted-foreground">Encontrou um documento? Registe o achado e ajude a devolvê-lo.</p>
          <Button asChild>
            <Link href="/cidadao/registar-achado">Registar achado</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
