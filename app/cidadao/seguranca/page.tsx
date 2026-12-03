'use client';

import { useState } from 'react';
import { ShieldCheck, Loader2, CheckCircle2, KeyRound, Laptop, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/lib/auth-context';

export default function SegurancaPage() {
  const { user, updateProfile } = useAuth();
  const [twoFactor, setTwoFactor] = useState(user?.twoFactor ?? false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (next.length < 8) return setMessage({ type: 'error', text: 'A nova palavra-passe deve ter pelo menos 8 caracteres.' });
    if (next !== confirm) return setMessage({ type: 'error', text: 'As palavras-passe não coincidem.' });
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    setSaving(false);
    setCurrent(''); setNext(''); setConfirm('');
    setMessage({ type: 'ok', text: 'Palavra-passe actualizada com sucesso.' });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Segurança da conta</h1>
        <p className="mt-1 text-muted-foreground">
          Proteja o acesso à sua conta e reveja as sessões activas.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="h-4 w-4 text-primary" /> Alterar palavra-passe
          </CardTitle>
          <CardDescription>Use pelo menos 8 caracteres, com letras e números.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="space-y-4">
            {message && (
              <p className={`text-sm ${message.type === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}>
                {message.type === 'ok' ? <CheckCircle2 className="mr-1.5 inline h-4 w-4" /> : <AlertCircle className="mr-1.5 inline h-4 w-4" />}
                {message.text}
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="current">Palavra-passe actual</Label>
              <Input id="current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="next">Nova palavra-passe</Label>
              <Input id="next" type="password" value={next} onChange={(e) => setNext(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirmar nova palavra-passe</Label>
              <Input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Actualizar palavra-passe
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4 text-primary" /> Verificação em dois passos
          </CardTitle>
          <CardDescription>
            Camada extra de protecção no início de sessão.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Activar verificação em dois passos</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Será pedido um código adicional além da palavra-passe.
              </p>
            </div>
            <Switch
              checked={twoFactor}
              onCheckedChange={(v) => {
                setTwoFactor(v);
                updateProfile({ twoFactor: v });
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Laptop className="h-4 w-4 text-primary" /> Sessões activas
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <div className="flex items-center justify-between gap-4 py-1">
            <div>
              <p className="font-medium">Este dispositivo</p>
              <p className="text-xs text-muted-foreground">Luanda, Angola · sessão actual</p>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs text-emerald-700">
              Activa
            </span>
          </div>
          <Separator className="my-3" />
          <p className="text-xs text-muted-foreground">
            As palavras-passe são guardadas protegidas e o tráfego é cifrado (HTTPS) na
            implementação real.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
