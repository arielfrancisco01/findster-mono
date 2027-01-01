"use client";

import { FieldError } from "@/components/forms/field-error";
import { phoneError, textError } from "@/lib/validation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Clock, MapPin, Phone, Plus } from "lucide-react";
import { ActionDialog } from "@/components/admin/action-dialog";
import { LoadError, Loading } from "@/components/documents/list-state";
import { Badge } from "@/components/ui/badge";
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
import { Switch } from "@/components/ui/switch";
import { errorMessage } from "@/lib/api/client";
import {
  adminPoints,
  createPoint,
  deletePoint,
  updatePoint,
} from "@/lib/api/manage";
import { useMunicipalities } from "@/lib/api/public";
import type { CollectionPoint } from "@/lib/api/types";

const EMPTY = {
  name: "",
  address: "",
  municipality: "",
  opening_hours: "",
  phone: "",
};

function PointForm({
  point,
  onSaved,
}: {
  point?: CollectionPoint;
  onSaved: () => Promise<unknown>;
}) {
  const municipalities = useMunicipalities();
  const [form, setForm] = useState(EMPTY);
  const set = (key: keyof typeof EMPTY, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));
  // A API devolve o nome do município; para gravar é preciso o id.
  const load = () =>
    setForm(
      point
        ? {
            name: point.name,
            address: point.address,
            municipality: String(
              municipalities.data?.find((m) => m.name === point.municipality)
                ?.id ?? "",
            ),
            opening_hours: point.opening_hours ?? "",
            phone: point.phone ?? "",
          }
        : EMPTY,
    );
  const input = () => ({
    name: form.name.trim(),
    address: form.address.trim(),
    municipality_id: form.municipality ? Number(form.municipality) : null,
    opening_hours: form.opening_hours.trim() || null,
    phone: form.phone.trim() || null,
  });
  const problem =
    textError(form.name, { min: 3 }) ||
    textError(form.address, { min: 3 }) ||
    textError(form.opening_hours, { optional: true }) ||
    phoneError(form.phone, { landline: true });
  const fields = [
    ["name", "Nome"],
    ["address", "Endereço"],
    ["opening_hours", "Horário"],
    ["phone", "Telefone"],
  ] as const;

  return (
    <ActionDialog
      onOpen={load}
      label={point ? "Editar" : "Novo ponto"}
      variant={point ? "outline" : "default"}
      title={point ? "Editar ponto de recolha" : "Novo ponto de recolha"}
      description="Local onde o titular levanta o documento."
      ready={!problem}
      onConfirm={async () => {
        await (point ? updatePoint(point.id, input()) : createPoint(input()));
        await onSaved();
      }}
    >
      <div className="space-y-4">
        <FieldError message={form.name || form.address ? problem : ""} />
        {fields.map(([key, label]) => (
          <div key={key} className="space-y-2">
            <Label htmlFor={`point-${key}`}>{label}</Label>
            <Input
              id={`point-${key}`}
              value={form[key]}
              onChange={(e) => set(key, e.target.value)}
            />
          </div>
        ))}
        <div className="space-y-2">
          <Label htmlFor="point-municipality">Município</Label>
          <Select
            value={form.municipality}
            onValueChange={(v) => set("municipality", v)}
          >
            <SelectTrigger id="point-municipality">
              <SelectValue placeholder="Escolha" />
            </SelectTrigger>
            <SelectContent>
              {municipalities.data?.map((m) => (
                <SelectItem key={m.id} value={String(m.id)}>
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </ActionDialog>
  );
}

export default function AdminInstituicoesPage() {
  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: ["admin", "points"],
    queryFn: adminPoints,
    staleTime: 0,
  });
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "points"] }),
      queryClient.invalidateQueries({
        queryKey: ["meta", "collection-points"],
      }),
    ]);
  const toggle = useMutation({
    mutationFn: (p: CollectionPoint) =>
      updatePoint(p.id, { is_active: !p.is_active }),
    onSuccess: refresh,
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold md:text-3xl">
            Instituições e pontos de recolha
          </h1>
          <p className="text-muted-foreground">
            Só os pontos activos podem ser escolhidos ao aprovar um pedido.
          </p>
        </div>
        <PointForm onSaved={refresh} />
      </div>
      {toggle.isError && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage(toggle.error)}
        </p>
      )}
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <LoadError
          message={errorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      ) : list.data.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border bg-card px-8 py-16 text-center">
          <Building2 size="40" className="text-muted-foreground" />
          <p className="font-medium">Ainda não há pontos de recolha.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.data.map((p) => (
            <Card key={p.id}>
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold">{p.name}</h2>
                  <Badge variant={p.is_active ? "default" : "secondary"}>
                    {p.is_active ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <MapPin size="16" />{" "}
                    {[p.address, p.municipality].filter(Boolean).join(", ")}
                  </p>
                  {p.opening_hours && (
                    <p className="flex items-center gap-2">
                      <Clock size="16" /> {p.opening_hours}
                    </p>
                  )}
                  {p.phone && (
                    <p className="flex items-center gap-2">
                      <Phone size="16" /> {p.phone}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <PointForm point={p} onSaved={refresh} />
                  <ActionDialog
                    label="Eliminar"
                    variant="destructive"
                    title={`Eliminar ${p.name}?`}
                    description="Um ponto já usado em pedidos não pode ser eliminado, apenas desactivado."
                    onConfirm={async () => {
                      await deletePoint(p.id);
                      await refresh();
                    }}
                  />
                  <label className="ml-auto flex items-center gap-2 text-sm">
                    Activo
                    <Switch
                      aria-label={`Activo: ${p.name}`}
                      checked={p.is_active}
                      disabled={toggle.isPending}
                      onCheckedChange={() => toggle.mutate(p)}
                    />
                  </label>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
