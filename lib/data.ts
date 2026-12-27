import type {
  LostReport,
  FoundReport,
  Match,
  RecoveryRequest,
  Notification,
  PickupPoint,
  AuditEntry,
  AdminUser,
  DocumentType,
  DocumentStatus,
  Municipality,
} from '@/lib/types';

export const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: 'bilhete_identidade', label: 'Bilhete de Identidade' },
  { value: 'passaporte', label: 'Passaporte' },
  { value: 'carta_conducao', label: 'Carta de condução' },
  { value: 'cartao_eleitor', label: 'Cartão de eleitor' },
  { value: 'cartao_profissional', label: 'Cartão de identificação profissional' },
  { value: 'outro', label: 'Outro documento de identificação' },
];

export const MUNICIPALITIES: Municipality[] = [
  'Ingombota',
  'Maianga',
  'Rangel',
  'Sambizanga',
  'Cazenga',
  'Viana',
  'Talatona',
  'Belas',
  'Cacuaco',
  'Kilamba Kiaxi',
];

export const documentTypeLabel = (value: string): string =>
  DOCUMENT_TYPES.find((t) => t.value === value)?.label ??
  (value === 'nao_identificado' ? 'Documento não identificado' : value);

export const STATUS_META: Record<
  DocumentStatus,
  { label: string; className: string }
> = {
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
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  publicado: {
    label: 'Publicado',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  rejeitado: {
    label: 'Rejeitado',
    className: 'bg-red-50 text-red-700 border-red-200',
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
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  devolvido: {
    label: 'Devolvido',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  encerrado: {
    label: 'Encerrado',
    className: 'bg-stone-100 text-stone-500 border-stone-200',
  },
};

export const PROTECTED_IMAGES = [
  'https://images.pexels.com/photos/7821472/pexels-photo-7821472.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/39356225/pexels-photo-39356225.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/7821476/pexels-photo-7821476.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/5147224/pexels-photo-5147224.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/4430246/pexels-photo-4430246.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/7010095/pexels-photo-7010095.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
];

export const HERO_IMAGE =
  'https://images.pexels.com/photos/16094813/pexels-photo-16094813.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export const CITY_IMAGE =
  'https://images.pexels.com/photos/7909269/pexels-photo-7909269.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export const lostReports: LostReport[] = [
  {
    id: 'P-1041',
    userId: 'u-1',
    userName: 'Ana Bengui',
    type: 'bilhete_identidade',
    lostDate: '2026-11-24',
    municipality: 'Maianga',
    neighbourhood: 'Neves Bendinha',
    landmark: 'Mercado do Sagrada Esperança',
    description: 'Perdi na zona do mercado, entre as 9h e as 12h.',
    status: 'possivel_correspondencia',
    createdAt: '2026-11-24T10:30:00',
  },
  {
    id: 'P-1042',
    userId: 'u-1',
    userName: 'Ana Bengui',
    type: 'carta_conducao',
    lostDate: '2026-11-20',
    municipality: 'Viana',
    neighbourhood: 'Viana Centro',
    landmark: 'Rotunda do Estoril',
    description: 'Acredito que perdi ao sair do táxi.',
    status: 'publicado',
    createdAt: '2026-11-21T08:00:00',
  },
  {
    id: 'P-1043',
    userId: 'u-2',
    userName: 'Domingos Kapata',
    type: 'passaporte',
    lostDate: '2026-11-18',
    municipality: 'Ingombota',
    neighbourhood: 'Ilha do Cabo',
    landmark: 'Marginal de Luanda',
    description: 'Passaporte com vistos, perdi durante a corrida matinal.',
    status: 'em_verificacao',
    createdAt: '2026-11-18T09:15:00',
  },
  {
    id: 'P-1044',
    userId: 'u-3',
    userName: 'Ndalu Muteka',
    type: 'cartao_eleitor',
    lostDate: '2026-11-26',
    municipality: 'Cazenga',
    neighbourhood: 'Tala Hadi',
    landmark: 'Mercado do Tala Hadi',
    description: undefined,
    status: 'pendente',
    createdAt: '2026-11-26T17:40:00',
  },
  {
    id: 'P-1045',
    userId: 'u-4',
    userName: 'Esperança Domingos',
    type: 'bilhete_identidade',
    lostDate: '2026-11-27',
    municipality: 'Talatona',
    neighbourhood: 'Talatona Sul',
    landmark: 'Fortaleza Business Center',
    description: 'Perdi no estacionamento do centro comercial.',
    status: 'possivel_correspondencia',
    createdAt: '2026-11-27T14:05:00',
  },
  {
    id: 'P-1046',
    userId: 'u-5',
    userName: 'Jorge Kiala',
    type: 'cartao_profissional',
    lostDate: '2026-11-15',
    municipality: 'Belas',
    neighbourhood: 'Kilamba',
    landmark: 'Centralidade E-12',
    description: undefined,
    status: 'devolvido',
    createdAt: '2026-11-15T11:00:00',
  },
];

export const foundReports: FoundReport[] = [
  {
    id: 'A-2031',
    reporterId: 'u-6',
    reporterName: 'Manuel Sebastião',
    type: 'bilhete_identidade',
    foundDate: '2026-11-26',
    municipality: 'Maianga',
    neighbourhood: 'Maianga Total',
    landmark: 'Mercado do Sagrada Esperança',
    description: 'Encontrado no chão junto às bancas de frutas.',
    status: 'possivel_correspondencia',
    imagePublic: PROTECTED_IMAGES[0],
    ocrReviewed: true,
    ocrFields: [
      { key: 'nome', label: 'Nome', value: 'Ana B—— Bengui', confidence: 0.94, verified: true },
      { key: 'numero', label: 'Número', value: '•••••••••', confidence: 0.97, verified: true },
      { key: 'nascimento', label: 'Data de nascimento', value: '1994-03-11', confidence: 0.88, verified: true },
    ],
    createdAt: '2026-11-26T12:20:00',
  },
  {
    id: 'A-2032',
    reporterId: 'u-7',
    reporterName: 'Helena Cruz',
    type: 'passaporte',
    foundDate: '2026-11-23',
    municipality: 'Talatona',
    neighbourhood: 'Talatona Norte',
    landmark: 'Via Expresso, junto ao posto de abastecimento',
    description: 'Passaporte dentro de uma pasta cinzenta.',
    status: 'publicado',
    imagePublic: PROTECTED_IMAGES[1],
    ocrReviewed: true,
    ocrFields: [
      { key: 'nome', label: 'Nome', value: 'D—— K—— Kapata', confidence: 0.91, verified: true },
      { key: 'numero', label: 'Número', value: '••••••••', confidence: 0.95, verified: true },
      { key: 'validade', label: 'Validade', value: '2030-07-02', confidence: 0.83, verified: true },
    ],
    createdAt: '2026-11-23T16:45:00',
  },
  {
    id: 'A-2033',
    reporterId: 'u-8',
    reporterName: 'Nzola Filipe',
    type: 'carta_conducao',
    foundDate: '2026-11-28',
    municipality: 'Cazenga',
    neighbourhood: 'Cazenga Central',
    landmark: 'Mercado do Cazenga, portão 3',
    description: 'Carta de condução dobrada ao meio.',
    status: 'em_processamento',
    imagePublic: PROTECTED_IMAGES[2],
    ocrReviewed: false,
    ocrFields: [
      { key: 'nome', label: 'Nome', value: 'A—— B—— Bengui', confidence: 0.72, verified: false },
      { key: 'categoria', label: 'Categoria', value: 'B', confidence: 0.99, verified: false },
    ],
    createdAt: '2026-11-28T08:10:00',
  },
  {
    id: 'A-2034',
    reporterId: 'u-9',
    reporterName: 'Cristina Muanza',
    type: 'bilhete_identidade',
    foundDate: '2026-11-29',
    municipality: 'Viana',
    neighbourhood: 'Zango',
    landmark: 'Paragem do Zango 2',
    description: 'Encontrei no chão da paragem, entregue na esquadra local.',
    status: 'publicado',
    imagePublic: PROTECTED_IMAGES[3],
    ocrReviewed: true,
    ocrFields: [
      { key: 'nome', label: 'Nome', value: 'E—— D—— Domingos', confidence: 0.89, verified: true },
    ],
    createdAt: '2026-11-29T10:55:00',
  },
  {
    id: 'A-2035',
    reporterId: null,
    reporterName: 'Esquadra do Rangel (demonstração)',
    type: 'nao_identificado',
    foundDate: '2026-11-30',
    municipality: 'Rangel',
    neighbourhood: 'Rangel N-1',
    landmark: 'Mercado do Rangel',
    description: 'Documento recolhido, aguarda identificação do tipo.',
    status: 'em_verificacao',
    imagePublic: PROTECTED_IMAGES[4],
    ocrReviewed: false,
    ocrFields: [],
    createdAt: '2026-11-30T09:30:00',
  },
  {
    id: 'A-2036',
    reporterId: 'u-10',
    reporterName: 'Paulo Nsingi',
    type: 'cartao_eleitor',
    foundDate: '2026-11-22',
    municipality: 'Kilamba Kiaxi',
    neighbourhood: 'Kilamba A',
    landmark: 'Centro comercial Kilamba, piso 1',
    description: 'Cartão de eleitor dentro de um caderno.',
    status: 'devolvido',
    imagePublic: PROTECTED_IMAGES[5],
    ocrReviewed: true,
    ocrFields: [
      { key: 'nome', label: 'Nome', value: 'N—— M—— Muteka', confidence: 0.93, verified: true },
    ],
    createdAt: '2026-11-22T13:00:00',
  },
];

export const matches: Match[] = [
  {
    id: 'M-301',
    lostId: 'P-1041',
    foundId: 'A-2031',
    lostLabel: 'Bilhete de Identidade · Maianga',
    foundLabel: 'Bilhete de Identidade · Maianga',
    score: 92,
    state: 'em_analise',
    criteria: ['Mesma categoria', 'Datas compatíveis', 'Proximidade geográfica', 'Campos OCR confirmados'],
    createdAt: '2026-11-27T09:00:00',
  },
  {
    id: 'M-302',
    lostId: 'P-1045',
    foundId: 'A-2034',
    lostLabel: 'Bilhete de Identidade · Talatona',
    foundLabel: 'Bilhete de Identidade · Viana',
    score: 74,
    state: 'possivel',
    criteria: ['Mesma categoria', 'Datas compatíveis', 'Municípios vizinhos'],
    createdAt: '2026-11-29T15:20:00',
  },
  {
    id: 'M-303',
    lostId: 'P-1042',
    foundId: 'A-2033',
    lostLabel: 'Carta de condução · Viana',
    foundLabel: 'Carta de condução · Cazenga',
    score: 81,
    state: 'confirmada',
    criteria: ['Mesma categoria', 'Campos OCR confirmados', 'Proximidade geográfica'],
    createdAt: '2026-11-29T11:10:00',
  },
];

export const recoveryRequests: RecoveryRequest[] = [
  {
    id: 'R-501',
    userId: 'u-1',
    userName: 'Ana Bengui',
    foundId: 'A-2031',
    foundLabel: 'Bilhete de Identidade · Maianga',
    status: 'em_analise',
    submittedAt: '2026-11-27T10:00:00',
    answers: [
      { question: 'Em que data nasceu o titular?', answer: '11 de Março de 1994' },
      { question: 'Qual é o município de emissão do documento?', answer: 'Luanda' },
      { question: 'Descreva uma marca visível no documento.', answer: 'Canto superior direito dobrado' },
    ],
    attachments: 1,
  },
  {
    id: 'R-502',
    userId: 'u-3',
    userName: 'Ndalu Muteka',
    foundId: 'A-2033',
    foundLabel: 'Carta de condução · Cazenga',
    status: 'submetido',
    submittedAt: '2026-11-30T09:20:00',
    answers: [
      { question: 'Qual é a categoria da carta?', answer: 'B' },
      { question: 'Quando foi emitida?', answer: '2019' },
    ],
    attachments: 0,
  },
  {
    id: 'R-503',
    userId: 'u-2',
    userName: 'Domingos Kapata',
    foundId: 'A-2032',
    foundLabel: 'Passaporte · Talatona',
    status: 'aprovado',
    submittedAt: '2026-11-24T14:30:00',
    answers: [
      { question: 'Qual é a validade do passaporte?', answer: 'Julho de 2030' },
      { question: 'Que vistos constam do passaporte?', answer: 'África do Sul e Namíbia' },
    ],
    attachments: 2,
    decisionNote: 'Respostas consistentes com o registo. Aprovado após verificação operacional.',
    pickupPointId: 'PP-1',
  },
  {
    id: 'R-504',
    userId: 'u-8',
    userName: 'Nzola Filipe',
    foundId: 'A-2034',
    foundLabel: 'Bilhete de Identidade · Viana',
    status: 'entregue',
    submittedAt: '2026-11-25T08:45:00',
    answers: [{ question: 'Qual é o nome do titular?', answer: 'Esperança Domingos' }],
    attachments: 1,
    decisionNote: 'Entregue no ponto de recolha com registo assinado.',
    pickupPointId: 'PP-2',
  },
  {
    id: 'R-505',
    userId: 'u-4',
    userName: 'Ndalu Muteka',
    foundId: 'A-2035',
    foundLabel: 'Documento não identificado · Rangel',
    status: 'rejeitado',
    submittedAt: '2026-11-28T16:00:00',
    answers: [{ question: 'Descreva o documento.', answer: 'Parece um cartão de eleitor' }],
    attachments: 0,
    decisionNote: 'Respostas inconsistentes com os dados do registo. Pedido rejeitado.',
  },
];

export const notifications: Notification[] = [
  {
    id: 'N-1',
    userId: 'u-1',
    type: 'possivel_correspondencia',
    title: 'Possível correspondência encontrada',
    body: 'O seu Bilhete de Identidade perdido em Maianga tem uma possível correspondência. Reveja e submeta o pedido de recuperação.',
    read: false,
    createdAt: '2026-11-27T09:05:00',
  },
  {
    id: 'N-2',
    userId: 'u-1',
    type: 'novo_pedido',
    title: 'Pedido em análise',
    body: 'O seu pedido R-501 está a ser analisado por um operador autorizado.',
    read: false,
    createdAt: '2026-11-27T11:30:00',
  },
  {
    id: 'N-3',
    userId: 'u-1',
    type: 'registo_submetido',
    title: 'Registo submetido',
    body: 'A comunicação de perda P-1042 foi submetida com sucesso.',
    read: true,
    createdAt: '2026-11-21T08:05:00',
  },
];

export const pickupPoints: PickupPoint[] = [
  {
    id: 'PP-1',
    name: 'Esquadra da Maianga (demonstração)',
    institutionType: 'Polícia Nacional — participação configurável',
    municipality: 'Maianga',
    neighbourhood: 'Maianga Total',
    address: 'Rua Amílcar Cabral, 45',
    contact: '+244 923 000 001',
    hours: 'Seg–Sex, 08h–15h',
    active: true,
  },
  {
    id: 'PP-2',
    name: 'Posto de Recolha do Ingombota',
    institutionType: 'Ponto de recolha municipal',
    municipality: 'Ingombota',
    neighbourhood: 'Ingombota Centro',
    address: 'Av. 4 de Fevereiro, 112',
    contact: '+244 923 000 002',
    hours: 'Seg–Sáb, 09h–16h',
    active: true,
  },
  {
    id: 'PP-3',
    name: 'Centro Comunitário do Kilamba',
    institutionType: 'Instituição parceira (demonstração)',
    municipality: 'Belas',
    neighbourhood: 'Kilamba',
    address: 'Centralidade do Kilamba, Bloco C',
    contact: '+244 923 000 003',
    hours: 'Seg–Sex, 08h–17h',
    active: false,
  },
];

export const auditLog: AuditEntry[] = [
  { id: 'L-1', operator: 'Operador Mário C.', action: 'Revisão OCR', target: 'A-2031', detail: '3 campos confirmados', at: '2026-11-27T08:40:00' },
  { id: 'L-2', operator: 'Operador Mário C.', action: 'Aprovação de pedido', target: 'R-503', detail: 'Pedido aprovado, ponto de recolha PP-1', at: '2026-11-25T10:10:00' },
  { id: 'L-3', operator: 'Admin Lúcia F.', action: 'Actualização de estado', target: 'A-2033', detail: 'pendente → em_processamento', at: '2026-11-28T09:00:00' },
  { id: 'L-4', operator: 'Operador Mário C.', action: 'Registo de entrega', target: 'R-504', detail: 'Entrega registada em PP-2', at: '2026-11-26T14:20:00' },
  { id: 'L-5', operator: 'Admin Lúcia F.', action: 'Gestão de utilizadores', target: 'u-11', detail: 'Conta suspensa por violação das regras', at: '2026-11-29T16:45:00' },
];

export const adminUsers: AdminUser[] = [
  { id: 'u-1', name: 'Ana Bengui', email: 'ana.bengui@example.ao', role: 'cidadao', active: true, createdAt: '2026-10-02', reports: 2 },
  { id: 'u-2', name: 'Domingos Kapata', email: 'd.kapata@example.ao', role: 'cidadao', active: true, createdAt: '2026-10-14', reports: 1 },
  { id: 'u-3', name: 'Ndalu Muteka', email: 'ndalu.m@example.ao', role: 'cidadao', active: true, createdAt: '2026-10-20', reports: 2 },
  { id: 'u-6', name: 'Manuel Sebastião', email: 'manuel.s@example.ao', role: 'cidadao', active: true, createdAt: '2026-10-25', reports: 1 },
  { id: 'u-7', name: 'Helena Cruz', email: 'helena.cruz@example.ao', role: 'cidadao', active: true, createdAt: '2026-11-01', reports: 1 },
  { id: 'u-11', name: 'Benedito Tchissola', email: 'benedito.t@example.ao', role: 'cidadao', active: false, createdAt: '2026-11-05', reports: 0 },
  { id: 'op-1', name: 'Mário Cabral', email: 'mario.c@findster.ao', role: 'operador', active: true, createdAt: '2026-09-10', reports: 0 },
  { id: 'ad-1', name: 'Lúcia Fernandes', email: 'lucia.f@findster.ao', role: 'administrador', active: true, createdAt: '2026-09-01', reports: 0 },
];

export const faqs = [
  {
    q: 'Como funciona o Findster?',
    a: 'O Findster centraliza registos de documentos perdidos e encontrados em Luanda. O sistema procura correspondências entre registos e facilita a recuperação através de pontos de recolha autorizados, com validação de titularidade.',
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
    a: 'Não. O Findster não realiza cobranças pela devolução de documentos. A entrega é feita em pontos de recolha autorizados.',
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
