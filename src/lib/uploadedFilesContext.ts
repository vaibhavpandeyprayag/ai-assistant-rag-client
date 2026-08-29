import { createContext, useContext } from "react";

/**
 * Client-side registry of filenames that have been successfully ingested.
 * The backend has no "list documents" endpoint, so the Upload feature records
 * filenames after a successful ingest and the Search feature reads them to
 * offer a metadata filter dropdown.
 */
export interface UploadedFilesValue {
  filenames: string[];
  /** Register additional filenames (deduplicated). */
  addFilenames: (filenames: string[]) => void;
  /** Remove every recorded filename (global reset). */
  clear: () => void;
}

export const UploadedFilesContext = createContext<UploadedFilesValue | null>(null);

export function useUploadedFiles(): UploadedFilesValue {
  const ctx = useContext(UploadedFilesContext);
  if (!ctx) {
    throw new Error("useUploadedFiles must be used within an UploadedFilesProvider");
  }
  return ctx;
}