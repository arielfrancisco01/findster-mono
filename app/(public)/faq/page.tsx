import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { faqs } from '@/lib/data';

export const metadata = { title: 'Perguntas frequentes — Findster' };

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-14">
      <h1 className="text-3xl font-bold md:text-4xl">Perguntas frequentes</h1>
      <p className="mt-2 text-muted-foreground">
        Respostas às dúvidas mais comuns sobre o funcionamento, a segurança e a recuperação
        de documentos.
      </p>
      <Accordion type="single" collapsible className="mt-8">
        {faqs.map((faq, i) => (
          <AccordionItem key={i} value={`item-${i}`}>
            <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <div className="mt-10 rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm text-muted-foreground">Não encontrou a sua resposta?</p>
        <Button asChild className="mt-4">
          <Link href="/sobre">Contacte-nos</Link>
        </Button>
      </div>
    </div>
  );
}
