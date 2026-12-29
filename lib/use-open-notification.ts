"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { markNotificationRead } from "./api/notifications";
import type { AppNotification } from "./api/types";
import { safeNext } from "./redirect";

/** Marca como lida e segue para o caminho indicado pela API (só caminhos internos). */
export function useOpenNotification() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return async (item: AppNotification) => {
    if (!item.is_read) {
      await markNotificationRead(item.id).catch(() => undefined);
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
    const url = safeNext(item.url);
    if (url) router.push(url);
  };
}
