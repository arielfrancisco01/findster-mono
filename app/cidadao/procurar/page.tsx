"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { AlertCircle, Loader2, Search } from "lucide-react";
import { FoundCard } from "@/components/documents/found-card";
import { LoadError, Loading } from "@/components/documents/list-state";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { errorMessage, fieldErrors } from "@/lib/api/client";
import { useDocumentTypes } from "@/lib/api/public";
import { searchByNumber } from "@/lib/api/search";
import { ClaimDialog } from "@/components/recovery/claim-dialog";
import { setAlertDraft } from "@/lib/alert-draft";
import { isValidNumber, normalizeNumber } from "@/lib/document-number";

export default function ProcurarPage() {
  const types = useDocumentTypes();
  const [typeId, setTypeId] = useState("");
  const [number, setNumber] = useState("");
  const [invalid, setInvalid] = useState("");
  const search = useMutation({ mutationFn: searchByNumber, gcTime: 0 });

  const type = types.data?.find((t) => String(t.id) === typeId);
  const numberError = invalid || fieldErrors(search.error).number;

  // Um resultado deixa de valer quando o tipo ou o número mudam.
  const edit = (set: (value: string) => void) => (value: string) => {
    set(value);
    setInvalid("");
    search.reset();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!type) return setInvalid("Escolha o tipo de documento.");
    if (!isValidNumber(number, type.number_format)) {
      const { hint, example } = type.number_format;
      return setInvalid(example ? `${hint} Exemplo: ${example}` : hint);
    }
    setInvalid("");
    search.mutate({
      document_type_id: type.id,
      number: normalizeNumber(number),
    });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Procurar o meu documento
        </h1>
        <p className="text-muted-foreground">
          Indique o tipo e o número. Não precisa de saber quando nem onde o
          perdeu.
        </p>
      </div>

      {types.isPending ? (
        <Loading />
      ) : types.isError ? (
        <LoadError
          message={errorMessage(types.error)}
          onRetry={() => types.refetch()}
        />
      ) : (
        <Card>
          <CardContent>
            <form
              onSubmit={submit}
              className="space-y-4"
              noValidate
              autoComplete="off"
            >
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de documento</Label>
                <Select value={typeId} onValueChange={edit(setTypeId)}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Escolha o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {types.data.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="number">Número do documento</Label>
                <Input
                  id="number"
                  value={number}
                  onChange={(e) => edit(setNumber)(e.target.value)}
                  placeholder={type?.number_format.example ?? "Número do documento"}
                  aria-invalid={Boolean(numberError)}
                  aria-describedby="number-help"
                  spellCheck={false}
                />
                <p
                  id="number-help"
                  className={`text-xs ${numberError ? "text-destructive" : "text-muted-foreground"}`}
                >
                  {numberError || type?.number_format.hint}
                </p>
              </div>
              <Button type="submit" disabled={search.isPending}>
                {search.isPending ? (
                  <Loader2 size="16" className="animate-spin" />
                ) : (
                  <Search size="16" />
                )}
                Procurar
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {search.isError && !fieldErrors(search.error).number && (
        <Alert variant="destructive">
          <AlertCircle size="16" />
          <AlertDescription>{errorMessage(search.error)}</AlertDescription>
        </Alert>
      )}

      {search.data && (
        <section aria-live="polite" className="space-y-4">
          {search.data.results.length === 0 ? (
            <Card>
              <CardContent className="space-y-2">
                <p className="font-medium">
                  Ainda não encontrámos o seu documento.
                </p>
                <p className="text-sm text-muted-foreground">
                  {search.data.alert_code
                    ? `Já tem um aviso activo para este documento (${search.data.alert_code}).`
                    : "Podemos avisá-lo se ele aparecer."}
                </p>
                {search.data.alert_code ? (
                  <Button asChild variant="outline">
                    <Link
                      href={`/cidadao/documentos/${search.data.alert_code}`}
                    >
                      Ver o meu aviso
                    </Link>
                  </Button>
                ) : (
                  <Button asChild>
                    <Link
                      href="/cidadao/comunicar-perda"
                      onClick={() => setAlertDraft({ typeId, number })}
                    >
                      Avisar-me se aparecer
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <>
              <h2 className="text-lg font-semibold">
                Encontrámos um documento com este número
              </h2>
              <div className="flex flex-col gap-2">
                {search.data.results.map((result) => (
                  <div key={result.code} className="space-y-2">
                    <Link href={`/achados/${result.code}`}>
                      <FoundCard report={result} />
                    </Link>
                    {result.my_request_code ? (
                      <Button asChild variant="outline">
                        <Link
                          href={`/cidadao/pedidos/${result.my_request_code}`}
                        >
                          Ver o meu pedido ({result.my_request_code})
                        </Link>
                      </Button>
                    ) : (
                      <ClaimDialog
                        foundCode={result.code}
                        lostCode={search.data.alert_code}
                      />
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
