/**
 * Shared API request/response types for the RAG backend.
 * All shapes mirror the backend OpenAPI docs (see rag-backend/README.md).
 * No `any` allowed in this layer.
 */

/* ---------------------------------------------------------------------------
 * Health
 * ------------------------------------------------------------------------- */

export interface HealthResponse {
  status: "ok";
  version: string;
  embedding_model: string;
}

/* ---------------------------------------------------------------------------
 * Documents: Upload
 * ------------------------------------------------------------------------- */

export interface UploadResponse {
  filename: string;
  document_id: string;
  size_bytes: number;
  status: "stored";
}

/* ---------------------------------------------------------------------------
 * Documents: Ingest
 * ------------------------------------------------------------------------- */

export interface IngestRequest {
  filenames?: string[] | null;
}

export interface IngestResultItem {
  filename: string;
  document_id: string;
  status: string;
  error: string | null;
  n_chunks: number;
}

export interface IngestResponse {
  results: IngestResultItem[];
  elapsed_ms: number;
}

/* ---------------------------------------------------------------------------
 * Search
 * ------------------------------------------------------------------------- */

export interface SearchRequest {
  query: string;
  top_k?: number | null;
  filter?: Record<string, unknown> | null;
}

export interface ChunkMetadata {
  chunk_id: string;
  document_id: string;
  filename: string;
  source: string;
  chunk_index: number;
  page_number: number | null;
}

export interface SearchResultItem {
  text: string;
  score: number;
  metadata: ChunkMetadata;
}

export interface SearchResponse {
  results: SearchResultItem[];
}

/* ---------------------------------------------------------------------------
 * Chat
 * ------------------------------------------------------------------------- */

export interface ChatRequest {
  query: string;
  top_k?: number | null;
}

export interface ChatSource {
  chunk_id: string;
  filename: string;
  page_number: number | null;
  score: number;
}

export interface ChatResponse {
  answer: string;
  sources: ChatSource[];
  insufficient_context: boolean;
  latency_ms: number;
}

/* ---------------------------------------------------------------------------
 * Errors
 * ------------------------------------------------------------------------- */

/**
 * Uniform error shape returned by the backend for all failures.
 * When the backend responds, `code` and `message` are always present.
 */
export interface ApiError {
  code: string;
  message: string;
}

/** Known machine-readable error codes (see AGENTS.md). */
export const ErrorCode = {
  DocumentNotFound: "document_not_found",
  FileTooLarge: "file_too_large",
  UnsupportedFormat: "unsupported_format",
  ValidationError: "validation_error",
  DocumentParseError: "document_parse_error",
  EmptyDocument: "empty_document",
  InternalError: "internal_error",
  EmbeddingError: "embedding_error",
  VectorStoreError: "vector_store_error",
  ConfigurationError: "configuration_error",
  LlmAuthError: "llm_auth_error",
  LlmUnavailable: "llm_unavailable",
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];
