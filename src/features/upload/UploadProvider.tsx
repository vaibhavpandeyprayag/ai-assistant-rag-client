import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { IngestResponse } from "@/api";
import { isApiError } from "@/api";
import { api } from "@/lib/apiGate";
import { isAllowedExtension, MAX_FILE_SIZE_BYTES } from "@/lib/utils";
import { notify } from "@/lib/toast";
import { useUploadedFiles } from "@/lib/uploadedFilesContext";
import {
  UploadContext,
  type UploadItem,
  type UseUploadResult,
} from "./uploadContext";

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

/**
 * Owns all upload pipeline state so it survives route navigation.
 * Mounted once above <Routes>; only an explicit `reset()` clears it.
 */
export function UploadProvider({ children }: { children: ReactNode }) {
  const { addFilenames } = useUploadedFiles();
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [activeFilename, setActiveFilename] = useState<string | null>(null);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestResult, setIngestResult] = useState<IngestResponse | null>(null);
  const [ingestError, setIngestError] = useState<string | null>(null);

  const patchItem = useCallback((localId: string, patch: Partial<UploadItem>) => {
    setItems((prev) => prev.map((it) => (it.localId === localId ? { ...it, ...patch } : it)));
  }, []);

  const addFiles = useCallback((incoming: FileList | File[]) => {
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
  }, []);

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
    setIsUploading(false);
    setActiveFilename(null);
    setIsIngesting(false);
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
      // After a successful ingest, make the filenames searchable/filterable.
      const okFilenames = result.results
        .filter((r) => r.status.toLowerCase() === "ok")
        .map((r) => r.filename);
      addFilenames(okFilenames);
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
  }, [items, addFilenames]);

  const value = useMemo<UseUploadResult>(
    () => ({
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
    }),
    [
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
    ]
  );

  return <UploadContext.Provider value={value}>{children}</UploadContext.Provider>;
}