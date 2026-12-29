"use client";

import { useQuery } from "@tanstack/react-query";
import { myDocuments } from "./api/documents";
import { myRecoveryRequests } from "./api/recovery";
import type { Page } from "./api/types";
import { OPEN_STATUSES } from "./recovery-status";

/** Percorre todas as páginas: um registo antigo também conta. */
async function all<T>(fetchPage: (page: number) => Promise<Page<T>>) {
  const first = await fetchPage(1);
  const items = [...first.items];
  for (let page = 2; page <= first.meta.last_page; page++) {
    items.push(...(await fetchPage(page)).items);
  }
  return items;
}

/**
 * O que o utilizador já fez com este achado. A API também recusa estes casos;
 * aqui serve para não mostrar uma acção que não pode resultar.
 */
export function useClaimState(foundCode: string) {
  const mine = useQuery({
    queryKey: ["my-documents", "found", "all"],
    queryFn: () => all((page) => myDocuments("found", page, 50)),
    staleTime: 0,
  });
  const requests = useQuery({
    queryKey: ["recovery", "all"],
    queryFn: () => all((page) => myRecoveryRequests(page, 50)),
    staleTime: 0,
  });

  return {
    loading: mine.isPending || requests.isPending,
    ownDocument: Boolean(mine.data?.some((d) => d.code === foundCode)),
    // Só os pedidos em curso: depois de rejeitado ou cancelado pode pedir de novo.
    requestCode: requests.data?.find(
      (r) => r.found.code === foundCode && OPEN_STATUSES.includes(r.status),
    )?.code,
  };
}
