"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import {
  LayoutDashboard,
  FolderOpen,
  ClipboardList,
  Users,
  Building2,
  PackageCheck,
  History,
  Settings,
  MapPin,
  LogOut,
  Menu,
  X,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { canOpen } from "@/lib/admin-access";
import { useUnreadCount } from "@/lib/api/notifications";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "../ui/separator";
import { Badge } from "../ui/badge";

const NAV = [
  { group: "", href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { group: "", href: "/admin/notificacoes", label: "Notificações", icon: Bell },
  { group: "Operação",
    href: "/admin/documentos",
    label: "Gestão de documentos",
    icon: FolderOpen,
  },
  { group: "Operação",
    href: "/admin/pedidos",
    label: "Pedidos de recuperação",
    icon: ClipboardList,
  },
  { group: "Operação", href: "/admin/entregas", label: "Gestão de entregas", icon: PackageCheck },
  { group: "Gestão", href: "/admin/utilizadores", label: "Gestão de utilizadores", icon: Users },
  { group: "Gestão",
    href: "/admin/instituicoes",
    label: "Instituições e pontos de recolha",
    icon: Building2,
  },
  { group: "Gestão",
    href: "/admin/auditoria",
    label: "Histórico de actividades",
    icon: History,
  },
  { group: "Gestão", href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout, hasRole, can } = useAuth();
  const unread = useUnreadCount().data ?? 0;
  const [open, setOpen] = useState(false);

  const content = (
    <div className="flex h-full flex-col p-4 pt-0 space-y-4">
      <Link
        href="/"
        className="h-16 flex items-center gap-2 border-b border-border/70"
      >
        <Logo />
        <Badge variant="secondary">Administrador</Badge>
      </Link>
      <nav className="flex-1 space-y-2 overflow-y-auto">
        {NAV.filter((item) =>
          canOpen(item.href, hasRole("administrador"), can),
        ).map((item, i, list) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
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
              {item.href === "/admin/notificacoes" && unread > 0 && (
                <span
                  aria-label={`${unread} por ler`}
                  className="ml-auto rounded-full bg-primary px-2 text-xs text-primary-foreground"
                >
                  {unread}
                </span>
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
              {user ? user.name.slice(0, 2).toUpperCase() : "OP"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {user?.name ?? "Operador"}
            </p>
            <p className="truncate text-xs capitalize text-muted-foreground">
              {user?.role ?? "operador"}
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
          <Badge variant="secondary">Administrador</Badge>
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
