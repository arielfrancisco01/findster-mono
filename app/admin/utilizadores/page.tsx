"use client";

import { Fragment, useMemo, useState } from "react";
import { Search, UserCheck, UserX, ShieldAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { adminUsers } from "@/lib/data";
import { formatDatePt } from "@/lib/format";
import type { AdminUser, UserRole } from "@/lib/types";

const ROLE_LABEL: Record<UserRole, string> = {
  cidadao: "Cidadão",
  operador: "Operador",
  administrador: "Administrador",
};

export default function AdminUtilizadoresPage() {
  const [users, setUsers] = useState<AdminUser[]>(
    adminUsers.map((u) => ({ ...u })),
  );
  const [q, setQ] = useState("");
  const [role, setRole] = useState("todos");
  const [detail, setDetail] = useState<AdminUser | null>(null);

  const filtered = useMemo(() => {
    const terms = q.toLowerCase().trim();
    return users.filter((u) => {
      if (role !== "todos" && u.role !== role) return false;
      if (!terms) return true;
      return `${u.name} ${u.email}`.toLowerCase().includes(terms);
    });
  }, [users, q, role]);

  const toggleActive = (id: string) =>
    setUsers((us) =>
      us.map((u) => (u.id === id ? { ...u, active: !u.active } : u)),
    );

  const changeRole = (id: string, r: UserRole) =>
    setUsers((us) => us.map((u) => (u.id === id ? { ...u, role: r } : u)));

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Gestão de utilizadores
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Consulte perfis, active ou suspenda contas e gerir permissões. Todas
          as alterações são registadas na auditoria.
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col gap-4 space-y-0 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              size="16"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Pesquisar por nome ou email..."
              className="pl-10"
            />
          </div>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger className="md:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os perfis</SelectItem>
              <SelectItem value="cidadao">Cidadãos</SelectItem>
              <SelectItem value="operador">Operadores</SelectItem>
              <SelectItem value="administrador">Administradores</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="hidden md:table-cell">Email</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead className="hidden lg:table-cell">Desde</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acções</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="text-sm font-medium">
                    {u.name}
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                    {u.email}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={u.role === "cidadao" ? "secondary" : "default"}
                    >
                      {ROLE_LABEL[u.role]}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                    {formatDatePt(u.createdAt)}
                  </TableCell>
                  <TableCell>
                    {u.active ? (
                      <span className="inline-flex rounded-sm border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs text-emerald-700">
                        Activa
                      </span>
                    ) : (
                      <span className="inline-flex rounded-sm border border-red-200 bg-red-50 px-2 py-1 text-xs text-red-700">
                        Suspensa
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDetail(u)}
                    >
                      Gerir
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center text-sm text-muted-foreground"
                  >
                    Nenhum utilizador corresponde aos filtros.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={!!detail} onOpenChange={(v) => !v && setDetail(null)}>
        <DialogContent className="sm:max-w-md">
          {detail && (
            <Fragment>
              <DialogHeader>
                <DialogTitle>{detail.name}</DialogTitle>
                <DialogDescription>{detail.email}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      Registos associados
                    </p>
                    <p className="font-medium">{detail.reports}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      Membro desde
                    </p>
                    <p className="font-medium">
                      {formatDatePt(detail.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Perfil / permissões</p>
                  <Select
                    value={detail.role}
                    onValueChange={(v) => {
                      changeRole(detail.id, v as UserRole);
                      setDetail({ ...detail, role: v as UserRole });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cidadao">Cidadão</SelectItem>
                      <SelectItem value="operador">Operador</SelectItem>
                      <SelectItem value="administrador">
                        Administrador
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="flex items-start gap-2 text-xs text-muted-foreground">
                    <ShieldAlert size="16" className="shrink-0" />
                    Operadores e administradores acedem a dados reservados; cada
                    acesso é registado.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetail(null)}>
                  Fechar
                </Button>
                <Button
                  variant={detail.active ? "destructive" : "default"}
                  onClick={() => {
                    toggleActive(detail.id);
                    setDetail({ ...detail, active: !detail.active });
                  }}
                >
                  {detail.active ? (
                    <>
                      <UserX size="16" /> Suspender conta
                    </>
                  ) : (
                    <>
                      <UserCheck size="16" /> Activar conta
                    </>
                  )}
                </Button>
              </DialogFooter>
            </Fragment>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
