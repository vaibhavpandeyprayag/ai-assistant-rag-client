import type { ChatResponse, IngestResponse, SearchResponse, UploadResponse } from "@/api";
import {
  ingestDocuments as realIngest,
  searchDocuments as realSearch,
  sendChatMessage as realChat,
  uploadDocument as realUpload,
  type UploadProgressHandler,
} from "@/api";

/**
 * API gating flag.
 *
 * While the frontend/UI is still being built we must NOT hit the real backend
 * (LLM usage is limited). Set to FALSE once the UI is complete and backend
 * calls are permitted — all operations then route to the real Axios layer.
 */
export const USE_MOCK_API = false;

/** Resolves after `ms` ms to simulate network latency so loaders are visible. */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function mockDocumentId(filename: string): string {
  return "mock-" + filename.replace(/[^a-zA-Z0-9]/g, "").slice(0, 28);
}

/* ---------------------------------------------------------------------------
 * Mock implementations (never touch the backend).
 * ------------------------------------------------------------------------- */

export async function mockUploadDocument(
  file: File,
  onProgress?: UploadProgressHandler
): Promise<UploadResponse> {
  for (const pct of [0.1, 0.3, 0.5, 0.7, 0.85, 1]) {
    await delay(110);
    onProgress?.({
      loaded: Math.round(file.size * pct),
      total: file.size,
      progress: pct,
    } as Parameters<UploadProgressHandler>[0]);
  }
  return {
    filename: file.name,
    document_id: mockDocumentId(file.name),
    size_bytes: file.size,
    status: "stored",
  };
}

export async function mockIngestDocuments(
  filenames?: string[] | null
): Promise<IngestResponse> {
  await delay(600);
  const started = Date.now();
  const results = (filenames ?? []).map((filename) => ({
    filename,
    document_id: mockDocumentId(filename),
    n_chunks: 3,
    status: "ok" as const,
    error: null as string | null,
  }));
  return { results, elapsed_ms: Date.now() - started };
}

export async function mockSearchDocuments(
  query: string,
  topK?: number | null,
  _filter?: Record<string, unknown> | null
): Promise<SearchResponse> {
  await delay(500);
  const limit = topK ?? 3;
  return {
    results: Array.from({ length: limit }, (_, i) => ({
      text: `[mock] Search result ${i + 1} for "${query}". Placeholder chunk returned while backend calls are disabled.`,
      score: Math.max(0, 0.95 - i * 0.15),
      metadata: {
        chunk_id: `mock-search::${i}`,
        document_id: "mock-doc",
        filename: "sample.txt",
        source: "mock",
        chunk_index: i,
        page_number: i === 0 ? 1 : null,
      },
    })),
  };
}

export async function mockSendChatMessage(
  query: string,
  _topK?: number | null
): Promise<ChatResponse> {
  await delay(700);
  return {
    answer: `[mock] Placeholder answer to: "${query}". Real grounded answers will appear once backend calls are enabled.`,
    sources: [
      { chunk_id: "mock-chat::0", filename: "sample.txt", page_number: 1, score: 0.9 },
      { chunk_id: "mock-chat::1", filename: "sample.txt", page_number: 2, score: 0.82 },
    ],
    insufficient_context: false,
    latency_ms: 720,
  };
}

/* ---------------------------------------------------------------------------
 * Selected implementations.
 * Flip USE_MOCK_API to false to route to the live backend.
 * ------------------------------------------------------------------------- */
export const api = {
  uploadDocument: USE_MOCK_API ? mockUploadDocument : realUpload,
  ingestDocuments: USE_MOCK_API ? mockIngestDocuments : realIngest,
  searchDocuments: USE_MOCK_API ? mockSearchDocuments : realSearch,
  sendChatMessage: USE_MOCK_API ? mockSendChatMessage : realChat,
};
