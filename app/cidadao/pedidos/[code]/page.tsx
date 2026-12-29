import { RequestDetail } from "./view";

// Exportação estática: uma página modelo; o código é lido no navegador (ver public/.htaccess).
export function generateStaticParams() {
  return [{ code: "_" }];
}

export default function PedidoPage() {
  return <RequestDetail />;
}
