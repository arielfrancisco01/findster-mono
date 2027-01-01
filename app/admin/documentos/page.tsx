"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { StatusBadge } from "@/components/documents/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { adminDocuments } from "@/lib/api/admin";
import { errorMessage } from "@/lib/api/client";
import type { DocumentKind, DocumentStatus } from "@/lib/api/types";
import { STATUS_META } from "@/lib/data";
import { formatDatePt } from "@/lib/format";

const STATUSES: DocumentStatus[] = [
  "em_verificacao",
  "publicado",
  "com_correspondencia",
  "em_recuperacao",
  "devolvido",
  "rejeitado",
  "pendente",
  "encerrado",
];

export default function AdminDocumentosPage() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("todos");
  const [status, setStatus] = useState("todos");
  const [page, setPage] = useState(1);
  const filters = {
    q: q.trim() || undefined,
    kind: kind === "todos" ? undefined : (kind as DocumentKind),
    status: status === "todos" ? undefined : (status as DocumentStatus),
    page,
  };
  const list = useQuery({
    queryKey: ["admin", "documents", filters],
    queryFn: () => adminDocuments(filters),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
  const change = (set: (v: string) => void) => (v: string) => {
    set(v);
    setPage(1);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">Gestão de documentos</h1>
        <p className="text-muted-foreground">
          Os achados em verificação aparecem primeiro.
        </p>
      </div>
      <Card>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="relative">
            <Search
              size="16"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label="Código"
              className="pl-9"
              value={q}
              onChange={(e) => change(setQ)(e.target.value)}
              placeholder="Pesquisar por código..."
            />
          </div>
          <Select value={kind} onValueChange={change(setKind)}>
            <SelectTrigger aria-label="Tipo de registo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Perdidos e achados</SelectItem>
              <SelectItem value="lost">Só perdidos</SelectItem>
              <SelectItem value="found">Só achados</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={change(setStatus)}>
            <SelectTrigger aria-label="Estado">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os estados</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_META[s].label}
                </SelectItem>
              ))}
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
      ) : list.data.items.length === 0 ? (
        <p className="text-center text-muted-foreground">
          Nenhum registo encontrado.
        </p>
      ) : (
        <>
          <Card>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Registado por</TableHead>
                    <TableHead>Município</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.data.items.map((d) => (
                    <TableRow key={d.code}>
                      <TableCell>
                        <Link
                          href={`/admin/documentos/${d.code}`}
                          className="font-medium text-primary underline"
                        >
                          {d.code}
                        </Link>
                      </TableCell>
                      <TableCell>{d.type ?? "Por identificar"}</TableCell>
                      <TableCell>{d.owner_name}</TableCell>
                      <TableCell>{d.municipality ?? "—"}</TableCell>
                      <TableCell>
                        {formatDatePt(d.submitted_at ?? d.created_at)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={d.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
