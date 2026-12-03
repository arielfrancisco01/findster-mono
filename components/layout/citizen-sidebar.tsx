'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard,
  FilePlus2,
  Camera,
  FolderOpen,
  GitCompareArrows,
  ClipboardList,
  Bell,
  User,
  ShieldCheck,
  LogOut,
  MapPin,
  Menu,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const NAV = [
  { href: '/cidadao', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/cidadao/comunicar-perda', label: 'Comunicar perda', icon: FilePlus2 },
  { href: '/cidadao/registar-achado', label: 'Registar achado', icon: Camera },
  { href: '/cidadao/meus-documentos', label: 'Os meus documentos', icon: FolderOpen },
  { href: '/cidadao/correspondencias', label: 'Possíveis correspondências', icon: GitCompareArrows },
  { href: '/cidadao/pedidos', label: 'Pedidos de recuperação', icon: ClipboardList },
  { href: '/cidadao/notificacoes', label: 'Notificações', icon: Bell },
  { href: '/cidadao/perfil', label: 'Perfil', icon: User },
  { href: '/cidadao/seguranca', label: 'Segurança da conta', icon: ShieldCheck },
];

export function CitizenSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const content = (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2 px-4 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <MapPin className="h-5 w-5" />
        </span>
        <span className="text-lg font-bold">Findster</span>
        <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          Cidadão
        </span>
      </Link>

      <nav className="flex-1 space-y-1 px-3 pb-4">
        {NAV.map((item) => {
          const active =
            item.href === '/cidadao'
              ? pathname === '/cidadao'
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary-soft text-accent-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border/70 p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary-soft text-xs font-semibold text-accent-foreground">
              {user ? user.name.slice(0, 2).toUpperCase() : '?'}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user?.name ?? 'Visitante'}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="mt-3 w-full" onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" /> Terminar sessão
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border/70 bg-card lg:block">
        {content}
      </aside>

      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-border/70 bg-background px-4 py-3 lg:hidden">
        <Link href="/cidadao" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <MapPin className="h-4 w-4" />
          </span>
          <span className="font-bold">Findster</span>
        </Link>
        <Button variant="outline" size="icon" onClick={() => setOpen(true)} aria-label="Abrir menu">
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-card shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
