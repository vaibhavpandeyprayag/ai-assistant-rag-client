import { apiClient } from "./client";
import type { ChatRequest, ChatResponse } from "./types";

/**
 * Ask a grounded question-answering request against the RAG backend.
 *
 * @param query Required, non-blank question.
 * @param topK  Optional number of supporting chunks (default 5, min 1).
 */
export async function sendChatMessage(
  query: string,
  topK?: number | null
): Promise<ChatResponse> {
  const payload: ChatRequest = {
    query,
    top_k: topK ?? null,
  };
  const { data } = await apiClient.post<ChatResponse>("/chat", payload);
  return data;
}
