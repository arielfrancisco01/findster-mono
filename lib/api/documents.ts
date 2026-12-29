import { api } from "./client";
import type {
  DocumentKind,
  MyDocument,
  OcrProcess,
  Page,
  PublicDocument,
} from "./types";

/** Linha de «os meus registos» (GET /me/documents). */
export type MyDocumentRow = Pick<
  MyDocument,
  | "code"
  | "kind"
  | "status"
  | "event_date"
  | "neighbourhood"
  | "masked_name"
  | "created_at"
> & {
  type: PublicDocument["type"] | null;
  municipality: string | null;
};

export interface DocumentChanges {
  document_type_id?: number | null;
  event_date?: string | null;
  municipality_id?: number | null;
  neighbourhood?: string | null;
  landmark?: string | null;
  description?: string | null;
  fields?: { nome?: string; numero?: string };
}

export interface LostAlertInput {
  document_type_id: number;
  number: string;
  name: string;
  truthful: boolean;
  event_date?: string;
  municipality_id?: number;
  neighbourhood?: string;
  landmark?: string;
  description?: string;
}

const path = (code: string) => `/documents/${encodeURIComponent(code)}`;
type One = { document: MyDocument };

export const myDocuments = (
  kind: DocumentKind | "all",
  page: number,
  perPage = 10,
) =>
  api<Page<MyDocumentRow>>(
    `/me/documents?page=${page}&per_page=${perPage}${kind === "all" ? "" : `&kind=${kind}`}`,
  );

export const getDocument = async (code: string) =>
  (await api<One>(path(code))).document;

export const createFoundDraft = async (document_type_id?: number) =>
  (
    await api<One>("/documents", {
      method: "POST",
      body: { kind: "found", document_type_id },
    })
  ).document;

export const updateDocument = async (code: string, changes: DocumentChanges) =>
  (await api<One>(path(code), { method: "PATCH", body: changes })).document;

export function uploadPhoto(code: string, photo: Blob) {
  const data = new FormData();
  data.append("image", photo, "fotografia.jpg");
  return api<One>(`${path(code)}/image`, { method: "POST", body: data });
}

export const readDocument = async (code: string) =>
  (
    await api<{ process: OcrProcess }>(`${path(code)}/ocr`, {
      method: "POST",
      body: { consent: true },
    })
  ).process;

export const acceptReading = (
  code: string,
  document_type_id: number,
  fields: { nome: string; numero: string },
) =>
  api<One>(`${path(code)}/ocr/accept`, {
    method: "POST",
    body: { document_type_id, fields },
  });

export const submitDocument = async (code: string) =>
  (
    await api<One>(`${path(code)}/submit`, {
      method: "POST",
      body: { truthful: true },
    })
  ).document;

export const deleteDocument = (code: string) =>
  api<unknown>(path(code), { method: "DELETE" });

export const createLostAlert = (input: LostAlertInput) =>
  api<{ document: MyDocument; has_match: boolean }>("/lost-alerts", {
    method: "POST",
    body: input,
  });

/** A fotografia original só é servida ao dono (e à equipa), com o cookie de sessão. */
export const originalImageUrl = (code: string) =>
  `${process.env.NEXT_PUBLIC_API_URL ?? ""}/api/v1${path(code)}/image`;
