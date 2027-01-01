"use client";

import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { CheckCheck } from "lucide-react";
import { NotificationList } from "@/components/dashboard/notification-list";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { errorMessage } from "@/lib/api/client";
import {
  listNotifications,
  markAllNotificationsRead,
  useUnreadCount,
} from "@/lib/api/notifications";
import { useOpenNotification } from "@/lib/use-open-notification";

export default function NotificacoesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const open = useOpenNotification();
  const unread = useUnreadCount().data ?? 0;
  const list = useQuery({
    queryKey: ["notifications", "list", page],
    queryFn: () => listNotifications(page),
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchInterval: 60_000,
  });
  const markAll = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold md:text-3xl">Notificações</h1>
          <p className="text-muted-foreground">
            {unread > 0
              ? `Tem ${unread} ${unread === 1 ? "notificação" : "notificações"} por ler.`
              : "Está tudo lido."}
          </p>
        </div>
        {unread > 0 && (
          <Button
            variant="outline"
            onClick={() => markAll.mutate()}
            disabled={markAll.isPending}
          >
            <CheckCheck size="16" /> Marcar todas como lidas
          </Button>
        )}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Centro de notificações</CardTitle>
        </CardHeader>
        <CardContent>
          {list.isPending ? (
            <Loading />
          ) : list.isError ? (
            <LoadError
              message={errorMessage(list.error)}
              onRetry={() => list.refetch()}
            />
          ) : (
            <NotificationList items={list.data.items} onOpen={open} />
          )}
        </CardContent>
      </Card>
      {list.data && (
        <Pager page={page} last={list.data.meta.last_page} onChange={setPage} />
      )}
    </div>
  );
}
