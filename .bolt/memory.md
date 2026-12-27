# Project memory

## Product intent & audience

- **Findster** — plataforma angolana de achados e perdas de documentos, permitindo cidadãos reportar perdas, registar achados e recuperar documentos através de instituições/pontos de recolha.
- Três áreas: público (landing, lista/detalhe de achados, pesquisa com filtros, páginas institucionais, auth), cidadão (dashboard, formulários de perda/achado, OCR, correspondências, pedidos de recuperação, notificações, perfil) e admin (gestão de documentos, revisão OCR, pedidos, utilizadores, instituições, pontos de recolha, entregas, auditoria, configurações).
- Público-alvo: cidadãos em Angola (municípios como filtro) e administradores institucionais.

## Brand personality & voice

- Nome: Findster; tons acolhedor, confiável e orientado à segurança/privacidade.
- Copy em português de Portugal/Angola (ex.: "palavra-passe", "registo de achado").

## Visual design & UX direction

- Paleta: tons laranja/dourado sobre fundos claros; grelha decorativa de 4 pontos como elemento gráfico.
- Mobile-first, responsivo; componentes shadcn/ui com Tailwind; ícones Lucide para logótipos.
- Padrões UX usados: formulários multi-etapas (steppers) com confirmação final; cartões com imagem protegida (blindagem/blur) na área pública; drag-and-drop com pré-visualização de imagens; estados de erro/sucesso e validação em todos os formulários; badges de estado para correspondências (possível/em análise/confirmada) e pedidos.
- OCR simulado (Google Cloud Vision mock) com etapa de revisão/confirmação de campos extraídos.

## Decisions, constraints & rationale

- Next.js (App Router, Server Components); `use client` obrigatório em componentes com hooks.
- Stack restrita a Tailwind + shadcn/ui + lucide-react; sem pacotes extra de UI.
- Substituído componente de biblioteca de progresso por implementação própria simples (usada só na página de OCR) devido a bug de minificação com template literals aninhados — evitar essa biblioteca de progresso.
- Auth é mock: qualquer email/palavra-passe entra como cidadão; `admin@findster.ao` acede à área admin.
- Configurações admin configuráveis: retenção de dados, OCR, participação institucional.

## Open questions & assumptions

- Integração real de OCR (Google Cloud Vision) ainda é simulada.
- Persistência/backend real não definida — dados provavelmente mockados/locais.
- Fluxo de notificações (email/push) por implementar ou definir.
