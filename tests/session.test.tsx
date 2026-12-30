import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import EntrarPage from '@/app/(public)/entrar/page';
import { RequireAuth } from '@/components/auth/require-auth';
import { account, api, fail, nav, ok, renderApp, server, signedIn, startServer } from './support/server';

startServer();

const guarded = (area: 'citizen' | 'staff') => (
  <RequireAuth area={area}>
    <p>conteúdo protegido</p>
  </RequireAuth>
);

describe('guardas', () => {
  it('manda o visitante para o login e guarda o destino', async () => {
    nav.pathname = '/cidadao/pedidos';
    server.use(signedIn(null));
    renderApp(guarded('citizen'));
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith('/entrar?next=%2Fcidadao%2Fpedidos'));
    expect(screen.queryByText('conteúdo protegido')).toBeNull();
  });

  it('não deixa um cidadão entrar no painel', async () => {
    nav.pathname = '/admin';
    server.use(signedIn(account()));
    renderApp(guarded('staff'));
    expect(await screen.findByText('Sem acesso')).toBeTruthy();
  });

  it.each([
    ['/admin/entregas', true],
    ['/admin/pedidos', false],
    ['/admin/utilizadores', false],
  ])('operador só de entregas em %s: entra = %s', async (path, allowed) => {
    nav.pathname = path;
    server.use(signedIn(account('operador', ['confirmar_entregas'])));
    renderApp(guarded('staff'));
    expect(await screen.findByText(allowed ? 'conteúdo protegido' : 'Sem acesso')).toBeTruthy();
  });
});

describe('login', () => {
  const submit = () => {
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'ana@example.ao' } });
    fireEvent.change(document.querySelector('#password')!, { target: { value: 'Teste12345' } });
    fireEvent.submit(document.querySelector('form')!);
  };

  it('mostra a mensagem da API quando as credenciais falham', async () => {
    server.use(signedIn(null), http.post(api('/auth/login'), () => fail(422, 'Email ou palavra-passe incorrectos.')));
    renderApp(<EntrarPage />);
    submit();
    expect(await screen.findByText('Email ou palavra-passe incorrectos.')).toBeTruthy();
    expect(nav.push).not.toHaveBeenCalled();
  });

  it('leva o cidadão à sua área', async () => {
    server.use(signedIn(null), http.post(api('/auth/login'), () => ok({ user: account() })));
    renderApp(<EntrarPage />);
    submit();
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith('/cidadao'));
  });
});
