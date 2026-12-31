// ---------- Envelope ----------
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}
export interface ApiError {
  success: false;
  message: string;
  errors: Record<string, string[]>;
}
export interface Page<T> {
  items: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

// ---------- Enumerações ----------
export type Role = "cidadao" | "operador" | "administrador";
export type Permission =
  | "analisar_documentos"
  | "validar_pedidos"
  | "confirmar_entregas"
  | "gerir_pontos_recolha";
export type DocumentKind = "lost" | "found";
export type DocumentStatus =
  | "pendente"
  | "em_processamento"
  | "em_verificacao"
  | "publicado"
  | "com_correspondencia"
  | "em_recuperacao"
  | "devolvido"
  | "encerrado"
  | "rejeitado";
export type RecoveryStatus =
  | "pendente"
  | "em_analise"
  | "aguarda_informacao"
  | "aprovado"
  | "rejeitado"
  | "concluido"
  | "cancelado";
export type RecoveryEventType =
  | "criado"
  | "analise_iniciada"
  | "informacao_pedida"
  | "informacao_enviada"
  | "aprovado"
  | "rejeitado"
  | "cancelado"
  | "expirado"
  | "concluido";
export type MatchClassification = "forte" | "provavel" | "fraca";
export type MatchStatus = "ativa" | "descartada";
export type OcrStatus =
  | "pendente"
  | "em_processamento"
  | "aguarda_revisao"
  | "concluido"
  | "concluido_com_avisos"
  | "falhado";
export type TypeStatus =
  | "confirmado"
  | "sugerido"
  | "tipo_diferente"
  | "tipo_nao_confirmado"
  | "varios_documentos"
  | "tipo_nao_reconhecido";
export type EmailStatus = "pendente" | "enviado" | "falhado" | "cancelado";

// ---------- Utilizador e listas de apoio ----------
export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  permissions: Permission[];
  notify_by_email: boolean;
  created_at: string;
}
export interface NumberFormat {
  example: string | null;
  hint: string;
  pattern: string;
  hyphen: boolean;
}
export interface DocumentTypeMeta {
  id: number;
  slug: string;
  name: string;
  number_format: NumberFormat;
  fields: {
    key: "nome" | "numero";
    label: string;
    kind: string;
    required: boolean;
    identifier: boolean;
  }[];
}
export interface TypeRef {
  id: number;
  slug: string;
  name: string;
}
export interface Municipality {
  id: number;
  name: string;
}
export interface CollectionPoint {
  id: number;
  name: string;
  address: string;
  municipality: string | null;
  opening_hours: string | null;
  phone: string | null;
  is_active: boolean;
}

// ---------- Documentos ----------
export interface DocumentField {
  key: "nome" | "numero";
  label: string;
  value: string;
  source: "ocr" | "manual";
  confidence: number | null;
  confirmed: boolean;
}
/** Vista do DONO (traz os seus dados reais). */
export interface MyDocument {
  code: string;
  kind: DocumentKind;
  status: DocumentStatus;
  type: TypeRef | null;
  event_date: string | null;
  municipality: Municipality | null;
  neighbourhood: string | null;
  landmark: string | null;
  description: string | null;
  fields: DocumentField[];
  masked_name: string | null;
  has_image: boolean;
  review_note: string | null; // só quando status = 'rejeitado'
  submitted_at: string | null;
  published_at: string | null;
  created_at: string;
}
/** Vista PÚBLICA de um achado (nunca traz dados reais). */
export interface PublicDocument {
  code: string;
  kind: "found";
  status: DocumentStatus;
  type: { slug: string; name: string };
  event_date: string | null;
  municipality: string | null;
  neighbourhood: string | null;
  landmark: string | null;
  description: string | null;
  masked_name: string | null;
  public_image_url: string | null;
}
export interface SearchResult extends PublicDocument {
  my_request_code: string | null;
}
export interface SearchResponse {
  results: SearchResult[];
  alert_code: string | null;
}

// ---------- OCR ----------
export interface OcrSuggestion {
  key: "nome" | "numero";
  label: string;
  value: string;
  confidence: number;
  low_confidence: boolean;
}
export interface OcrProcess {
  status: OcrStatus;
  engine: string;
  average_confidence: number | null;
  duration_ms: number | null;
  warnings: { code: string; message: string }[];
  type_status: TypeStatus;
  rotation: 0 | 90 | 180 | 270;
  candidates: TypeRef[];
  suggested_type: TypeRef | null;
  suggestions: OcrSuggestion[]; // vazio quando não se extraiu nada
  error: string | null;
  finished_at: string | null;
}

// ---------- Correspondências e recuperação (cidadão) ----------
export interface MyMatch {
  id: string;
  classification: "forte" | "provavel";
  status: MatchStatus;
  lost_document_code: string;
  found: PublicDocument;
  created_at: string;
}
export interface RecoveryHistoryItem {
  type: RecoveryEventType;
  status: RecoveryStatus | null;
  note: string | null;
  by: "requerente" | "equipa" | "sistema";
  at: string;
}
export interface MyRecoveryRequest {
  code: string;
  status: RecoveryStatus;
  found: PublicDocument;
  lost_document_code: string | null;
  message: string | null;
  answers: { question: string; answer: string }[];
  note: string | null; // só em aguarda_informacao, rejeitado e aprovado
  collection_point: CollectionPoint | null; // só em aprovado e concluido
  collect_until: string | null; // só em aprovado
  history: RecoveryHistoryItem[];
  created_at: string;
}
export interface VerificationQuestions {
  found_code: string;
  questions: { id: number; question: string }[];
}

// ---------- Notificações ----------
export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  url: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

// ---------- Painel da equipa ----------
export interface AdminSummary {
  documents?: {
    awaiting_verification: number;
    published: number;
    with_match: number;
    active_matches: number;
  };
  recovery_requests?: {
    pending: number;
    in_analysis: number;
    awaiting_information: number;
  };
  deliveries?: { awaiting_pickup: number };
}
export interface AdminDocumentRow {
  code: string;
  kind: DocumentKind;
  status: DocumentStatus;
  type: string | null;
  owner_name: string | null;
  municipality: string | null;
  has_public_image: boolean;
  submitted_at: string | null;
  created_at: string;
}
export interface AdminDocumentDetail {
  /** false: o OCR não confirmou o tipo na fotografia. */
  type_recognised?: boolean | null;
  document: MyDocument; // com os dados reais
  owner: { name: string; email: string; phone: string | null };
  has_public_image: boolean;
  original_image_path: string | null;
  review: { by: string | null; at: string; note: string | null } | null;
  recovery_requests: { code: string; status: RecoveryStatus }[];
}
export interface AdminRecoveryRow {
  code: string;
  status: RecoveryStatus;
  found_code: string;
  document_type: string | null;
  claimant_name: string;
  reviewer_name: string | null;
  collection_point: string | null;
  collect_until: string | null;
  created_at: string;
}
export interface AdminRecoveryDetail {
  code: string;
  status: RecoveryStatus;
  claimant: { name: string; email: string; phone: string | null };
  claimant_message: string | null;
  found_document: MyDocument; // dados reais, para comparar com as respostas
  lost_document: {
    code: string;
    match_classification: MatchClassification | null;
    match_score: number | null;
  } | null;
  answers: { question: string; answer: string }[];
  reviewer_name: string | null;
  decision_note: string | null;
  collection_point: CollectionPoint | null;
  collect_until: string | null;
  history: {
    type: RecoveryEventType;
    from: RecoveryStatus | null;
    to: RecoveryStatus | null;
    note: string | null;
    by: { name: string; role: Role } | null;
    at: string;
  }[];
  created_at: string;
}
export interface Delivery {
  code: string;
  status: RecoveryStatus;
  claimant_name: string;
  found_code: string;
  document_type: string | null;
  masked_name: string | null;
  collection_point: CollectionPoint | null;
  collect_until: string | null;
}
export interface AdminMatch {
  id: string;
  lost_code: string;
  found_code: string;
  document_type: string | null;
  classification: MatchClassification;
  score: number;
  status: MatchStatus;
  signals: {
    identifier: "exact";
    name: number | null;
    secondary: unknown;
    municipality: boolean;
    date: boolean;
  };
  notified_at: string | null;
  created_at: string;
}
export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  permissions: Permission[];
  is_active: boolean;
  documents_count: number | null;
  recovery_requests_count: number | null;
  created_at: string;
}
export interface ActivityLog {
  id: number;
  action: string;
  user: { id: number; name: string } | null;
  subject: { type: string; id: number; code: string | null } | null;
  properties: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}
export interface SettingItem {
  key: string;
  label: string;
  description: string;
  type: "int" | "float" | "bool";
  unit: string | null;
  min: number | null;
  max: number | null;
  value: number | boolean;
  default: number | boolean;
  is_default: boolean;
}
export interface SettingGroup {
  key: string;
  label: string;
  items: SettingItem[];
}
export interface AdminDocumentType {
  id: number;
  slug: string;
  name: string;
  is_active: boolean;
  supported_by_ocr: boolean;
  number_format: { pattern: string; example: string | null; hint: string };
  fields: string[];
  questions_count: number | null;
  documents_count: number | null;
}
export interface AdminQuestion {
  id: number;
  document_type_id: number;
  question: string;
  sort_order: number;
  is_active: boolean;
}
export interface EmailDelivery {
  id: number;
  type: string;
  subject: string;
  status: EmailStatus;
  attempts: number;
  last_error: string | null;
  user: { id: number; name: string } | null;
  next_attempt_at: string | null;
  sent_at: string | null;
  created_at: string;
}
export type EmailDeliveriesPage = Page<EmailDelivery> & {
  counts: Record<EmailStatus, number>;
};
