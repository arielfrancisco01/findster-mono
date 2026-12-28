/**
 * Passa o tipo e o número da procura para «Avisar-me». Fica só em memória:
 * o número nunca vai para o URL nem para o armazenamento do navegador.
 */
let draft: { typeId: string; number: string } | null = null;

export const setAlertDraft = (value: { typeId: string; number: string }) => {
  draft = value;
};

export function takeAlertDraft() {
  const value = draft;
  draft = null;
  return value;
}
