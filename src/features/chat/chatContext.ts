import { createContext, useContext } from "react";
import type { ChatSource } from "@/api";

/** A single conversation entry; the union keeps user/assistant shapes disjoint. */
export type ChatMessage =
  | {
      id: string;
      role: "user";
      content: string;
    }
  | {
      id: string;
      role: "assistant";
      content: string;
      sources: ChatSource[];
      insufficientContext: boolean;
      latencyMs: number | null;
      /** True when the request failed; content then holds the error message. */
      isError: boolean;
    };

export interface UseChatResult {
  messages: ChatMessage[];
  isLoading: boolean;
  /** Appends the user message and streams the assistant response in. */
  sendMessage: (text: string) => Promise<void>;
  clearConversation: () => void;
}

export const ChatContext = createContext<UseChatResult | null>(null);

export function useChatContext(): UseChatResult {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return ctx;
}