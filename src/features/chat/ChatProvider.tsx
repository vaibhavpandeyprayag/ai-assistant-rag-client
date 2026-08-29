import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { isApiError } from "@/api";
import { api } from "@/lib/apiGate";
import { notify } from "@/lib/toast";
import { ChatContext, type ChatMessage, type UseChatResult } from "./chatContext";

let idCounter = 0;
function nextMessageId(): string {
  idCounter += 1;
  return `msg-${Date.now().toString(36)}-${idCounter}`;
}

/**
 * Owns the full conversation so it survives route navigation.
 * Mounted once above <Routes>; the chat history persists across tabs.
 */
export function ChatProvider({
  defaultTopK = 5,
  children,
}: {
  defaultTopK?: number;
  children: ReactNode;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) {
        return;
      }
      setMessages((prev) => [
        ...prev,
        { id: nextMessageId(), role: "user" as const, content: trimmed },
      ]);
      setIsLoading(true);
      try {
        const response = await api.sendChatMessage(trimmed, defaultTopK);
        setMessages((prev) => [
          ...prev,
          {
            id: nextMessageId(),
            role: "assistant" as const,
            content: response.answer,
            sources: response.sources,
            insufficientContext: response.insufficient_context,
            latencyMs: response.latency_ms,
            isError: false,
          },
        ]);
      } catch (err) {
        const message = isApiError(err)
          ? err.message
          : "Chat failed unexpectedly.";
        notify.error(message);
        setMessages((prev) => [
          ...prev,
          {
            id: nextMessageId(),
            role: "assistant" as const,
            content: message,
            sources: [],
            insufficientContext: false,
            latencyMs: null,
            isError: true,
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, defaultTopK]
  );

  const clearConversation = useCallback(() => {
    setMessages([]);
  }, []);

  const value = useMemo<UseChatResult>(
    () => ({
      messages,
      isLoading,
      sendMessage,
      clearConversation,
    }),
    [messages, isLoading, sendMessage, clearConversation]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}