import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import type { Permission, Role, User } from '@/lib/api/types';
import { AuthProvider } from '@/lib/auth-context';

export const url = (path: string) => `http://localhost:3000${path}`;
export const api = (path: string) => url(`/api/v1${path}`);
export const ok = (data: unknown) => HttpResponse.json({ success: true, message: '', data });
export const fail = (status: number, message: string) =>
  HttpResponse.json({ success: false, message, errors: {} }, { status });
export const page = <T,>(items: T[]) =>
  ok({ items, meta: { current_page: 1, last_page: 1, per_page: 10, total: items.length } });

export const nav = {
  pathname: '/',
  push: vi.fn(),
  replace: vi.fn(),
  reset() {
    this.pathname = '/';
    this.push.mockReset();
    this.replace.mockReset();
  },
};

export const server = setupServer(
  http.get(url('/sanctum/csrf-cookie'), () => {
    document.cookie = 'XSRF-TOKEN=teste';
    return new HttpResponse(null, { status: 204 });
  }),
);

/** Chamar no topo dos ficheiros de teste que usam este servidor. */
export function startServer() {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());
}

export function account(role: Role = 'cidadao', permissions: Permission[] = []): User {
  return {
    id: 1, name: 'Ana Teste', email: 'ana@example.ao', phone: null, role, permissions,
    notify_by_email: true, created_at: '2026-01-01T00:00:00Z',
  };
}

export const signedIn = (user: User | null) =>
  http.get(api('/me'), () => (user ? ok({ user }) : fail(401, 'Sem sessão.')));

export function renderApp(ui: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AuthProvider>{ui}</AuthProvider>
    </QueryClientProvider>,
  );
}
