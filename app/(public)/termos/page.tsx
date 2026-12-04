export const metadata = { title: "Termos e condições — Findster" };

const SECTIONS = [
  {
    title: "1. Objecto",
    text: "O Findster é uma plataforma de intermediação para localização e recuperação de documentos perdidos e encontrados na província de Luanda. O serviço é demonstrativo neste protótipo.",
  },
  {
    title: "2. Contas de utilizador",
    text: "O registo é gratuito. O utilizador é responsável pela veracidade das informações fornecidas e pela confidencialidade das suas credenciais de acesso.",
  },
  {
    title: "3. Publicação de registos",
    text: "Nunca são publicados números de identificação, nomes completos, localizações exactas ou imagens integrais de documentos. A plataforma reserva-se o direito de remover registos que violem estas regras.",
  },
  {
    title: "4. Verificação de titularidade",
    text: "A correspondência sugerida pelo sistema não constitui prova de propriedade. A entrega só ocorre após análise de um operador autorizado e validação em ponto de recolha.",
  },
  {
    title: "5. Proibições",
    text: "É proibido submeter dados falsos, tentar aceder a dados de terceiros, reclamar documentos alheios ou usar a plataforma para qualquer fim ilícito.",
  },
  {
    title: "6. Sem cobranças",
    text: "A plataforma não efectua cobranças pela devolução de documentos.",
  },
];

export default function TermosPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold md:text-4xl">Termos e condições</h1>
        <p className="text-sm text-muted-foreground">
          Última actualização: Novembro de 2026 (protótipo).
        </p>
      </div>
      <div className="space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.title} className="space-y-2">
            <h2 className="font-semibold">{s.title}</h2>
            <p className="leading-relaxed text-muted-foreground">
              {s.text}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
