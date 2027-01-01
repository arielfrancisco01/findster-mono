import { api } from "./client";
import type {
  AdminDocumentDetail,
  AdminDocumentRow,
  AdminRecoveryDetail,
  AdminRecoveryRow,
  AdminSummary,
  Delivery,
  DocumentKind,
  DocumentStatus,
  Page,
  RecoveryStatus,
} from "./types";

const id = encodeURIComponent;

function query(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params))
    if (value) search.set(key, String(value));
  return search.toString();
}

export const getSummary = async () =>
  (await api<{ summary: AdminSummary }>("/admin/summary")).summary;

export const adminDocuments = (filters: {
  status?: DocumentStatus;
  kind?: DocumentKind;
  q?: string;
  page?: number;
}) => api<Page<AdminDocumentRow>>(`/admin/documents?${query(filters)}`);
export const adminDocument = (code: string) =>
  api<AdminDocumentDetail>(`/admin/documents/${id(code)}`);
export const correctDocument = (
  code: string,
  fields: { nome?: string; numero?: string },
  document_type_id?: number,
) =>
  api<AdminDocumentDetail>(`/admin/documents/${id(code)}/data`, {
    method: "PATCH",
    body: {
      document_type_id,
      fields: Object.values(fields).some(Boolean) ? fields : undefined,
    },
  });
export const approveDocument = (code: string) =>
  api<AdminDocumentDetail>(`/admin/documents/${id(code)}/approve`, {
    method: "POST",
  });
export const rejectDocument = (code: string, reason: string) =>
  api<AdminDocumentDetail>(`/admin/documents/${id(code)}/reject`, {
    method: "POST",
    body: { reason },
  });

export const adminRequests = (filters: {
  status?: RecoveryStatus;
  code?: string;
  page?: number;
}) => api<Page<AdminRecoveryRow>>(`/admin/recovery-requests?${query(filters)}`);

type One = { request: AdminRecoveryDetail };
const action = async (code: string, name: string, body?: unknown) =>
  (
    await api<One>(`/admin/recovery-requests/${id(code)}/${name}`, {
      method: "POST",
      body,
    })
  ).request;

export const adminRequest = async (code: string) =>
  (await api<One>(`/admin/recovery-requests/${id(code)}`)).request;
export const startAnalysis = (code: string) => action(code, "start");
export const requestInfo = (code: string, message: string) =>
  action(code, "request-info", { message });
export const approveRequest = (
  code: string,
  collection_point_id: number,
  note?: string,
) => action(code, "approve", { collection_point_id, note });
export const rejectRequest = (code: string, reason: string) =>
  action(code, "reject", { reason });

export const adminDeliveries = (page: number) =>
  api<Page<Delivery>>(`/admin/deliveries?page=${page}`);
export const adminDelivery = async (code: string) =>
  (await api<{ delivery: Delivery }>(`/admin/deliveries/${id(code)}`)).delivery;
export const completeDelivery = (code: string, note?: string) =>
  api<{ delivery: Delivery }>(`/admin/recovery-requests/${id(code)}/complete`, {
    method: "POST",
    body: { identity_verified: true, note },
  });
