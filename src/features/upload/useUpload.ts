import { useUploadContext } from "./uploadContext";

export type { UploadItem } from "./uploadContext";

/**
 * Access the shared upload pipeline state.
 * State is owned by <UploadProvider> (mounted above <Routes>) so it persists
 * across tab navigation and only resets when the user explicitly clears it.
 */
export function useUpload() {
  return useUploadContext();
}