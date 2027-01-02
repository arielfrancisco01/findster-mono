"use client";

import { emailError } from "@/lib/validation";
import Link from "next/link";
import { useState } from "react";
import { Loader2, AlertCircle, CheckCircle2, Mail } from "lucide-react";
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
import { errorMessage } from "@/lib/api/client";

export default function RecuperarPassePage() {
  const { requestPasswordReset, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const invalid = emailError(email);
    if (invalid) return setError(invalid);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 md:py-20 space-y-8">
      <div className="flex flex-col items-center text-center space-y-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
          <Mail size="24" />
        </span>
        <div className="space-y-2">
          <h1 className="text-2xl font-medium tracking-tight">Recuperar palavra-passe</h1>
          <p className="text-sm text-muted-foreground">
            Indique o seu email para receber as instruções de recuperação.
          </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recuperação</CardTitle>
          <CardDescription>
            Enviaremos um link seguro para redefinir a palavra-passe.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <Alert className="border-success/40 bg-success/10 text-success">
              <CheckCircle2 size="16" />
              <AlertDescription>
                Se o email existir na plataforma, receberá as instruções em
                instantes. Verifique também a caixa de spam.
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
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 size="16" className="animate-spin" />}
                Enviar instruções
              </Button>
            </form>
          )}
          <p className="text-center text-sm text-muted-foreground">
            <Link
              href="/entrar"
              className="font-medium text-foreground hover:underline"
            >
              Voltar ao login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
