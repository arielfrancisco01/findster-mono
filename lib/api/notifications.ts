"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "./client";
import type { AppNotification, Page, User } from "./types";

export const listNotifications = (page = 1, perPage = 20) =>
  api<Page<AppNotification>>(
    `/me/notifications?page=${page}&per_page=${perPage}`,
  );

export const markNotificationRead = (id: string) =>
  api<{ unread: number }>(`/me/notifications/${encodeURIComponent(id)}/read`, {
    method: "POST",
  });

export const markAllNotificationsRead = () =>
  api<{ unread: number }>("/me/notifications/read-all", { method: "POST" });

export const useUnreadCount = () =>
  useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: async () =>
      (await api<{ unread: number }>("/me/notifications/unread-count")).unread,
    refetchInterval: 60_000,
    staleTime: 0,
  });

export const saveProfile = async (input: {
  name: string;
  phone: string | null;
  notify_by_email: boolean;
}) => (await api<{ user: User }>("/me", { method: "PATCH", body: input })).user;
