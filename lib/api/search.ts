import { api } from './client';
import type { SearchResponse } from './types';

/** O número vai sempre no corpo de um POST: nunca em URL, armazenamento ou logs. */
export const searchByNumber = (input: { document_type_id: number; number: string }) =>
  api<SearchResponse>('/found/search', { method: 'POST', body: input });
