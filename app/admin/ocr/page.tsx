'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScanText, CheckCircle2, AlertTriangle, Save } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { foundReports } from '@/lib/data';
import { documentTypeLabel } from '@/lib/data';
import { formatDatePt } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { OcrField } from '@/lib/types';

export default function AdminOcrPage() {
  const pending = foundReports.filter((r) => !r.ocrReviewed);
  const reviewed = foundReports.filter((r) => r.ocrReviewed);
  const [selectedId, setSelectedId] = useState(pending[0]?.id ?? '');
  const selected = foundReports.find((r) => r.id === selectedId);
  const [fields, setFields] = useState<OcrField[]>(selected?.ocrFields ?? []);
  const [savedId, setSavedId] = useState('');

  const select = (id: string) => {
    setSelectedId(id);
    const r = foundReports.find((x) => x.id === id);
    setFields(r ? r.ocrFields.map((f) => ({ ...f })) : []);
    setSavedId('');
  };

  const updateField = (idx: number, value: string) =>
    setFields((fs) => fs.map((f, i) => (i === idx ? { ...f, value, verified: false } : f)));

  const save = () => {
    if (selected) {
      selected.ocrFields = fields.map((f) => ({ ...f, verified: true }));
      selected.ocrReviewed = true;
      setSavedId(selected.id);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Revisão de OCR</h1>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          Corrija e confirme os campos extraídos automaticamente. Só depois da revisão humana os
          dados são considerados verificados e utilizados como informação confirmada.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Aguardam revisão ({pending.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {pending.map((r) => (
                <button
                  key={r.id}
                  onClick={() => select(r.id)}
                  className={cn(
                    'w-full rounded-lg border p-3 text-left text-sm transition-colors',
                    selectedId === r.id ? 'border-primary bg-primary-soft/50' : 'border-border hover:bg-secondary/60',
                  )}
                >
                  <p className="font-medium">{documentTypeLabel(r.type)}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {r.id} · {r.municipality} · {formatDatePt(r.foundDate)}
                  </p>
                </button>
              ))}
              {pending.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">Nada pendente.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Já revistos ({reviewed.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {reviewed.map((r) => (
                <button
                  key={r.id}
                  onClick={() => select(r.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg border p-3 text-left text-sm transition-colors',
                    selectedId === r.id ? 'border-primary bg-primary-soft/50' : 'border-border hover:bg-secondary/60',
                  )}
                >
                  <span>
                    <span className="font-medium">{documentTypeLabel(r.type)}</span>
                    <span className="block text-xs text-muted-foreground">{r.id}</span>
                  </span>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ScanText className="h-5 w-5 text-primary" />
                  Revisão — {documentTypeLabel(selected.type)} ({selected.id})
                </CardTitle>
                <CardDescription>
                  Imagem original visível apenas neste contexto administrativo. Não é
                  descarregável nem apresentada publicamente.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="relative mx-auto aspect-[4/3] max-w-sm overflow-hidden rounded-xl border border-border bg-secondary">
                  <Image src={selected.imagePublic} alt="Imagem do documento" fill sizes="400px" className="object-cover" />
                  <div className="absolute inset-x-2 bottom-2 rounded-md bg-black/60 px-2 py-1 text-[11px] text-white backdrop-blur">
                    Acesso administrativo registado na auditoria
                  </div>
                </div>

                {selected.ocrFields.length === 0 ? (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      O OCR não devolveu campos para este registo. Atribua o tipo manualmente na
                      gestão de documentos.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <>
                    <div className="space-y-3">
                      {fields.map((f, idx) => (
                        <div key={f.key} className="grid gap-2 sm:grid-cols-[140px_1fr_auto] sm:items-center">
                          <Label className="text-xs text-muted-foreground">{f.label}</Label>
                          <Input value={f.value} onChange={(e) => updateField(idx, e.target.value)} />
                          <Badge variant={f.verified ? 'default' : 'secondary'} className="justify-self-start sm:justify-self-end">
                            {f.verified ? 'Confirmado' : `${Math.round(f.confidence * 100)}% auto`}
                          </Badge>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-3">
                      <Button onClick={save}>
                        <Save className="mr-2 h-4 w-4" /> Confirmar e marcar como revisto
                      </Button>
                      {savedId === selected.id && (
                        <span className="flex items-center gap-1.5 text-sm text-emerald-600">
                          <CheckCircle2 className="h-4 w-4" /> Campos confirmados
                        </span>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-16 text-center text-sm text-muted-foreground">
                Seleccione um registo à esquerda para rever os campos extraídos.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
