"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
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
  X,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useUnreadCount } from "@/lib/api/notifications";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";

const NAV = [
  { group: "", href: "/cidadao", label: "Dashboard", icon: LayoutDashboard },
  { group: "Documentos",
    href: "/cidadao/procurar",
    label: "Procurar o meu documento",
    icon: Search,
  },
  { group: "Documentos",
    href: "/cidadao/comunicar-perda",
    label: "Comunicar perda",
    icon: FilePlus2,
  },
  { group: "Documentos", href: "/cidadao/registar-achado", label: "Registar achado", icon: Camera },
  { group: "Documentos",
    href: "/cidadao/meus-documentos",
    label: "Os meus documentos",
    icon: FolderOpen,
  },
  { group: "Recuperação",
    href: "/cidadao/correspondencias",
    label: "Possíveis correspondências",
    icon: GitCompareArrows,
  },
  { group: "Recuperação",
    href: "/cidadao/pedidos",
    label: "Pedidos de recuperação",
    icon: ClipboardList,
  },
  { group: "Recuperação", href: "/cidadao/notificacoes", label: "Notificações", icon: Bell },
  { group: "Conta", href: "/cidadao/perfil", label: "Perfil", icon: User },
  { group: "Conta",
    href: "/cidadao/seguranca",
    label: "Segurança da conta",
    icon: ShieldCheck,
  },
];

export function CitizenSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const unread = useUnreadCount().data ?? 0;
  const [open, setOpen] = useState(false);

  const content = (
    <div className="flex h-full flex-col p-4 pt-0 space-y-4">
      <Link
        href="/"
        className="h-16 flex items-center gap-2 border-b border-border/70"
      >
        <Logo />
        <Badge variant="secondary">Cidadão</Badge>
      </Link>
      <nav className="flex-1 space-y-2 overflow-y-auto">
        {NAV.map((item, i, list) => {
          const active =
            item.href === "/cidadao"
              ? pathname === "/cidadao"
              : pathname.startsWith(item.href);
          return (
            <Fragment key={item.href}>
            {item.group && item.group !== list[i - 1]?.group && (
              <p className="px-4 pt-2 text-xs font-bold text-muted-foreground">{item.group}</p>
            )}
            <Link
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-4 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary-soft text-accent-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <item.icon size="16" className="shrink-0" />
              {item.label}
              {item.href === "/cidadao/notificacoes" && unread > 0 && (
                <Badge className="ml-auto" aria-label={`${unread} por ler`}>
                  {unread}
                </Badge>
              )}
            </Link>
            </Fragment>
          );
        })}
      </nav>
      <Separator />
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary-soft text-xs font-semibold text-accent-foreground">
              {user ? user.name.slice(0, 2).toUpperCase() : "?"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {user?.name ?? "Visitante"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="w-full" onClick={logout}>
          <LogOut size="16" /> Terminar sessão
        </Button>
      </div>
    </div>
  );

  return (
    <Fragment>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border/70 bg-card lg:block">
        {content}
      </aside>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-border/70 bg-background px-4 h-16 lg:hidden">
        <Link
          href="/"
          className="h-16 flex items-center gap-2 border-b border-border/70"
        >
          <Logo />
          <Badge variant="secondary">Cidadão</Badge>
        </Link>
        <Button
          variant="outline"
          className="hover:bg-background"
          size="icon"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu"
        >
          {open ? <X size="20" /> : <Menu size="20" />}
        </Button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-card shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </Fragment>
  );
}
