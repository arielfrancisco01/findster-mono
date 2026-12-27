import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { canOpen } from '@/lib/admin-access';
import { api, ApiRequestError } from '@/lib/api/client';
import { searchByNumber } from '@/lib/api/search';
import { isValidNumber, normalizeNumber } from '@/lib/document-number';
import { formatDatePt, formatZone } from '@/lib/format';
import { safeNext } from '@/lib/redirect';

// Tem de correr antes de o cliente ser importado.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3000';
});

const url = (path: string) => `http://localhost:3000${path}`;
const server = setupServer(
  http.get(url('/sanctum/csrf-cookie'), () => {
    document.cookie = 'XSRF-TOKEN=abc%3D';
    return new HttpResponse(null, { status: 204 });
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  document.cookie = 'XSRF-TOKEN=; max-age=0';
});
afterAll(() => server.close());

describe('cliente da API', () => {
  it('pede o CSRF e envia o cabeçalho descodificado nas escritas', async () => {
    server.use(
      http.post(url('/api/v1/x'), ({ request }) =>
        HttpResponse.json({ data: request.headers.get('X-XSRF-TOKEN') }),
      ),
    );
    await expect(api('/x', { method: 'POST' })).resolves.toBe('abc=');
  });

  it('repete uma única vez depois de um 419', async () => {
    let calls = 0;
    server.use(
      http.post(url('/api/v1/x'), () => {
        calls += 1;
        return HttpResponse.json({ message: 'expirado' }, { status: 419 });
      }),
    );
    await expect(api('/x', { method: 'POST' })).rejects.toMatchObject({ status: 419 });
    expect(calls).toBe(2);
  });

  it('avisa quando recebe 401 e expõe os erros 422', async () => {
    const onUnauthorized = vi.fn();
    window.addEventListener('findster:unauthorized', onUnauthorized);
    server.use(
      http.get(url('/api/v1/a'), () => HttpResponse.json({ message: 'x' }, { status: 401 })),
      http.get(url('/api/v1/b'), () =>
        HttpResponse.json({ message: 'inválido', errors: { email: ['Em uso.'] } }, { status: 422 }),
      ),
    );
    await expect(api('/a')).rejects.toBeInstanceOf(ApiRequestError);
    await expect(api('/b')).rejects.toMatchObject({ errors: { email: ['Em uso.'] } });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});

describe('navegação', () => {
  it('só aceita destinos internos', () => {
    expect(safeNext('/cidadao/pedidos')).toBe('/cidadao/pedidos');
    expect(safeNext('//exemplo.com')).toBeNull();
    expect(safeNext('https://exemplo.com')).toBeNull();
  });

  it('respeita as permissões do painel', () => {
    const can = (p: string) => p === 'validar_pedidos';
    expect(canOpen('/admin/pedidos', false, can)).toBe(true);
    expect(canOpen('/admin/documentos', false, can)).toBe(false);
    expect(canOpen('/admin/utilizadores', false, can)).toBe(false);
  });
});

describe('procura por número', () => {
  const format = { pattern: '^LD\\d{6}$', example: 'LD-123143', hint: '', hyphen: true };

  it('normaliza antes de validar', () => {
    expect(normalizeNumber(' ld-123 143 ')).toBe('LD123143');
    expect(isValidNumber('ld-123143', format)).toBe(true);
    expect(isValidNumber('123', format)).toBe(false);
  });

  it('envia o número no corpo e nunca no URL', async () => {
    let seen = { url: '', body: '' };
    server.use(
      http.post(url('/api/v1/found/search'), async ({ request }) => {
        seen = { url: request.url, body: await request.text() };
        return HttpResponse.json({ data: { results: [], alert_code: null } });
      }),
    );
    await searchByNumber({ document_type_id: 1, number: 'LD123143' });
    expect(seen.url).not.toContain('LD123143');
    expect(seen.body).toContain('LD123143');
  });
});

describe('apresentação', () => {
  it('formata datas e zonas', () => {
    expect(formatDatePt('2026-12-05')).toBe('05/12/2026');
    expect(formatDatePt('2026-12-31T23:30:00Z')).toBe('01/01/2027');
    expect(formatZone(null, null)).toBe('não indicada');
  });
});
