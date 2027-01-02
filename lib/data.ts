// Conteúdo fixo da interface. Os dados vêm da API (lib/api).
import type { DocumentStatus } from "./types";

export const STATUS_META: Record<DocumentStatus, { label: string; className: string }> = {
  pendente: {
    label: 'Pendente',
    className: 'bg-muted text-muted-foreground border-border',
  },
  em_processamento: {
    label: 'Em processamento',
    className: 'bg-accent text-accent-foreground border-primary/30',
  },
  em_verificacao: {
    label: 'Em verificação',
    className: 'bg-primary-soft text-foreground border-primary/40',
  },
  publicado: {
    label: 'Publicado',
    className: 'bg-success/10 text-success border-success/40',
  },
  rejeitado: {
    label: 'Rejeitado',
    className: 'bg-destructive/10 text-destructive border-destructive/40',
  },
  com_correspondencia: {
    label: 'Com correspondência',
    className: 'bg-primary-soft text-accent-foreground border-primary/40',
  },
  possivel_correspondencia: {
    label: 'Possível correspondência',
    className: 'bg-primary-soft text-accent-foreground border-primary/40',
  },
  em_recuperacao: {
    label: 'Em recuperação',
    className: 'bg-warning/15 text-foreground border-warning/40',
  },
  devolvido: {
    label: 'Devolvido',
    className: 'bg-success/10 text-success border-success/40',
  },
  encerrado: {
    label: 'Encerrado',
    className: 'bg-muted text-muted-foreground border-border',
  },
};

export const HERO_IMAGE =
  'https://images.pexels.com/photos/16094813/pexels-photo-16094813.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export const CITY_IMAGE =
  'https://images.pexels.com/photos/7909269/pexels-photo-7909269.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export const faqs = [
  {
    q: 'Como funciona o KIAME?',
    a: 'O KIAME centraliza registos de documentos perdidos e encontrados em Luanda. O sistema procura correspondências entre registos e facilita a recuperação através de pontos de recolha autorizados, com validação de titularidade.',
  },
  {
    q: 'As minhas imagens de documento ficam visíveis publicamente?',
    a: 'Não. As imagens originais ficam em armazenamento privado. Apenas é publicada uma versão protegida, sem dados pessoais legíveis, e nunca é possível descarregar a imagem original.',
  },
  {
    q: 'O meu número de documento aparece na página pública?',
    a: 'Nunca. Nenhum número de identificação ou dado pessoal é apresentado publicamente. Esses dados só são consultados, quando necessário, por operadores autorizados.',
  },
  {
    q: 'Preciso de uma conta para comunicar uma perda?',
    a: 'Sim. Consultar os achados publicados é livre, mas para comunicar uma perda, registar um achado ou pedir recuperação é necessário ter uma conta autenticada.',
  },
  {
    q: 'Como é confirmada a titularidade de um documento?',
    a: 'Através de perguntas de verificação privadas e, se necessário, de comprovativos analisados por um operador autorizado. A correspondência automática do sistema é apenas uma sugestão, nunca uma confirmação de propriedade.',
  },
  {
    q: 'A entrega do documento tem custo?',
    a: 'Não. O KIAME não realiza cobranças pela devolução de documentos. A entrega é feita em pontos de recolha autorizados.',
  },
  {
    q: 'A Polícia Nacional está envolvida?',
    a: 'A participação institucional é configurável na plataforma e ainda não é apresentada como parceria formalmente estabelecida. Os pontos de recolha demonstrativos servem apenas para ilustração.',
  },
  {
    q: 'Durante quanto tempo os meus dados são guardados?',
    a: 'A plataforma prevê políticas de conservação e eliminação: os registos são encerrados após a devolução e as imagens processadas são eliminadas segundo a política de retenção definida.',
  },
];
