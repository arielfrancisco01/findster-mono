'use client';

import { useState } from 'react';
import { LoadError, Loading, Pager } from '@/components/documents/list-state';
import { LostCard } from '@/components/documents/lost-card';
import { errorMessage } from '@/lib/api/client';
import { usePublicList } from '@/lib/api/public';

export function LostList() {
  const [page, setPage] = useState(1);
  const list = usePublicList('lost', { page });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold md:text-4xl">Documentos perdidos</h1>
        <p className="max-w-2xl text-muted-foreground">
          Registos comunicados por cidadãos. Nunca são apresentados números de identificação, nomes
          completos ou localização exacta.
        </p>
      </div>
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <LoadError message={errorMessage(list.error)} onRetry={() => list.refetch()} />
      ) : list.data.items.length === 0 ? (
        <p className="text-center text-muted-foreground">Nenhum registo de perda publicado neste momento.</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {list.data.items.map((r) => (
              <LostCard key={r.code} report={r} detailed />
            ))}
          </div>
          <Pager page={page} last={list.data.meta.last_page} onChange={setPage} />
        </>
      )}
    </div>
  );
}
