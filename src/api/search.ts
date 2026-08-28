import { apiClient } from "./client";
import type { SearchRequest, SearchResponse } from "./types";

/**
 * Run a semantic similarity search over ingested documents.
 *
 * @param query  Required, non-blank search text.
 * @param topK   Optional number of results to return (default 5, min 1).
 * @param filter Optional metadata equality filter, e.g. { filename: "report.pdf" }.
 */
export async function searchDocuments(
  query: string,
  topK?: number | null,
  filter?: Record<string, unknown> | null
): Promise<SearchResponse> {
  const payload: SearchRequest = {
    query,
    top_k: topK ?? null,
    filter: filter ?? null,
  };
  const { data } = await apiClient.post<SearchResponse>("/search", payload);
  return data;
}
