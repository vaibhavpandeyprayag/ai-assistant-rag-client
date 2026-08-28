import { useCallback, useState } from "react";
import type { IngestResponse, UploadResponse } from "@/api";
import { isApiError } from "@/api";
import { api } from "@/lib/apiGate";
import { isAllowedExtension, MAX_FILE_SIZE_BYTES } from "@/lib/utils";
import { notify } from "@/lib/toast";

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

interface UseUploadResult {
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

/** Validate a file client-side; returns an error message or null. */
function validateFile(file: File): string | null {
  if (!isAllowedExtension(file.name)) {
    return `"${file.name}" has an unsupported file type. Use PDF, DOCX, TXT, or Markdown.`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 20 MB limit.`;
  }
  return null;
}

let localIdCounter = 0;

export function useUpload(): UseUploadResult {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [activeFilename, setActiveFilename] = useState<string | null>(null);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestResult, setIngestResult] = useState<IngestResponse | null>(null);
  const [ingestError, setIngestError] = useState<string | null>(null);

  const patchItem = useCallback((localId: string, patch: Partial<UploadItem>) => {
    setItems((prev) => prev.map((it) => (it.localId === localId ? { ...it, ...patch } : it)));
  }, []);

  const addFiles = useCallback(
    (incoming: FileList | File[]) => {
      const files = Array.from(incoming);
      const next: UploadItem[] = files.map((file) => {
        const validation = validateFile(file);
        return {
          localId: `f-${++localIdCounter}`,
          file,
          progress: 0,
          error: validation ?? undefined,
        };
      });
      // Toast each invalid file so the user gets immediate, explicit feedback.
      next.forEach((item) => {
        if (item.error) notify.error(item.error);
      });
      setItems((prev) => [...prev, ...next]);
    },
    []
  );

  const uploadAll = useCallback(async () => {
    const pending = items.filter((it) => !it.upload && !it.error);
    if (pending.length === 0) return;
    setIsUploading(true);
    for (const item of pending) {
      setActiveFilename(item.file.name);
      try {
        const upload = await api.uploadDocument(item.file, (pe) => {
          const progress = pe.total ? pe.loaded / pe.total : 0;
          patchItem(item.localId, { progress });
        });
        patchItem(item.localId, { upload, progress: 1 });
        notify.success(`Uploaded ${item.file.name}`);
      } catch (err) {
        const message = isApiError(err) ? err.message : "Upload failed unexpectedly.";
        patchItem(item.localId, { error: message });
        notify.error(message);
      }
    }
    setActiveFilename(null);
    setIsUploading(false);
  }, [items, patchItem]);

  const removeItem = useCallback((localId: string) => {
    setItems((prev) => prev.filter((it) => it.localId !== localId));
  }, []);

  const reset = useCallback(() => {
    setItems([]);
    setIngestResult(null);
    setIngestError(null);
  }, []);

  const ingest = useCallback(async () => {
    const uploaded = items.filter((it) => it.upload);
    if (uploaded.length === 0) {
      notify.info("Nothing to ingest yet — upload files first.");
      return;
    }
    setIsIngesting(true);
    setIngestError(null);
    try {
      const filenames = uploaded.map((it) => it.upload!.filename);
      const result = await api.ingestDocuments(filenames);
      setIngestResult(result);
      const failed = result.results.filter((r) =>
        r.status.toLowerCase().startsWith("error")
      );
      if (failed.length > 0) {
        notify.error(`${failed.length} file(s) failed to ingest.`);
      } else {
        notify.success("Ingested successfully.");
      }
    } catch (err) {
      const message = isApiError(err) ? err.message : "Ingest failed unexpectedly.";
      setIngestError(message);
      notify.error(message);
    } finally {
      setIsIngesting(false);
    }
  }, [items]);

  return {
    items,
    isUploading,
    activeFilename,
    isIngesting,
    ingestResult,
    ingestError,
    addFiles,
    uploadAll,
    removeItem,
    reset,
    ingest,
  };
}
