"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  Trash2,
  Loader2,
  ScanText,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Lock,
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { DOCUMENT_TYPES, MUNICIPALITIES, documentTypeLabel } from "@/lib/data";
import { ocrService } from "@/lib/services";
import { cn } from "@/lib/utils";
import type { Municipality } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface OcrFieldState {
  key: string;
  label: string;
  value: string;
  confidence: number;
  verified: boolean;
}

const OCR_STAGES = [
  "A receber imagem...",
  "A processar com Google Cloud Vision (simulado)...",
  "A identificar tipo de documento...",
  "A extrair campos disponíveis...",
];

export default function RegistarAchadoPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  // Step 1 — image
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [dragOver, setDragOver] = useState(false);

  // Step 2 — info
  const [type, setType] = useState<string>("nao_sei");
  const [foundDate, setFoundDate] = useState("");
  const [municipality, setMunicipality] = useState<Municipality | "">("");
  const [neighbourhood, setNeighbourhood] = useState("");
  const [landmark, setLandmark] = useState("");
  const [description, setDescription] = useState("");

  // Step 3 — OCR
  const [ocrStage, setOcrStage] = useState(0);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrDone, setOcrDone] = useState(false);
  const [ocrType, setOcrType] = useState("");
  const [fields, setFields] = useState<OcrFieldState[]>([]);

  // Step 4 — publish
  const [publishPublic, setPublishPublic] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const acceptFile = (f: File | undefined) => {
    setError("");
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Formato inválido. Selecione uma imagem (JPG ou PNG).");
      return;
    }
    if (f.size > 8 * 1024 * 1024) {
      setError("Ficheiro demasiado grande. O limite é 8 MB.");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    acceptFile(e.dataTransfer.files?.[0]);
  };

  const next = () => {
    setError("");
    if (step === 0 && !file) {
      setError("Carregue a fotografia do documento encontrado.");
      return;
    }
    if (step === 1) {
      if (!foundDate) return setError("Indique a data do achado.");
      if (!municipality) return setError("Seleccione o município.");
      if (!neighbourhood.trim()) return setError("Indique o bairro.");
    }
    if (step === 2 && !ocrDone) {
      runOcr();
      return;
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const runOcr = async () => {
    if (!file) return;
    setStep(2);
    setOcrDone(false);
    for (let i = 0; i < OCR_STAGES.length; i++) {
      setOcrStage(i);
      setOcrProgress(Math.round(((i + 1) / OCR_STAGES.length) * 90));
      await new Promise((r) => setTimeout(r, 600));
    }
    const result = await ocrService.processImage(file.name);
    setOcrType(result.type);
    setFields(result.fields.map((f) => ({ ...f, verified: false })));
    setOcrProgress(100);
    setOcrDone(true);
  };

  const toggleField = (key: string) =>
    setFields((fs) =>
      fs.map((f) => (f.key === key ? { ...f, verified: !f.verified } : f)),
    );

  const submit = async () => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    setDone(true);
  };

  if (done) {
    const newId = "A-" + (2037 + Math.floor(Math.random() * 40));
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CardContent className="flex flex-col items-center p-8">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <ShieldCheck className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-xl font-bold">
            Achado registado e publicado com protecção
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            O registo{" "}
            <span className="font-medium text-foreground">{newId}</span> foi
            criado. Foi gerada uma versão pública protegida da imagem, com os
            campos pessoais ocultos e sem número de identificação. A imagem
            original permanece em armazenamento privado e não pode ser
            recuperada a partir do frontend.
          </p>
          <ul className="mt-4 w-full space-y-2 text-left text-sm">
            {[
              "Campos pessoais ocultados integralmente na versão pública.",
              "Número de identificação não apresentado.",
              "Descarregamento da imagem original indisponível.",
              "Campos OCR revistos por si antes de serem considerados confirmados.",
            ].map((t) => (
              <li
                key={t}
                className="flex items-start gap-2 text-muted-foreground"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{" "}
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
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

  const STEPS_TITLES = [
    "Carregamento da imagem",
    "Informações do achado",
    "Processamento OCR",
    "Publicação protegida",
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">
          Registar documento encontrado
        </h1>
        <p className="text-muted-foreground">
          Processo guiado em 4 passos, com revisão humana dos dados extraídos.
        </p>
      </div>
      <ol className="flex items-center gap-2">
        {STEPS_TITLES.map((t, i) => (
          <li key={t} className="flex flex-1 items-center gap-2">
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
              {t}
            </span>
            {i < STEPS_TITLES.length - 1 && (
              <span className="h-px flex-1 bg-border" />
            )}
          </li>
        ))}
      </ol>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{STEPS_TITLES[step]}</CardTitle>
          {step === 0 && (
            <CardDescription>
              Fotografias nítidas melhoram o reconhecimento. A imagem nunca é
              publicada sem protecção.
            </CardDescription>
          )}
          {step === 2 && (
            <CardDescription>
              Simulação da integração com Google Cloud Vision API
              (DOCUMENT_TEXT_DETECTION).
            </CardDescription>
          )}
          {step === 3 && (
            <CardDescription>
              A versão pública é gerada automaticamente com dados não sensíveis.
            </CardDescription>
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
            <div>
              {preview ? (
                <div className="space-y-4">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-secondary">
                    <Image
                      src={preview}
                      alt="Pré-visualização"
                      fill
                      sizes="600px"
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-4 py-2">
                    <p className="truncate text-sm font-medium">{file?.name}</p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          document.getElementById("achado-file")?.click()
                        }
                      >
                        Substituir
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setFile(null);
                          setPreview("");
                        }}
                      >
                        <Trash2 size="16" /> Remover
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="achado-file"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors space-y-4",
                    dragOver
                      ? "border-primary bg-primary-soft/50"
                      : "border-border hover:border-primary/50 hover:bg-secondary/50",
                  )}
                >
                  <UploadCloud size="40" className="text-primary" />
                  <div className="space-y-2">
                    <p className="font-medium">Seleccionar fotografia</p>
                    <p className="text-sm text-muted-foreground">
                      ou arraste e largue o ficheiro aqui
                    </p>
                    <p className="text-xs text-muted-foreground">
                      JPG ou PNG, até 8 MB
                    </p>
                    <input
                      id="achado-file"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => acceptFile(e.target.files?.[0])}
                    />
                  </div>
                </label>
              )}
            </div>
          )}
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de documento</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger id="type" className="w-full">
                    <SelectValue placeholder="Seleccionar tipo de documento" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nao_sei">Não sei identificar</SelectItem>
                    {DOCUMENT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="foundDate">Data em que foi encontrado</Label>
                <Input
                  id="foundDate"
                  type="date"
                  value={foundDate}
                  onChange={(e) => setFoundDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="municipality">Município</Label>
                <Select
                  value={municipality}
                  onValueChange={(v) => setMunicipality(v as Municipality)}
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
                  value={neighbourhood}
                  onChange={(e) => setNeighbourhood(e.target.value)}
                  placeholder="Ex.: Maianga Total"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="landmark">Ponto de referência</Label>
                <Input
                  id="landmark"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Ex.: junto ao mercado"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Descrição adicional</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Detalhes do local ou do estado do documento."
                />
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              {!ocrDone ? (
                <div className="flex flex-col items-center py-8 space-y-4 text-center">
                  <Loader2 size="16" className="animate-spin text-primary" />
                  <div className="space-y-2">
                    <p className="font-medium">A processar imagem...</p>
                    <p className="text-sm text-muted-foreground">
                      {OCR_STAGES[ocrStage]}
                    </p>
                  </div>
                  <Progress value={ocrProgress} className="w-full max-w-sm" />
                </div>
              ) : (
                <div className="space-y-4">
                  <Alert className="border-blue-200 bg-blue-50 text-blue-800">
                    <ScanText size="16" />
                    <AlertDescription>
                      Documento identificado como{" "}
                      <strong>{documentTypeLabel(ocrType)}</strong>. Reveja e
                      confirme os campos extraídos antes de os dados serem
                      considerados verificados.
                    </AlertDescription>
                  </Alert>
                  <ul className="divide-y divide-border/70 rounded-lg border border-border">
                    {fields.map((f) => (
                      <li
                        key={f.key}
                        className="flex items-center gap-4 px-4 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-muted-foreground">
                            {f.label}
                          </p>
                          <p className="truncate text-sm font-medium">
                            {f.value}
                          </p>
                        </div>
                        <Badge variant="secondary">
                          {Math.round(f.confidence * 100)}%
                        </Badge>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            Confirmar
                          </span>
                          <Switch
                            checked={f.verified}
                            onCheckedChange={() => toggleField(f.key)}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-muted-foreground">
                    A revisão humana dos campos extraídos deve ocorrer antes de
                    os dados serem considerados verificados e utilizados como
                    informação confirmada.
                  </p>
                  <Button variant="outline" size="sm" onClick={runOcr}>
                    Reprocessar imagem
                  </Button>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-secondary/50 p-4">
                <div>
                  <p className="font-medium">
                    Publicar versão pública protegida
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Criada automaticamente com os dados não sensíveis do
                    formulário, sem esperar pela validação dos campos
                    identificativos.
                  </p>
                </div>
                <Switch
                  checked={publishPublic}
                  onCheckedChange={setPublishPublic}
                />
              </div>
              <div className="rounded-lg border border-border p-4">
                <p className="flex items-center gap-2 font-medium">
                  <Lock size="16" className="text-primary" /> O que a versão
                  pública garante
                </p>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  {[
                    "Oculta integralmente os campos pessoais.",
                    "Não apresenta o número de identificação.",
                    "Não permite descarregar a imagem original.",
                    "Não disponibiliza metadados sensíveis.",
                    "A imagem original permanece em armazenamento privado.",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <ShieldCheck
                        size="16"
                        className="mt-1 shrink-0 text-emerald-600"
                      />{" "}
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <Separator />
              <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Tipo</dt>
                  <dd className="font-medium">
                    {type === "nao_sei"
                      ? ocrType
                        ? documentTypeLabel(ocrType)
                        : "Documento não identificado"
                      : documentTypeLabel(type)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Data do achado</dt>
                  <dd className="font-medium">{foundDate || "—"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Município</dt>
                  <dd className="font-medium">{municipality || "—"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Bairro</dt>
                  <dd className="font-medium">{neighbourhood || "—"}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">
                    Campos OCR confirmados
                  </dt>
                  <dd className="font-medium">
                    {fields.filter((f) => f.verified).length} de {fields.length}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={submitting || (step === 2 && !ocrDone)}
            >
              <ArrowLeft size="16" /> Anterior
            </Button>
            {step < 3 ? (
              <Button
                onClick={next}
                disabled={step === 2 && !ocrDone && ocrStage === 0 && false}
              >
                {step === 2 && !ocrDone ? (
                  <>
                    <ScanText size="16" /> Processar OCR
                  </>
                ) : (
                  <>
                    Continuar <ArrowRight size="16" />
                  </>
                )}
              </Button>
            ) : (
              <Button onClick={submit} disabled={submitting}>
                {submitting && <Loader2 size="16" className="animate-spin" />}
                Registar e publicar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
