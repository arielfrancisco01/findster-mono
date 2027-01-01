/**
 * Regras dos formulários, iguais às da API (que continua a ser quem decide).
 * Cada função devolve a mensagem de erro, ou "" se o valor é aceite.
 */
export const MIN_EVENT_DATE = "2000-01-01";

/** Hoje em Luanda, em aaaa-mm-dd. */
export const todayLuanda = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Luanda" }).format(
    new Date(),
  );

const count = (value: string, pattern: RegExp) =>
  value.match(pattern)?.length ?? 0;

export function nameError(value: string): string {
  const name = value.trim();
  return /^\p{L}[\p{L}\p{M} .'’-]*$/u.test(name) && count(name, /\p{L}/gu) >= 3
    ? ""
    : "Indique um nome válido, com pelo menos três letras (sem números nem símbolos).";
}

/** Texto livre: tem de ter letras ou números, não só símbolos. */
export function textError(
  value: string,
  { min = 2, optional = false } = {},
): string {
  const text = value.trim();
  if (!text) return optional ? "" : "Preencha este campo.";
  return count(text, /[\p{L}\p{N}]/gu) >= min
    ? ""
    : `Escreva um texto válido, com pelo menos ${min} ${min === 1 ? "letra ou número" : "letras ou números"}.`;
}

/** Vazio é aceite: o telefone é sempre opcional. */
export function phoneError(value: string, { landline = false } = {}): string {
  const digits = value.replace(/[\s-]+/g, "");
  if (!digits) return "";
  return new RegExp(`^(\\+244|00244)?${landline ? "[29]" : "9"}\\d{8}$`).test(
    digits,
  )
    ? ""
    : "Telefone inválido. Exemplo: +244 923 000 000.";
}

export function emailError(value: string): string {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
    ? ""
    : "Indique um email válido.";
}

export function passwordError(value: string): string {
  return value.length >= 8 && /\p{L}/u.test(value) && /\d/.test(value)
    ? ""
    : "A palavra-passe deve ter pelo menos 8 caracteres, com letras e números.";
}

/** Data de um acontecimento (perda, achado): nunca no futuro. */
export function eventDateError(
  value: string,
  { optional = false } = {},
): string {
  if (!value) return optional ? "" : "Indique a data.";
  if (value > todayLuanda()) return "A data não pode ser no futuro.";
  return value < MIN_EVENT_DATE ? "Data demasiado antiga." : "";
}
