import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4">
      <Logo />
      <h1 className="text-2xl font-bold md:text-3xl">Página não encontrada</h1>
      <p className="text-muted-foreground">O endereço não existe ou foi alterado.</p>
      <div className="flex flex-col md:flex-row gap-4">
        <Button asChild>
          <Link href="/">Voltar ao início</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/pesquisa">Pesquisar documentos</Link>
        </Button>
      </div>
    </main>
  );
}
