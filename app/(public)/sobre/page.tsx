import Link from "next/link";
import { Target, ShieldCheck, Users, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CITY_IMAGE } from "@/lib/data";

export const metadata = { title: "Sobre nós — KIAME" };

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Privacidade por defeito",
    text: "Nenhum dado identificativo é publicado. A imagem original nunca sai do armazenamento privado.",
  },
  {
    icon: Users,
    title: "Cidadãos no centro",
    text: "O processo é simples para quem perde e para quem encontra, com acompanhamento humano nas decisões.",
  },
  {
    icon: Building2,
    title: "Instituições responsáveis",
    text: "A entrega acontece em pontos de recolha autorizados, com registo de cada operação.",
  },
];

export default function SobrePage() {
  return (
    <div>
      <section className="border-b border-border/70 bg-secondary/40">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20 space-y-4">
          <h1 className="max-w-2xl text-balance text-3xl font-medium tracking-tight md:text-4xl">
            Quem perde encontra. Quem encontra devolve.
          </h1>
          <p className="max-w-2xl leading-relaxed text-muted-foreground">
            O KIAME é uma plataforma digital para facilitar a localização,
            identificação e recuperação de documentos pessoais perdidos ou
            encontrados na província de Luanda. Centralizamos os registos,
            reduzimos a divulgação descontrolada de dados pessoais e facilitamos
            a comunicação entre cidadãos e entidades responsáveis.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={CITY_IMAGE}
              alt="Cidade de Luanda"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl font-medium tracking-tight">
              O nosso princípio fundamental
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              Facilitar a recuperação de documentos sem expor os dados pessoais
              dos respectivos titulares. O KIAME não é um classificado
              público de fotografias de documentos: é um sistema seguro de
              localização e recuperação, com verificação de titularidade e
              entrega autorizada.
            </p>
            <p className="leading-relaxed text-muted-foreground">
              O sistema utiliza tecnologias de visão computacional para
              reconhecer documentos e extrair informações por OCR, sempre com
              revisão humana antes de qualquer dado ser considerado confirmado.
            </p>
            <Button asChild>
              <Link href="/registar">Criar conta gratuita</Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="border-t border-border/70 bg-secondary/40 py-16 md:py-16">
        <div className="mx-auto max-w-6xl px-4 space-y-8">
          <h2 className="text-center text-2xl font-medium tracking-tight md:text-3xl">
            Os nossos valores
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {VALUES.map((v) => (
              <Card key={v.title}>
                <CardContent>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
                    <v.icon size="20" />
                  </span>
                  <div className="space-y-2">
                    <h3 className="font-semibold">{v.title}</h3>
                    <p className="text-sm text-muted-foreground">{v.text}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-16">
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-8 py-16 text-center space-y-4">
          <Building2 size="40" className="text-muted-foreground" />
          <div className="space-y-2">
            <h3 className="font-semibold">Nota institucional</h3>
            <p className="text-sm text-muted-foreground">
              A participação de esquadras da Polícia Nacional e de outras
              instituições é configurável na plataforma e só será apresentada
              como parceria após formalização. Os pontos de recolha apresentados
              são demonstrativos.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
