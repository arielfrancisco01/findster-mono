"use client";

import { useState } from "react";
import { Settings2, Save, CheckCircle2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AdminConfiguracoesPage() {
  const [saved, setSaved] = useState(false);
  const [cfg, setCfg] = useState({
    ambito: "Luanda",
    retentionDays: "90",
    ocrProvider: "google-vision",
    institutionalParticipation: false,
    autoPublish: true,
    emailNotifications: false,
    maxUploadMb: "8",
  });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">Configurações</h1>
        <p className="text-muted-foreground">
          Parâmetros gerais da plataforma (protótipo — as alterações são
          simuladas).
        </p>
      </div>
      <form onSubmit={save} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Settings2 size="16" className="text-primary" /> Geral
            </CardTitle>
            <CardDescription>
              Âmbito geográfico e limites operacionais.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 space-y-0">
            <div className="space-y-2">
              <Label>Âmbito geográfico</Label>
              <Select
                value={cfg.ambito}
                onValueChange={(v) => setCfg({ ...cfg, ambito: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Luanda">Província de Luanda</SelectItem>
                  <SelectItem value="Angola">Todo o país (futuro)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxUpload">Limite de carregamento (MB)</Label>
              <Input
                id="maxUpload"
                type="number"
                min={1}
                max={20}
                value={cfg.maxUploadMb}
                onChange={(e) =>
                  setCfg({ ...cfg, maxUploadMb: e.target.value })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Processamento OCR</CardTitle>
            <CardDescription>
              O processamento é realizado no backend; as credenciais nunca ficam
              no frontend.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>Provedor</Label>
              <Select
                value={cfg.ocrProvider}
                onValueChange={(v) => setCfg({ ...cfg, ocrProvider: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="google-vision">
                    Google Cloud Vision (DOCUMENT_TEXT_DETECTION)
                  </SelectItem>
                  <SelectItem value="manual">
                    Apenas introdução manual
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">
                  Publicação automática após registo de achado
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Cria a versão pública protegida imediatamente, sem esperar
                  pela validação dos campos identificativos.
                </p>
              </div>
              <Switch
                checked={cfg.autoPublish}
                onCheckedChange={(v) => setCfg({ ...cfg, autoPublish: v })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Privacidade e retenção</CardTitle>
            <CardDescription>
              Políticas de conservação e eliminação de dados.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="ret">
                Retenção após encerramento do registo (dias)
              </Label>
              <Input
                id="ret"
                type="number"
                min={30}
                value={cfg.retentionDays}
                onChange={(e) =>
                  setCfg({ ...cfg, retentionDays: e.target.value })
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">
                  Participação institucional (Polícia Nacional)
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Activar apenas após formalização. Enquanto desactivada, os
                  pontos institucionais aparecem como demonstração.
                </p>
              </div>
              <Switch
                checked={cfg.institutionalParticipation}
                onCheckedChange={(v) =>
                  setCfg({ ...cfg, institutionalParticipation: v })
                }
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Notificações por email</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Canal futuro; a plataforma funciona internamente sem depender
                  dele.
                </p>
              </div>
              <Switch
                checked={cfg.emailNotifications}
                onCheckedChange={(v) =>
                  setCfg({ ...cfg, emailNotifications: v })
                }
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit">
            <Save size="16" /> Guardar configurações
          </Button>
          {saved && (
            <span className="flex items-center gap-2 text-sm text-emerald-600">
              <CheckCircle2 size="16" /> Configurações guardadas (demonstração)
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
