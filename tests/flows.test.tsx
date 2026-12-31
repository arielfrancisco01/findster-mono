import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { RequestReview } from '@/app/admin/pedidos/[code]/view';
import { ClaimDialog } from '@/components/recovery/claim-dialog';
import type { AdminRecoveryDetail, RecoveryStatus } from '@/lib/api/types';
import { account, api, nav, ok, page, renderApp, server, signedIn, startServer } from './support/server';

startServer();

const mine = (documents: { code: string }[] = [], requests: unknown[] = []) => [
  signedIn(account()),
  http.get(api('/me/documents'), () => page(documents)),
  http.get(api('/me/recovery-requests'), () => page(requests)),
];
const claimButton = () => screen.queryByRole('button', { name: /É este/ });

describe('«É este?»', () => {
  it('não se oferece a quem registou o achado', async () => {
    server.use(...mine([{ code: 'A-1' }]));
    renderApp(<ClaimDialog foundCode="A-1" />);
    expect(await screen.findByText(/Foi você que registou/)).toBeTruthy();
    expect(claimButton()).toBeNull();
  });

  it('mostra o pedido em curso em vez de criar outro', async () => {
    server.use(...mine([], [{ code: 'R-7', status: 'pendente', found: { code: 'A-1' } }]));
    renderApp(<ClaimDialog foundCode="A-1" />);
    const link = await screen.findByRole('link', { name: /R-7/ });
    expect(link.getAttribute('href')).toBe('/cidadao/pedidos/R-7');
  });

  it('volta a permitir o pedido depois de um cancelamento', async () => {
    server.use(...mine([], [{ code: 'R-7', status: 'cancelado', found: { code: 'A-1' } }]));
    renderApp(<ClaimDialog foundCode="A-1" />);
    await waitFor(() => expect(claimButton()?.hasAttribute('disabled')).toBe(false));
  });

  it('exige todas as respostas antes de enviar', async () => {
    let sent: unknown;
    server.use(
      ...mine(),
      http.get(api('/found/A-1/verification-questions'), () => ok({ questions: [{ id: 3, question: 'Cor da capa?' }] })),
      http.post(api('/recovery-requests'), async ({ request }) => {
        sent = await request.json();
        return ok({ request: { code: 'R-9' } });
      }),
    );
    renderApp(<ClaimDialog foundCode="A-1" />);
    await waitFor(() => expect(claimButton()?.hasAttribute('disabled')).toBe(false));
    fireEvent.click(claimButton()!);

    const field = await screen.findByLabelText('Cor da capa?');
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }));
    expect(screen.getByText('Responda a todas as perguntas.')).toBeTruthy();
    expect(sent).toBeUndefined();

    fireEvent.change(field, { target: { value: ' Azul ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith('/cidadao/pedidos/R-9'));
    expect(sent).toEqual({ found_code: 'A-1', answers: [{ question_id: 3, answer: 'Azul' }] });
  });
});

function detail(status: RecoveryStatus, claimant = 'outro@example.ao'): AdminRecoveryDetail {
  return {
    code: 'R-1', status, created_at: '2026-12-01T10:00:00Z',
    claimant: { name: 'Rita', email: claimant, phone: null },
    claimant_message: null, answers: [], history: [], lost_document: null,
    collection_point: null, collect_until: null,
    found_document: { code: 'A-1', type: null, fields: [], has_image: false, event_date: null, municipality: null },
  } as unknown as AdminRecoveryDetail;
}

describe('análise de um pedido', () => {
  const open = (request: AdminRecoveryDetail) => {
    nav.pathname = '/admin/pedidos/R-1';
    server.use(
      signedIn(account('administrador')),
      http.get(api('/meta/collection-points'), () => ok({ collection_points: [] })),
      http.get(api('/admin/recovery-requests/R-1'), () => ok({ request })),
    );
    renderApp(<RequestReview />);
  };
  const button = (name: string) => screen.queryByRole('button', { name });

  it('só permite aprovar depois de iniciada a análise', async () => {
    open(detail('pendente'));
    await screen.findByRole('button', { name: 'Iniciar análise' });
    expect(button('Aprovar')).toBeNull();
  });

  it('oferece a decisão a quem está a analisar', async () => {
    open(detail('em_analise'));
    await screen.findByRole('button', { name: 'Aprovar' });
    expect(button('Rejeitar')).toBeTruthy();
  });

  it('não deixa analisar o próprio pedido', async () => {
    open(detail('em_analise', 'ana@example.ao'));
    await screen.findByText(/Foi você que submeteu este pedido/);
    await waitFor(() => expect(button('Aprovar')).toBeNull());
  });
});
