import { FoundDetail } from './view';

export const metadata = { title: 'Achado — Findster' };

// Exportação estática: uma página modelo; o código é lido no navegador (ver public/.htaccess).
export function generateStaticParams() {
  return [{ id: '_' }];
}

export default function AchadoDetalhePage() {
  return <FoundDetail />;
}
