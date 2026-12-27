"use client";

import { useState } from "react";
import { Plus, MapPin, Clock, Phone, Building2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { pickupPoints, MUNICIPALITIES } from "@/lib/data";
import type { PickupPoint, Municipality } from "@/lib/types";

export default function AdminInstituicoesPage() {
  const [points, setPoints] = useState<PickupPoint[]>(
    pickupPoints.map((p) => ({ ...p })),
  );
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    institutionType: "Ponto de recolha municipal",
    municipality: "" as Municipality | "",
    neighbourhood: "",
    address: "",
    contact: "",
    hours: "",
  });

  const add = () => {
    if (!form.name.trim() || !form.municipality) return;
    setPoints((ps) => [
      ...ps,
      {
        id: "PP-" + (ps.length + 4),
        name: form.name,
        institutionType: form.institutionType,
        municipality: form.municipality as Municipality,
        neighbourhood: form.neighbourhood,
        address: form.address,
        contact: form.contact,
        hours: form.hours || "Seg–Sex, 08h–17h",
        active: true,
      },
    ]);
    setForm({
      name: "",
      institutionType: "Ponto de recolha municipal",
      municipality: "",
      neighbourhood: "",
      address: "",
      contact: "",
      hours: "",
    });
    setOpen(false);
  };

  const toggle = (id: string) =>
    setPoints((ps) =>
      ps.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold md:text-3xl">
            Instituições e pontos de recolha
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            A devolução dos documentos ocorre nestes pontos. A participação da
            Polícia Nacional é configurável e não é apresentada como parceria
            formal já estabelecida.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus size="16" /> Novo ponto de recolha
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Adicionar ponto de recolha</DialogTitle>
              <DialogDescription>
                Preencha os dados da instituição ou do ponto de recolha.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="p-name">Nome</Label>
                <Input
                  id="p-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="p-type">Tipo de instituição</Label>
                <Input
                  id="p-type"
                  value={form.institutionType}
                  onChange={(e) =>
                    setForm({ ...form, institutionType: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-mun">Município</Label>
                <select
                  id="p-mun"
                  value={form.municipality}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      municipality: e.target.value as Municipality,
                    })
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">Seleccione...</option>
                  {MUNICIPALITIES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-bairro">Bairro</Label>
                <Input
                  id="p-bairro"
                  value={form.neighbourhood}
                  onChange={(e) =>
                    setForm({ ...form, neighbourhood: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="p-end">Endereço</Label>
                <Input
                  id="p-end"
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-tel">Contacto</Label>
                <Input
                  id="p-tel"
                  value={form.contact}
                  onChange={(e) =>
                    setForm({ ...form, contact: e.target.value })
                  }
                  placeholder="+244 ..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-horas">Horário</Label>
                <Input
                  id="p-horas"
                  value={form.hours}
                  onChange={(e) => setForm({ ...form, hours: e.target.value })}
                  placeholder="Seg–Sex, 08h–17h"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={add}>Adicionar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {points.map((p) => (
          <Card key={p.id}>
            <CardContent>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="font-semibold leading-snug">{p.name}</h3>
                  <p className="1 flex items-center gap-2 text-xs text-muted-foreground">
                    <Building2 size="16" /> {p.institutionType}
                  </p>
                </div>
                <Badge variant={p.active ? "default" : "secondary"}>
                  {p.active ? "A funcionar" : "Inactivo"}
                </Badge>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="flex items-start gap-2">
                  <MapPin size="16" className="mt-1 shrink-0 text-primary" />{" "}
                  {p.address}, {p.neighbourhood}, {p.municipality}
                </p>
                <p className="flex items-center gap-2">
                  <Phone size="16" className="mt-1 shrink-0 text-primary" />{" "}
                  {p.contact}
                </p>
                <p className="flex items-center gap-2">
                  <Clock size="16" className="mt-1 shrink-0 text-primary" />{" "}
                  {p.hours}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => toggle(p.id)}>
                {p.active ? "Marcar como inactivo" : "Activar"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
