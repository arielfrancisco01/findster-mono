'use client';

import { AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Loading() {
  return (
    <div className="flex justify-center py-8">
      <Loader2 size="24" className="animate-spin text-foreground" aria-label="A carregar" />
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-8 text-center">
      <AlertCircle size="24" className="text-destructive" />
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" onClick={onRetry}>Tentar novamente</Button>
    </div>
  );
}

export function Pager({ page, last, onChange }: { page: number; last: number; onChange: (page: number) => void }) {
  if (last <= 1) return null;
  return (
    <nav aria-label="Paginação" className="flex items-center justify-center gap-4">
      <Button variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>Anterior</Button>
      <span className="text-sm text-muted-foreground">Página {page} de {last}</span>
      <Button variant="outline" disabled={page >= last} onClick={() => onChange(page + 1)}>Seguinte</Button>
    </nav>
  );
}

export function EmptyState({ message, children }: { message: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 border-y border-dashed px-4 py-8 text-center">
      <p className="text-muted-foreground">{message}</p>
      {children}
    </div>
  );
}
