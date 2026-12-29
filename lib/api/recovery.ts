import { api } from "./client";
import type {
  MyMatch,
  MyRecoveryRequest,
  Page,
  VerificationQuestions,
} from "./types";

const request = (code: string) =>
  `/recovery-requests/${encodeURIComponent(code)}`;
type One = { request: MyRecoveryRequest };

export const getQuestions = (foundCode: string) =>
  api<VerificationQuestions>(
    `/found/${encodeURIComponent(foundCode)}/verification-questions`,
  );

export async function createRecoveryRequest(input: {
  found_code: string;
  lost_code?: string;
  message?: string;
  answers: { question_id: number; answer: string }[];
}) {
  return (await api<One>("/recovery-requests", { method: "POST", body: input }))
    .request;
}

export const myRecoveryRequests = (page = 1, perPage = 10) =>
  api<Page<MyRecoveryRequest>>(
    `/me/recovery-requests?page=${page}&per_page=${perPage}`,
  );

export const getRecoveryRequest = async (code: string) =>
  (await api<One>(request(code))).request;

export const respondToRequest = async (code: string, message: string) =>
  (
    await api<One>(`${request(code)}/respond`, {
      method: "POST",
      body: { message },
    })
  ).request;

export const cancelRequest = async (code: string) =>
  (await api<One>(`${request(code)}/cancel`, { method: "POST" })).request;

export const myMatches = (page = 1, perPage = 10) =>
  api<Page<MyMatch>>(`/me/matches?page=${page}&per_page=${perPage}`);

export const dismissMatch = (id: string) =>
  api<unknown>(`/matches/${encodeURIComponent(id)}/dismiss`, {
    method: "POST",
  });
