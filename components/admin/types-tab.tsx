"use client";

import { FieldError } from "@/components/forms/field-error";
import { textError } from "@/lib/validation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ActionDialog } from "@/components/admin/action-dialog";
import { LoadError, Loading } from "@/components/documents/list-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { errorMessage } from "@/lib/api/client";
import {
  adminTypes,
  createQuestion,
  deleteQuestion,
  typeQuestions,
  updateQuestion,
  updateType,
} from "@/lib/api/manage";
import type { AdminDocumentType, AdminQuestion } from "@/lib/api/types";

function Question({
  question,
  onSaved,
}: {
  question: AdminQuestion;
  onSaved: () => Promise<unknown>;
}) {
  const [text, setText] = useState(question.question);
  const toggle = useMutation({
    mutationFn: () =>
      updateQuestion(question.id, { is_active: !question.is_active }),
    onSuccess: onSaved,
  });
  return (
    <li className="flex flex-wrap items-center gap-3 text-sm">
      <span
        className={
          question.is_active
            ? "flex-1"
            : "flex-1 text-muted-foreground line-through"
        }
      >
        {question.question}
      </span>
      <Switch
        aria-label={`Activa: ${question.question}`}
        checked={question.is_active}
        disabled={toggle.isPending}
        onCheckedChange={() => toggle.mutate()}
      />
      <ActionDialog
        label="Editar"
        variant="outline"
        title="Editar pergunta"
        description="A pergunta é mostrada a quem pede a recuperação."
        onOpen={() => setText(question.question)}
        ready={!textError(text, { min: 5 })}
        onConfirm={async () => {
          await updateQuestion(question.id, { question: text.trim() });
          await onSaved();
        }}
      >
        <Input
          aria-label="Pergunta"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <FieldError message={textError(text, { min: 5, optional: true })} />
      </ActionDialog>
      <ActionDialog
        label="Eliminar"
        variant="ghost"
        title="Eliminar pergunta?"
        description="Os pedidos já feitos mantêm as respostas."
        onConfirm={async () => {
          await deleteQuestion(question.id);
          await onSaved();
        }}
      />
    </li>
  );
}

function TypeCard({ type }: { type: AdminDocumentType }) {
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [form, setForm] = useState({
    name: "",
    pattern: "",
    example: "",
    hint: "",
  });
  const questions = useQuery({
    queryKey: ["admin", "questions", type.id],
    queryFn: () => typeQuestions(type.id),
    staleTime: 0,
  });
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "types"] }),
      queryClient.invalidateQueries({
        queryKey: ["admin", "questions", type.id],
      }),
      queryClient.invalidateQueries({ queryKey: ["meta", "types"] }),
    ]);
  const toggle = useMutation({
    mutationFn: () => updateType(type.id, { is_active: !type.is_active }),
    onSuccess: refresh,
  });
  const add = useMutation({
    mutationFn: () => createQuestion(type.id, text.trim()),
    onSuccess: () => {
      setText("");
      return refresh();
    },
  });
  const failure = toggle.error ?? add.error;
  const typeProblem =
    textError(form.name, { min: 3 }) ||
    textError(form.example, { optional: true }) ||
    textError(form.hint, { min: 3, optional: true });
  const fields = [
    ["name", "Nome"],
    ["pattern", "Padrão do número (expressão regular)"],
    ["example", "Exemplo"],
    ["hint", "Dica"],
  ] as const;

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base">{type.name}</CardTitle>
          <p className="text-xs text-muted-foreground">
            {type.number_format.example
              ? `Exemplo: ${type.number_format.example} · `
              : ""}
            {type.documents_count ?? 0} registos
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ActionDialog
            label="Editar tipo"
            variant="outline"
            title={`Editar ${type.name}`}
            description="O padrão valida o número no navegador e no servidor."
            onOpen={() =>
              setForm({
                name: type.name,
                pattern: type.number_format.pattern,
                example: type.number_format.example ?? "",
                hint: type.number_format.hint,
              })
            }
            ready={Boolean(form.pattern.trim()) && !typeProblem}
            onConfirm={async () => {
              await updateType(type.id, {
                name: form.name.trim(),
                number_format: {
                  pattern: form.pattern.trim(),
                  example: form.example.trim() || null,
                  hint: form.hint.trim() || null,
                },
              });
              await refresh();
            }}
          >
            <div className="space-y-3">
              <FieldError message={form.name ? typeProblem : ""} />
              {fields.map(([key, label]) => (
                <div key={key} className="space-y-1">
                  <Label htmlFor={`type-${key}`}>{label}</Label>
                  <Input
                    id={`type-${key}`}
                    value={form[key]}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, [key]: e.target.value }))
                    }
                  />
                </div>
              ))}
            </div>
          </ActionDialog>
          <label className="flex items-center gap-2 text-sm">
            Activo
            <Switch
              aria-label={`Activo: ${type.name}`}
              checked={type.is_active}
              disabled={toggle.isPending}
              onCheckedChange={() => toggle.mutate()}
            />
          </label>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <h3 className="text-sm font-medium">Perguntas de verificação</h3>
        {questions.isPending ? (
          <Loading />
        ) : questions.isError ? (
          <LoadError
            message={errorMessage(questions.error)}
            onRetry={() => questions.refetch()}
          />
        ) : (
          <ul className="space-y-3">
            {questions.data.map((q) => (
              <Question key={q.id} question={q} onSaved={refresh} />
            ))}
          </ul>
        )}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!textError(text, { min: 5 })) add.mutate();
          }}
        >
          <Input
            aria-label={`Nova pergunta: ${type.name}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Nova pergunta"
          />
          <Button
            type="submit"
            variant="outline"
            disabled={Boolean(textError(text, { min: 5 })) || add.isPending}
          >
            Adicionar
          </Button>
        </form>
        {failure && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage(failure)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function TypesTab() {
  const list = useQuery({
    queryKey: ["admin", "types"],
    queryFn: adminTypes,
    staleTime: 0,
  });
  if (list.isPending) return <Loading />;
  if (list.isError)
    return (
      <LoadError
        message={errorMessage(list.error)}
        onRetry={() => list.refetch()}
      />
    );
  return (
    <div className="space-y-6">
      {list.data.map((type) => (
        <TypeCard key={type.id} type={type} />
      ))}
    </div>
  );
}
