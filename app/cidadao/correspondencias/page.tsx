'use client';

import { useState } from 'react';
import { GitCompareArrows, SearchX, ScanText, CalendarDays, MapPin, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { matches } from '@/lib/data';
import { formatDatePt } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { MatchState } from '@/lib/types';

const STATE_META: Record<MatchState, { label: string; className: string }> = {
  sem_correspondencia: { label: 'Sem correspondência', className: 'bg-muted text-muted-foreground border-border' },
  possivel: { label: 'Correspondência possível', className: 'bg-primary-soft text-accent-foreground border-primary/40' },
  em_analise: { label: 'Em análise', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  confirmada: { label: 'Correspondência confirmada', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

export default function CorrespondenciasPage() {
  const [selected, setSelected] = useState(matches[0]?.id ?? '');

  const match = matches.find((m) => m.id === selected);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Possíveis correspondências</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          O sistema compara categoria, datas, proximidade geográfica e campos OCR confirmados.
          Uma correspondência é uma sugestão — nunca uma confirmação de propriedade.
        </p>
      </div>

      <Alert className="border-primary/30 bg-primary-soft/60 text-accent-foreground">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          As pontuações indicam apenas semelhança entre registos e não constituem prova de titularidade.
        </AlertDescription>
      </Alert>

      {matches.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <SearchX className="h-10 w-10 text-muted-foreground/50" />
          <p className="mt-4 font-medium">Sem correspondências</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Continuamos a procurar. Será notificado quando surgir uma possível correspondência.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-2">
            {matches.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelected(m.id)}
                className={cn(
                  'w-full rounded-xl border bg-card p-4 text-left transition-all',
                  selected === m.id
                    ? 'border-primary shadow-md ring-1 ring-primary/30'
                    : 'border-border hover:border-primary/40',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">{m.id}</span>
                  <Badge variant="secondary" className="font-semibold">{m.score}% semelhança</Badge>
                </div>
                <p className="mt-2 text-sm font-medium leading-snug">{m.lostLabel}</p>
                <p className="text-xs text-muted-foreground">↕ comparado com</p>
                <p className="text-sm font-medium leading-snug">{m.foundLabel}</p>
                <span
                  className={cn(
                    'mt-3 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium',
                    STATE_META[m.state].className,
                  )}
                >
                  {STATE_META[m.state].label}
                </span>
              </button>
            ))}
          </div>

          {match && (
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <GitCompareArrows className="h-5 w-5 text-primary" />
                  Detalhe da correspondência {match.id}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-border p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Registo de perda</p>
                    <p className="mt-2 text-sm font-semibold">{match.lostLabel}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{match.lostId}</p>
                  </div>
                  <div className="rounded-lg border border-border p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Registo de achado</p>
                    <p className="mt-2 text-sm font-semibold">{match.foundLabel}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{match.foundId}</p>
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-sm font-medium">Critérios que geraram a sugestão</p>
                  <div className="flex flex-wrap gap-2">
                    {match.criteria.map((c) => (
                      <span key={c} className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs">
                        {c.includes('OCR') ? <ScanText className="h-3 w-3" /> : c.includes('Datas') ? <CalendarDays className="h-3 w-3" /> : c.includes('geográfica') || c.includes('vizinhos') ? <MapPin className="h-3 w-3" /> : null}
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="rounded-lg bg-secondary/60 p-4 text-sm text-muted-foreground">
                  Correspondência sugerida em {formatDatePt(match.createdAt)}. Para prosseguir,
                  submeta um pedido de recuperação; a titularidade será verificada privadamente por
                  um operador autorizado antes de qualquer entrega.
                </div>

                <Button asChild className="w-full sm:w-auto">
                  <a href="/cidadao/pedidos">Ir para pedidos de recuperação</a>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
