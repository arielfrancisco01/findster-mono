"use client";

import { useState } from "react";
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
import { DOCUMENT_TYPES, MUNICIPALITIES, documentTypeLabel } from "@/lib/data";
import { cn } from "@/lib/utils";
import type { DocumentType, Municipality } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STEPS = [
  { title: "Tipo de documento", icon: CreditCard },
  { title: "Informações sobre a perda", icon: MapPin },
  { title: "Informação adicional", icon: Paperclip },
  { title: "Confirmação", icon: ListChecks },
];

interface FormState {
  type: DocumentType | "";
  lostDate: string;
  municipality: Municipality | "";
  neighbourhood: string;
  landmark: string;
  description: string;
  photoName: string;
  truthful: boolean;
  consent: boolean;
}

export default function ComunicarPerdaPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<FormState>({
    type: "",
    lostDate: "",
    municipality: "",
    neighbourhood: "",
    landmark: "",
    description: "",
    photoName: "",
    truthful: false,
    consent: false,
  });

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validateStep = (): string => {
    if (step === 0 && !form.type) return "Seleccione o tipo de documento.";
    if (step === 1) {
      if (!form.lostDate) return "Indique a data aproximada da perda.";
      if (!form.municipality) return "Seleccione o município.";
      if (!form.neighbourhood.trim()) return "Indique o bairro.";
    }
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
    setSubmitting(true);
    setError("");
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    setDone(true);
  };

  if (done) {
    const newId = "P-" + (1047 + Math.floor(Math.random() * 40));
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
              <span className="font-medium text-foreground">{newId}</span> foi
              registada e está disponível no seu dashboard. O sistema ficou
              preparado para procurar correspondências com documentos
              encontrados.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={() => router.push("/cidadao/meus-documentos")}>
              Ver os meus documentos
            </Button>
            <Button variant="outline" onClick={() => router.push("/cidadao")}>
              Voltar ao dashboard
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
              Informe onde e quando perdeu, com a precisão de que se lembra.
            </CardDescription>
          )}
          {step === 2 && (
            <CardDescription>
              A fotografia é opcional e serve apenas para o processamento OCR.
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
            <RadioGroup
              value={form.type}
              onValueChange={(v) => set("type", v as DocumentType)}
              className="grid gap-4 sm:grid-cols-2"
            >
              {DOCUMENT_TYPES.map((t) => (
                <Label
                  key={t.value}
                  htmlFor={t.value}
                  className={cn(
                    "flex cursor-pointer items-center gap-4 rounded-lg border p-4 text-sm font-normal transition-colors",
                    form.type === t.value
                      ? "border-primary bg-primary-soft/60"
                      : "hover:bg-secondary/60",
                  )}
                >
                  <RadioGroupItem value={t.value} id={t.value} />
                  {t.label}
                </Label>
              ))}
            </RadioGroup>
          )}
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="lostDate">Data aproximada da perda</Label>
                <Input
                  id="lostDate"
                  type="date"
                  value={form.lostDate}
                  onChange={(e) => set("lostDate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="municipality">Município</Label>
                <Select
                  value={form.municipality}
                  onValueChange={(v) => set("municipality", v as Municipality)}
                >
                  <SelectTrigger id="municipality" className="w-full">
                    <SelectValue placeholder="Seleccione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {MUNICIPALITIES.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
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
              <div className="space-y-2 sm:col-span-2">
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
                  Não inclua números de identificação nem dados pessoais do
                  titular.
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="photo">
                  Fotografia do documento (opcional)
                </Label>
                <Input
                  id="photo"
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    set("photoName", e.target.files?.[0]?.name ?? "")
                  }
                />
                {form.photoName && (
                  <Alert className="border-blue-200 bg-blue-50 text-blue-800">
                    <AlertCircle size="16" />
                    <AlertDescription>
                      Ao submeter, a imagem pode ser processada externamente
                      para extrair informações por OCR. Os dados extraídos não
                      são publicados.
                    </AlertDescription>
                  </Alert>
                )}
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
              <div className="flex items-start gap-2">
                <Checkbox
                  id="consent"
                  checked={form.consent}
                  onCheckedChange={(v) => set("consent", v === true)}
                  className="mt-1"
                />
                <label
                  htmlFor="consent"
                  className="text-sm leading-relaxed text-muted-foreground"
                >
                  Consentimento para o processamento da imagem, caso seja
                  submetida para OCR.
                </label>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-4 text-sm">
              <div className="rounded-lg border border-border bg-secondary/50 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{documentTypeLabel(form.type)}</p>
                  <StatusBadge status="pendente" />
                </div>
                <Separator />
                <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Data da perda</dt>
                    <dd className="font-medium">{form.lostDate || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Município</dt>
                    <dd className="font-medium">{form.municipality || "—"}</dd>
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
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Fotografia</dt>
                    <dd className="font-medium">
                      {form.photoName || "Não submetida"}
                    </dd>
                  </div>
                </dl>
              </div>
              <p className="text-xs text-muted-foreground">
                Após submeter, o registo passa a estar visível apenas na sua
                área privada, com dados protegidos, e o sistema procura
                correspondências automaticamente.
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
