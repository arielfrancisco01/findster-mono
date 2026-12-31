// Tipos da interface. Os contratos da API estão em lib/api/types.ts.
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

export type UserRole = 'cidadao' | 'operador' | 'administrador';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  twoFactor: boolean;
  createdAt: string;
}
