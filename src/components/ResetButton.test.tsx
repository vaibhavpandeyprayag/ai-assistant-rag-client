import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UploadedFilesProvider } from "@/lib/UploadedFilesProvider";
import { UploadProvider } from "@/features/upload/UploadProvider";
import { SearchProvider } from "@/features/search/SearchProvider";
import { ChatProvider } from "@/features/chat/ChatProvider";
import { useUpload } from "@/features/upload/useUpload";
import { useSearch } from "@/features/search/useSearch";
import { useChat } from "@/features/chat/useChat";
import { useUploadedFiles } from "@/lib/uploadedFilesContext";
import { ResetButton } from "./ResetButton";

const realApiGate = vi.hoisted(() => ({
  api: {
    uploadDocument: vi.fn(),
    ingestDocuments: vi.fn(),
    searchDocuments: vi.fn(),
    sendChatMessage: vi.fn(),
  },
}));

vi.mock("@/lib/apiGate", () => realApiGate);

vi.mock("@/lib/toast", () => ({
  notify: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

function Fixture() {
  const upload = useUpload();
  const search = useSearch();
  const chat = useChat();
  const { filenames, addFilenames } = useUploadedFiles();
  return (
    <>
      <ul data-testid="items">
        {upload.items.map((item) => (
          <li key={item.localId}>{item.file.name}</li>
        ))}
      </ul>
      <span data-testid="filenames">{filenames.join(",")}</span>
      <span data-testid="query">{search.query}</span>
      <span data-testid="messages">{chat.messages.length}</span>
      <button onClick={() => upload.addFiles([new File(["hi"], "note.txt")])}>
        add
      </button>
      <button onClick={() => addFilenames(["note.txt"])}>register</button>
      <button onClick={() => search.setQuery("q")}>setq</button>
      <button onClick={() => void chat.sendMessage("hi")}>ask</button>
      <ResetButton />
    </>
  );
}

function renderFixture() {
  return render(
    <UploadedFilesProvider>
      <UploadProvider>
        <SearchProvider>
          <ChatProvider>
            <Fixture />
          </ChatProvider>
        </SearchProvider>
      </UploadProvider>
    </UploadedFilesProvider>
  );
}

describe("ResetButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("clears upload, ingested-filenames, search, and chat state after confirmation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    realApiGate.api.sendChatMessage.mockResolvedValue({
      answer: "a",
      sources: [],
      insufficient_context: false,
      latency_ms: 1,
    });

    renderFixture();

    fireEvent.click(screen.getByText("add"));
    fireEvent.click(screen.getByText("register"));
    fireEvent.click(screen.getByText("setq"));
    await act(async () => {
      fireEvent.click(screen.getByText("ask"));
    });

    expect(screen.getByTestId("items").textContent).toContain("note.txt");
    expect(screen.getByTestId("filenames").textContent).toBe("note.txt");
    expect(screen.getByTestId("query").textContent).toBe("q");
    expect(screen.getByTestId("messages").textContent).toBe("2");

    fireEvent.click(screen.getByRole("button", { name: /reset/i }));

    expect(screen.getByTestId("items").textContent).toBe("");
    expect(screen.getByTestId("filenames").textContent).toBe("");
    expect(screen.getByTestId("query").textContent).toBe("");
    expect(screen.getByTestId("messages").textContent).toBe("0");
  });

  it("leaves all state untouched when the confirmation is dismissed", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    renderFixture();

    fireEvent.click(screen.getByText("setq"));
    fireEvent.click(screen.getByRole("button", { name: /reset/i }));

    expect(screen.getByTestId("query").textContent).toBe("q");
    expect(window.confirm).toHaveBeenCalledTimes(1);
  });
});