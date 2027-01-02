import { StatusBadge } from "@/components/documents/status-badge";

export function DocumentRow({ media, title, owner, zone, dateLabel, date, status, extra }: {
  media?: React.ReactNode; title: string; owner?: string | null; zone: string;
  dateLabel: string; date?: string | null; status: React.ComponentProps<typeof StatusBadge>["status"]; extra?: React.ReactNode;
}) {
  return (
    <article className="rounded-lg bg-muted p-4">
      <div className="grid grid-cols-2 items-center gap-4 md:grid-cols-[2fr_2fr_1fr_auto]">
        <div className="col-span-2 flex items-center gap-4 md:col-span-1">
          {media}
          <div>
            <h3 className="font-bold leading-tight">{title}</h3>
            {owner && <p className="text-sm text-muted-foreground">{owner}</p>}
          </div>
        </div>
        <div className="text-sm"><p className="text-xs text-muted-foreground">Zona aproximada</p>{zone}</div>
        <div className="text-sm"><p className="text-xs text-muted-foreground">{dateLabel}</p>{date ?? "—"}</div>
        <StatusBadge status={status} className="w-fit" />
      </div>
      {extra}
    </article>
  );
}
