"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { errorMessage } from "@/lib/api/client";

interface Props {
  label: string;
  title: string;
  description: string;
  variant?: ButtonProps["variant"];
  /** Campos do diálogo; `ready` indica se já se pode confirmar. */
  children?: React.ReactNode;
  ready?: boolean;
  onConfirm: () => Promise<unknown>;
  onOpen?: () => void;
}

/** Confirmação de uma acção da equipa, com o erro da API junto do botão. */
export function ActionDialog({
  label,
  title,
  description,
  variant,
  children,
  ready = true,
  onConfirm,
  onOpen,
}: Props) {
  const [open, setOpen] = useState(false);
  const run = useMutation({
    mutationFn: onConfirm,
    onSuccess: () => setOpen(false),
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) onOpen?.();
        run.reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant={variant}>{label}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        {run.isError && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage(run.error)}
          </p>
        )}
        <Button
          variant={variant}
          disabled={!ready || run.isPending}
          onClick={() => run.mutate()}
        >
          {run.isPending && <Loader2 size="16" className="animate-spin" />}
          Confirmar
        </Button>
      </DialogContent>
    </Dialog>
  );
}
