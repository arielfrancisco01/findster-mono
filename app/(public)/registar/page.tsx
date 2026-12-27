"use client";

import Link from "next/link";
import { useState } from "react";
import { MapPin, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/lib/auth-context";
import { errorMessage } from "@/lib/api/client";

export default function RegistarPage() {
  const { register, loading } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const set =
    (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    if (form.name.trim().length < 3)
      return setError("Introduza o seu nome completo.");
    if (!form.email.includes("@"))
      return setError("Introduza um email válido.");
    if (
      form.password.length < 8 ||
      !/\p{L}/u.test(form.password) ||
      !/\d/.test(form.password)
    )
      return setError(
        "A palavra-passe deve ter pelo menos 8 caracteres, com letras e números.",
      );
    if (form.password !== form.confirm)
      return setError("As palavras-passe não coincidem.");
    if (!accepted)
      return setError("Deve aceitar os termos e a política de privacidade.");
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        password_confirmation: form.confirm,
        terms: accepted,
      });
      setSuccess(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 md:py-20 space-y-8">
      <div className="flex flex-col items-center text-center space-y-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
          <MapPin size="24" />
        </span>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Criar conta</h1>
          <p className="text-sm text-muted-foreground">
            Gratuita e necessária para comunicar perdas, registar achados e
            pedir recuperação.
          </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Registo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4" noValidate>
            {error && (
              <Alert variant="destructive">
                <AlertCircle size="16" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && (
              <Alert className="border-emerald-200 bg-emerald-50 text-emerald-800">
                <CheckCircle2 size="16" />
                <AlertDescription>
                  Conta criada com sucesso! A redireccionar...
                </AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <Input
                id="name"
                value={form.name}
                onChange={set("name")}
                placeholder="Ex.: Ana Bengui"
                autoComplete="name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="oseuemail@example.ao"
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Palavra-passe</Label>
              <Input
                id="password"
                type="password"
                value={form.password}
                onChange={set("password")}
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirmação da palavra-passe</Label>
              <Input
                id="confirm"
                type="password"
                value={form.confirm}
                onChange={set("confirm")}
                placeholder="Repita a palavra-passe"
                autoComplete="new-password"
              />
            </div>
            <div className="flex items-start gap-2">
              <Checkbox
                id="terms"
                checked={accepted}
                onCheckedChange={(v) => setAccepted(v === true)}
                className="mt-1"
              />
              <label
                htmlFor="terms"
                className="text-sm leading-relaxed text-muted-foreground"
              >
                Aceito os{" "}
                <Link
                  href="/termos"
                  className="font-medium text-primary hover:underline"
                >
                  termos e condições
                </Link>{" "}
                e a{" "}
                <Link
                  href="/privacidade"
                  className="font-medium text-primary hover:underline"
                >
                  política de privacidade
                </Link>
                .
              </label>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 size="16" className="animate-spin" />}
              Criar conta
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Já tem conta?{" "}
            <Link
              href="/entrar"
              className="font-medium text-primary hover:underline"
            >
              Entrar
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
