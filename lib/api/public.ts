"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "./client";
import type {
  CollectionPoint,
  DocumentTypeMeta,
  Municipality,
  Page,
  PublicDocument,
} from "./types";

/** A lista de perdidos tem o mesmo formato da de achados. */
export type PublicListing = Omit<PublicDocument, "kind"> & {
  kind: "lost" | "found";
};

export interface ListFilters {
  q?: string;
  type?: string;
  municipalityId?: string;
  page?: number;
  perPage?: number;
}

function query({ q, type, municipalityId, page, perPage }: ListFilters) {
  const params = new URLSearchParams();
  if (q?.trim()) params.set("q", q.trim());
  if (type) params.set("type", type);
  if (municipalityId) params.set("municipality_id", municipalityId);
  if (page && page > 1) params.set("page", String(page));
  if (perPage) params.set("per_page", String(perPage));
  const text = params.toString();
  return text ? `?${text}` : "";
}

export const usePublicList = (
  kind: "found" | "lost",
  filters: ListFilters = {},
) =>
  useQuery({
    queryKey: ["public", kind, filters],
    queryFn: () => api<Page<PublicListing>>(`/public/${kind}${query(filters)}`),
  });

export const usePublicDocument = (code: string) =>
  useQuery({
    queryKey: ["public", "found", code],
    queryFn: async () =>
      (
        await api<{ document: PublicDocument }>(
          `/public/found/${encodeURIComponent(code)}`,
        )
      ).document,
    enabled: Boolean(code),
  });

// Listas de apoio: mudam raramente.
const reference = { staleTime: 60 * 60 * 1000 };

type TypesResponse = {
  types: DocumentTypeMeta[];
  review_unrecognised_type?: boolean;
};

/** Os tipos e a regra de revisão vêm no mesmo pedido. */
const useTypesMeta = <T>(select: (data: TypesResponse) => T) =>
  useQuery({
    queryKey: ["meta", "types"],
    queryFn: () => api<TypesResponse>("/meta/document-types"),
    staleTime: 60 * 1000,
    select,
  });

export const useDocumentTypes = () => useTypesMeta((data) => data.types);

export const useMunicipalities = () =>
  useQuery({
    queryKey: ["meta", "municipalities"],
    queryFn: async () =>
      (await api<{ municipalities: Municipality[] }>("/meta/municipalities"))
        .municipalities,
    ...reference,
  });

export const useCollectionPoints = () =>
  useQuery({
    queryKey: ["meta", "collection-points"],
    queryFn: async () =>
      (
        await api<{ collection_points: CollectionPoint[] }>(
          "/meta/collection-points",
        )
      ).collection_points,
    ...reference,
  });

/** Se um achado sem tipo reconhecido tem de ser validado pela equipa. Na dúvida, avisa. */
export const useReviewRule = () =>
  useTypesMeta((data) => data.review_unrecognised_type ?? false).data ?? true;
