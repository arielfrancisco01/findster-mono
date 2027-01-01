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
import { LoadError, Loading } from "@/components/documents/list-state";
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
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl space-y-8">
          <div className="space-y-4">
            <h1 className="text-balance text-2xl font-bold md:text-4xl">Perdeu um documento?</h1>
            <p className="text-muted-foreground">Procure entre os documentos perdidos e achados publicados em Luanda.</p>
          </div>
          <div className="relative">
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
          <p className="text-sm">
            Encontrou um?{" "}
            <Link href="/cidadao/registar-achado" className="font-bold text-primary underline">Registar achado</Link>
          </p>
        </div>
      </section>

      {/* Como funciona */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:py-16 space-y-8">
        <div className="space-y-2">
          <h2 className="text-center text-2xl font-bold md:text-3xl">
            Como funciona
          </h2>
          <p className="mx-auto max-w-xl text-center text-muted-foreground">
            Três passos simples, com protecção de dados em todas as fases.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <Card key={step.title} className="relative">
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
                    <step.icon size="24" />
                  </span>
                  <span className="text-4xl font-bold text-primary/15">
                    {i + 1}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {step.text}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Achados recentemente */}
      <section className="border-y border-border/70 bg-secondary/40 py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 space-y-8">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold md:text-3xl">
                Achados recentemente
              </h2>
              <p className="text-muted-foreground">
                Documentos encontrados e publicados com dados protegidos.
              </p>
            </div>
            <Button
              variant="ghost"
              asChild
              className="hidden text-primary hover:text-primary sm:inline-flex"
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
            <p className="text-center text-muted-foreground">Ainda não há achados publicados.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {found.data.items.map((r) => (
                <Link key={r.code} href={`/achados/${r.code}`} className="transition-transform hover:-translate-y-1">
                  <FoundCard report={r} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Perdidos recentemente */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:py-16 space-y-8">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold md:text-3xl">
              Perdidos recentemente
            </h2>
            <p className="text-muted-foreground">
              Registos comunicados por cidadãos, sem exposição de informação
              identificativa.
            </p>
          </div>
          <Button
            variant="ghost"
            asChild
            className="hidden text-primary hover:text-primary sm:inline-flex"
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
            <p className="text-center text-muted-foreground">Ainda não há perdas publicadas.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {lost.data.items.map((r) => (
                <LostCard key={r.code} report={r} />
              ))}
            </div>
          )}
      </section>

      {/* Segurança e confiança */}
      <section className="border-y border-border/70 bg-secondary/40 py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 space-y-8">
          <div className="space-y-2">
            <h2 className="text-center text-2xl font-bold md:text-3xl">
              Segurança e confiança
            </h2>
            <p className="mx-auto max-w-xl text-center text-muted-foreground">
              A protecção dos dados é um requisito central do KIAME, não um
              extra.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map((item) => (
              <Card key={item.title}>
                <CardContent>
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-accent-foreground">
                    <item.icon size="20" />
                  </span>
                  <div className="space-y-2">
                    <h3 className="font-semibold leading-snug">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.text}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Instituições e pontos de recolha */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:py-16">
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
                  <BadgeCheck className="h-4 w-4 shrink-0 text-primary" /> {point.name}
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

      {/* FAQ */}
      <section className="border-t border-border/70 bg-secondary/40 py-12 md:py-16">
        <div className="mx-auto max-w-3xl px-4 space-y-8">
          <h2 className="text-center text-2xl font-bold md:text-3xl">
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
      <section className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <div className="rounded-2xl border border-primary/20 bg-primary-soft px-6 py-10 text-center md:py-14 space-y-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold md:text-3xl">
              Perdeu ou encontrou um documento?
            </h2>
            <p className="mx-auto max-w-lg text-muted-foreground">
              Crie a sua conta gratuita e ajude a devolver documentos aos seus
              legítimos proprietários.
            </p>
          </div>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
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
