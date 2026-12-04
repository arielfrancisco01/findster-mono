"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, AlertCircle, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/lib/auth-context";

export default function EntrarPage() {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.includes("@")) return setError("Introduza um email válido.");
    if (password.length < 4)
      return setError("A palavra-passe é demasiado curta.");
    try {
      await login(email, password);
    } catch {
      setError("Não foi possível entrar. Verifique as credenciais.");
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 md:py-20 space-y-8">
      <div className="flex flex-col items-center text-center space-y-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
          <MapPin size="24" />
        </span>
        <div className="flex flex-col items-center text-center space-y-2">
          <h1 className="text-2xl font-bold">Entrar no Findster</h1>
          <p className="text-sm text-muted-foreground">
            Aceda à sua área para comunicar perdas e acompanhar pedidos.
          </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Credenciais</CardTitle>
          <CardDescription>
            Demonstração: qualquer email + palavra-passe entra como cidadão. Use
            <span className="font-medium text-foreground">
              {" "}
              admin@findster.ao{" "}
            </span>
            para a área administrativa.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4" noValidate>
            {error && (
              <Alert variant="destructive">
                <AlertCircle size="16" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="oseuemail@example.ao"
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Palavra-passe</Label>
                <Link
                  href="/recuperar-passe"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Esqueceu-se?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 size="16" className="animate-spin" />}
              Entrar
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Ainda não tem conta?{" "}
            <Link
              href="/registar"
              className="font-medium text-primary hover:underline"
            >
              Registe-se gratuitamente
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
