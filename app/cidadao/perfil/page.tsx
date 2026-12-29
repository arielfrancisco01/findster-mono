"use client";

import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-context";
import { errorMessage } from "@/lib/api/client";
import { saveProfile } from "@/lib/api/notifications";
import { Switch } from "@/components/ui/switch";
import { formatDatePt } from "@/lib/format";

export default function PerfilPage() {
  const { user, account, setAccount } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email] = useState(user?.email ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notify, setNotify] = useState(account?.notify_by_email ?? true);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/[\s-]+/g, "");
    setError("");
    setSaved(false);
    if (name.trim().length < 3) return setError("Indique o seu nome completo.");
    if (digits && !/^(\+244|00244)?9\d{8}$/.test(digits))
      return setError("Telefone inválido. Exemplo: +244 923 000 000.");
    setSaving(true);
    try {
      setAccount(
        await saveProfile({
          name: name.trim(),
          phone: digits || null,
          notify_by_email: notify,
        }),
      );
      setPhone(digits);
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">Perfil</h1>
        <p className="text-muted-foreground">
          Os seus dados pessoais na plataforma.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados do titular</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={email} disabled />
              <p className="text-xs text-muted-foreground">
                O email de acesso não pode ser alterado.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone (opcional)</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+244 ..."
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="notify">Receber avisos também por email</Label>
              <Switch
                id="notify"
                checked={notify}
                onCheckedChange={setNotify}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex items-center gap-4">
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar alterações
              </Button>
              {saved && (
                <span className="flex items-center gap-1.5 text-sm text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> Alterações guardadas
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detalhes da conta</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <dl className="space-y-4">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Membro desde</dt>
              <dd className="font-medium">
                {user ? formatDatePt(user.createdAt) : "—"}
              </dd>
            </div>
            <Separator />
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Perfil</dt>
              <dd className="font-medium capitalize">{user?.role ?? "—"}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
