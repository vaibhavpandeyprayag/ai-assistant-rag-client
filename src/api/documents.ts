import type { AxiosProgressEvent } from "axios";
import { apiClient } from "./client";
import type { IngestRequest, IngestResponse, UploadResponse } from "./types";

/** Optional per-file upload progress hook. */
export type UploadProgressHandler = (progressEvent: AxiosProgressEvent) => void;

/**
 * Upload a single document file to the backend for storage.
 * This does NOT index/ingest the file.
 *
 * @param file       The file to upload (.pdf/.docx/.txt/.md, <= 20 MB).
 * @param onProgress Optional callback for upload progress (0..1).
 */
export async function uploadDocument(
  file: File,
  onProgress?: UploadProgressHandler
): Promise<UploadResponse> {
  const formData = new FormData();
  // The backend expects the multipart field to be named exactly "file".
  formData.append("file", file);

  const { data } = await apiClient.post<UploadResponse>("/documents/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: onProgress,
  });

  return data;
}

/**
 * Ingest stored documents into the vector database.
 *
 * @param filenames When omitted/null, ingests ALL stored files.
 *                  When empty array, the backend returns empty results (no-op).
 * @returns Per-file ingest results plus total elapsed time.
 */
export async function ingestDocuments(filenames?: string[]): Promise<IngestResponse> {
  const payload: IngestRequest = { filenames: filenames ?? null };
  const { data } = await apiClient.post<IngestResponse>("/documents/ingest", payload);
  return data;
}
