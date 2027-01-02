import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { faqs } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Perguntas frequentes — KIAME" };

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">Perguntas frequentes</h1>
        <p className="text-muted-foreground">
          Respostas às dúvidas mais comuns sobre o funcionamento, a segurança e
          a recuperação de documentos.
        </p>
      </div>
      <Accordion type="single" collapsible>
        {faqs.map((faq, i) => (
          <AccordionItem key={i} value={`item-${i}`}>
            <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              {faq.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Card>
        <CardContent className="text-center">
          <p className="text-sm text-muted-foreground">
            Não encontrou a sua resposta?
          </p>
          <Button asChild>
            <Link href="/sobre">Contacte-nos</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
