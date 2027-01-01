"use client";

import { textError } from "@/lib/validation";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2 } from "lucide-react";
import { LoadError, Loading } from "@/components/documents/list-state";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/client";
import { createRecoveryRequest, getQuestions } from "@/lib/api/recovery";
import { useClaimState } from "@/lib/use-claim-state";

/** «É este?»: perguntas de verificação do servidor e criação do pedido. */
export function ClaimDialog({
  foundCode,
  lostCode,
}: {
  foundCode: string;
  lostCode?: string | null;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");
  const [incomplete, setIncomplete] = useState(false);
  const [problem, setProblem] = useState("");
  const claim = useClaimState(foundCode);

  const questions = useQuery({
    queryKey: ["questions", foundCode],
    queryFn: () => getQuestions(foundCode),
    enabled: open,
    staleTime: 0,
  });
  const create = useMutation({
    mutationFn: createRecoveryRequest,
    onSuccess: (request) => {
      queryClient.invalidateQueries({ queryKey: ["recovery"] });
      router.push(`/cidadao/pedidos/${request.code}`);
    },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const list = questions.data?.questions ?? [];
    if (list.some((q) => !answers[q.id]?.trim())) return setIncomplete(true);
    const invalid =
      list.map((q) => textError(answers[q.id], { min: 1 })).find(Boolean) ||
      textError(message, { optional: true });
    setProblem(invalid);
    if (invalid) return;
    setIncomplete(false);
    create.mutate({
      found_code: foundCode,
      lost_code: lostCode || undefined,
      message: message.trim() || undefined,
      answers: list.map((q) => ({
        question_id: q.id,
        answer: answers[q.id].trim(),
      })),
    });
  };

  if (claim.requestCode) {
    return (
      <Button asChild variant="outline" className="w-full sm:w-auto">
        <Link href={`/cidadao/pedidos/${claim.requestCode}`}>
          Ver o meu pedido ({claim.requestCode})
        </Link>
      </Button>
    );
  }
  if (claim.ownDocument) {
    return (
      <p className="text-sm text-muted-foreground">
        Foi você que registou este achado, por isso não pode pedir a sua
        recuperação.
      </p>
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        create.reset();
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto" disabled={claim.loading}>
          É este? Pedir recuperação
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Pedir a recuperação</DialogTitle>
          <DialogDescription>
            Responda para a equipa confirmar que o documento é seu. A entrega é
            feita num ponto de recolha.
          </DialogDescription>
        </DialogHeader>
        {questions.isPending ? (
          <Loading />
        ) : questions.isError ? (
          <LoadError
            message={errorMessage(questions.error)}
            onRetry={() => questions.refetch()}
          />
        ) : (
          <form onSubmit={submit} className="space-y-4" noValidate>
            {(create.isError || incomplete || problem) && (
              <Alert variant="destructive">
                <AlertCircle size="16" />
                <AlertDescription>
                  {incomplete
                    ? "Responda a todas as perguntas."
                    : problem || errorMessage(create.error)}
                </AlertDescription>
              </Alert>
            )}
            {questions.data.questions.map((q) => (
              <div key={q.id} className="space-y-2">
                <Label htmlFor={`q-${q.id}`}>{q.question}</Label>
                <Textarea
                  id={`q-${q.id}`}
                  rows={2}
                  value={answers[q.id] ?? ""}
                  onChange={(e) =>
                    setAnswers((a) => ({ ...a, [q.id]: e.target.value }))
                  }
                />
              </div>
            ))}
            <div className="space-y-2">
              <Label htmlFor="claim-message">
                Mensagem para a equipa (opcional)
              </Label>
              <Textarea
                id="claim-message"
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={create.isPending}
            >
              {create.isPending && (
                <Loader2 size="16" className="animate-spin" />
              )}
              Enviar pedido
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
