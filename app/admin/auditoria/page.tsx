"use client";

import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { auditLog } from "@/lib/data";
import { formatDateTimePt } from "@/lib/format";

export default function AdminAuditoriaPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Histórico de actividades
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Registo de auditoria das operações administrativas: operador
          responsável, data e hora, acção, registo afectado e alteração
          efectuada.
        </p>
      </div>
      <Card>
        <CardContent>
          <div className="relative">
            <Search
              size="16"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              placeholder="Pesquisar no histórico (demonstração)"
              className="pl-10"
              disabled
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Operador</TableHead>
                <TableHead>Acção</TableHead>
                <TableHead>Registo</TableHead>
                <TableHead className="hidden md:table-cell">
                  Alteração
                </TableHead>
                <TableHead className="hidden lg:table-cell">
                  Data e hora
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLog.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="text-sm font-medium">
                    {l.operator}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{l.action}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {l.target}
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                    {l.detail}
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                    {formatDateTimePt(l.at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <p className="text-xs text-muted-foreground">
        O acesso a dados sensíveis depende das permissões atribuídas e cada
        consulta é registada aqui na implementação real.
      </p>
    </div>
  );
}
