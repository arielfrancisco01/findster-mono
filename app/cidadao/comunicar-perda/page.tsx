"use client";

import {
  MIN_EVENT_DATE,
  eventDateError,
  nameError,
  textError,
  todayLuanda,
} from "@/lib/validation";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CreditCard,
  MapPin,
  Paperclip,
  Search,
  ListChecks,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/documents/status-badge";
import { takeAlertDraft } from "@/lib/alert-draft";
import { errorMessage, fieldErrors } from "@/lib/api/client";
import { createLostAlert } from "@/lib/api/documents";
import { useDocumentTypes, useMunicipalities } from "@/lib/api/public";
import { isValidNumber, normalizeNumber } from "@/lib/document-number";
import { formatDatePt } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STEPS = [
  { title: "Tipo de documento", icon: CreditCard },
  { title: "Onde e quando (opcional)", icon: MapPin },
  { title: "Informação adicional", icon: Paperclip },
  { title: "Confirmação", icon: ListChecks },
];

interface FormState {
  type: string;
  name: string;
  number: string;
  lostDate: string;
  municipality: string;
  neighbourhood: string;
  landmark: string;
  description: string;
  truthful: boolean;
}

export default function ComunicarPerdaPage() {
  const router = useRouter();
  const types = useDocumentTypes();
  const municipalities = useMunicipalities();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ code: string; hasMatch: boolean } | null>(
    null,
  );
  const [error, setError] = useState("");
  const [form, setForm] = useState<FormState>({
    type: "",
    name: "",
    number: "",
    lostDate: "",
    municipality: "",
    neighbourhood: "",
    landmark: "",
    description: "",
    truthful: false,
  });

  // Tipo e número vindos de «Procurar o meu documento».
  useEffect(() => {
    const draft = takeAlertDraft();
    if (draft)
      setForm((f) => ({ ...f, type: draft.typeId, number: draft.number }));
  }, []);

  const type = types.data?.find((t) => String(t.id) === form.type);
  const municipalityName = municipalities.data?.find(
    (m) => String(m.id) === form.municipality,
  )?.name;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validateStep = (): string => {
    if (step === 0) {
      if (!type) return "Seleccione o tipo de documento.";
      if (nameError(form.name)) return nameError(form.name);
      if (!isValidNumber(form.number, type.number_format)) {
        const { hint, example } = type.number_format;
        return example ? `${hint} Exemplo: ${example}` : hint;
      }
    }
    // Os campos opcionais, quando preenchidos, têm de fazer sentido.
    if (step === 1) {
      return (
        eventDateError(form.lostDate, { optional: true }) ||
        textError(form.neighbourhood, { optional: true }) ||
        textError(form.landmark, { optional: true })
      );
    }
    if (step === 2 && textError(form.description, { min: 3, optional: true }))
      return textError(form.description, { min: 3, optional: true });
    if (step === 2 && !form.truthful)
      return "Confirme que os dados fornecidos são verdadeiros.";
    return "";
  };

  const next = () => {
    const msg = validateStep();
    setError(msg);
    if (!msg) setStep((s) => Math.min(s + 1, 3));
  };

  const submit = async () => {
    if (!type) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await createLostAlert({
        document_type_id: type.id,
        number: normalizeNumber(form.number),
        name: form.name.trim(),
        truthful: form.truthful,
        event_date: form.lostDate || undefined,
        municipality_id: form.municipality
          ? Number(form.municipality)
          : undefined,
        neighbourhood: form.neighbourhood.trim() || undefined,
        landmark: form.landmark.trim() || undefined,
        description: form.description.trim() || undefined,
      });
      setDone({ code: result.document.code, hasMatch: result.has_match });
    } catch (err) {
      setError(errorMessage(err));
      const fields = Object.keys(fieldErrors(err));
      // Volta ao passo onde está o campo recusado.
      if (
        fields.some((k) =>
          [
            "document_type_id",
            "number",
            "name",
            "fields.numero",
            "fields.nome",
          ].includes(k),
        )
      )
        setStep(0);
      else if (fields.length) setStep(1);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CardContent className="flex flex-col items-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 size="28" />
          </span>
          <div className="space-y-2">
            <h1 className="text-xl font-bold">Registo criado com sucesso</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              A comunicação de perda{" "}
              <span className="font-medium text-foreground">{done.code}</span>{" "}
              foi registada.{" "}
              {done.hasMatch
                ? "Já existe um documento encontrado com este número."
                : "Será avisado se o documento aparecer."}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
            {done.hasMatch && (
              <Button onClick={() => router.push("/cidadao/procurar")}>
                <Search size="16" /> Ver o documento encontrado
              </Button>
            )}
            <Button
              variant={done.hasMatch ? "outline" : "default"}
              onClick={() => router.push(`/cidadao/documentos/${done.code}`)}
            >
              Ver o meu registo
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Comunicar documento perdido
        </h1>
        <p className="mt-1 text-muted-foreground">
          Preencha os passos abaixo. A sua localização exacta nunca é publicada.
        </p>
      </div>
      <ol className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                i < step && "bg-emerald-100 text-emerald-700",
                i === step && "bg-primary text-primary-foreground",
                i > step && "bg-secondary text-muted-foreground",
              )}
            >
              {i < step ? <CheckCircle2 size="16" /> : i + 1}
            </span>
            <span
              className={cn(
                "hidden text-xs font-medium sm:block",
                i === step ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {s.title}
            </span>
            {i < STEPS.length - 1 && <span className="h-px flex-1 bg-border" />}
          </li>
        ))}
      </ol>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            {(() => {
              const Icon = STEPS[step].icon;
              return <Icon size="20" className="text-primary" />;
            })()}
            {STEPS[step].title}
          </CardTitle>
          {step === 0 && (
            <CardDescription>
              Seleccione o tipo de documento que perdeu.
            </CardDescription>
          )}
          {step === 1 && (
            <CardDescription>
              Preencha apenas o que souber: pode avançar sem indicar nada.
            </CardDescription>
          )}
          {step === 2 && (
            <CardDescription>
              Acrescente o que ajude, sem nomes nem números.
            </CardDescription>
          )}
          {step === 3 && (
            <CardDescription>Reveja tudo antes de submeter.</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive">
              <AlertCircle size="16" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {step === 0 && (
            <div className="space-y-4">
              {types.isError && (
                <p className="text-sm text-destructive">
                  {errorMessage(types.error)}
                </p>
              )}
              <RadioGroup
                value={form.type}
                onValueChange={(v) => set("type", v)}
                className="grid gap-4 sm:grid-cols-2"
              >
                {types.data?.map((t) => (
                  <Label
                    key={t.id}
                    htmlFor={t.slug}
                    className={cn(
                      "flex cursor-pointer items-center gap-4 rounded-lg border p-4 text-sm font-normal transition-colors",
                      form.type === String(t.id)
                        ? "border-primary bg-primary-soft/60"
                        : "hover:bg-secondary/60",
                    )}
                  >
                    <RadioGroupItem value={String(t.id)} id={t.slug} />
                    {t.name}
                  </Label>
                ))}
              </RadioGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome completo no documento</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    autoComplete="name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="number">Número do documento</Label>
                  <Input
                    id="number"
                    value={form.number}
                    onChange={(e) => set("number", e.target.value)}
                    placeholder={type?.number_format.example ?? ""}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <p className="text-xs text-muted-foreground">
                    {type?.number_format.hint}
                  </p>
                </div>
              </div>
            </div>
          )}
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="lostDate">Data aproximada da perda</Label>
                <Input
                  id="lostDate"
                  type="date"
                  min={MIN_EVENT_DATE}
                  max={todayLuanda()}
                  value={form.lostDate}
                  onChange={(e) => set("lostDate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="municipality">Município</Label>
                <Select
                  value={form.municipality}
                  onValueChange={(v) => set("municipality", v)}
                >
                  <SelectTrigger id="municipality" className="w-full">
                    <SelectValue placeholder="Seleccione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {municipalities.data?.map((m) => (
                      <SelectItem key={m.id} value={String(m.id)}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="neighbourhood">Bairro</Label>
                <Input
                  id="neighbourhood"
                  value={form.neighbourhood}
                  onChange={(e) => set("neighbourhood", e.target.value)}
                  placeholder="Ex.: Neves Bendinha"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="landmark">Ponto de referência (opcional)</Label>
                <Input
                  id="landmark"
                  value={form.landmark}
                  onChange={(e) => set("landmark", e.target.value)}
                  placeholder="Ex.: Mercado do Sagrada Esperança"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">
                  Descrição complementar (opcional)
                </Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Detalhes que possam ajudar a identificar a zona ou o momento da perda."
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  A descrição é pública: não inclua nomes, números nem
                  contactos.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <Checkbox
                  id="truthful"
                  checked={form.truthful}
                  onCheckedChange={(v) => set("truthful", v === true)}
                  className="mt-1"
                />
                <label
                  htmlFor="truthful"
                  className="text-sm leading-relaxed text-muted-foreground"
                >
                  Confirmo que os dados fornecidos são verdadeiros e que sou o
                  titular do documento ou o seu representante legítimo.
                </label>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-4 text-sm">
              <div className="rounded-lg border border-border bg-secondary/50 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{type?.name}</p>
                  <StatusBadge status="pendente" />
                </div>
                <Separator />
                <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Nome</dt>
                    <dd className="font-medium">{form.name}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Número</dt>
                    <dd className="font-medium">{form.number.toUpperCase()}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Data da perda</dt>
                    <dd className="font-medium">
                      {form.lostDate ? formatDatePt(form.lostDate) : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Município</dt>
                    <dd className="font-medium">{municipalityName ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Bairro</dt>
                    <dd className="font-medium">{form.neighbourhood || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Referência</dt>
                    <dd className="font-medium">{form.landmark || "—"}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Descrição</dt>
                    <dd className="font-medium">{form.description || "—"}</dd>
                  </div>
                </dl>
              </div>
              <p className="text-xs text-muted-foreground">
                Após submeter, o registo aparece na lista pública de perdidos
                com o nome mascarado e sem o número, e o sistema procura
                correspondências.
              </p>
            </div>
          )}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() =>
                step === 0 ? router.back() : setStep((s) => s - 1)
              }
              disabled={submitting}
            >
              <ArrowLeft size="16" /> Anterior
            </Button>
            {step < 3 ? (
              <Button onClick={next}>
                Continuar <ArrowRight size="16" />
              </Button>
            ) : (
              <Button onClick={submit} disabled={submitting}>
                {submitting && <Loader2 size="16" className="animate-spin" />}
                Submeter registo
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
