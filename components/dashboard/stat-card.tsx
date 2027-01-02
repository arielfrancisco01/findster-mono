import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function StatCard({
  label,
  value,
  href,
  tone,
  }: {
  label: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  tone?: "default" | "primary" | "success";
}) {
  const body = (
    <Card className="h-full hover:border-primary">
      <CardContent className="flex items-center gap-4 space-y-0">
        <div className="space-y-2 flex-1">
          <p className={tone === "primary" ? "text-3xl font-bold leading-none text-foreground" : "text-3xl font-bold leading-none"}>{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
        {href && <ArrowRight size="16" className="text-muted-foreground" />}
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
