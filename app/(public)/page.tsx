"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  ClipboardList,
  ScanSearch,
  HandHeart,
  ShieldCheck,
  EyeOff,
  BadgeCheck,
  ListChecks,
  Building2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FoundCard } from "@/components/documents/found-card";
import { LostCard } from "@/components/documents/lost-card";
import { LoadError, Loading, EmptyState } from "@/components/documents/list-state";
import { errorMessage } from "@/lib/api/client";
import { useCollectionPoints, usePublicList } from "@/lib/api/public";
import {
  faqs,
} from "@/lib/data";

const STEPS = [
  {
    icon: ClipboardList,
    title: "Comunica",
    text: "Regista o documento perdido ou encontrado em poucos passos, com dados protegidos.",
  },
  {
    icon: ScanSearch,
    title: "Localiza",
    text: "O sistema compara o número do documento entre os registos de perdidos e achados.",
  },
  {
    icon: HandHeart,
    title: "Recupera",
    text: "Confirma a titularidade com um operador e acompanha a devolução num ponto de recolha.",
  },
];

const TRUST = [
  {
    icon: EyeOff,
    title: "Protecção dos dados pessoais",
    text: "Nenhum número de identificação ou nome completo é publicado. Apenas zonas aproximadas.",
  },
  {
    icon: ShieldCheck,
    title: "Imagens protegidas",
    text: "A imagem original fica em armazenamento privado; publica-se apenas uma versão redigida.",
  },
  {
    icon: BadgeCheck,
    title: "Verificação da titularidade",
    text: "Perguntas privadas e análise de comprovativos por operadores autorizados.",
  },
  {
    icon: ListChecks,
    title: "Acompanhamento dos pedidos",
    text: "Siga o estado do seu pedido desde a submissão até à entrega registada.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const found = usePublicList("found", { perPage: 3 });
  const lost = usePublicList("lost", { perPage: 3 });
  const points = useCollectionPoints();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-background">
        {/* Banner: substituir public/banner.svg para trocar a imagem */}
        <img src="/banner.svg" alt="" className="absolute inset-0 h-full w-full object-cover object-right hidden md:block" />
        <div className="relative mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-lg space-y-8">
          <div className="space-y-4">
            <h1 className="text-balance text-3xl font-bold md:text-5xl">Perdeu um documento?</h1>
            <p className="text-muted-foreground">Procure entre os documentos perdidos e achados publicados em Luanda.</p>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
            <Search size="16" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              readOnly
              aria-label="Pesquisar documentos"
              placeholder="Tipo de documento ou zona"
              className="h-12 cursor-text pl-10"
              onClick={() => router.push("/pesquisa")}
              onKeyDown={(e) => e.key === "Enter" && router.push("/pesquisa")}
            />
          </div>
            <Button className="h-12" onClick={() => router.push("/pesquisa")}>Pesquisar</Button>
          </div>
          <p className="text-sm">
            Encontrou um?{" "}
            <Link href="/cidadao/registar-achado" className="font-bold underline">Registar achado</Link>
          </p>
        </div>
        </div>
      </section>

      {/* Achados recentemente */}
      <section className="border-y border-border/70 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-4 space-y-8">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold md:text-3xl">
                Achados recentes
              </h2>
              <p className="text-muted-foreground">
                Documentos encontrados e publicados com dados protegidos.
              </p>
            </div>
            <Button
              variant="ghost"
              asChild
              className="hidden text-foreground hover:text-foreground sm:inline-flex"
            >
              <Link href="/achados">
                Ver todos <ArrowRight size="16" />
              </Link>
            </Button>
          </div>
          {found.isPending ? (
            <Loading />
          ) : found.isError ? (
            <LoadError message={errorMessage(found.error)} onRetry={() => found.refetch()} />
          ) : found.data.items.length === 0 ? (
            <EmptyState message="Ainda não há achados publicados." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {found.data.items.map((r) => (
                <Link key={r.code} href={`/achados/${r.code}`}>
                  <FoundCard report={r} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Perdidos recentemente */}
      <section className="mx-auto max-w-6xl px-4 py-16 space-y-8">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold md:text-3xl">
              Perdidos recentes
            </h2>
            <p className="text-muted-foreground">
              Registos comunicados por cidadãos, sem exposição de informação
              identificativa.
            </p>
          </div>
          <Button
            variant="ghost"
            asChild
            className="hidden text-foreground hover:text-foreground sm:inline-flex"
          >
            <Link href="/perdidos">
              Ver todos <ArrowRight size="16" />
            </Link>
          </Button>
        </div>
          {lost.isPending ? (
            <Loading />
          ) : lost.isError ? (
            <LoadError message={errorMessage(lost.error)} onRetry={() => lost.refetch()} />
          ) : lost.data.items.length === 0 ? (
            <EmptyState message="Ainda não há perdas publicadas." />
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {lost.data.items.map((r) => (
                <LostCard key={r.code} report={r} />
              ))}
            </div>
          )}
      </section>

      {/* Como funciona */}
      <section className="mx-auto max-w-6xl px-4 py-16 space-y-8">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold md:text-3xl">
            Como funciona
          </h2>
          <p className="max-w-xl text-muted-foreground">
            Três passos simples, com protecção de dados em todas as fases.
          </p>
        </div>
        <ol className="grid gap-8 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="space-y-2 border-l-2 border-primary pl-4 md:border-l-0 md:border-t-2 md:pl-0 md:pt-4">
              <h3 className="text-lg font-bold">{i + 1}. {step.title}</h3>
              <p className="text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Instituições e pontos de recolha */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold md:text-3xl">
              Instituições e pontos de recolha
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              A devolução dos documentos ocorre em instituições e pontos de
              recolha autorizados, com registo de entrega. A participação de
              entidades institucionais é configurável na plataforma e não é
              apresentada como parceria formalmente estabelecida.
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {points.data?.map((point) => (
                <li key={point.id} className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-foreground" /> {point.name}
                  {point.municipality ? ` — ${point.municipality}` : ""}
                </li>
              ))}
              {points.data?.length === 0 && <li>Ainda não há pontos de recolha registados.</li>}
              {points.isError && <li>Não foi possível carregar os pontos de recolha.</li>}
            </ul>
          </div>
          <Card>
            <CardContent>
              <div className="space-y-2">
                <h3 className="font-semibold">É uma instituição autorizada?</h3>
                <p className="text-sm text-muted-foreground">
                  Esquadras e pontos de recolha podem participar no processo de
                  devolução com registo completo de cada operação.
                </p>
              </div>
              <Button asChild>
                <Link href="/sobre">Saber mais</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Segurança e confiança */}
      <section className="border-y border-border/70 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-4 space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold md:text-3xl">
              Segurança e confiança
            </h2>
            <p className="max-w-xl text-muted-foreground">
              A protecção dos dados é um requisito central do KIAME, não um
              extra.
            </p>
          </div>
          <ul className="grid gap-8 md:grid-cols-2">
            {TRUST.map((item) => (
              <li key={item.title} className="flex gap-4 border-t pt-4">
                <item.icon size="20" className="shrink-0 text-foreground" />
                <div className="space-y-2">
                  <h3 className="font-bold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-border/70 bg-secondary/40 py-16">
        <div className="mx-auto max-w-3xl px-4 space-y-8">
          <h2 className="text-2xl font-bold md:text-3xl">
            Perguntas frequentes
          </h2>
          <Accordion type="single" collapsible>
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-left">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-2xl border border-primary/20 bg-primary-soft px-8 py-10 text-center md:py-14 space-y-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold md:text-3xl">
              Perdeu ou encontrou um documento?
            </h2>
            <p className="mx-auto max-w-lg text-muted-foreground">
              Crie a sua conta gratuita e ajude a devolver documentos aos seus
              legítimos proprietários.
            </p>
          </div>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/cidadao/comunicar-perda">Comunicar perda</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-card">
              <Link href="/cidadao/registar-achado">Registar achado</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
