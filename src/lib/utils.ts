/** Maximum allowed upload size in bytes (20 MB). */
export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;

/** File extensions the backend accepts (upload/ingest). */
export const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt", ".md"] as const;

/** Extract the lowercase file extension (including the dot), or "" if none. */
export function getFileExtension(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot === -1 ? "" : filename.slice(dot).toLowerCase();
}

/** True when the file extension is one of the accepted types. */
export function isAllowedExtension(filename: string): boolean {
  const ext = getFileExtension(filename);
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(ext);
}

/** Human-readable file size, e.g. "1.4 MB". */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/** Format a cosine similarity score (0..1), e.g. "0.63". */
export function formatScore(score: number): string {
  return score.toFixed(2);
}

/** Format a duration in milliseconds as seconds, e.g. "2.3s". */
export function formatMs(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

/** True for ingest statuses that indicate a failure ("error: ..."). */
export function isErrorStatus(status: string): boolean {
  return status.toLowerCase().startsWith("error");
}

/** True for ingest statuses that indicate no text was extracted ("empty"). */
export function isEmptyStatus(status: string): boolean {
  return status.toLowerCase() === "empty";
}
