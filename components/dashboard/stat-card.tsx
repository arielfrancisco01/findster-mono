import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Link2 } from "lucide-react";
import Link from "next/link";

export function StatCard({
  label,
  value,
  icon: Icon,
  href,
  tone = "default",
}: {
  label: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  tone?: "default" | "primary" | "success";
}) {
  const body = (
    <Card className="h-full transition-shadow hover:shadow-md">
      <CardContent className="flex items-center gap-4 space-y-0">
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            tone === "primary" && "bg-primary text-primary-foreground",
            tone === "success" && "bg-emerald-100 text-emerald-700",
            tone === "default" && "bg-primary-soft text-accent-foreground",
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="space-y-2 flex-1">
          <p className="text-2xl font-bold leading-none">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
        {href && <Link2 size="16" className="text-muted-foreground" />}
      </CardContent>
    </Card>
  );

  return href ? (
    <Link href={href} className="block">
      {body}
    </Link>
  ) : (
    body
  );
}
