"use client";

import { todayLuanda } from "@/lib/validation";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { LoadError, Loading, Pager } from "@/components/documents/list-state";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { ACTIONS } from "@/lib/activity-labels";
import { errorMessage } from "@/lib/api/client";
import { activityLogs } from "@/lib/api/manage";
import { formatDateTimePt } from "@/lib/format";

export default function AdminAuditoriaPage() {
  const [action, setAction] = useState("todas");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const filters = {
    action: action === "todas" ? undefined : action,
    from: from || undefined,
    to: to || undefined,
    page,
  };
  const list = useQuery({
    queryKey: ["admin", "activity", filters],
    queryFn: () => activityLogs(filters),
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
          Histórico de actividades
        </h1>
        <p className="text-muted-foreground">Quem fez o quê, e quando.</p>
      </div>
      <Card>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="action">Acção</Label>
            <Select value={action} onValueChange={change(setAction)}>
              <SelectTrigger id="action">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas</SelectItem>
                {Object.entries(ACTIONS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="from">De</Label>
            <Input
              id="from"
              max={todayLuanda()}
              type="date"
              value={from}
              onChange={(e) => change(setFrom)(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="to">Até</Label>
            <Input
              id="to"
              min={from || undefined}
              max={todayLuanda()}
              type="date"
              value={to}
              onChange={(e) => change(setTo)(e.target.value)}
            />
          </div>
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
                    <TableHead>Data</TableHead>
                    <TableHead>Utilizador</TableHead>
                    <TableHead>Acção</TableHead>
                    <TableHead>Registo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.data.items.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="whitespace-nowrap">
                        {formatDateTimePt(log.created_at)}
                      </TableCell>
                      <TableCell>{log.user?.name ?? "Sistema"}</TableCell>
                      <TableCell>{ACTIONS[log.action] ?? log.action}</TableCell>
                      <TableCell>{log.subject?.code ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {list.data.items.length === 0 && (
                <p className="py-6 text-center text-muted-foreground">
                  Sem actividades neste filtro.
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
