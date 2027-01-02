"use client";

import { passwordError } from "@/lib/validation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPassword } from "@/lib/api/auth";
import { errorMessage } from "@/lib/api/client";

export default function RedefinirPassePage() {
  const [link, setLink] = useState<{ token: string; email: string } | null>(
    null,
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  // A exportação estática não conhece a query no build: lê-se no navegador.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setLink({
      token: query.get("token") ?? "",
      email: query.get("email") ?? "",
    });
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!link) return;
    setError("");
    const invalid = passwordError(password);
    if (invalid) return setError(invalid);
    if (password !== confirm)
      return setError("As palavras-passe não coincidem.");
    setSaving(true);
    try {
      await resetPassword({
        ...link,
        password,
        password_confirmation: confirm,
      });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const invalid = link && (!link.token || !link.email);

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 md:py-20 space-y-8">
      <div className="flex flex-col items-center text-center space-y-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
          <KeyRound size="24" />
        </span>
        <h1 className="text-2xl font-medium tracking-tight">Definir nova palavra-passe</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Nova palavra-passe</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {done ? (
            <Alert className="border-success/40 bg-success/10 text-success">
              <CheckCircle2 size="16" />
              <AlertDescription>
                Palavra-passe alterada. Já pode entrar.
              </AlertDescription>
            </Alert>
          ) : invalid ? (
            <Alert variant="destructive">
              <AlertCircle size="16" />
              <AlertDescription>
                Este link está incompleto.{" "}
                <Link href="/recuperar-passe" className="underline">
                  Peça um novo
                </Link>
                .
              </AlertDescription>
            </Alert>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              {error && (
                <Alert variant="destructive">
                  <AlertCircle size="16" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="password">Nova palavra-passe</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirmar palavra-passe</Label>
                <Input
                  id="confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={saving || !link}
              >
                {saving && <Loader2 size="16" className="animate-spin" />}
                Guardar
              </Button>
            </form>
          )}
          <p className="text-center text-sm text-muted-foreground">
            <Link
              href="/entrar"
              className="font-medium text-foreground hover:underline"
            >
              Ir para o login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
