import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useUpload } from "./useUpload";
import { UploadedFilesProvider } from "@/lib/UploadedFilesProvider";
import { UploadProvider } from "./UploadProvider";

// Never hit the real backend in tests — stub the API gate deterministically.
vi.mock("@/lib/apiGate", () => ({
  api: {
    uploadDocument: vi.fn(
      async (file: File, onProgress?: (e: { loaded: number; total: number }) => void) => {
        onProgress?.({ loaded: file.size, total: file.size });
        return {
          filename: file.name,
          document_id: `test-${file.name}`,
          size_bytes: file.size,
          status: "stored" as const,
        };
      }
    ),
    ingestDocuments: vi.fn(async (filenames: string[] | null) => ({
      results: (filenames ?? []).map((filename) => ({
        filename,
        document_id: `test-${filename}`,
        n_chunks: 3,
        status: "ok" as const,
        error: null as string | null,
      })),
      elapsed_ms: 1,
    })),
    searchDocuments: vi.fn(),
    sendChatMessage: vi.fn(),
  },
}));

vi.mock("@/lib/toast", () => ({
  notify: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

function makeFile(name: string, size = 512, type = "text/plain"): File {
  return new File([new ArrayBuffer(size)], name, { type });
}

async function flushTasks() {
  await act(async () => {
    await Promise.resolve();
  });
}

function renderUploadHook() {
  return renderHook(() => useUpload(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <UploadedFilesProvider>
        <UploadProvider>{children}</UploadProvider>
      </UploadedFilesProvider>
    ),
  });
}

describe("useUpload", () => {
  it("queues valid files and rejects invalid ones without uploading", async () => {
    const { result } = renderUploadHook();

    act(() => {
      result.current.addFiles([makeFile("ok.txt"), makeFile("bad.exe")]);
    });

    expect(result.current.items).toHaveLength(2);
    const [ok, bad] = result.current.items;
    expect(ok.error).toBeUndefined();
    expect(bad.error).toContain("unsupported");
  });

  it("uploads valid files sequentially and marks them stored", async () => {
    const { result } = renderUploadHook();
    const file = makeFile("notes.txt", 1024);

    act(() => {
      result.current.addFiles([file]);
    });

    let uploadDone: Promise<void>;
    act(() => {
      uploadDone = result.current.uploadAll();
    });
    await flushTasks();
    await act(async () => {
      await uploadDone;
    });

    expect(result.current.isUploading).toBe(false);
    const item = result.current.items[0];
    expect(item.upload).toBeDefined();
    expect(item.upload?.filename).toBe("notes.txt");
    expect(item.upload?.status).toBe("stored");
    expect(item.progress).toBe(1);
  });

  it("runs ingestion over uploaded filenames and records results", async () => {
    const { result } = renderUploadHook();
    const file = makeFile("guide.md");

    act(() => {
      result.current.addFiles([file]);
    });

    let uploadDone: Promise<void>;
    act(() => {
      uploadDone = result.current.uploadAll();
    });
    await flushTasks();
    await act(async () => {
      await uploadDone;
    });

    let ingestDone: Promise<void>;
    act(() => {
      ingestDone = result.current.ingest();
    });
    await flushTasks();
    await act(async () => {
      await ingestDone;
    });

    expect(result.current.isIngesting).toBe(false);
    expect(result.current.ingestResult).not.toBeNull();
    expect(result.current.ingestResult?.results[0].filename).toBe("guide.md");
    expect(result.current.ingestResult?.results[0].status).toBe("ok");
  });

  it("does not ingest when nothing has been uploaded", async () => {
    const { result } = renderUploadHook();

    let ingestDone: Promise<void>;
    act(() => {
      ingestDone = result.current.ingest();
    });
    await act(async () => {
      await ingestDone;
    });

    expect(result.current.ingestResult).toBeNull();
    expect(result.current.ingestError).toBeNull();
  });
});
