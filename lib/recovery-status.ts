import type { MatchClassification, RecoveryStatus } from "./api/types";

export const RECOVERY_STATUS: Record<
  RecoveryStatus,
  { label: string; className: string }
> = {
  pendente: {
    label: "Pendente",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  em_analise: {
    label: "Em análise",
    className: "bg-blue-50 text-blue-800 border-blue-200",
  },
  aguarda_informacao: {
    label: "Aguarda a sua resposta",
    className: "bg-orange-50 text-orange-800 border-orange-200",
  },
  aprovado: {
    label: "Aprovado",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  rejeitado: {
    label: "Rejeitado",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  concluido: {
    label: "Concluído",
    className: "bg-secondary text-foreground border-border",
  },
  cancelado: {
    label: "Cancelado",
    className: "bg-secondary text-muted-foreground border-border",
  },
};

/** A classe nunca vem acompanhada de pontuação. */
export const MATCH_LABEL: Partial<Record<MatchClassification, string>> = {
  forte: "Correspondência forte",
  provavel: "Correspondência provável",
};

export const OPEN_STATUSES: RecoveryStatus[] = [
  "pendente",
  "em_analise",
  "aguarda_informacao",
  "aprovado",
];
