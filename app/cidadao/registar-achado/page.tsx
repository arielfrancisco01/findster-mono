"use client";

import {
  MIN_EVENT_DATE,
  eventDateError,
  nameError,
  textError,
  todayLuanda,
} from "@/lib/validation";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CameraButton } from "@/components/documents/camera-button";
import { errorMessage, fieldErrors } from "@/lib/api/client";
import {
  acceptReading,
  createFoundDraft,
  readDocument,
  submitDocument,
  updateDocument,
  uploadPhoto,
} from "@/lib/api/documents";
import {
  useDocumentTypes,
  useMunicipalities,
  useReviewRule,
} from "@/lib/api/public";
import type { DocumentStatus, OcrProcess } from "@/lib/api/types";
import { isValidNumber, normalizeNumber } from "@/lib/document-number";
import { formatDatePt } from "@/lib/format";
import { preparePhoto } from "@/lib/image";
import { cn } from "@/lib/utils";

const TYPE_MESSAGES: Partial<Record<OcrProcess["type_status"], string>> = {
  sugerido: "Parece ser o tipo indicado abaixo. Confirme.",
  tipo_diferente:
    "A fotografia parece ser de outro tipo de documento. Verifique o tipo.",
  tipo_nao_confirmado:
    "Não foi possível confirmar o tipo. Verifique o tipo e os dados.",
  varios_documentos:
    "Parece haver mais do que um documento na fotografia. Volte ao início e fotografe apenas um.",
  tipo_nao_reconhecido:
    "Não reconhecemos o tipo. Escolha-o e preencha os dados.",
};

const STEPS_TITLES = [
  "Carregamento da imagem",
  "Informações do achado",
  "Leitura e revisão",
  "Confirmação",
];

export default function RegistarAchadoPage() {
  const router = useRouter();
  const types = useDocumentTypes();
  const municipalities = useMunicipalities();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  // O rascunho é criado no servidor ao avançar do primeiro passo.
  const [code, setCode] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [uploaded, setUploaded] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const [typeId, setTypeId] = useState("nao_sei");
  const [foundDate, setFoundDate] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [neighbourhood, setNeighbourhood] = useState("");
  const [landmark, setLandmark] = useState("");
  const [description, setDescription] = useState("");

  const [consent, setConsent] = useState(false);
  const [reading, setReading] = useState<OcrProcess | null>(null);
  const [manual, setManual] = useState(false);
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");

  const [truthful, setTruthful] = useState(false);
  const [done, setDone] = useState<DocumentStatus | null>(null);

  const type = types.data?.find((t) => String(t.id) === typeId);
  const reviewing = manual || reading !== null;
  const reviewRule = useReviewRule();
  // O tipo escolhido foi encontrado pela leitura nesta fotografia?
  const recognised = Boolean(
    type && reading?.candidates.some((c) => c.id === type.id),
  );
  const needsReview = reviewRule && !recognised;

  const setPhoto = (next: File | null) => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(next);
    setPreview(next ? URL.createObjectURL(next) : "");
    // Outra fotografia invalida o envio e a leitura anteriores.
    setUploaded(false);
    setReading(null);
    setManual(false);
    setName("");
    setNumber("");
  };

  const acceptFile = (f: File | undefined) => {
    setError("");
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      setError("Formato inválido. Seleccione uma imagem JPG, PNG ou WebP.");
      return;
    }
    setPhoto(f);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    acceptFile(e.dataTransfer.files?.[0]);
  };

  /** Executa um passo no servidor, com indicador e mensagem de erro. */
  const run = async (label: string, task: () => Promise<void>) => {
    setBusy(label);
    setError("");
    try {
      await task();
    } catch (err) {
      setError(errorMessage(err));
      const fields = Object.keys(fieldErrors(err));
      if (fields.includes("image")) setStep(0);
      else if (
        fields.some((k) =>
          [
            "event_date",
            "municipality_id",
            "neighbourhood",
            "landmark",
            "description",
          ].includes(k),
        )
      )
        setStep(1);
      else if (
        fields.some((k) => k === "document_type_id" || k.startsWith("fields"))
      )
        setStep(2);
    } finally {
      setBusy("");
    }
  };

  const sendPhoto = () =>
    run("A enviar a fotografia...", async () => {
      if (!file) return;
      let draft = code;
      if (!draft) {
        draft = (await createFoundDraft()).code;
        setCode(draft);
      }
      if (!uploaded) {
        await uploadPhoto(draft, await preparePhoto(file));
        setUploaded(true);
      }
      setStep(1);
    });

  const saveDetails = () =>
    run("A guardar...", async () => {
      await updateDocument(code, {
        document_type_id: type?.id ?? null,
        event_date: foundDate,
        municipality_id: Number(municipality),
        neighbourhood: neighbourhood.trim(),
        landmark: landmark.trim() || null,
        description: description.trim() || null,
      });
      setStep(2);
    });

  const read = () =>
    run("A ler o documento...", async () => {
      try {
        const process = await readDocument(code);
        setReading(process);
        setManual(false);
        const suggested = process.suggested_type;
        if (!type && suggested) setTypeId(String(suggested.id));
        const value = (key: "nome" | "numero") =>
          process.suggestions.find((s) => s.key === key)?.value ?? "";
        setName(value("nome"));
        setNumber(value("numero"));
      } catch (err) {
        // Sem leitura automática, o registo continua à mão.
        setManual(true);
        throw err;
      }
    });

  const saveFields = () => {
    if (!type) return setError("Escolha o tipo de documento.");
    if (nameError(name)) return setError(nameError(name));
    if (!isValidNumber(number, type.number_format)) {
      const { hint, example } = type.number_format;
      return setError(example ? `${hint} Exemplo: ${example}` : hint);
    }
    run("A guardar...", async () => {
      const fields = { nome: name.trim(), numero: normalizeNumber(number) };
      // «ocr/accept» só existe quando há uma leitura para rever; senão grava-se à mão.
      if (
        reading?.status === "aguarda_revisao" ||
        reading?.status === "concluido_com_avisos"
      ) {
        await acceptReading(code, type.id, fields);
        // Uma leitura só se aceita uma vez: correcções posteriores vão por PATCH.
        setReading({ ...reading, status: "concluido" });
      } else {
        await updateDocument(code, { document_type_id: type.id });
        await updateDocument(code, { fields });
      }
      setStep(3);
    });
  };

  const submit = () =>
    run("A submeter...", async () => {
      const document = await submitDocument(code);
      setDone(document.status);
    });

  const next = () => {
    setError("");
    if (step === 0) {
      if (!file)
        return setError("Carregue a fotografia do documento encontrado.");
      return sendPhoto();
    }
    if (step === 1) {
      const dateProblem = eventDateError(foundDate);
      if (dateProblem) return setError(dateProblem);
      if (!municipality) return setError("Seleccione o município.");
      const textProblem =
        textError(neighbourhood) ||
        textError(landmark, { optional: true }) ||
        textError(description, { min: 3, optional: true });
      if (textProblem) return setError(textProblem);
      return saveDetails();
    }
    if (step === 2) return saveFields();
    if (!truthful) return setError("Confirme que os dados são verdadeiros.");
    return submit();
  };

  if (done) {
    const published = done === "publicado" || done === "com_correspondencia";
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CardContent className="flex flex-col items-center p-8">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
            <ShieldCheck className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-xl font-bold">
            {published ? "Achado publicado" : "Achado em verificação"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            O registo{" "}
            <span className="font-medium text-foreground">{code}</span>{" "}
            {published
              ? "foi publicado com o número oculto e o nome mascarado. A fotografia original continua privada."
              : "foi recebido e será revisto pela equipa antes de ser publicado. A fotografia continua privada."}
          </p>
          <div className="mt-8 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={() => router.push(`/cidadao/documentos/${code}`)}>
              Ver o registo
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/cidadao/meus-documentos")}
            >
              Os meus documentos
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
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
                i < step && "bg-success/10 text-success",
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
              Fotografias nítidas melhoram o reconhecimento. A original nunca é
              publicada.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle size="16" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {step === 0 && (
            <div>
              <input
                id="achado-file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => acceptFile(e.target.files?.[0])}
              />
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
                      <CameraButton
                        size="sm"
                        label="Câmara"
                        onPhoto={acceptFile}
                      />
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
                          setPhoto(null);
                        }}
                      >
                        <Trash2 size="16" /> Remover
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <label
                    htmlFor="achado-file"
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={onDrop}
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-8 py-16 text-center transition-colors space-y-4",
                      dragOver
                        ? "border-primary bg-primary-soft/50"
                        : "border-border hover:border-primary/50 hover:bg-secondary/50",
                    )}
                  >
                    <UploadCloud size="40" className="text-foreground" />
                    <div className="space-y-2">
                      <p className="font-medium">Seleccionar fotografia</p>
                      <p className="text-sm text-muted-foreground">
                        ou arraste e largue o ficheiro aqui
                      </p>
                      <p className="text-xs text-muted-foreground">
                        JPG, PNG ou WebP
                      </p>
                    </div>
                  </label>
                  <CameraButton className="w-full" onPhoto={acceptFile} />
                </div>
              )}
            </div>
          )}
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de documento</Label>
                <Select value={typeId} onValueChange={setTypeId}>
                  <SelectTrigger id="type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nao_sei">Não sei identificar</SelectItem>
                    {types.data?.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.name}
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
                  min={MIN_EVENT_DATE}
                  max={todayLuanda()}
                  value={foundDate}
                  onChange={(e) => setFoundDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="municipality">Município</Label>
                <Select value={municipality} onValueChange={setMunicipality}>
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
                  value={neighbourhood}
                  onChange={(e) => setNeighbourhood(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="landmark">Ponto de referência (opcional)</Label>
                <Input
                  id="landmark"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Ex.: junto ao mercado"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">
                  Descrição adicional (opcional)
                </Label>
                <Textarea
                  id="description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  A descrição é pública: não inclua nomes, números nem
                  contactos.
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {!reviewing ? (
                <>
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="consent"
                      className="mt-2"
                      checked={consent}
                      onCheckedChange={(v) => setConsent(v === true)}
                    />
                    <label
                      htmlFor="consent"
                      className="text-sm leading-relaxed text-muted-foreground"
                    >
                      Autorizo a leitura automática da fotografia, que pode usar
                      um serviço externo.
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={read} disabled={!consent || Boolean(busy)}>
                      <ScanText size="16" /> Ler o documento
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setManual(true)}
                      disabled={Boolean(busy)}
                    >
                      Preencher à mão
                    </Button>
                  </div>
                  {reviewRule && (
                    <p className="text-sm text-muted-foreground">
                      Se preencher à mão, o registo não é publicado de imediato:
                      um administrador tem de o validar primeiro.
                    </p>
                  )}
                </>
              ) : (
                <>
                  {needsReview && (
                    <Alert className="border-warning/40 bg-warning/15 text-foreground">
                      <AlertCircle size="16" />
                      <AlertDescription>
                        <p>
                          {reading
                            ? "A leitura não reconheceu o tipo de documento nesta fotografia."
                            : "Está a preencher sem leitura automática."}{" "}
                          Pode continuar, mas o registo só será publicado depois
                          de um administrador o validar.
                        </p>
                        <Button
                          variant="link"
                          className="h-auto p-0"
                          onClick={() => {
                            setPhoto(null);
                            setError("");
                            setStep(0);
                          }}
                        >
                          Tirar outra fotografia
                        </Button>
                      </AlertDescription>
                    </Alert>
                  )}
                  {reading &&
                    (TYPE_MESSAGES[reading.type_status] ||
                      reading.warnings.length > 0 ||
                      reading.error) && (
                      <Alert className="border-primary/40 bg-primary-soft text-foreground">
                        <ScanText size="16" />
                        <AlertDescription>
                          {[
                            reading.error,
                            TYPE_MESSAGES[reading.type_status],
                            ...reading.warnings.map((w) => w.message),
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        </AlertDescription>
                      </Alert>
                    )}
                  <div className="space-y-2">
                    <Label htmlFor="review-type">Tipo de documento</Label>
                    <Select
                      value={type ? typeId : ""}
                      onValueChange={setTypeId}
                    >
                      <SelectTrigger id="review-type" className="w-full">
                        <SelectValue placeholder="Escolha o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        {types.data?.map((t) => (
                          <SelectItem key={t.id} value={String(t.id)}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {(
                    [
                      {
                        key: "nome",
                        label: "Nome completo",
                        value: name,
                        set: setName,
                        example: "",
                      },
                      {
                        key: "numero",
                        label: "Número do documento",
                        value: number,
                        set: setNumber,
                        example: type?.number_format.example ?? "",
                      },
                    ] as const
                  ).map((field) => {
                    const suggestion = reading?.suggestions.find(
                      (s) => s.key === field.key,
                    );
                    return (
                      <div key={field.key} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor={field.key}>{field.label}</Label>
                          {suggestion && (
                            <Badge variant="secondary">
                              {suggestion.low_confidence
                                ? "Confirme com atenção"
                                : "Lido automaticamente"}
                            </Badge>
                          )}
                        </div>
                        <Input
                          id={field.key}
                          value={field.value}
                          placeholder={field.example}
                          autoComplete="off"
                          spellCheck={false}
                          onChange={(e) => field.set(e.target.value)}
                        />
                      </div>
                    );
                  })}
                  <p className="text-xs text-muted-foreground">
                    Compare com a fotografia e corrija o que for preciso.
                  </p>
                  {preview && (
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-secondary">
                      <Image
                        src={preview}
                        alt="Fotografia carregada"
                        fill
                        sizes="600px"
                        className="object-contain"
                        unoptimized
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 text-sm">
              <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                {[
                  ["Tipo", type?.name],
                  ["Nome", name],
                  ["Número", number.toUpperCase()],
                  ["Data do achado", foundDate && formatDatePt(foundDate)],
                  [
                    "Município",
                    municipalities.data?.find(
                      (m) => String(m.id) === municipality,
                    )?.name,
                  ],
                  ["Bairro", neighbourhood],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-medium">{value || "—"}</dd>
                  </div>
                ))}
              </dl>
              <div className="rounded-lg border border-border p-4 text-muted-foreground">
                O número nunca é publicado, o nome aparece mascarado e a
                fotografia original fica privada.
                {reviewRule
                  ? " Se não for possível tapar os dados na imagem, a equipa revê o registo antes de o publicar."
                  : " Se não for possível tapar os dados na imagem, o registo é publicado sem fotografia."}
              </div>
              {needsReview && (
                <Alert className="border-warning/40 bg-warning/15 text-foreground">
                  <AlertCircle size="16" />
                  <AlertDescription>
                    Este registo vai ficar em verificação até um administrador o
                    validar.
                  </AlertDescription>
                </Alert>
              )}
              <div className="flex items-start gap-2">
                <Checkbox
                  id="truthful"
                  className="mt-2"
                  checked={truthful}
                  onCheckedChange={(v) => setTruthful(v === true)}
                />
                <label
                  htmlFor="truthful"
                  className="leading-relaxed text-muted-foreground"
                >
                  Confirmo que os dados são verdadeiros.
                </label>
              </div>
            </div>
          )}

          {busy && (
            <p
              role="status"
              className="flex items-center gap-2 text-sm text-muted-foreground"
            >
              <Loader2 size="16" className="animate-spin" /> {busy}
            </p>
          )}

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() =>
                step === 0 ? router.back() : setStep((s) => s - 1)
              }
              disabled={Boolean(busy)}
            >
              <ArrowLeft size="16" /> Anterior
            </Button>
            {(step !== 2 || reviewing) && (
              <Button onClick={next} disabled={Boolean(busy)}>
                {step === 3 ? (
                  "Registar"
                ) : (
                  <>
                    Continuar <ArrowRight size="16" />
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
