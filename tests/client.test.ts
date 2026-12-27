import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:3000");
const { api, ApiRequestError } = await import("@/lib/api/client");
const { canOpen } = await import("@/lib/admin-access");
const { safeNext } = await import("@/lib/redirect");

const url = (path: string) => `http://localhost:3000${path}`;
const server = setupServer(
  http.get(url("/sanctum/csrf-cookie"), () => {
    document.cookie = "XSRF-TOKEN=abc%3D";
    return new HttpResponse(null, { status: 204 });
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  document.cookie = "XSRF-TOKEN=; max-age=0";
});
afterAll(() => server.close());

describe("cliente da API", () => {
  it("pede o CSRF e envia o cabeçalho descodificado nas escritas", async () => {
    server.use(
      http.post(url("/api/v1/x"), ({ request }) =>
        HttpResponse.json({ data: request.headers.get("X-XSRF-TOKEN") }),
      ),
    );
    await expect(api("/x", { method: "POST" })).resolves.toBe("abc=");
  });

  it("repete uma única vez depois de um 419", async () => {
    let calls = 0;
    server.use(
      http.post(url("/api/v1/x"), () => {
        calls += 1;
        return HttpResponse.json({ message: "expirado" }, { status: 419 });
      }),
    );
    await expect(api("/x", { method: "POST" })).rejects.toMatchObject({
      status: 419,
    });
    expect(calls).toBe(2);
  });

  it("avisa quando recebe 401 e expõe os erros 422", async () => {
    const onUnauthorized = vi.fn();
    window.addEventListener("findster:unauthorized", onUnauthorized);
    server.use(
      http.get(url("/api/v1/a"), () =>
        HttpResponse.json({ message: "x" }, { status: 401 }),
      ),
      http.get(url("/api/v1/b"), () =>
        HttpResponse.json(
          { message: "inválido", errors: { email: ["Em uso."] } },
          { status: 422 },
        ),
      ),
    );
    await expect(api("/a")).rejects.toBeInstanceOf(ApiRequestError);
    await expect(api("/b")).rejects.toMatchObject({
      errors: { email: ["Em uso."] },
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});

describe("navegação", () => {
  it("só aceita destinos internos", () => {
    expect(safeNext("/cidadao/pedidos")).toBe("/cidadao/pedidos");
    expect(safeNext("//exemplo.com")).toBeNull();
    expect(safeNext("https://exemplo.com")).toBeNull();
  });

  it("respeita as permissões do painel", () => {
    const can = (p: string) => p === "validar_pedidos";
    expect(canOpen("/admin/pedidos", false, can)).toBe(true);
    expect(canOpen("/admin/documentos", false, can)).toBe(false);
    expect(canOpen("/admin/utilizadores", false, can)).toBe(false);
  });
});
