"use client";

import { useState } from "react";
import { Loader2, CheckCircle2, KeyRound, AlertCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword as updatePassword } from "@/lib/api/auth";
import { errorMessage } from "@/lib/api/client";

export default function SegurancaPage() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (next.length < 8)
      return setMessage({
        type: "error",
        text: "A nova palavra-passe deve ter pelo menos 8 caracteres.",
      });
    if (next !== confirm)
      return setMessage({
        type: "error",
        text: "As palavras-passe não coincidem.",
      });
    setSaving(true);
    try {
      await updatePassword({
        current_password: current,
        password: next,
        password_confirmation: confirm,
      });
      setCurrent("");
      setNext("");
      setConfirm("");
      setMessage({
        type: "ok",
        text: "Palavra-passe actualizada com sucesso.",
      });
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">Segurança da conta</h1>
        <p className="text-muted-foreground">Proteja o acesso à sua conta.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound size="16" className="text-primary" /> Alterar
            palavra-passe
          </CardTitle>
          <CardDescription>
            Use pelo menos 8 caracteres, com letras e números.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="space-y-4">
            {message && (
              <p
                className={`text-sm ${message.type === "ok" ? "text-success" : "text-destructive"}`}
              >
                {message.type === "ok" ? (
                  <CheckCircle2 size="16" className="mr-1.5 inline" />
                ) : (
                  <AlertCircle size="16" className="mr-1.5 inline" />
                )}
                {message.text}
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="current">Palavra-passe actual</Label>
              <Input
                id="current"
                type="password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="next">Nova palavra-passe</Label>
              <Input
                id="next"
                type="password"
                value={next}
                onChange={(e) => setNext(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirmar nova palavra-passe</Label>
              <Input
                id="confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 size="16" className="animate-spin" />}
              Actualizar palavra-passe
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
