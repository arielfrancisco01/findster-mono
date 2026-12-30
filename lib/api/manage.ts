import { api } from "./client";
import type {
  ActivityLog,
  AdminDocumentType,
  AdminQuestion,
  AdminUser,
  CollectionPoint,
  EmailDeliveriesPage,
  EmailStatus,
  Page,
  Permission,
  Role,
  SettingGroup,
} from "./types";

function query(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params))
    if (value !== undefined && value !== "") search.set(key, String(value));
  return search.toString();
}

// Pontos de recolha
export interface PointInput {
  name?: string;
  address?: string;
  municipality_id?: number | null;
  opening_hours?: string | null;
  phone?: string | null;
  is_active?: boolean;
}
export const adminPoints = async () =>
  (
    await api<{ collection_points: CollectionPoint[] }>(
      "/admin/collection-points",
    )
  ).collection_points;
export const createPoint = (input: PointInput) =>
  api("/admin/collection-points", { method: "POST", body: input });
export const updatePoint = (id: number, input: PointInput) =>
  api(`/admin/collection-points/${id}`, { method: "PATCH", body: input });
export const deletePoint = (id: number) =>
  api(`/admin/collection-points/${id}`, { method: "DELETE" });

// Utilizadores
export const adminUsers = (filters: {
  q?: string;
  role?: Role;
  is_active?: "0" | "1";
  page: number;
}) => api<Page<AdminUser>>(`/admin/users?${query(filters)}`);
export const permissionList = async () =>
  (
    await api<{ permissions: { value: Permission; label: string }[] }>(
      "/admin/permissions",
    )
  ).permissions;
export const updateUser = (
  id: number,
  input: { role: Role; permissions: Permission[]; is_active: boolean },
) => api(`/admin/users/${id}`, { method: "PATCH", body: input });

// Histórico
export const activityLogs = (filters: {
  action?: string;
  from?: string;
  to?: string;
  page: number;
}) => api<Page<ActivityLog>>(`/admin/activity-logs?${query(filters)}`);

// Definições
export const getSettings = async () =>
  (await api<{ groups: SettingGroup[] }>("/admin/settings")).groups;
export const saveSettings = async (values: Record<string, number | boolean>) =>
  (
    await api<{ groups: SettingGroup[] }>("/admin/settings", {
      method: "PATCH",
      body: { values },
    })
  ).groups;
export const resetSettings = async (keys?: string[]) =>
  (
    await api<{ groups: SettingGroup[] }>("/admin/settings/reset", {
      method: "POST",
      body: keys ? { keys } : {},
    })
  ).groups;

// Tipos de documento e perguntas
export const adminTypes = async () =>
  (await api<{ types: AdminDocumentType[] }>("/admin/document-types")).types;
export const updateType = (
  id: number,
  input: {
    name?: string;
    is_active?: boolean;
    number_format?: {
      pattern: string;
      example: string | null;
      hint: string | null;
    };
  },
) => api(`/admin/document-types/${id}`, { method: "PATCH", body: input });
export const typeQuestions = async (typeId: number) =>
  (
    await api<{ questions: AdminQuestion[] }>(
      `/admin/document-types/${typeId}/questions`,
    )
  ).questions;
export const createQuestion = (typeId: number, question: string) =>
  api(`/admin/document-types/${typeId}/questions`, {
    method: "POST",
    body: { question },
  });
export const updateQuestion = (
  id: number,
  input: { question?: string; is_active?: boolean },
) =>
  api(`/admin/verification-questions/${id}`, { method: "PATCH", body: input });
export const deleteQuestion = (id: number) =>
  api(`/admin/verification-questions/${id}`, { method: "DELETE" });

// Emails
export const emailDeliveries = (filters: {
  status?: EmailStatus;
  page: number;
}) =>
  api<EmailDeliveriesPage>(`/admin/notification-deliveries?${query(filters)}`);
export const retryEmail = (id: number) =>
  api(`/admin/notification-deliveries/${id}/retry`, { method: "POST" });
export const sendTestEmail = () =>
  api("/admin/notifications/test-email", { method: "POST" });
