"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Search,
  ShieldAlert,
  Lock,
  ScanText,
  History,
  Pencil,
} from "lucide-react";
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
import { StatusBadge } from "@/components/documents/status-badge";
import { lostReports, foundReports, documentTypeLabel } from "@/lib/data";
import { formatDatePt } from "@/lib/format";
import type { DocumentStatus } from "@/lib/types";

type AnyReport = (typeof lostReports)[number] | (typeof foundReports)[number];

const ALL_STATUSES: DocumentStatus[] = [
  "pendente",
  "em_processamento",
  "em_verificacao",
  "publicado",
  "possivel_correspondencia",
  "em_recuperacao",
  "devolvido",
  "encerrado",
];

const HISTORY: Record<string, { text: string; at: string }[]> = {
  "P-1041": [
    { text: "Registo criado pelo cidadão", at: "2026-11-24T10:30:00" },
    {
      text: "Sistema detectou correspondência com A-2031",
      at: "2026-11-27T09:00:00",
    },
  ],
  "A-2031": [
    {
      text: "Achado registado e imagem protegida gerada",
      at: "2026-11-26T12:20:00",
    },
    {
      text: "OCR revisto e 3 campos confirmados pelo operador",
      at: "2026-11-27T08:40:00",
    },
  ],
  "A-2033": [
    {
      text: "Achado registado, aguarda revisão de OCR",
      at: "2026-11-28T08:10:00",
    },
  ],
};

export default function AdminDocumentosPage() {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"todos" | "perdidos" | "achados">("todos");
  const [status, setStatus] = useState<string>("todos");
  const [detail, setDetail] = useState<AnyReport | null>(null);
  const [editStatus, setEditStatus] = useState<DocumentStatus | "">("");
  const [saved, setSaved] = useState(false);

  const all: AnyReport[] = useMemo(() => [...lostReports, ...foundReports], []);

  const filtered = useMemo(() => {
    const terms = q.toLowerCase().trim();
    return all.filter((r) => {
      if (kind === "perdidos" && !("lostDate" in r)) return false;
      if (kind === "achados" && !("foundDate" in r)) return false;
      if (status !== "todos" && r.status !== (status as DocumentStatus))
        return false;
      if (!terms) return true;
      const hay =
        `${r.id} ${documentTypeLabel("type" in r ? r.type : "outro")} ${r.municipality} ${r.neighbourhood}`.toLowerCase();
      return hay.includes(terms);
    });
  }, [all, q, kind, status]);

  const openDetail = (r: AnyReport) => {
    setDetail(r);
    setEditStatus(r.status);
    setSaved(false);
  };

  const saveStatus = () => {
    if (detail && editStatus) {
      (detail as { status: DocumentStatus }).status = editStatus;
      setSaved(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">Gestão de documentos</h1>
        <p className="max-w-2xl text-muted-foreground">
          Consulte registos, reveja detalhes reservados conforme as suas
          permissões, actualize estados e consulte históricos.
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col gap-4 md:flex-row md:items-center space-y-0">
          <div className="relative flex-1">
            <Search
              size="16"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Pesquisar por ID, tipo ou zona..."
              className="pl-10"
            />
          </div>
          <Select value={kind} onValueChange={(v) => setKind(v as typeof kind)}>
            <SelectTrigger className="md:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Perdidos e achados</SelectItem>
              <SelectItem value="perdidos">Só perdidos</SelectItem>
              <SelectItem value="achados">Só achados</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="md:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os estados</SelectItem>
              {ALL_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {documentTypeLabel(s) === s ? s : s.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="hidden md:table-cell">
                  Zona aproximada
                </TableHead>
                <TableHead className="hidden lg:table-cell">Data</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acções</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-xs">{r.id}</TableCell>
                  <TableCell className="text-sm">
                    {documentTypeLabel("type" in r ? r.type : "outro")}
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                    {r.municipality}, {r.neighbourhood}
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                    {formatDatePt(
                      "lostDate" in r
                        ? r.lostDate
                        : (r as { foundDate: string }).foundDate,
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={r.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openDetail(r)}
                    >
                      Detalhes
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
                    Nenhum registo corresponde aos filtros.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog open={!!detail} onOpenChange={(v) => !v && setDetail(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          {detail && (
            <Fragment>
              <DialogHeader>
                <DialogTitle className="flex flex-col">
                  <span className="font-mono text-sm text-muted-foreground">
                    {detail.id}
                  </span>
                  {documentTypeLabel("type" in detail ? detail.type : "outro")}
                </DialogTitle>
                <DialogDescription>
                  {detail.municipality}, {detail.neighbourhood}
                  {detail.landmark ? ` — ${detail.landmark}` : ""} · dados
                  reservados
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  <Lock size="16" className="mt-1 shrink-0" />
                  Os campos identificativos abaixo estão disponíveis apenas a
                  operadores com permissões. O acesso é registado na auditoria.
                </div>

                {"ocrFields" in detail && (
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <ScanText size="16" className="text-primary" /> Campos OCR
                    </p>
                    {detail.ocrFields.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Sem campos extraídos.
                      </p>
                    ) : (
                      <ul className="divide-y divide-border/70 rounded-lg border border-border">
                        {detail.ocrFields.map((f) => (
                          <li
                            key={f.key}
                            className="flex items-center justify-between gap-4 p-4 text-sm"
                          >
                            <span className="text-muted-foreground">
                              {f.label}
                            </span>
                            <span className="flex items-center gap-2">
                              <span className="font-medium">{f.value}</span>
                              <Badge
                                variant={f.verified ? "default" : "secondary"}
                              >
                                {f.verified
                                  ? "Confirmado"
                                  : `${Math.round(f.confidence * 100)}%`}
                              </Badge>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <Pencil size="16" className="text-primary" /> Actualizar
                      estado
                    </p>
                    <Select
                      value={editStatus}
                      onValueChange={(v) => {
                        setEditStatus(v as DocumentStatus);
                        setSaved(false);
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>

                      <SelectContent>
                        {ALL_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s.replace(/_/g, " ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {saved && (
                      <p className="text-xs text-emerald-600">
                        Estado actualizado (demonstração).
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <ShieldAlert size="16" className="text-primary" /> Titular
                      / reclamante
                    </p>
                    <Input
                      value={
                        "userName" in detail
                          ? detail.userName
                          : detail.reporterName
                      }
                      disabled
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    <History size="16" className="text-primary" /> Histórico
                  </p>
                  <ul className="space-y-2 text-sm">
                    {(
                      HISTORY[detail.id] ?? [
                        { text: "Registo criado", at: detail.createdAt },
                      ]
                    ).map((h, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                        <div>
                          <p>{h.text}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDatePt(h.at)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetail(null)}>
                  Fechar
                </Button>
                <Button onClick={saveStatus}>Guardar estado</Button>
              </DialogFooter>
            </Fragment>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
