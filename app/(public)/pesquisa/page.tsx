'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FoundCard } from '@/components/documents/found-card';
import { StatusBadge } from '@/components/documents/status-badge';
import {
  foundReports,
  lostReports,
  DOCUMENT_TYPES,
  MUNICIPALITIES,
  documentTypeLabel,
} from '@/lib/data';
import { formatDatePt } from '@/lib/format';
import type { DocumentType, Municipality } from '@/lib/types';

export default function PesquisaPage() {
  const params = useSearchParams();
  const initialQ = params.get('q') ?? '';
  const [q, setQ] = useState(initialQ);
  const [type, setType] = useState<string>('todos');
  const [municipality, setMunicipality] = useState<string>('todos');
  const [status, setStatus] = useState<string>('ativos');

  const normalize = (s: string) =>
    s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const foundResults = useMemo(() => {
    const terms = normalize(q);
    return foundReports.filter((r) => {
      if (status === 'ativos' && (r.status === 'devolvido' || r.status === 'encerrado')) return false;
      if (type !== 'todos' && r.type !== (type as DocumentType)) return false;
      if (municipality !== 'todos' && r.municipality !== (municipality as Municipality)) return false;
      if (!terms) return true;
      const haystack = normalize(
        `${documentTypeLabel(r.type)} ${r.municipality} ${r.neighbourhood} ${r.landmark ?? ''} ${r.description ?? ''}`,
      );
      return terms.split(/\s+/).every((t) => haystack.includes(t));
    });
  }, [q, type, municipality, status]);

  const lostResults = useMemo(() => {
    const terms = normalize(q);
    return lostReports.filter((r) => {
      if (status === 'ativos' && (r.status === 'devolvido' || r.status === 'encerrado')) return false;
      if (type !== 'todos' && r.type !== (type as DocumentType)) return false;
      if (municipality !== 'todos' && r.municipality !== (municipality as Municipality)) return false;
      if (!terms) return true;
      const haystack = normalize(
        `${documentTypeLabel(r.type)} ${r.municipality} ${r.neighbourhood} ${r.landmark ?? ''} ${r.description ?? ''}`,
      );
      return terms.split(/\s+/).every((t) => haystack.includes(t));
    });
  }, [q, type, municipality, status]);

  const total = foundResults.length + lostResults.length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <h1 className="text-3xl font-bold md:text-4xl">Pesquisa</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Pesquise por tipo, zona ou palavra-chave. Os resultados respeitam a protecção de dados:
        nenhuma informação identificativa é apresentada.
      </p>

      <Card className="mt-8">
        <CardContent className="space-y-4 p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setQ(q);
            }}
            className="flex gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Ex.: BI Maianga, passaporte Talatona..."
                className="pl-9"
              />
            </div>
            <Button type="submit">Pesquisar</Button>
          </form>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Tipo de documento
              </label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os tipos</SelectItem>
                  {DOCUMENT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Município</label>
              <Select value={municipality} onValueChange={setMunicipality}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os municípios</SelectItem>
                  {MUNICIPALITIES.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Estado</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ativos">Em curso</SelectItem>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="devolvido">Devolvido</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
        <SlidersHorizontal className="h-4 w-4" />
        {total === 0
          ? 'Sem resultados para os filtros escolhidos.'
          : `${total} resultado${total === 1 ? '' : 's'} encontrado${total === 1 ? '' : 's'}.`}
      </div>

      {foundResults.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-4 text-lg font-semibold">Achados correspondentes</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {foundResults.map((r) => (
              <Link key={r.id} href={`/achados/${r.id}`} className="transition-transform hover:-translate-y-1">
                <FoundCard report={r} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {lostResults.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">Perdas correspondentes</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {lostResults.map((r) => (
              <Card key={r.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold leading-tight">{documentTypeLabel(r.type)}</h3>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                    <p>Zona aproximada: {r.municipality}, {r.neighbourhood}</p>
                    <p>Perdido em {formatDatePt(r.lostDate)}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {total === 0 && (
        <div className="mt-10 flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Inbox className="h-10 w-10 text-muted-foreground/50" />
          <p className="mt-4 font-medium">Nenhum resultado</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Experimente remover filtros ou pesquisar por termos mais gerais, como o tipo de
            documento ou o município.
          </p>
        </div>
      )}
    </div>
  );
}
