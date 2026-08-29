import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ChatProvider } from "./ChatProvider";
import { useChat } from "./useChat";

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

function DisplayOnly() {
  const { messages, isLoading, sendMessage, clearConversation } = useChat();
  return (
    <>
      <ul>
        {messages.map((m) => (
          <li key={m.id}>
            {m.role}::
            {m.role === "assistant" && m.isError ? "error" : "ok"}::{m.content}
          </li>
        ))}
      </ul>
      <span data-testid="loading">{String(isLoading)}</span>
      <button onClick={() => void sendMessage("persist me")}>ask</button>
      <button onClick={clearConversation}>clear</button>
    </>
  );
}

function Harness() {
  const [mounted, setMounted] = useState(true);
  return (
    <ChatProvider>
      <button onClick={() => setMounted((v) => !v)}>toggle</button>
      {mounted && <DisplayOnly />}
    </ChatProvider>
  );
}

describe("chat state persistence across navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("keeps the conversation after a consumer unmounts/remounts and clears on reset", async () => {
    realApiGate.api.sendChatMessage.mockResolvedValue({
      answer: "persisted answer",
      sources: [],
      insufficient_context: false,
      latency_ms: 1200,
    });

    render(<Harness />);

    await act(async () => {
      fireEvent.click(screen.getByText("ask"));
    });
    expect(screen.getByText("user::ok::persist me")).toBeInTheDocument();
    expect(screen.getByText("assistant::ok::persisted answer")).toBeInTheDocument();

    // Simulate navigating away — the consumer unmounts.
    fireEvent.click(screen.getByText("toggle"));
    expect(
      screen.queryByText("user::ok::persist me")
    ).not.toBeInTheDocument();

    // Navigate back — the conversation must still be there.
    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByText("user::ok::persist me")).toBeInTheDocument();
    expect(screen.getByText("assistant::ok::persisted answer")).toBeInTheDocument();

    // Explicit reset clears everything.
    fireEvent.click(screen.getByText("clear"));
    expect(screen.queryByText("user::ok::persist me")).not.toBeInTheDocument();
    expect(realApiGate.api.sendChatMessage).toHaveBeenCalledTimes(1);
  });
});