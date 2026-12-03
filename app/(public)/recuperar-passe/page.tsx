'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Loader2, AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/lib/auth-context';

export default function RecuperarPassePage() {
  const { requestPasswordReset, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) return setError('Introduza um email válido.');
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch {
      setError('Não foi possível processar o pedido. Tente novamente.');
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 md:py-20">
      <div className="mb-8 flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-accent-foreground">
          <Mail className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Recuperar palavra-passe</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Indique o seu email para receber as instruções de recuperação.
        </p>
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
            <Alert className="border-emerald-200 bg-emerald-50 text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Se o email existir na plataforma, receberá as instruções em instantes. Verifique
                também a caixa de spam.
              </AlertDescription>
            </Alert>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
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
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enviar instruções
              </Button>
            </form>
          )}
          <p className="mt-4 text-center text-sm text-muted-foreground">
            <Link href="/entrar" className="font-medium text-primary hover:underline">Voltar ao login</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
