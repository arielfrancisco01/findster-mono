import Link from "next/link";
import { FoundCard } from "@/components/documents/found-card";
import { Button } from "@/components/ui/button";
import { foundReports } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Achados — Findster" };

export default function AchadosPage() {
  const active = foundReports.filter(
    (r) => r.status !== "devolvido" && r.status !== "encerrado",
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold md:text-4xl">
          Documentos encontrados
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Achados publicados com dados pessoais protegidos. Consulte livremente;
          para pedir a recuperação é necessário ter conta.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {active.map((r) => (
          <Link
            key={r.id}
            href={`/achados/${r.id}`}
            className="transition-transform hover:-translate-y-1"
          >
            <FoundCard report={r} />
          </Link>
        ))}
      </div>
      {active.length === 0 && (
        <p className="text-center text-muted-foreground">
          Nenhum achado publicado neste momento.
        </p>
      )}
      <Card>
        <CardContent className="text-center">
          <p className="text-sm text-muted-foreground">
            Encontrou um documento? Registe o achado e ajude a devolvê-lo.
          </p>
          <Button asChild>
            <Link href="/cidadao/registar-achado">Registar achado</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
