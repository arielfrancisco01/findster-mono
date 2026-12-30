"use client";

import { useState } from "react";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ActionDialog } from "@/components/admin/action-dialog";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { errorMessage } from "@/lib/api/client";
import { adminUsers, permissionList, updateUser } from "@/lib/api/manage";
import type { AdminUser, Permission, Role } from "@/lib/api/types";
import { useAuth } from "@/lib/auth-context";

const ROLES: Record<Role, string> = {
  cidadao: "Cidadão",
  operador: "Operador",
  administrador: "Administrador",
};

function EditUser({ account }: { account: AdminUser }) {
  const queryClient = useQueryClient();
  const permissions = useQuery({
    queryKey: ["admin", "permissions"],
    queryFn: permissionList,
    staleTime: Infinity,
  });
  const [role, setRole] = useState<Role>(account.role);
  const [granted, setGranted] = useState<Permission[]>(account.permissions);
  const [active, setActive] = useState(account.is_active);

  return (
    <ActionDialog
      label="Gerir"
      variant="outline"
      title={account.name}
      description={account.email}
      onOpen={() => {
        setRole(account.role);
        setGranted(account.permissions);
        setActive(account.is_active);
      }}
      onConfirm={async () => {
        await updateUser(account.id, {
          role,
          permissions: role === "operador" ? granted : [],
          is_active: active,
        });
        await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      }}
    >
      <div className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="role">Perfil</Label>
          <Select value={role} onValueChange={(v) => setRole(v as Role)}>
            <SelectTrigger id="role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ROLES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {role === "operador" && (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Permissões</legend>
            {permissions.data?.map((p) => (
              <label key={p.value} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={granted.includes(p.value)}
                  onCheckedChange={(v) =>
                    setGranted((list) =>
                      v === true
                        ? [...list, p.value]
                        : list.filter((x) => x !== p.value),
                    )
                  }
                />
                {p.label}
              </label>
            ))}
          </fieldset>
        )}
        <label className="flex items-center justify-between gap-4 text-sm">
          Conta activa
          <Switch
            aria-label="Conta activa"
            checked={active}
            onCheckedChange={setActive}
          />
        </label>
      </div>
    </ActionDialog>
  );
}

export default function AdminUtilizadoresPage() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [role, setRole] = useState("todos");
  const [state, setState] = useState("todos");
  const [page, setPage] = useState(1);
  const filters = {
    q: q.trim() || undefined,
    role: role === "todos" ? undefined : (role as Role),
    is_active: state === "todos" ? undefined : (state as "0" | "1"),
    page,
  };
  const list = useQuery({
    queryKey: ["admin", "users", filters],
    queryFn: () => adminUsers(filters),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
  const change = (set: (v: string) => void) => (v: string) => {
    set(v);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Gestão de utilizadores
        </h1>
        <p className="text-muted-foreground">
          Perfis, permissões e contas suspensas.
        </p>
      </div>
      <Card>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <Input
            aria-label="Pesquisar utilizadores"
            value={q}
            onChange={(e) => change(setQ)(e.target.value)}
            placeholder="Nome ou email..."
          />
          <Select value={role} onValueChange={change(setRole)}>
            <SelectTrigger aria-label="Perfil">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os perfis</SelectItem>
              {Object.entries(ROLES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={state} onValueChange={change(setState)}>
            <SelectTrigger aria-label="Situação">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Activas e suspensas</SelectItem>
              <SelectItem value="1">Só activas</SelectItem>
              <SelectItem value="0">Só suspensas</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <LoadError
          message={errorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      ) : (
        <>
          <Card>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Perfil</TableHead>
                    <TableHead>Situação</TableHead>
                    <TableHead>Registos</TableHead>
                    <TableHead>Pedidos</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.data.items.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <p className="font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {u.email}
                        </p>
                      </TableCell>
                      <TableCell>{ROLES[u.role]}</TableCell>
                      <TableCell>
                        <Badge
                          variant={u.is_active ? "secondary" : "destructive"}
                        >
                          {u.is_active ? "Activa" : "Suspensa"}
                        </Badge>
                      </TableCell>
                      <TableCell>{u.documents_count ?? "—"}</TableCell>
                      <TableCell>{u.recovery_requests_count ?? "—"}</TableCell>
                      <TableCell>
                        {u.email === user?.email ? (
                          <span className="text-xs text-muted-foreground">
                            A sua conta
                          </span>
                        ) : (
                          <EditUser account={u} />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {list.data.items.length === 0 && (
                <p className="py-6 text-center text-muted-foreground">
                  Nenhum utilizador encontrado.
                </p>
              )}
            </CardContent>
          </Card>
          <Pager
            page={page}
            last={list.data.meta.last_page}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
