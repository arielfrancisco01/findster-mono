'use client';

import { useState } from 'react';
import { CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NotificationList } from '@/components/dashboard/notification-list';
import { notifications as seed } from '@/lib/data';
import { useAuth } from '@/lib/auth-context';

export default function NotificacoesPage() {
  const { user } = useAuth();
  const [items, setItems] = useState(seed.filter((n) => n.userId === user?.id));
  const unread = items.filter((n) => !n.read).length;

  const markAll = () => setItems((list) => list.map((n) => ({ ...n, read: true })));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Notificações</h1>
          <p className="mt-1 text-muted-foreground">
            {unread > 0 ? `Tem ${unread} notificação${unread === 1 ? '' : 'ões'} por ler.` : 'Está tudo lido.'}
          </p>
        </div>
        {unread > 0 && (
          <Button variant="outline" onClick={markAll}>
            <CheckCheck className="mr-2 h-4 w-4" /> Marcar todas como lidas
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Centro de notificações</CardTitle>
        </CardHeader>
        <CardContent>
          <NotificationList items={items} />
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        A plataforma funciona inicialmente com notificações internas. A arquitectura está
        preparada para futura integração de email e outros canais.
      </p>
    </div>
  );
}
