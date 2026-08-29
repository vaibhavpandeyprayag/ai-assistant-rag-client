import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useUpload } from "./useUpload";
import { UploadProvider } from "./UploadProvider";
import { UploadedFilesProvider } from "@/lib/UploadedFilesProvider";

// Stub the API gate + toasts so the test never hits the network.
vi.mock("@/lib/apiGate", () => ({
  api: {
    uploadDocument: vi.fn(async (file: File) => ({
      filename: file.name,
      document_id: `test-${file.name}`,
      size_bytes: file.size,
      status: "stored" as const,
    })),
    ingestDocuments: vi.fn(async (filenames: string[] | null) => ({
      results: (filenames ?? []).map((filename) => ({
        filename,
        document_id: `test-${filename}`,
        n_chunks: 1,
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
  notify: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

const validFile = () =>
  new File(["hello"], "report.txt", { type: "text/plain" });

/** Consumer that displays the upload pipeline items and exposes actions. */
function DisplayOnly() {
  const { items, isIngesting, ingestResult, ingest, reset } = useUpload();
  return (
    <div>
      <ul>
        {items.map((it) => (
          <li key={it.localId}>
            {it.file.name}::uploaded={String(Boolean(it.upload))}
          </li>
        ))}
      </ul>
      <span data-testid="ingesting">{String(isIngesting)}</span>
      <span data-testid="ingest-count">{ingestResult?.results.length ?? 0}</span>
      <button onClick={() => void ingest()}>ingest</button>
      <button onClick={reset}>reset</button>
    </div>
  );
}

/** A second, independent consumer of the same provider. */
function OtherConsumer() {
  return <div>other-consumer</div>;
}

describe("upload state persistence across navigation", () => {
  it("keeps queued items after a consumer unmounts/remounts (tab switch)", () => {
    function Harness() {
      const [view, setView] = useState<"upload" | "other">("upload");
      const { addFiles } = useUpload();
      return (
        <>
          <button onClick={() => addFiles([validFile()])}>add-file</button>
          <button onClick={() => setView(view === "upload" ? "other" : "upload")}>
            toggle
          </button>
          {view === "upload" ? <DisplayOnly /> : <OtherConsumer />}
        </>
      );
    }

    render(
      <UploadedFilesProvider>
        <UploadProvider>
          <Harness />
        </UploadProvider>
      </UploadedFilesProvider>
    );

    // Add a file while on the upload view.
    fireEvent.click(screen.getByText("add-file"));
    expect(screen.getByText("report.txt::uploaded=false")).toBeInTheDocument();

    // Navigate away (upload view unmounts) ...
    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByText("other-consumer")).toBeInTheDocument();

    // ... and back. State must be retained.
    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByText("report.txt::uploaded=false")).toBeInTheDocument();
  });

  it("keeps uploaded files and ingest results across remount and clears on reset", async () => {
    function Harness() {
      const [view, setView] = useState<"upload" | "other">("upload");
      const { addFiles, uploadAll } = useUpload();
      return (
        <>
          <button onClick={() => addFiles([validFile()])}>add-file</button>
          <button onClick={() => void uploadAll()}>upload-all</button>
          <button onClick={() => setView(view === "upload" ? "other" : "upload")}>
            toggle
          </button>
          {view === "upload" ? <DisplayOnly /> : <OtherConsumer />}
        </>
      );
    }

    render(
      <UploadedFilesProvider>
        <UploadProvider>
          <Harness />
        </UploadProvider>
      </UploadedFilesProvider>
    );

    fireEvent.click(screen.getByText("add-file"));
    await act(async () => {
      fireEvent.click(screen.getByText("upload-all"));
    });
    expect(screen.getByText("report.txt::uploaded=true")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByText("ingest"));
    });
    expect(screen.getByTestId("ingest-count").textContent).toBe("1");

    // Tab away and back — upload status and ingest results persist.
    fireEvent.click(screen.getByText("toggle"));
    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByText("report.txt::uploaded=true")).toBeInTheDocument();
    expect(screen.getByTestId("ingest-count").textContent).toBe("1");

    // Explicit reset clears everything.
    fireEvent.click(screen.getByText("reset"));
    expect(screen.queryByText(/report\.txt::uploaded/)).not.toBeInTheDocument();
    expect(screen.getByTestId("ingest-count").textContent).toBe("0");
  });
});