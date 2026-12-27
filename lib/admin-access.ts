import type { Permission } from "./api/types";

/** Área do painel → permissão exigida. "admin" = só o administrador. */
const RULES: Record<string, Permission | "admin"> = {
  "/admin/documentos": "analisar_documentos",
  "/admin/ocr": "analisar_documentos",
  "/admin/pedidos": "validar_pedidos",
  "/admin/entregas": "confirmar_entregas",
  "/admin/instituicoes": "gerir_pontos_recolha",
  "/admin/utilizadores": "admin",
  "/admin/auditoria": "admin",
  "/admin/configuracoes": "admin",
};

export function canOpen(
  path: string,
  isAdministrator: boolean,
  can: (p: Permission) => boolean,
) {
  const entry = Object.entries(RULES).find(
    ([base]) => path === base || path.startsWith(`${base}/`),
  );
  if (!entry) return true;
  const rule = entry[1];
  return rule === "admin" ? isAdministrator : can(rule);
}
