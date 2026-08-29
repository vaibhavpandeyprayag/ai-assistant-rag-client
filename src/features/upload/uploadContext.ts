import { createContext, useContext } from "react";
import type { IngestResponse, UploadResponse } from "@/api";

/** A single file in the upload pipeline with its own progress + status. */
export interface UploadItem {
  /** Client-side id so React can key the list before the server assigns one. */
  localId: string;
  file: File;
  /** 0..1 upload progress. */
  progress: number;
  /** Set once the server confirms the file is stored. */
  upload?: UploadResponse;
  /** Validation or upload error message for this file. */
  error?: string;
}

export interface UseUploadResult {
  /** Files currently in the pipeline (queued/uploading/uploaded/failed). */
  items: UploadItem[];
  /** True while any file is being uploaded. */
  isUploading: boolean;
  /** The file currently being uploaded (for a global indicator). */
  activeFilename: string | null;
  /** True while ingestion is running. */
  isIngesting: boolean;
  /** Result of the last ingest run, if any. */
  ingestResult: IngestResponse | null;
  /** Ingest error message from the last attempt, if any. */
  ingestError: string | null;
  /** Add files; validates each and queues valid ones for upload. */
  addFiles: (files: FileList | File[]) => void;
  /** Upload all queued (not-yet-uploaded) files sequentially. */
  uploadAll: () => Promise<void>;
  /** Remove an item from the list. */
  removeItem: (localId: string) => void;
  /** Clear successfully uploaded/failed items (reset the view). */
  reset: () => void;
  /** Run ingestion over the successfully uploaded filenames. */
  ingest: () => Promise<void>;
}

export const UploadContext = createContext<UseUploadResult | null>(null);

export function useUploadContext(): UseUploadResult {
  const ctx = useContext(UploadContext);
  if (!ctx) {
    throw new Error("useUpload must be used within an UploadProvider");
  }
  return ctx;
}