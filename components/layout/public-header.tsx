"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FileSearch,
  Menu,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const NAV = [
  { href: "/", label: "Início" },
  { href: "/achados", label: "Achados" },
  { href: "/perdidos", label: "Perdidos" },
  { href: "/sobre", label: "Sobre nós" },
];

export function PublicHeader() {
  const { user, logout, isAdmin } = useAuth();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/pesquisa?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4">
        <Link href="/">
          <span className="text-lg font-bold tracking-tight">Findster</span>
        </Link>
        <div className="w-full flex items-center justify-end md:justify-between">
          <nav className="hidden items-center md:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <form
              onSubmit={submitSearch}
              className="ml-auto hidden w-56 lg:block"
            >
              <div className="relative">
                <Search size="16" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Pesquisar documentos..."
                  className="pl-10"
                />
              </div>
            </form>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full outline-none ring-primary focus-visible:ring-2">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-primary-soft text-sm font-semibold text-accent-foreground">
                        {user.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/cidadao">
                      <LayoutDashboard size="16" /> Área do
                      cidadão
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <ShieldCheck size="16" /> Área
                        administrativa
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut size="16" /> Terminar sessão
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button
                  variant="ghost"
                  asChild
                  className="hidden sm:inline-flex"
                >
                  <Link href="/entrar">Entrar</Link>
                </Button>
                <Button asChild className="hidden sm:inline-flex">
                  <Link href="/comunicar-perda">Comunicar perda</Link>
                </Button>
              </>
            )}

            <Button
              variant="outline"
              size="icon"
              className="md:hidden hover:bg-background"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Abrir menu"
            >
              {
                mobileOpen ?
                <X size="20" /> :
                <Menu size="20" />
              }
            </Button>
          </div>
        </div>
      </div>
      {mobileOpen && (
        <div className="border-t border-border/70 bg-background p-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
            {!user && (
              <div className="flex flex-col gap-2">
                <Link
                  href="/entrar"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  Entrar
                </Link>
                <Button asChild>
                  <Link
                    href="/comunicar-perda"
                    onClick={() => setMobileOpen(false)}
                  >
                    <FileSearch size="16" /> Comunicar perda
                  </Link>
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
