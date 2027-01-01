import { EmptyState } from "@/components/documents/list-state";
import {
  Bell,
  ClipboardCheck,
  ClipboardX,
  FileCheck2,
  GitCompareArrows,
  PackageCheck,
} from "lucide-react";
import type { AppNotification } from "@/lib/api/types";
import { relativeTimePt } from "@/lib/format";
import { cn } from "@/lib/utils";

// O tipo é texto livre da API: escolhe-se o ícone por palavra-chave.
function iconFor(type: string) {
  if (/match|correspond/.test(type)) return GitCompareArrows;
  if (/reject|rejeit|cancel|expir/.test(type)) return ClipboardX;
  if (/deliver|entreg|conclu/.test(type)) return PackageCheck;
  if (/approv|aprov|recover|recupera|pedido/.test(type)) return ClipboardCheck;
  if (/document|achado|perd/.test(type)) return FileCheck2;
  return Bell;
}

interface Props {
  items: AppNotification[];
  onOpen: (item: AppNotification) => void;
  className?: string;
}

export function NotificationList({ items, onOpen, className }: Props) {
  if (items.length === 0) {
    return (
      <EmptyState message="Sem notificações." />
    );
  }
  return (
    <ul className={cn("divide-y divide-border/70", className)}>
      {items.map((n) => {
        const Icon = iconFor(n.type);
        return (
          <li key={n.id}>
            <button
              type="button"
              onClick={() => onOpen(n)}
              className="flex w-full gap-4 py-4 text-left hover:bg-secondary/50"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-accent-foreground">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 space-y-2">
                <span
                  className={cn(
                    "block text-sm leading-snug",
                    n.is_read ? "font-normal" : "font-semibold",
                  )}
                >
                  {n.title}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {n.body}
                </span>
                <span className="block text-xs text-muted-foreground/70">
                  {relativeTimePt(n.created_at)}
                </span>
              </span>
              {!n.is_read && (
                <span
                  aria-label="Por ler"
                  className="ml-auto mt-2 h-2 w-2 shrink-0 rounded-full bg-primary"
                />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
