import { cn } from "@/lib/utils";
import {
  Bell,
  FileCheck2,
  GitCompareArrows,
  ClipboardCheck,
  ClipboardX,
  PackageCheck,
} from "lucide-react";
import type { Notification } from "@/lib/types";
import { relativeTimePt } from "@/lib/format";

const ICONS: Record<
  Notification["type"],
  React.ComponentType<{ className?: string }>
> = {
  registo_submetido: FileCheck2,
  documento_publicado: FileCheck2,
  possivel_correspondencia: GitCompareArrows,
  novo_pedido: Bell,
  pedido_aprovado: ClipboardCheck,
  pedido_rejeitado: ClipboardX,
  entrega_registada: PackageCheck,
};

export function NotificationList({
  items,
  className,
}: {
  items: Notification[];
  className?: string;
}) {
  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Sem notificações.
      </p>
    );
  }
  return (
    <ul className={cn("divide-y divide-border/70", className)}>
      {items.map((n) => {
        const Icon = ICONS[n.type];
        return (
          <li key={n.id} className={cn("flex gap-4 py-4 space-y-2")}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-accent-foreground">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 space-y-2">
              <p className="text-sm font-medium leading-snug">{n.title}</p>
              <p className="text-sm text-muted-foreground">{n.body}</p>
              <p className="text-xs text-muted-foreground/70">
                {relativeTimePt(n.createdAt)}
              </p>
            </div>
            {!n.read && (
              <span className="ml-auto mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
            )}
          </li>
        );
      })}
    </ul>
  );
}
