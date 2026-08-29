import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ChatResponse } from "@/api";
import { notify } from "@/lib/toast";
import { useChat } from "./useChat";
import { ChatProvider } from "./ChatProvider";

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

function makeResponse(partial: Partial<ChatResponse> = {}): ChatResponse {
  return {
    answer: "Grounded answer.",
    sources: [
      { chunk_id: "doc::0", filename: "sample.txt", page_number: 1, score: 0.9 },
    ],
    insufficient_context: false,
    latency_ms: 2300,
    ...partial,
  };
}

function renderChatHook() {
  return renderHook(() => useChat(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ChatProvider>{children}</ChatProvider>
    ),
  });
}

describe("useChat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("starts with an empty conversation", () => {
    const { result } = renderChatHook();
    expect(result.current.messages).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });

  it("appends user and assistant messages after sending", async () => {
    realApiGate.api.sendChatMessage.mockResolvedValueOnce(makeResponse());
    const { result } = renderChatHook();

    let done: Promise<void>;
    act(() => {
      done = result.current.sendMessage("What is the capital of France?");
    });
    await act(async () => {
      await done;
    });

    expect(realApiGate.api.sendChatMessage).toHaveBeenCalledWith(
      "What is the capital of France?",
      5
    );
    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[0]).toMatchObject({
      role: "user",
      content: "What is the capital of France?",
    });
    expect(result.current.messages[1]).toMatchObject({
      role: "assistant",
      content: "Grounded answer.",
      latencyMs: 2300,
      sources: [{ chunk_id: "doc::0", filename: "sample.txt", page_number: 1, score: 0.9 }],
      insufficientContext: false,
      isError: false,
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("does not call the API for blank input", async () => {
    const { result } = renderChatHook();

    let done: Promise<void>;
    act(() => {
      done = result.current.sendMessage("   ");
    });
    await act(async () => {
      await done;
    });

    expect(realApiGate.api.sendChatMessage).not.toHaveBeenCalled();
    expect(result.current.messages).toHaveLength(0);
  });

  it("records an error message and toasts when send fails", async () => {
    realApiGate.api.sendChatMessage.mockRejectedValueOnce(
      new Error("upstream boom")
    );
    const { result } = renderChatHook();

    let done: Promise<void>;
    act(() => {
      done = result.current.sendMessage("hello");
    });
    await act(async () => {
      await done;
    });

    expect(notify.error).toHaveBeenCalledWith("Chat failed unexpectedly.");
    expect(result.current.messages[1]).toMatchObject({
      role: "assistant",
      isError: true,
      content: "Chat failed unexpectedly.",
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("surfaces insufficient_context from the response", async () => {
    realApiGate.api.sendChatMessage.mockResolvedValueOnce(
      makeResponse({ insufficient_context: true, sources: [], latency_ms: 400 })
    );
    const { result } = renderChatHook();

    let done: Promise<void>;
    act(() => {
      done = result.current.sendMessage("something obscure");
    });
    await act(async () => {
      await done;
    });

    expect(result.current.messages[1]).toMatchObject({
      insufficientContext: true,
      content: "Grounded answer.",
    });
  });

  it("clearConversation empties the history", async () => {
    realApiGate.api.sendChatMessage.mockResolvedValueOnce(makeResponse());
    const { result } = renderChatHook();

    let done: Promise<void>;
    act(() => {
      done = result.current.sendMessage("hi");
    });
    await act(async () => {
      await done;
    });
    expect(result.current.messages).toHaveLength(2);

    act(() => {
      result.current.clearConversation();
    });
    expect(result.current.messages).toHaveLength(0);
  });
});