export const metadata = { title: "Política de privacidade — KIAME" };

const SECTIONS = [
  {
    title: "Dados que recolhemos",
    text: "Recolhemos apenas os dados necessários para registar perdas e achados e para verificar a titularidade: nome, email, descrição da zona aproximada e, quando submetida voluntariamente, a fotografia do documento para processamento OCR.",
  },
  {
    title: "Imagens de documentos",
    text: "As imagens originais são guardadas em armazenamento privado, não acessível pelo frontend. Apenas versões redigidas, sem dados legíveis, podem ser publicadas. Nunca é possível recuperar a imagem original a partir da versão pública.",
  },
  {
    title: "Processamento externo",
    text: "Quando uma imagem é submetida a OCR, o utilizador é informado previamente e dá o seu consentimento. O processamento é realizado no backend, sem expor credenciais no frontend.",
  },
  {
    title: "Dados nunca publicados",
    text: "Números de identificação, nomes completos, localizações exactas e respostas às perguntas de verificação não são apresentados publicamente nem a outros reclamantes.",
  },
  {
    title: "Conservação e eliminação",
    text: "Os registos são encerrados após a devolução. As imagens processadas e os dados associados são eliminados segundo a política de retenção definida.",
  },
  {
    title: "Segurança",
    text: "A plataforma prepara HTTPS, autenticação com palavras-passe protegidas, autorização por perfis e registo de auditoria das operações administrativas.",
  },
];

export default function PrivacidadePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-medium tracking-tight md:text-4xl">
          Política de privacidade
        </h1>
        <p className="text-sm text-muted-foreground">
          Última actualização: Novembro de 2026 (protótipo).
        </p>
      </div>
      <div className="space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.title} className="space-y-2">
            <h2 className="font-semibold">{s.title}</h2>
            <p className="leading-relaxed text-muted-foreground">{s.text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
