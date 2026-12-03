'use client';

import Link from 'next/link';
import { FileWarning, HandHeart, Inbox } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/documents/status-badge';
import { lostReports, foundReports, documentTypeLabel } from '@/lib/data';
import { formatDatePt } from '@/lib/format';
import { useAuth } from '@/lib/auth-context';

export default function MeusDocumentosPage() {
  const { user } = useAuth();
  const myLost = lostReports.filter((r) => r.userId === user?.id);
  const myFound = foundReports.filter((r) => r.reporterId === user?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Os meus documentos</h1>
        <p className="mt-1 text-muted-foreground">
          Consulte o estado e o histórico dos registos que criou.
        </p>
      </div>

      <Tabs defaultValue="perdidos">
        <TabsList>
          <TabsTrigger value="perdidos" className="gap-2">
            <FileWarning className="h-4 w-4" /> Perdidos ({myLost.length})
          </TabsTrigger>
          <TabsTrigger value="achados" className="gap-2">
            <HandHeart className="h-4 w-4" /> Achados ({myFound.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="perdidos" className="mt-4">
          {myLost.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <Inbox className="h-10 w-10 text-muted-foreground/50" />
              <p className="mt-4 font-medium">Nenhuma perda comunicada</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Quando comunicar um documento perdido, ele aparecerá aqui com o estado actualizado.
              </p>
              <Button asChild className="mt-4">
                <Link href="/cidadao/comunicar-perda">Comunicar perda</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {myLost.map((r) => (
                <Card key={r.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{documentTypeLabel(r.type)}</h3>
                        <StatusBadge status={r.status} />
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {r.id} · {r.municipality}, {r.neighbourhood} · perdido em{' '}
                        {formatDatePt(r.lostDate)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href="/cidadao/correspondencias">Ver correspondências</Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link href="/cidadao/pedidos">Histórico</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="achados" className="mt-4">
          {myFound.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <Inbox className="h-10 w-10 text-muted-foreground/50" />
              <p className="mt-4 font-medium">Nenhum achado registado</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Registe um documento que encontrou e ajude a devolvê-lo ao titular.
              </p>
              <Button asChild className="mt-4">
                <Link href="/cidadao/registar-achado">Registar achado</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {myFound.map((r) => (
                <Card key={r.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{documentTypeLabel(r.type)}</h3>
                        <StatusBadge status={r.status} />
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {r.id} · {r.municipality}, {r.neighbourhood} · encontrado em{' '}
                        {formatDatePt(r.foundDate)} · OCR{' '}
                        {r.ocrReviewed ? 'revisto' : 'por rever'}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/achados/${r.id}`}>Ver página pública</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
