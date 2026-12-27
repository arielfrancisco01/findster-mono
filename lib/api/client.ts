export class ApiRequestError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: Record<string, string[]> = {},
    public retryAfter: number | null = null,
  ) {
    super(message);
  }
}

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

function xsrfToken(): string | null {
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export const csrf = () =>
  fetch(`${BASE}/sanctum/csrf-cookie`, { credentials: "include" });

export async function api<T>(
  path: string,
  init: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
  } = {},
  retried = false,
): Promise<T> {
  const method = init.method ?? "GET";
  const writes = method !== "GET";
  if (writes && !xsrfToken()) await csrf();

  const headers: Record<string, string> = { Accept: "application/json" };
  const token = xsrfToken();
  if (writes && token) headers["X-XSRF-TOKEN"] = token;

  let body: BodyInit | undefined;
  if (init.body instanceof FormData) {
    body = init.body;
  } else if (init.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(init.body);
  }

  const res = await fetch(`${BASE}/api/v1${path}`, {
    method,
    headers,
    body,
    credentials: "include",
  });

  if (res.status === 419 && !retried) {
    await csrf();
    return api<T>(path, init, true);
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    if (res.status === 401)
      window.dispatchEvent(new Event("findster:unauthorized"));
    throw new ApiRequestError(
      res.status,
      json?.message ?? "Não foi possível contactar o servidor.",
      json?.errors ?? {},
      Number(res.headers.get("Retry-After")) || null,
    );
  }
  return json.data as T;
}

/** Converte os erros 422 em { campo: primeira mensagem }. */
export function fieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiRequestError)) return {};
  return Object.fromEntries(
    Object.entries(error.errors).map(([field, list]) => [field, list[0]]),
  );
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) {
    const details = Object.values(error.errors).flat();
    return details.length ? details.join(" ") : error.message;
  }
  return "Não foi possível contactar o servidor. Tente novamente.";
}
