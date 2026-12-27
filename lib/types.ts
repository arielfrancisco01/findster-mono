export type DocumentType =
  | 'bilhete_identidade'
  | 'passaporte'
  | 'carta_conducao'
  | 'cartao_eleitor'
  | 'cartao_profissional'
  | 'outro';

export type DocumentStatus =
  | 'pendente'
  | 'em_processamento'
  | 'em_verificacao'
  | 'publicado'
  | 'com_correspondencia'
  | 'rejeitado'
  | 'possivel_correspondencia'
  | 'em_recuperacao'
  | 'devolvido'
  | 'encerrado';

export type Municipality =
  | 'Ingombota'
  | 'Maianga'
  | 'Rangel'
  | 'Sambizanga'
  | 'Cazenga'
  | 'Viana'
  | 'Talatona'
  | 'Belas'
  | 'Cacuaco'
  | 'Kilamba Kiaxi';

export type MatchState =
  | 'sem_correspondencia'
  | 'possivel'
  | 'em_analise'
  | 'confirmada';

export type RequestStatus =
  | 'submetido'
  | 'em_analise'
  | 'informacao_adicional'
  | 'aprovado'
  | 'rejeitado'
  | 'entregue';

export type UserRole = 'cidadao' | 'operador' | 'administrador';

export interface LostReport {
  id: string;
  userId: string;
  userName: string;
  type: DocumentType;
  lostDate: string;
  municipality: Municipality;
  neighbourhood: string;
  landmark?: string;
  description?: string;
  status: DocumentStatus;
  createdAt: string;
}

export interface FoundReport {
  id: string;
  reporterId: string | null;
  reporterName: string;
  type: DocumentType | 'nao_identificado';
  foundDate: string;
  municipality: Municipality;
  neighbourhood: string;
  landmark?: string;
  description?: string;
  status: DocumentStatus;
  imagePublic: string;
  ocrReviewed: boolean;
  ocrFields: OcrField[];
  createdAt: string;
}

export interface OcrField {
  key: string;
  label: string;
  value: string;
  confidence: number;
  verified: boolean;
}

export interface Match {
  id: string;
  lostId: string;
  foundId: string;
  lostLabel: string;
  foundLabel: string;
  score: number;
  state: MatchState;
  criteria: string[];
  createdAt: string;
}

export interface RecoveryRequest {
  id: string;
  userId: string;
  userName: string;
  foundId: string;
  foundLabel: string;
  status: RequestStatus;
  submittedAt: string;
  answers: { question: string; answer: string }[];
  attachments: number;
  decisionNote?: string;
  pickupPointId?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type:
    | 'registo_submetido'
    | 'documento_publicado'
    | 'possivel_correspondencia'
    | 'novo_pedido'
    | 'pedido_aprovado'
    | 'pedido_rejeitado'
    | 'entrega_registada';
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface PickupPoint {
  id: string;
  name: string;
  institutionType: string;
  municipality: Municipality;
  neighbourhood: string;
  address: string;
  contact: string;
  hours: string;
  active: boolean;
}

export interface AuditEntry {
  id: string;
  operator: string;
  action: string;
  target: string;
  detail: string;
  at: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  reports: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  twoFactor: boolean;
  createdAt: string;
}
