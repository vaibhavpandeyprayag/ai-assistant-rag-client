import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ChatResponse } from "@/api";
import { ChatProvider } from "./ChatProvider";
import { ChatView } from "./ChatView";

const realApiGate = vi.hoisted(() => ({
  api: {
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

function renderChatView() {
  return render(
    <ChatProvider>
      <ChatView />
    </ChatProvider>
  );
}

function makeResponse(partial: Partial<ChatResponse> = {}): ChatResponse {
  return {
    answer: "Grounded answer with **bold** markdown.",
    sources: [
      { chunk_id: "doc::0", filename: "report.pdf", page_number: 3, score: 0.91 },
    ],
    insufficient_context: false,
    latency_ms: 2300,
    ...partial,
  };
}

describe("ChatView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the empty state before any message", () => {
    renderChatView();
    expect(screen.getByText("Ask your documents")).toBeInTheDocument();
    expect(
      screen.getByText(/Upload and ingest documents/)
    ).toBeInTheDocument();
  });

  it("sends a question and renders the grounded answer, latency, and sources", async () => {
    realApiGate.api.sendChatMessage.mockResolvedValueOnce(makeResponse());
    renderChatView();

    const user = userEvent.setup();
    await user.type(
      screen.getByPlaceholderText("Ask a question about your documents…"),
      "What is the capital?"
    );
    await user.click(screen.getByRole("button", { name: /send/i }));

    // Markdown is rendered (bold text is a <strong>).
    const bold = await screen.findByText("bold");
    expect(bold.tagName).toBe("STRONG");
    const answerContainer = document.querySelector(".markdown");
    expect(answerContainer?.textContent).toContain("Grounded answer with bold markdown");

    expect(screen.getByText("Answered in 2.3s")).toBeInTheDocument();
    expect(screen.getByText("Sources (1)")).toBeInTheDocument();
    expect(screen.getByText("report.pdf")).toBeInTheDocument();
    expect(screen.getByText("Page 3")).toBeInTheDocument();
    expect(realApiGate.api.sendChatMessage).toHaveBeenCalledWith(
      "What is the capital?",
      5
    );
  });

  it("shows the friendly notice when context is insufficient", async () => {
    realApiGate.api.sendChatMessage.mockResolvedValueOnce(
      makeResponse({ insufficient_context: true, sources: [], latency_ms: 10 })
    );
    renderChatView();

    const user = userEvent.setup();
    await user.type(
      screen.getByPlaceholderText("Ask a question about your documents…"),
      "something obscure"
    );
    await user.click(screen.getByRole("button", { name: /send/i }));

    expect(
      await screen.findByText(
        "The system doesn't have enough information in the uploaded documents to answer that question."
      )
    ).toBeInTheDocument();
    expect(screen.queryByText("Sources")).not.toBeInTheDocument();
  });

  it("keeps the Send button disabled for a blank draft and never calls the API", async () => {
    renderChatView();
    const send = screen.getByRole("button", { name: /send/i });
    expect(send).toBeDisabled();

    // Type only whitespace — still disabled.
    const user = userEvent.setup();
    await user.type(
      screen.getByPlaceholderText("Ask a question about your documents…"),
      "   "
    );
    expect(send).toBeDisabled();
    expect(realApiGate.api.sendChatMessage).not.toHaveBeenCalled();
  });

  it("shows an error bubble when the request fails", async () => {
    realApiGate.api.sendChatMessage.mockRejectedValueOnce(
      new Error("upstream boom")
    );
    renderChatView();

    const user = userEvent.setup();
    await user.type(
      screen.getByPlaceholderText("Ask a question about your documents…"),
      "hi"
    );
    await user.click(screen.getByRole("button", { name: /send/i }));

    expect(
      await screen.findByText("Chat failed unexpectedly.")
    ).toBeInTheDocument();
  });
});